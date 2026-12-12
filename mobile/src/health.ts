/**
 * Connecting Apple Health (or Health Connect), keeping it fresh, and turning it
 * off. Optional and read-only: the app works fully without it, nothing is read
 * until she taps Connect, and nothing is ever written to the health store.
 *
 * What is read goes to the server as daily totals only (lib/wearable.ts), where
 * it is hers and Deepika's. Turning it off here also removes what the server
 * kept; stopping the phone's own permission is in the phone's settings.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sourceName, type WearableSource } from "../../lib/wearable";
import { phoneSource, readHealthStore } from "./healthStore";
import type { Change } from "./types";

const KEY = "project-you:wearable";
/** A quiet refresh at most every half hour, when the app comes to the front. */
const QUIET_EVERY_MS = 30 * 60_000;
/** "Not now" on Today hides the offer for this long. */
const HIDE_MS = 30 * 86_400_000;

type Local = { on: boolean; lastSync?: number; hiddenUntil?: number };

async function local(): Promise<Local> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? ({ on: false, ...JSON.parse(raw) } as Local) : { on: false };
  } catch {
    return { on: false };
  }
}
async function save(next: Local) {
  await AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
}

/** This phone's health store by name — "Apple Health" on an iPhone — or null where there is none. */
export const storeName: string | null = phoneSource ? sourceName(phoneSource) : null;
export const storeSource: WearableSource | null = phoneSource;

/** What she agrees to before the system's own permission screen. */
export const HEALTH_CONSENT = storeName
  ? `Project You reads your sleep, resting heart rate, heart rate variability (HRV), steps and workouts from ${storeName}, for the last four weeks and then as they come in. It keeps one total a day, which only you and Deepika can see, to show how your week is going. It never writes anything to ${storeName}. You choose which of these to allow, and you can turn it off at any time.`
  : "";

type Send = (c: Change, quiet?: boolean) => Promise<boolean>;

/** She tapped Connect: ask the phone, read, send. Throws a plain sentence if it can't. */
export async function connectHealth(send: Send): Promise<void> {
  const read = await readHealthStore(true);
  if (!read) throw new Error("There's no health store on this device to read.");
  if (!(await send({ op: "wearable", source: read.source, days: read.days }))) throw new Error("It was read, but couldn't be saved. Try again in a moment.");
  await save({ ...(await local()), on: true, lastSync: Date.now() });
}

/** On opening the app: refresh quietly if she connected it. Never asks, never complains. */
export async function syncHealthQuietly(send: Send, force = false): Promise<boolean> {
  const state = await local();
  if (!state.on || !phoneSource) return false;
  if (!force && state.lastSync && Date.now() - state.lastSync < QUIET_EVERY_MS) return false;
  try {
    const read = await readHealthStore(false);
    if (!read) return false;
    const ok = await send({ op: "wearable", source: read.source, days: read.days }, true);
    if (ok) await save({ ...state, lastSync: Date.now() });
    return ok;
  } catch {
    return false;
  }
}

/** She turned it off: nothing more is read, and what the server kept is removed. */
export async function disconnectHealth(send: Send): Promise<boolean> {
  const ok = await send({ op: "wearable-off" });
  if (ok) await save({ ...(await local()), on: false, lastSync: undefined });
  return ok;
}

/** Whether to offer it on Today: a phone with a health store, not connected, not put off. */
export async function offerOnToday(connected: boolean): Promise<boolean> {
  if (!phoneSource || connected) return false;
  const state = await local();
  return !(state.hiddenUntil && state.hiddenUntil > Date.now());
}

export async function notNow(): Promise<void> {
  await save({ ...(await local()), hiddenUntil: Date.now() + HIDE_MS });
}
