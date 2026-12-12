/**
 * In a browser there is no Apple Health or Health Connect to read, so nothing
 * is offered (healthStore.ts is the phone's).
 */
import type { WearableDay, WearableSource } from "../../lib/wearable";

export type HealthRead = { source: WearableSource; days: WearableDay[] };
export const phoneSource: WearableSource | null = null;
export async function readHealthStore(_ask: boolean): Promise<HealthRead | null> {
  return null;
}
export async function openHealthSettings(): Promise<void> {}
