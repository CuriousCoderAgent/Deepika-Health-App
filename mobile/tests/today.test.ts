/** What Today shows, held to the website's own rules. */
import test from "node:test";
import assert from "node:assert/strict";
import { actionLine, doneCount, greetingWord, MOODS, todaysActions, todaysPulse, unreadFromDeepika } from "../src/today.ts";
import { MOODS as WEBSITE_MOODS } from "../../lib/dayView.ts";
import type { DailyAction, MemberDoc } from "../src/types.ts";

const action = (over: Partial<DailyAction>): DailyAction => ({
  id: "a",
  memberId: "m1",
  dayOffset: 0,
  moduleId: "mod",
  title: "Protein at lunch",
  why: "",
  minimum: { label: "Protein at one meal", minutes: 0 },
  target: { label: "Protein at two meals", minutes: 0 },
  stretch: { label: "Protein at every meal", minutes: 0 },
  completed: null,
  ...over,
});

const doc = (over: Partial<MemberDoc>): MemberDoc =>
  ({
    member: { id: "m1", name: "Asha Kumar" },
    actions: [],
    pulses: [],
    workoutLogs: [],
    messages: [],
    sessions: [],
    reports: [],
    foodEntries: [],
    ...over,
  }) as unknown as MemberDoc;

test("the greeting follows the clock in her hand, with the website's words", () => {
  assert.equal(greetingWord(2), "Still up");
  assert.equal(greetingWord(5), "Good morning");
  assert.equal(greetingWord(12), "Good afternoon");
  assert.equal(greetingWord(17), "Good evening");
});

test("the moods are the website's, so a check-in reads back the same everywhere", () => {
  assert.equal(MOODS, WEBSITE_MOODS);
});

test("each action says where it stands in words, never as a failure", () => {
  assert.equal(actionLine(action({})), "Minimum: Protein at one meal");
  assert.equal(actionLine(action({ completed: "target" })), "Done · Target: Protein at two meals");
  assert.equal(actionLine(action({ completed: "rest" })), "Not today");
  assert.equal(
    actionLine(action({ workoutId: "w1", minimum: { label: "12 min", minutes: 12 }, target: { label: "25 min", minutes: 25 } })),
    "Minimum 12 min · Target 25 min"
  );
});

test("done at any size counts; not today is neither counted nor held against her", () => {
  assert.equal(doneCount([action({ completed: "minimum" }), action({ completed: "rest" }), action({})]), 1);
});

test("today means today's, and hers", () => {
  const d = doc({
    actions: [action({ id: "t" }), action({ id: "y", dayOffset: -1 }), action({ id: "o", memberId: "m2" })],
    pulses: [{ id: "p", memberId: "m1", dayOffset: -1 } as never],
  });
  assert.deepEqual(todaysActions(d).map((a) => a.id), ["t"]);
  assert.equal(todaysPulse(d), null, "yesterday's check-in is not today's");
});

test("unread means unread words from Deepika; her own messages are not hers to have read", () => {
  const d = doc({
    messages: [
      { id: "1", memberId: "m1", from: "member", read: false },
      { id: "2", memberId: "m1", from: "coach", read: false },
      { id: "3", memberId: "m1", from: "coach", read: true },
    ] as never,
  });
  assert.equal(unreadFromDeepika(d), 1);
});
