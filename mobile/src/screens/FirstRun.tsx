/**
 * First run: the website's six screens (app/onboarding/page.tsx), asked in the
 * same words, with the same answers on offer (lib/onboardingQuestions.ts) and
 * the same rule for moving on from each. The answers go to the server, which
 * applies them exactly as the website does and builds her opening plan.
 *
 * One question per screen, tap over type wherever possible, and nothing asked
 * that the product does not use.
 */
import { useState, type ReactNode } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Check, Moon, Shield, Sunrise } from "lucide-react-native";
import {
  CONSTRAINT_SUGGESTIONS,
  GENDERS,
  GOAL_SUGGESTIONS,
  LIFE_STAGES_GENERAL,
  LIFE_STAGES_WOMEN,
  type Gender,
} from "../../../lib/onboardingQuestions";
import { color, font, size, TAP } from "../theme";
import type { Change, MemberDoc } from "../types";
import { firstName } from "../today";
import { Button, Txt } from "../ui";

const TOTAL_STEPS = 6;
// The figure from Deepika's logo, lifted off its white (brand/make-assets.mjs).
const MARK = require("../../assets/figure.png");

type Props = { doc: MemberDoc; change: (c: Change) => Promise<boolean> };

export function FirstRun({ doc, change }: Props) {
  const m = doc.member;
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<Gender | "">("");
  // The raw text, so clearing the field leaves it empty rather than 0 (see the website's note).
  const [age, setAge] = useState(m.age ? String(m.age) : "");
  const [lifeStage, setLifeStage] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [customGoal, setCustomGoal] = useState("");
  const [wontDo, setWontDo] = useState("");
  const [constraints, setConstraints] = useState<string[]>([]);
  const [checkIn, setCheckIn] = useState<"morning" | "evening">("morning");
  const [consentHealth, setConsentHealth] = useState(false);
  const [consentReports, setConsentReports] = useState(false);
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();

  const lifeStages = gender === "woman" ? LIFE_STAGES_WOMEN : LIFE_STAGES_GENERAL;
  const ageNumber = Number(age);
  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);

  const canAdvance =
    step === 1
      ? consentHealth
      : step === 2
        ? Boolean(gender) && Boolean(lifeStage) && ageNumber >= 18 && ageNumber <= 99
        : step === 3
          ? goals.length > 0 || customGoal.trim().length > 0
          : true;

  const finish = async () => {
    // Step 1 cannot be passed without it; this keeps it true in the type as well.
    if (!consentHealth) return setStep(1);
    setBusy(true);
    // On success the record that comes back is onboarded, and the app moves on to Today.
    await change({
      op: "onboarding",
      answers: {
        age: ageNumber,
        gender: gender || undefined,
        lifeStage: lifeStage || m.lifeStage,
        goals: customGoal.trim() ? [...goals, customGoal.trim()] : goals,
        wontDo: wontDo.trim(),
        constraints,
        checkInPreference: checkIn,
        consent: { health: true, reports: consentReports },
      },
    });
    setBusy(false);
  };

  const last = step === TOTAL_STEPS - 1;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={insets.top}
    >
      {/* Six bars rather than a percentage: a percentage on six steps just invites arithmetic. */}
      <View style={styles.progress}>
        {step > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => setStep((s) => s - 1)}
            style={styles.back}
          >
            <ArrowLeft size={22} color={color.inkFaint} />
          </Pressable>
        ) : (
          <View style={{ width: 8 }} />
        )}
        <View
          style={styles.bars}
          accessible
          accessibilityLabel={`Step ${step + 1} of ${TOTAL_STEPS}`}
        >
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <View key={i} style={[styles.bar, { backgroundColor: i <= step ? color.target : color.sunk }]} />
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <View>
            {/* The figure from Deepika's logo (brand/). */}
            <Image source={MARK} style={styles.mark} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Txt variant="display" style={{ marginTop: 20 }} accessibilityRole="header">
              Welcome, {firstName(doc)}.
            </Txt>
            <Para>
              Over the next twelve weeks Deepika will build a plan around your actual life — not around an ideal version of
              it.
            </Para>
            <Para>
              A few questions first. It takes about two minutes, and every answer changes something you&rsquo;ll see in the
              app.
            </Para>
            <View style={[styles.note, { backgroundColor: color.effortTint }]}>
              <Txt style={{ color: color.stretch }}>
                There are no wrong answers here, and nothing you say locks you in. All of it can change as you go.
              </Txt>
            </View>
          </View>
        )}

        {step === 1 && (
          <View>
            <View style={styles.badge}>
              <Shield size={22} color={color.inkSoft} strokeWidth={1.8} />
            </View>
            <Heading>What we keep, and why</Heading>
            <Para>
              <Txt style={styles.strong}>What&rsquo;s stored:</Txt> what you log each day, anything you upload, and your
              conversations with Deepika.
            </Para>
            <Para>
              <Txt style={styles.strong}>Who sees it:</Txt> you and Deepika. Nobody else. It is never sold or shared.
            </Para>
            <Para>
              <Txt style={styles.strong}>Your control:</Txt> ask for a copy, or ask for all of it to be deleted, at any time.
            </Para>
            <View style={{ marginTop: 18, gap: 10 }}>
              <Tick
                on={consentHealth}
                onPress={() => setConsentHealth((v) => !v)}
                title="Store what I log, so Deepika can coach me"
                hint="Required — the app can't do anything useful without this."
              />
              <Tick
                on={consentReports}
                onPress={() => setConsentReports((v) => !v)}
                title="Let me upload blood reports and scans"
                hint="Optional, and separate — you can turn this on later instead."
              />
            </View>
            <Txt variant="small" style={{ marginTop: 16, color: color.inkFaint }}>
              This is an early build being tested with a small group. Deepika is a health coach — she does not diagnose
              conditions or advise on medication, and nothing here replaces your doctor.
            </Txt>
          </View>
        )}

        {step === 2 && (
          <View>
            <Heading>A little about you</Heading>
            <Para>This shapes what Deepika suggests and what you get to read.</Para>

            {/* Asked first, because it decides what the rest of this screen asks. */}
            <Txt variant="label" style={styles.label}>
              You are
            </Txt>
            <View style={styles.wrap}>
              {GENDERS.map((g) => (
                <Choice
                  key={g.value}
                  on={gender === g.value}
                  onPress={() => {
                    setGender(g.value);
                    // The options below change with the answer, so an earlier choice no longer means anything.
                    setLifeStage("");
                  }}
                  label={g.label}
                />
              ))}
            </View>

            <Txt variant="label" style={styles.label}>
              Your age
            </Txt>
            <TextInput
              accessibilityLabel="Your age"
              value={age}
              onChangeText={(t) => setAge(t.replace(/[^0-9]/g, "").slice(0, 2))}
              keyboardType="number-pad"
              placeholder="—"
              placeholderTextColor={color.inkFaint}
              maxFontSizeMultiplier={1.6}
              style={[styles.input, { width: 100 }]}
            />

            <Txt variant="label" style={styles.label}>
              Where you are right now
            </Txt>
            <View style={{ gap: 8 }}>
              {lifeStages.map((s) => (
                <Choice key={s} wide on={lifeStage === s} onPress={() => setLifeStage(s)} label={s} />
              ))}
            </View>
            <Txt variant="small" style={{ marginTop: 10, color: color.inkFaint }}>
              However you describe it is fine. This isn&rsquo;t a diagnosis and nothing is inferred from it.
            </Txt>
          </View>
        )}

        {step === 3 && (
          <View>
            <Heading>What would make this worth it?</Heading>
            <Para>Pick as many as you like. These appear on your Journey screen, and Deepika builds your weeks around them.</Para>
            <View style={{ gap: 8, marginTop: 14 }}>
              {GOAL_SUGGESTIONS.map((g) => (
                <Tick key={g} on={goals.includes(g)} onPress={() => toggle(goals, setGoals, g)} title={g} />
              ))}
            </View>
            <Txt variant="label" style={styles.label}>
              Something else, in your own words
            </Txt>
            <TextInput
              accessibilityLabel="Something else, in your own words"
              value={customGoal}
              onChangeText={setCustomGoal}
              placeholder="Optional"
              placeholderTextColor={color.inkFaint}
              maxLength={200}
              maxFontSizeMultiplier={1.6}
              style={styles.input}
            />
          </View>
        )}

        {step === 4 && (
          <View>
            <Heading>What you won&rsquo;t do</Heading>
            <Para>
              Genuinely — the thing you already know you&rsquo;re not going to give up, or start. Deepika builds around it
              instead of arguing with it.
            </Para>
            <TextInput
              accessibilityLabel="What you won't do"
              value={wontDo}
              onChangeText={setWontDo}
              multiline
              maxLength={500}
              placeholder="e.g. I will not give up my evening chai, and I will not count calories."
              placeholderTextColor={color.inkFaint}
              maxFontSizeMultiplier={1.6}
              style={[styles.input, styles.area]}
            />
            <Txt variant="label" style={styles.label}>
              Anything that gets in the way?
            </Txt>
            <View style={styles.wrap}>
              {CONSTRAINT_SUGGESTIONS.map((c) => {
                const on = constraints.includes(c);
                return (
                  <Pressable
                    key={c}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={c}
                    onPress={() => toggle(constraints, setConstraints, c)}
                    style={[styles.chip, on && { backgroundColor: color.ink }]}
                  >
                    <Txt style={[{ fontSize: 15 }, on ? { color: "#fff" } : { color: color.inkSoft }]}>{c}</Txt>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {step === 5 && (
          <View>
            <Heading>When suits you best?</Heading>
            <Para>For your daily check-in. One tap, most days.</Para>
            <View style={styles.pair}>
              {(
                [
                  { key: "morning", label: "Mornings", icon: Sunrise, hint: "Start the day with it" },
                  { key: "evening", label: "Evenings", icon: Moon, hint: "Look back on the day" },
                ] as const
              ).map((o) => {
                const on = checkIn === o.key;
                const Icon = o.icon;
                return (
                  <Pressable
                    key={o.key}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${o.label}. ${o.hint}`}
                    onPress={() => setCheckIn(o.key)}
                    style={[styles.option, styles.half, on && styles.optionOn]}
                  >
                    <Icon size={22} color={on ? color.stretch : color.inkFaint} />
                    <Txt style={[styles.strong, { marginTop: 8 }]}>{o.label}</Txt>
                    <Txt variant="small" style={{ color: color.inkFaint }}>
                      {o.hint}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
            <View style={[styles.note, styles.marigold]}>
              <Txt style={styles.strong}>What happens next</Txt>
              <Txt variant="small" style={{ marginTop: 6 }}>
                Deepika reads this before your first session and builds your opening week around it. You&rsquo;ll see it on
                your Today screen, with her reason attached to anything she changes.
              </Txt>
            </View>
          </View>
        )}
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.foot}>
        <Button
          testID="first-run-next"
          label={last ? "Start my journey" : "Continue"}
          disabled={!canAdvance}
          busy={busy}
          onPress={() => (last ? void finish() : setStep((s) => s + 1))}
        />
        {step === 1 && !consentHealth && (
          <Txt variant="small" style={{ textAlign: "center", marginTop: 8, color: color.inkFaint }}>
            The first one is needed to continue.
          </Txt>
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <Txt variant="display" style={{ marginTop: 16, fontSize: 26, lineHeight: 32 }} accessibilityRole="header">
      {children}
    </Txt>
  );
}

function Para({ children }: { children: ReactNode }) {
  return <Txt style={{ marginTop: 12, color: color.inkSoft }}>{children}</Txt>;
}

/** A box she ticks: consent, and each goal. */
function Tick({ on, onPress, title, hint }: { on: boolean; onPress: () => void; title: string; hint?: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={hint ? `${title}. ${hint}` : title}
      onPress={onPress}
      style={[styles.option, styles.tick, on && styles.optionOn]}
    >
      <View style={[styles.box, on && { backgroundColor: color.stretch, borderColor: color.stretch }]}>
        {on && <Check size={15} color="#fff" strokeWidth={3} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt style={on ? styles.strong : undefined}>{title}</Txt>
        {hint && (
          <Txt variant="small" style={{ color: color.inkFaint, marginTop: 2 }}>
            {hint}
          </Txt>
        )}
      </View>
    </Pressable>
  );
}

/** One answer of several. */
function Choice({ on, onPress, label, wide }: { on: boolean; onPress: () => void; label: string; wide?: boolean }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.option, wide ? { alignSelf: "stretch" } : styles.short, on && styles.optionOn]}
    >
      <Txt style={on ? styles.strong : undefined}>{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  progress: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6 },
  back: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center", marginLeft: -6 },
  bars: { flex: 1, flexDirection: "row", gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32 },
  mark: { width: 72, height: 72, marginTop: 8, marginLeft: -10 },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: color.sunk,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  note: { marginTop: 22, borderRadius: 18, padding: 16 },
  marigold: { backgroundColor: color.marigoldTint, borderWidth: 1, borderColor: "rgba(217,154,43,0.25)" },
  strong: { fontFamily: font.semibold, color: color.ink },
  label: { marginTop: 22, marginBottom: 8 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    minHeight: TAP + 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "center",
  },
  optionOn: { borderColor: "rgba(110,143,115,0.4)", backgroundColor: color.effortTint },
  short: { alignSelf: "flex-start" },
  tick: { flexDirection: "row", alignItems: "center", gap: 12 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    minHeight: TAP + 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingHorizontal: 14,
    fontFamily: font.body,
    fontSize: size.body,
    color: color.ink,
  },
  area: { marginTop: 14, minHeight: 104, paddingTop: 12, textAlignVertical: "top" },
  chip: { minHeight: TAP, borderRadius: 22, paddingHorizontal: 16, justifyContent: "center", backgroundColor: color.sunk },
  pair: { flexDirection: "row", gap: 10, marginTop: 16 },
  half: { flex: 1, paddingVertical: 16 },
  foot: { backgroundColor: color.card, borderTopWidth: 1, borderTopColor: color.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
});
