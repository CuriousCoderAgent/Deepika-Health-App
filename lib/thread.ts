/**
 * A member's conversation with Deepika, oldest first: the order the website's
 * Coach tab and the phone app both show it in.
 *
 * The order comes from the day and the clock time on each message, never from
 * where a message sits in the list. A new message goes on the front of the
 * list (lib/memberOps.ts) while the seeded ones are written oldest first, so
 * list order put two messages from the same day the wrong way round.
 */
import type { Message } from "./types";

/** "7:12 pm" as minutes after midnight. Anything else sorts last in its day. */
export function clockMinutes(label: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(label.trim());
  if (!m) return 24 * 60;
  return ((Number(m[1]) % 12) + (m[3].toLowerCase() === "pm" ? 12 : 0)) * 60 + Number(m[2]);
}

export function thread(messages: Message[], memberId: string): Message[] {
  return messages
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => x.memberId === memberId)
    .sort(
      (a, b) =>
        a.x.dayOffset - b.x.dayOffset ||
        clockMinutes(a.x.time) - clockMinutes(b.x.time) ||
        // The same minute: the one further along the list was there first.
        b.i - a.i
    )
    .map(({ x }) => x);
}

/** What Deepika (or the app) has sent that the member has not seen yet. */
export const unreadFromCoach = (messages: Message[], memberId: string) =>
  messages.filter((m) => m.memberId === memberId && m.from !== "member" && !m.read).length;
