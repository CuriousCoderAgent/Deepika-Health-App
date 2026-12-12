/**
 * What a member's watch or phone recorded, read from Apple Health (iPhone) or
 * Health Connect (Android), and the plain sentences made from it.
 *
 * The phone app reads the health store, sums it into one row per day and sends
 * only those rows (app/api/member/ops, op "wearable"). They are kept on her
 * record as `member.wearable`, for her and Deepika, and nobody else. Turning it
 * off removes them ("wearable-off"). Nothing is ever written back to the health
 * store. Shared by the server, Deepika's console and the phone app
 * (mobile/metro.config.cjs), so all three say exactly the same thing.
 *
 * The rules (docs/decisions/ADR-001-wearable-integration.md):
 *
 * - Rules decide, words follow. Every sentence comes from a threshold in this
 *   file, never from a model, and none of them is a medical claim.
 * - No score, no readiness, no sleep stages. A morning she felt fine must not
 *   be met with a number to fail at, so what leads is a plain trend against
 *   her own usual, and what Deepika sees.
 * - Every value says where it came from ("from Apple Health"), and a line with
 *   too few readings says it is still learning rather than guessing.
 * - The watch never contradicts her: nothing here is compared with what she
 *   reported in a check-in, here or on Deepika's Radar.
 *
 * The thresholds are FitRocks Friends' (lib/recovery-signals.ts on its
 * claude/launch branch): her last 3 days against the 11 before, sleep 15%
 * shorter, resting heart rate 8 or more beats higher, HRV 25% lower.
 *
 * Pure, with no imports, so the phone app can share it.
 */

export type WearableSource = "apple_health" | "health_connect";

/** One day's totals, keyed by the phone's own calendar date. Any may be missing. */
export interface WearableDay {
  /** YYYY-MM-DD on the phone. Sleep belongs to the day she woke up. */
  date: string;
  sleepMinutes?: number;
  /** Beats per minute; the day's middle reading. */
  restingHr?: number;
  /** Milliseconds; the day's middle reading. */
  hrv?: number;
  steps?: number;
  workouts?: number;
  workoutMinutes?: number;
}

export interface WearableData {
  source: WearableSource;
  /** When she first connected it, ISO time. */
  connectedAt: string;
  /** When the phone last sent days, ISO time. */
  syncedAt: string;
  days: WearableDay[];
}

/** How many days are kept: enough for this week, last week and a baseline. */
export const KEEP_DAYS = 28;

export const sourceName = (source: WearableSource): string => (source === "apple_health" ? "Apple Health" : "Health Connect");

/** Readings outside these are a sensor glitch or a typo in someone else's app, and are dropped. */
const LIMITS: Record<Exclude<keyof WearableDay, "date">, [number, number]> = {
  sleepMinutes: [30, 1440],
  restingHr: [25, 220],
  hrv: [1, 400],
  steps: [0, 200_000],
  workouts: [0, 50],
  workoutMinutes: [0, 1440],
};
const FIELDS = Object.keys(LIMITS) as (keyof typeof LIMITS)[];

/* ------------------------------------------------------------------ dates */

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** A calendar date moved by whole days. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The phone's own calendar date for a moment, as YYYY-MM-DD. */
export function localDay(at: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
}

/* ---------------------------------------------------- what may be stored */

/**
 * Untrusted days from the phone, made safe to keep: real dates, numbers in
 * range, one row per date, oldest first, the last KEEP_DAYS only.
 */
export function cleanDays(raw: unknown): { ok: true; days: WearableDay[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length > 60) return { ok: false, error: "days is a list of at most 60." };
  const byDate = new Map<string, WearableDay>();
  for (const item of raw) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) return { ok: false, error: "each day is an object." };
    const row = item as Record<string, unknown>;
    if (!isDate(row.date)) return { ok: false, error: "each day has a date, YYYY-MM-DD." };
    const day: WearableDay = { date: row.date };
    for (const field of FIELDS) {
      const value = row[field];
      if (value === undefined || value === null) continue;
      if (typeof value !== "number" || !Number.isFinite(value)) return { ok: false, error: `${field} is a number.` };
      const [lo, hi] = LIMITS[field];
      if (value < lo || value > hi) continue;
      day[field] = field === "hrv" ? Math.round(value * 10) / 10 : Math.round(value);
    }
    byDate.set(day.date, day);
  }
  const days = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-KEEP_DAYS);
  return { ok: true, days };
}

