/**
 * Today, the screen that matters most: how she is, and the few things worth
 * doing today, each in three sizes. A decision screen, not a dashboard.
 *
 * Every change goes to the server, which applies it with the website's own
 * rules and answers with the record after it (src/api.ts).
 */
import { useCallback, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, TextInput, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Check, Frown, Meh, Moon, Smile, type LucideIcon } from "lucide-react-native";
import { dateKey, longDate } from "../../../lib/calendar";
import { color, font, size, TAP } from "../theme";
import type { Change, DailyAction, EffortLevel, MemberDoc } from "../types";
import { Button, Card, Sheet, Toast, Txt, type ToastNote } from "../ui";
import { HealthToday } from "./Health";
import {
  actionLine,
  doneCount,
  firstName,
  greetingWord,
  isSession,
  LEVELS,
  levelName,
  MOODS,
  moodOf,
  todaysActions,
  todaysPulse,
} from "../today";

const MOOD_LOOK: Record<string, { icon: LucideIcon; bg: string; fg: string }> = {
  good: { icon: Smile, bg: color.effortTint, fg: color.stretch },
  okay: { icon: Meh, bg: color.sunk, fg: color.inkSoft },
  tired: { icon: Moon, bg: color.calmTint, fg: color.calm },
  stressed: { icon: Frown, bg: color.attentionTint, fg: color.attention },
};

const LEVEL_BAR: Record<EffortLevel, string> = { minimum: color.min, target: color.target, stretch: color.stretch };

type Props = {
  doc: MemberDoc;
  change: (c: Change) => Promise<boolean>;
  refresh: () => Promise<void>;
};

