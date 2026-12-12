/**
 * One change to the signed-in member's own record, sent by the phone app.
 *
 * The server applies it with the same functions the website uses
 * (lib/memberOps.ts), to the document as stored, after rolling it forward to
 * today (lib/dailyPlan.ts). So the plan and its rules live in one place, and a
 * phone and a browser cannot each keep their own idea of "today"
 * (docs/decisions/ADR-002-native-apps.md). The answer is her document as she
 * may see it (lib/privacy.ts), already rolled forward.
 *
 * Whose record changes comes from the signed session cookie, never from the
 * body, and only a member can use this: Deepika works in the console.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readSessionToken, sessionCookieName } from "@/lib/auth";
import { isConfigured, updateMemberDoc } from "@/lib/db";
import { rollDoc } from "@/lib/dailyPlan";
import { newMember } from "@/lib/emptyState";
import { clockLabel, dateKey } from "@/lib/calendar";
import { forMember } from "@/lib/privacy";
import * as ops from "@/lib/memberOps";
import { parseMemberOp, type MemberOp } from "@/lib/memberOpsInput";
import * as seed from "@/lib/seed";
import type { MemberDoc } from "@/lib/persist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A change that names something she does not have. */
class Missing extends Error {}

const emptyDoc = (id: string, name: string): MemberDoc => ({
  member: newMember(id, name),
  actions: [],
  pulses: [],
  workoutLogs: [],
  messages: [],
  sessions: [],
  reports: [],
  foodEntries: [],
});

function apply(doc: MemberDoc, op: MemberOp, now: Date): MemberDoc {
  const today = dateKey(now);
  const stamp = now.getTime();
  const id = doc.member.id;
  const state: ops.MemberState = {
    members: [doc.member],
    actions: doc.actions,
    pulses: doc.pulses,
    workoutLogs: doc.workoutLogs,
    messages: doc.messages,
    reports: doc.reports,
    foodEntries: doc.foodEntries,
  };
  let next: ops.MemberState;
  switch (op.op) {
    case "action": {
      if (!doc.actions.some((a) => a.id === op.id)) throw new Missing("That action is not on your plan.");
      next = ops.completeAction(state, op.id, op.level, op.reason, today);
      break;
    }
    case "pulse": {
      const { energy, sleep, stress, symptoms, note, partial } = op;
      next = ops.submitPulse(state, id, { energy, sleep, stress, symptoms, note, partial }, false, today, `p-${id}-${stamp}`);
      break;
    }
    case "message":
      next = ops.sendMessage(
        state,
        id,
        { from: "member", kind: "text", body: op.body, dayOffset: 0, time: "just now", read: false },
        clockLabel(now),
        `m-${stamp}`
      );
      break;
    case "read":
      next = ops.markRead(state, id);
      break;
    case "workout": {
      if (!seed.workouts.some((w) => w.id === op.workoutId)) throw new Missing("That session is not on your plan.");
      // As the session page does: yesterday only when the session really was
      // on her plan yesterday, and the action it belongs to is marked too.
      const on = (day: number) => doc.actions.find((a) => a.dayOffset === day && a.workoutId === op.workoutId);
      const yesterdays = op.day === -1 ? on(-1) : undefined;
      const day = yesterdays ? -1 : 0;
      const linked = yesterdays ?? on(0);
      next = ops.logWorkout(
        state,
        {
          memberId: id,
          workoutId: op.workoutId,
          dayOffset: day,
          completedLevel: op.completedLevel,
          rpe: op.rpe,
          painFlag: op.painFlag,
          feltLike: op.feltLike || undefined,
          provenance: { source: "member_manual", enteredBy: doc.member.name.split(" ")[0], at: today },
        },
        `wl-${stamp}`
      );
      if (linked) next = ops.completeAction(next, linked.id, op.completedLevel, undefined, today);
      break;
    }
    case "onboarding":
      next = ops.completeOnboarding(state, id, op.answers, today, seed.modules);
      break;
    case "wearable":
      next = ops.setWearable(state, id, op.source, op.days, now.toISOString());
      break;
    case "wearable-off":
      next = ops.clearWearable(state, id);
      break;
  }
  return {
    ...doc,
    member: next.members[0],
    actions: next.actions,
    pulses: next.pulses,
    workoutLogs: next.workoutLogs,
    messages: next.messages,
    reports: next.reports,
    foodEntries: next.foodEntries,
  };
}

export async function POST(req: Request) {
  const user = await readSessionToken((await cookies()).get(sessionCookieName)?.value);
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "member") return NextResponse.json({ error: "For members only" }, { status: 403 });
  if (!isConfigured()) return NextResponse.json({ error: "Storage unavailable" }, { status: 503 });

  const parsed = parseMemberOp(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const now = new Date();
  try {
    const saved = await updateMemberDoc(user.sub, (stored) => {
      const doc = stored ?? emptyDoc(user.sub, user.name);
      const current = rollDoc(doc, dateKey(now), seed.modules);
      return apply(current, parsed.op, now);
    });
    return NextResponse.json({ doc: forMember(saved) });
  } catch (err) {
    if (err instanceof Missing) return NextResponse.json({ error: err.message }, { status: 404 });
    console.error("[member/ops] failed", err);
    return NextResponse.json({ error: "Storage unavailable" }, { status: 503 });
  }
}