/** New days over stored ones: the phone's rows win for the dates it sent. */
export function mergeDays(stored: WearableDay[] = [], incoming: WearableDay[]): WearableDay[] {
  const byDate = new Map(stored.map((d) => [d.date, d]));
  for (const day of incoming) byDate.set(day.date, day);
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(-KEEP_DAYS);
}

/* --------------------------------------------------------- the reading */

export type SignalKey = "sleep" | "steps" | "restingHr" | "hrv" | "workouts";
/** Against her own usual. "learning": too few readings to compare yet. */
export type Trend = "usual" | "lower" | "higher" | "learning" | "none";

export interface SignalLine {
  key: SignalKey;
  label: string;
  /** The number, in words: "about 7 h 10 m a night". Empty when there is none. */
  value: string;
  trend: Trend;
  /** One plain sentence about the trend. */
  sentence: string;
}

export interface WearableReading {
  source: WearableSource;
  sourceName: string;
  /** The newest day with anything in it. */
  lastDate: string | null;
  /** Nothing new for more than two days. */
  stale: boolean;
  lines: SignalLine[];
  /** A sentence for when several lines are off together, or the data is old; otherwise null. */
  note: string | null;
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

/** 7 h 10 m, rounded to the nearest five minutes. */
export function hoursAndMinutes(minutes: number): string {
  const rounded = Math.round(minutes / 5) * 5;
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return h ? (m ? `${h} h ${m} m` : `${h} h`) : `${m} m`;
}

/** 6,400 — rounded to the nearest hundred, with a thousands comma, no Intl needed. */
export function roundCount(n: number): string {
  const rounded = n >= 1000 ? Math.round(n / 100) * 100 : Math.round(n);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** A short date for a sentence: "9 Dec". */
export function shortDate(date: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [, m, d] = date.split("-").map(Number);
  return `${d} ${months[m - 1]}`;
}

/** How each line is worked out, for the member and for Deepika, in plain words. */
export const WEARABLE_RULES = [
  "Your last 3 days are compared with the 11 days before, so it's always you against your own usual.",
  "Sleep counts as shorter when it is 15% below your usual, resting heart rate as higher when it is 8 or more beats above, and HRV as lower when it is 25% below.",
  "Steps and workouts are this week against the week before.",
  "Nothing is guessed: a line with too few readings says it is still learning.",
  "These are trends from your own watch or phone, not a diagnosis and not medical advice.",
] as const;

/**
 * Her days, read into one line per signal against her own usual. `today` is
 * the calendar date to read up to: the phone's own on her phone, India time in
 * Deepika's console. Null when there is nothing to read.
 */
export function readWearable(data: WearableData | null | undefined, today: string): WearableReading | null {
  if (!data || !Array.isArray(data.days) || !isDate(today)) return null;
  const days = data.days.filter((d) => isDate(d.date) && d.date <= today);
  const name = sourceName(data.source);
  const inRange = (from: number, to: number) => {
    const lo = addDays(today, -from);
    const hi = addDays(today, -to);
    return days.filter((d) => d.date >= lo && d.date <= hi);
  };
  const values = (rows: WearableDay[], field: keyof typeof LIMITS) =>
    rows.map((d) => d[field]).filter((v): v is number => typeof v === "number");

  const week = inRange(6, 0);
  const weekBefore = inRange(13, 7);
  const recent = inRange(2, 0);
  const baseline = inRange(13, 3);

  /** Last 3 days against the 11 before, as the rules above say. */
  const compare = (field: "sleepMinutes" | "restingHr" | "hrv", off: (now: number, usual: number) => Trend): Trend => {
    const now = values(recent, field);
    const usual = values(baseline, field);
    if (now.length < 2 || usual.length < 4) return "learning";
    return off(median(now), median(usual));
  };

  const lines: SignalLine[] = [];

  const sleep = values(week, "sleepMinutes");
  if (sleep.length) {
    const trend = compare("sleepMinutes", (now, usual) => (now <= usual * 0.85 ? "lower" : "usual"));
    lines.push({
      key: "sleep",
      label: "Sleep",
      value: `about ${hoursAndMinutes(mean(sleep))} a night`,
      trend,
      sentence:
        trend === "lower"
          ? "Shorter than your usual these last few nights."
          : trend === "usual"
            ? "Close to your usual."
            : "Your usual takes about a week of nights to learn.",
    });
  }

  const steps = values(week, "steps");
  if (steps.length) {
    const before = values(weekBefore, "steps");
    const now = mean(steps);
    const then = before.length >= 4 && steps.length >= 4 ? mean(before) : null;
    const trend: Trend = then === null ? "learning" : now >= then * 1.2 ? "higher" : now <= then * 0.8 ? "lower" : "usual";
    lines.push({
      key: "steps",
      label: "Steps",
      value: `about ${roundCount(now)} a day`,
      trend,
      sentence:
        trend === "higher"
          ? "More than the week before."
          : trend === "lower"
            ? "Fewer than the week before."
            : trend === "usual"
              ? "About the same as the week before."
              : "Next week, this compares with this one.",
    });
  }

  const resting = values(week, "restingHr");
  if (resting.length) {
    const trend = compare("restingHr", (now, usual) => (now >= usual + 8 ? "higher" : "usual"));
    lines.push({
      key: "restingHr",
      label: "Resting heart rate",
      value: `around ${Math.round(median(resting))} beats a minute`,
      trend,
      sentence:
        trend === "higher"
          ? "A little higher than your usual these last few days."
          : trend === "usual"
            ? "Steady, close to your usual."
            : "Your usual takes about a week of readings to learn.",
    });
  }

  const hrv = values(week, "hrv");
  if (hrv.length) {
    const trend = compare("hrv", (now, usual) => (now <= usual * 0.75 ? "lower" : "usual"));
    lines.push({
      key: "hrv",
      label: "Heart rate variability (HRV)",
      value: `around ${Math.round(median(hrv))} ms`,
      trend,
      sentence:
        trend === "lower"
          ? "Lower than your usual these last few days."
          : trend === "usual"
            ? "Close to your usual."
            : "Your usual takes about a week of readings to learn.",
    });
  }

  const sessions = values(week, "workouts");
  const minutes = values(week, "workoutMinutes");
  if (sessions.length || minutes.length) {
    const count = sessions.reduce((a, b) => a + b, 0);
    const total = minutes.reduce((a, b) => a + b, 0);
    lines.push({
      key: "workouts",
      label: "Workouts",
      value: count ? `${count} this week${total ? `, ${hoursAndMinutes(total)} in all` : ""}` : "",
      trend: "usual",
      sentence: count ? `${count === 1 ? "One workout" : `${count} workouts`} recorded in the last 7 days.` : "None recorded in the last 7 days.",
    });
  }

  const withData = days.filter((d) => FIELDS.some((f) => typeof d[f] === "number"));
  const lastDate = withData.length ? withData[withData.length - 1].date : null;
  const stale = lastDate === null || lastDate < addDays(today, -2);
  if (!lines.length && !lastDate) return { source: data.source, sourceName: name, lastDate, stale: true, lines, note: `Nothing has come through from ${name} yet.` };

  const off = lines.filter((l) => (l.key === "sleep" || l.key === "restingHr" || l.key === "hrv") && (l.trend === "lower" || l.trend === "higher")).length;
  const note = stale
    ? `Nothing new from ${name} since ${lastDate ? shortDate(lastDate) : "it was connected"}.`
    : off >= 2
      ? "A couple of these are off your usual this week. Bodies have weeks like that, and the smallest version of today still counts in full."
      : null;

  return { source: data.source, sourceName: name, lastDate, stale, lines, note };
}
