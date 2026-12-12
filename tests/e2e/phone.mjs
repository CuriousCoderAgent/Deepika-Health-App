/**
 * The server as the phone app uses it (docs/decisions/ADR-002-native-apps.md).
 *
 * The phone is not a browser, so there is no browser here: plain requests,
 * with a cookie jar the way a phone's own networking keeps one, sending each
 * change to /api/member/ops instead of saving a whole document. What is
 * checked is what was saved and what comes back: the same rules as the
 * website, the day rolled forward on the server, Deepika's private notes kept
 * out, and no change lost when several arrive at once.
 */
import { aDayPasses, check, note } from "./harness.mjs";

/** The cookies a phone would keep between requests. */
function jar() {
  const cookies = new Map();
  return {
    take(res) {
      for (const line of res.headers.getSetCookie?.() ?? []) {
        const pair = line.split(";")[0];
        const at = pair.indexOf("=");
        const name = pair.slice(0, at).trim();
        const value = pair.slice(at + 1);
        if (value) cookies.set(name, value);
        else cookies.delete(name);
      }
    },
    header: () => [...cookies].map(([name, value]) => `${name}=${value}`).join("; "),
  };
}

export default async function phone({ base, db, coachPassword, today }) {
  const me = jar();
  const call = async (method, path, body, who = me) => {
    const res = await fetch(base + path, {
      method,
      headers: { "content-type": "application/json", cookie: who.header() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    who.take(res);
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };
  const op = (body, who) => call("POST", "/api/member/ops", body, who);

  const signedOut = await op({ op: "read" }, jar());
  check("PH1  a change from someone who is not signed in is refused", signedOut.status === 401, `status ${signedOut.status}`);

  const username = `phone${String(Date.now()).slice(-6)}`;
  const made = await call("POST", "/api/auth/signup", { username, password: "kept-on-the-phone", name: "Meera Phone" });
  check(
    "PH2  an account made from the phone comes back with a session the phone keeps",
    made.status === 200 && /dw_session=/.test(me.header()),
    `status ${made.status} ${JSON.stringify(made.json)}`
  );

  const badInput = await op({ op: "pulse", energy: 9, sleep: 3, stress: 3, symptoms: [] });
  check("PH3  a change that makes no sense is refused with the reason", badInput.status === 400 && /energy/.test(badInput.json.error ?? ""), JSON.stringify(badInput.json));

  const onboarded = await op({
    op: "onboarding",
    answers: {
      age: 44,
      gender: "woman",
      lifeStage: "My cycle has become irregular",
      goals: ["Stop feeling wiped out by the afternoon"],
      wontDo: "",
      constraints: [],
      checkInPreference: "evening",
      consent: { health: true, reports: false },
    },
  });
  const firstDoc = onboarded.json.doc;
  const todays = (firstDoc?.actions ?? []).filter((a) => a.dayOffset === 0);
  check(
    "PH4  finishing first-run from the phone starts the plan, with today's actions on it",
    onboarded.status === 200 && firstDoc?.member?.onboardedAt === today && todays.length >= 1 && todays.length <= 3,
    `status ${onboarded.status}, ${todays.length} actions today`
  );

  const plain = todays.find((a) => !a.workoutId) ?? todays[0];
  const done = await op({ op: "action", id: plain?.id, level: "minimum" });
  const doneAction = done.json.doc?.actions.find((a) => a.id === plain?.id);
  check(
    "PH5  an action done at its minimum is saved as done, by her",
    doneAction?.completed === "minimum" && doneAction?.provenance?.source === "member_manual",
    JSON.stringify(doneAction?.completed)
  );
  const undone = await op({ op: "action", id: plain?.id, level: null });
  check("PH6  Undo puts it back to untouched", undone.json.doc?.actions.find((a) => a.id === plain?.id)?.completed === null);
  const notHers = await op({ op: "action", id: "no-such-action", level: "target" });
  check("PH7  an action that is not on her plan is answered as not found", notHers.status === 404, `status ${notHers.status}`);

  await op({ op: "pulse", energy: 2, sleep: 0, stress: 3, symptoms: [], partial: true });
  const second = await op({ op: "pulse", energy: 4, sleep: 3, stress: 4, symptoms: ["Hot flushes"], note: "Better after lunch" });
  const pulsesToday = (second.json.doc?.pulses ?? []).filter((p) => p.dayOffset === 0);
  check(
    "PH8  a second check-in the same day replaces the first, as on the website",
    pulsesToday.length === 1 && pulsesToday[0].energy === 4 && pulsesToday[0].symptoms[0] === "Hot flushes",
    JSON.stringify(pulsesToday.map((p) => p.energy))
  );

  await op({ op: "message", body: "Can we move Thursday's call?" });
  const opened = await op({ op: "read" });
  const mine = (opened.json.doc?.messages ?? []).find((m) => m.from === "member");
  check(
    "PH9  opening the Coach tab leaves her own message waiting for Deepika",
    mine?.body === "Can we move Thursday's call?" && mine?.read === false,
    JSON.stringify(mine)
  );

  // Deepika's private notes are in the same stored document; the phone must never receive them.
  const stored = await db.memberDoc(username);
  stored.member.notes = [{ id: "note-private", at: today, text: "Private to Deepika" }];
  await db.setMemberDoc(username, stored);
  const read = await call("GET", "/api/state");
  const afterChange = await op({ op: "read" });
  check(
    "PH10 Deepika's private notes never reach the phone, and a change from the phone keeps them",
    read.json.doc && !("notes" in read.json.doc.member) && !("notes" in afterChange.json.doc.member) &&
      (await db.memberDoc(username)).member.notes?.[0]?.text === "Private to Deepika"
  );

  // Six changes at once, as a phone on a flaky connection might send them.
  await Promise.all([1, 2, 3, 4, 5, 6].map((n) => op({ op: "message", body: `At once ${n}` })));
  const all = (await db.memberDoc(username)).messages.filter((m) => m.body.startsWith("At once"));
  check("PH11 six changes arriving together are all kept", all.length === 6, `${all.length} of 6`);

  // A day passes: the server, not the phone, moves the record on.
  await aDayPasses(db, username, today);
  const nextDay = await call("GET", "/api/state");
  const pulses = nextDay.json.doc?.pulses ?? [];
  const freshToday = (nextDay.json.doc?.actions ?? []).filter((a) => a.dayOffset === 0);
  check(
    "PH12 the next day, the server hands the phone a record already moved on: yesterday's check-in is yesterday's",
    pulses.length === 1 && pulses[0].dayOffset === -1 && freshToday.length >= 1,
    `pulses at ${JSON.stringify(pulses.map((p) => p.dayOffset))}, ${freshToday.length} actions today`
  );

  const session = freshToday.find((a) => a.workoutId);
  if (session) {
    const logged = await op({ op: "workout", workoutId: session.workoutId, completedLevel: "target", rpe: 6, painFlag: false });
    const log = (logged.json.doc?.workoutLogs ?? []).find((l) => l.workoutId === session.workoutId && l.dayOffset === 0);
    const linked = logged.json.doc?.actions.find((a) => a.id === session.id);
    check(
      "PH13 a session logged from the phone is one record for today, and marks its action done",
      log?.rpe === 6 && linked?.completed === "target",
      JSON.stringify({ rpe: log?.rpe, completed: linked?.completed })
    );
  } else {
    note("PH13 skipped: no session on today's plan, which only has strength on Tuesday and Friday.");
  }

  const coach = jar();
  await call("POST", "/api/auth/login", { username: "deepika", password: coachPassword }, coach);
  const fromCoach = await op({ op: "read" }, coach);
  check("PH14 Deepika's session cannot use the member's change address", fromCoach.status === 403, `status ${fromCoach.status}`);

  // ------------------------------------------- Apple Health, from the phone
  // Daily totals only (lib/wearable.ts), written only by the phone's own
  // change; a whole-record save from the website or the console never
  // overwrites them with an older copy; turning it off removes them.
  const day = (back) => new Date(Date.parse(`${today}T00:00:00Z`) - back * 86_400_000).toISOString().slice(0, 10);
  const days = Array.from({ length: 14 }, (_, i) => ({ date: day(13 - i), sleepMinutes: 420, steps: 6000 + i * 10, restingHr: 62, hrv: 44 }));
  const sent = await op({ op: "wearable", source: "apple_health", days });
  const kept = (await db.memberDoc(username)).member.wearable;
  check(
    "PH15 days from Apple Health are kept on her record as one total a day, sent back to the phone, and nothing else is",
    sent.status === 200 && kept?.source === "apple_health" && kept.days.length === 14 && sent.json.doc?.member.wearable?.days.length === 14 &&
      Object.keys(kept.days[0]).sort().join() === "date,hrv,restingHr,sleepMinutes,steps",
    JSON.stringify({ status: sent.status, days: kept?.days?.length, first: kept?.days?.[0] })
  );
  const junk = await op({ op: "wearable", source: "apple_health", days: [{ date: "2026-13-40", steps: 10 }] });
  const notOurs = await op({ op: "wearable", source: "some-band", days });
  check("PH16 days that make no sense, or from a source it does not read, are refused with the reason", junk.status === 400 && notOurs.status === 400 && /wearable/.test(junk.json.error ?? ""), JSON.stringify([junk.json, notOurs.json]));

  const site = await call("GET", "/api/state");
  const olderCopy = { ...site.json.doc, member: { ...site.json.doc.member, wearable: { ...kept, days: kept.days.slice(0, 2) } } };
  const sitePut = await call("PUT", "/api/state", { doc: olderCopy });
  const afterSite = (await db.memberDoc(username)).member.wearable;
  const seen = await call("GET", "/api/state", undefined, coach);
  const hers = seen.json.docs?.find((d) => d.member.id === username);
  const coachPut = await call("PUT", "/api/state", { docs: [{ ...hers, member: { ...hers.member, wearable: undefined } }] }, coach);
  const afterCoach = (await db.memberDoc(username)).member.wearable;
  check(
    "PH17 Deepika reads them; a save from the website or her console with an older copy, or none, leaves the phone's days as they are",
    sitePut.status === 200 && afterSite?.days.length === 14 && hers?.member.wearable?.days.length === 14 && coachPut.status === 200 && afterCoach?.days.length === 14,
    JSON.stringify({ site: afterSite?.days.length, seen: hers?.member.wearable?.days.length, coach: afterCoach?.days.length })
  );

  const off = await op({ op: "wearable-off" });
  check("PH18 turned off on the phone, everything kept from Apple Health is gone", off.status === 200 && (await db.memberDoc(username)).member.wearable === undefined, `status ${off.status}`);
}
