"use client";

/**
 * On Deepika's member page: what a member shares from Apple Health or Health
 * Connect, read with the same rules and thresholds as the phone shows them
 * (lib/wearable.ts). Context for her coaching, never a check on what the
 * member reports: nothing here is compared with a check-in, and no Radar rule
 * reads it (ADR-001). Marked as device data, as every value from a device is.
 */
import type { Member } from "@/lib/types";
import { dateKey } from "@/lib/calendar";
import { pronouns } from "@/lib/display";
import { readWearable, shortDate, WEARABLE_RULES, type Trend } from "@/lib/wearable";
import { ProvenanceChip } from "./ui";

/** The phone's sentences speak to the member; here the same trend, in neutral words. */
const TREND_WORDS: Record<Trend, string> = {
  usual: "In the usual range",
  lower: "Lower than usual",
  higher: "Higher than usual",
  learning: "Still learning the usual",
  none: "",
};
const SLEEP_WORDS: Partial<Record<Trend, string>> = { lower: "Shorter than usual" };
const STEP_WORDS: Partial<Record<Trend, string>> = {
  usual: "About the same as the week before",
  lower: "Fewer than the week before",
  higher: "More than the week before",
  learning: "Compares with last week from next week",
};

export default function FromHealth({ member }: { member: Member }) {
  const data = member.wearable;
  const reading = readWearable(data, dateKey());
  if (!data || !reading) return null;
  const they = pronouns(member);
  const words = (key: string, trend: Trend) =>
    key === "workouts" ? "" : (key === "sleep" ? SLEEP_WORDS[trend] : key === "steps" ? STEP_WORDS[trend] : undefined) ?? TREND_WORDS[trend];
  const off = reading.lines.filter((l) => (l.key === "sleep" || l.key === "restingHr" || l.key === "hrv") && (l.trend === "lower" || l.trend === "higher")).length;
  const synced = data.syncedAt.slice(0, 10);

  return (
    <div className="card p-5 md:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="label">
          From {reading.sourceName} <ProvenanceChip p={{ source: "wearable", enteredBy: reading.sourceName, at: synced }} />
        </p>
        <p className="text-[13px] text-ink-soft">
          {reading.stale ? reading.note : `Last read ${shortDate(synced)}`}
        </p>
      </div>
      {reading.lines.length === 0 ? (
        <p className="mt-3 text-[14px] text-ink-soft">Connected, with nothing read yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-ink-line">
          {reading.lines.map((l) => (
            <li key={l.key} className="grid gap-x-4 gap-y-0.5 py-2 text-[14px] sm:grid-cols-[11rem_1fr]">
              <span className="font-medium text-ink">{l.label}</span>
              <span>
                <span className="block text-ink">{l.value || "None recorded this week"}</span>
                {words(l.key, l.trend) && <span className="block text-[13px] text-ink-soft">{words(l.key, l.trend)}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {off >= 2 && !reading.stale && (
        <p className="mt-2 text-[13px] text-ink-soft">
          Two or more of these are off {they.possessive} usual this week. {they.Subject} see{they.s} the same lines, with a
          reminder that the smallest version of the day still counts.
        </p>
      )}
      <details className="mt-2 text-[12px] text-ink-faint">
        <summary className="cursor-pointer">How these are worked out</summary>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {WEARABLE_RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </details>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
        Shared from {they.possessive} own {reading.sourceName}, read-only. Only {they.subject} and you can see it.
        Context, not a check: nothing here is compared with {they.possessive} check-ins, and no Radar rule reads it.
      </p>
    </div>
  );
}