export function Today({ doc, change, refresh }: Props) {
  const [open, setOpen] = useState<DailyAction | null>(null);
  const [toast, setToast] = useState<ToastNote>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [changingMood, setChangingMood] = useState(false);

  const actions = todaysActions(doc);
  const pulse = todaysPulse(doc);
  const mood = pulse ? moodOf(pulse) : null;
  const clearToast = useCallback(() => setToast(null), []);

  const tapMood = async (m: (typeof MOODS)[number]) => {
    const ok = await change({
      op: "pulse",
      energy: m.energy,
      stress: m.stress,
      // A mood says nothing about how she slept: sleep stays unrated (lib/types.ts).
      sleep: pulse?.sleep ?? 0,
      symptoms: pulse?.symptoms ?? [],
      note: pulse?.note,
      partial: !pulse?.sleep,
    });
    if (ok) {
      void Haptics.selectionAsync();
      setChangingMood(false);
      setToast({ text: "Checked in" });
    }
  };

  const mark = async (a: DailyAction, level: EffortLevel | "rest" | null, word: string) => {
    const before = a.completed;
    const ok = await change({ op: "action", id: a.id, level });
    if (!ok) return;
    setOpen(null);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setToast({ text: word, undo: () => void change({ op: "action", id: a.id, level: before }) });
  };

  const logSession = async (a: DailyAction, level: EffortLevel, rpe: number, painFlag: boolean, felt: string) => {
    const ok = await change({
      op: "workout",
      workoutId: a.workoutId!,
      completedLevel: level,
      rpe,
      painFlag,
      feltLike: felt.trim() || undefined,
    });
    if (!ok) return;
    setOpen(null);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // The website's words (app/member/workout/[id]); the console raises a pain flag first (lib/radar.ts, R12).
    setToast({ text: painFlag ? "Logged. Deepika will see what hurt before anything else today." : "Logged" });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={styles.page}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await refresh();
              setRefreshing(false);
            }}
          />
        }
      >
        <Txt variant="display" accessibilityRole="header">
          {greetingWord(new Date().getHours())}, {firstName(doc)}.
        </Txt>
        <Txt variant="small" style={{ marginTop: 4 }}>
          {longDate(dateKey())}
        </Txt>

        <Card style={{ marginTop: 20 }}>
          {mood && !changingMood ? (
            <View style={styles.row}>
              <Txt style={{ flex: 1 }}>
                Checked in: <Txt style={{ fontFamily: font.semibold }}>{mood.label}</Txt>
              </Txt>
              <Button kind="plain" label="Change" onPress={() => setChangingMood(true)} />
            </View>
          ) : (
            <>
              <Txt variant="title">How are you feeling?</Txt>
              <View style={styles.moods}>
                {MOODS.map((m) => {
                  const look = MOOD_LOOK[m.key];
                  const Icon = look.icon;
                  return (
                    <Pressable
                      key={m.key}
                      testID={`mood-${m.key}`}
                      accessibilityRole="button"
                      accessibilityLabel={m.label}
                      onPress={() => tapMood(m)}
                      style={styles.mood}
                    >
                      <View style={[styles.moodDot, { backgroundColor: look.bg }]}>
                        <Icon size={26} color={look.fg} strokeWidth={1.7} />
                      </View>
                      <Txt variant="small" style={{ marginTop: 6 }}>
                        {m.label}
                      </Txt>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </Card>

        <View style={[styles.row, { marginTop: 28, marginBottom: 10 }]}>
          <Txt variant="label" style={{ flex: 1 }}>
            Your focus today
          </Txt>
          {actions.length > 0 && (
            <Txt variant="label" style={{ textTransform: "none", letterSpacing: 1 }}>
              {doneCount(actions)} of {actions.length}
            </Txt>
          )}
        </View>

        {actions.length === 0 ? (
          <Card>
            <Txt style={{ color: color.inkSoft }}>Nothing is planned for today. Rest counts too.</Txt>
          </Card>
        ) : (
          actions.map((a) => (
            <Pressable
              key={a.id}
              testID={`action-${a.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${a.title}. ${actionLine(a)}`}
              onPress={() => setOpen(a)}
              style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
            >
              <Ring action={a} />
              <View style={{ flex: 1 }}>
                <Txt style={{ fontFamily: font.semibold, fontSize: 19, lineHeight: 25 }}>{a.title}</Txt>
                <Txt variant="small" style={{ fontSize: 15, marginTop: 2 }}>
                  {actionLine(a)}
                </Txt>
              </View>
            </Pressable>
          ))
        )}

        {/* From Apple Health, if she connected it; a quiet offer if not (Health.tsx). */}
        <HealthToday doc={doc} change={change} />
      </ScrollView>

      {open && !isSession(open) && (
        <SizesSheet action={open} onClose={() => setOpen(null)} onMark={mark} />
      )}
      {open && isSession(open) && (
        <SessionSheet action={open} onClose={() => setOpen(null)} onLog={logSession} />
      )}
      <Toast note={toast} onDone={clearToast} />
    </View>
  );
}

/** The circle beside an action: empty, done at a size, or set aside for today. */
function Ring({ action }: { action: DailyAction }) {
  const c = action.completed;
  if (c && c !== "rest") {
    return (
      <View style={[styles.ring, { backgroundColor: LEVEL_BAR[c], borderColor: LEVEL_BAR[c] }]}>
        <Check size={20} color="#fff" strokeWidth={2.6} />
      </View>
    );
  }
  return <View style={[styles.ring, c === "rest" && { borderColor: color.rest, backgroundColor: color.restTint }]} />;
}

function SizesSheet({
  action,
  onClose,
  onMark,
}: {
  action: DailyAction;
  onClose: () => void;
  onMark: (a: DailyAction, level: EffortLevel | "rest" | null, word: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const go = async (level: EffortLevel | "rest" | null, word: string) => {
    setBusy(String(level));
    await onMark(action, level, word);
    setBusy(null);
  };
  return (
    <Sheet visible onClose={onClose} title={action.title}>
      <Txt variant="label" style={{ marginBottom: 10 }}>
        How much of it did you do?
      </Txt>
      {LEVELS.map((l) => (
        <Pressable
          key={l}
          testID={`size-${l}`}
          accessibilityRole="button"
          accessibilityLabel={`${levelName[l]}: ${action[l].label}`}
          disabled={busy !== null}
          onPress={() => go(l, "Recorded")}
          style={({ pressed }) => [styles.size, (pressed || action.completed === l) && styles.sizeOn]}
        >
          <View style={[styles.sizeBar, { backgroundColor: LEVEL_BAR[l] }]} />
          <View style={{ flex: 1 }}>
            <Txt style={{ fontFamily: font.semibold }}>{levelName[l]}</Txt>
            <Txt style={{ color: color.inkSoft }}>{action[l].label}</Txt>
          </View>
        </Pressable>
      ))}
      <Txt variant="small" style={{ marginTop: 6 }}>
        All three count. The minimum is the version made for days like the hard ones.
      </Txt>
      <View style={styles.sheetFoot}>
        {action.completed ? (
          <Button kind="plain" label="Mark as not done" onPress={() => go(null, "Back to not done")} />
        ) : (
          <Button kind="plain" label="Not today" onPress={() => go("rest", "Set aside for today")} />
        )}
      </View>
    </Sheet>
  );
}

function SessionSheet({
  action,
  onClose,
  onLog,
}: {
  action: DailyAction;
  onClose: () => void;
  onLog: (a: DailyAction, level: EffortLevel, rpe: number, pain: boolean, felt: string) => Promise<void>;
}) {
  const [level, setLevel] = useState<EffortLevel>(action.completed && action.completed !== "rest" ? action.completed : "minimum");
  const [rpe, setRpe] = useState(6);
  const [pain, setPain] = useState(false);
  const [felt, setFelt] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Sheet visible onClose={onClose} title={action.title}>
      <ScrollView style={{ maxHeight: 560 }} keyboardShouldPersistTaps="handled">
        <Txt variant="label" style={{ marginBottom: 10 }}>
          Which did you do?
        </Txt>
        {LEVELS.map((l) => (
          <Pressable
            key={l}
            accessibilityRole="radio"
            accessibilityState={{ selected: level === l }}
            accessibilityLabel={`${levelName[l]}: ${action[l].label}`}
            onPress={() => setLevel(l)}
            style={[styles.size, level === l && styles.sizeOn]}
          >
            <View style={[styles.sizeBar, { backgroundColor: LEVEL_BAR[l] }]} />
            <View style={{ flex: 1 }}>
              <Txt style={{ fontFamily: font.semibold }}>{levelName[l]}</Txt>
              <Txt style={{ color: color.inkSoft }}>{action[l].label}</Txt>
            </View>
          </Pressable>
        ))}

        <View style={[styles.row, { marginTop: 14 }]}>
          <Txt style={{ flex: 1, fontFamily: font.semibold }}>How hard did it feel?</Txt>
          <Txt variant="small">{rpe} / 10</Txt>
        </View>
        <View style={styles.scale} accessibilityRole="radiogroup" accessibilityLabel="How hard it felt, 1 to 10">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityLabel={String(n)}
              accessibilityState={{ selected: rpe === n }}
              onPress={() => setRpe(n)}
              style={[styles.step, rpe === n && { backgroundColor: color.ink }]}
            >
              <Txt style={[{ fontSize: 15 }, rpe === n && { color: "#fff" }]}>{n}</Txt>
            </Pressable>
          ))}
        </View>
        <View style={styles.row}>
          <Txt variant="small" style={{ flex: 1 }}>
            Easy
          </Txt>
          <Txt variant="small">Could not do one more</Txt>
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: pain }}
          onPress={() => setPain((p) => !p)}
          style={[styles.pain, pain && { backgroundColor: color.attentionTint, borderColor: color.attention }]}
        >
          <Txt style={{ flex: 1 }}>Something hurt — not just hard, actually hurt</Txt>
          <View style={[styles.box, pain && { backgroundColor: color.attention, borderColor: color.attention }]}>
            {pain && <Check size={16} color="#fff" strokeWidth={3} />}
          </View>
        </Pressable>
        {pain && (
          <Txt variant="small" style={{ marginTop: 8 }}>
            Deepika will see this before anything else today. Do not do the next session until she has replied.
          </Txt>
        )}

        <TextInput
          value={felt}
          onChangeText={setFelt}
          placeholder="Anything you want to say about it? (optional)"
          placeholderTextColor={color.inkFaint}
          multiline
          maxLength={200}
          maxFontSizeMultiplier={1.6}
          style={styles.note}
        />
        <View style={{ height: 14 }} />
        <Button
          label="Save"
          busy={busy}
          onPress={async () => {
            setBusy(true);
            await onLog(action, level, rpe, pain, felt);
            setBusy(false);
          }}
        />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140 },
  row: { flexDirection: "row", alignItems: "center" },
  moods: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  mood: { alignItems: "center", minWidth: TAP + 20, paddingVertical: 4 },
  moodDot: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: color.card,
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 10,
    minHeight: TAP + 30,
  },
  ring: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "#B5BDC5",
    alignItems: "center",
    justifyContent: "center",
  },
  size: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#F4F3EF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 10,
    minHeight: TAP + 24,
    borderWidth: 1,
    borderColor: "transparent",
  },
  sizeOn: { borderColor: color.stretch, backgroundColor: color.effortTint },
  sizeBar: { width: 6, alignSelf: "stretch", borderRadius: 3 },
  sheetFoot: { marginTop: 8, alignItems: "flex-start", borderTopWidth: 1, borderTopColor: color.line, paddingTop: 4 },
  scale: { flexDirection: "row", justifyContent: "space-between", marginTop: 10, marginBottom: 4 },
  step: {
    width: 30,
    height: TAP,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.sunk,
  },
  pain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    minHeight: TAP + 10,
  },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  note: {
    marginTop: 14,
    minHeight: 72,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    padding: 12,
    fontFamily: font.body,
    fontSize: size.body,
    color: color.ink,
    textAlignVertical: "top",
  },
});
