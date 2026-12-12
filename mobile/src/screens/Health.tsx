/**
 * Apple Health (Health Connect on Android), where it shows: a short card on
 * Today, the fortnight behind it, and the panel on You where it is connected
 * and turned off.
 *
 * App Review rejected FitRocks 1.0 under guideline 2.5.1 for using HealthKit
 * without naming it in the interface, so every place here says "Apple Health"
 * plainly, what is read, why, and that nothing is written back
 * (tests/apple-health-labels.test.ts keeps it so). The sentences come from
 * fixed rules in lib/wearable.ts; there is no score and no headline verdict
 * (ADR-001), and the card says that Deepika sees it, because she does.
 */
import { useEffect, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { HeartPulse } from "lucide-react-native";
import { addDays, localDay, readWearable, shortDate, WEARABLE_RULES, type WearableData, type WearableReading } from "../../../lib/wearable";
import { connectHealth, disconnectHealth, HEALTH_CONSENT, notNow, offerOnToday, storeName, syncHealthQuietly } from "../health";
import { openHealthSettings } from "../healthStore";
import { color, font } from "../theme";
import type { Change, MemberDoc } from "../types";
import { Button, Card, Sheet, Txt } from "../ui";

type Send = (c: Change, quiet?: boolean) => Promise<boolean>;

/** Who sees it, said wherever it is shown. */
export const privacyLine = (name: string) =>
  `These come from ${name}. Only you and Deepika can see them, and nothing is ever written back to ${name}.`;

/** What the panel on You says the app does with the phone's health store. */
export const healthPanelCopy = (name: string) =>
  `With your permission, Project You reads your sleep, resting heart rate, heart rate variability (HRV), steps and workouts from ${name}, and keeps one total a day. You and Deepika see how your week compares with your own usual, so she can coach you with it. It never writes anything to ${name}, and the app works just as well without it.`;

/** How she stops it at the source, in the phone's own words. */
const settingsPath =
  Platform.OS === "ios" ? "Settings → Health → Data Access & Devices → Project You" : "Health Connect → App permissions → Project You";

function ask(send: Send, done: () => void) {
  if (!storeName) return;
  Alert.alert(`Connect ${storeName}?`, HEALTH_CONSENT, [
    { text: "Not now", style: "cancel" },
    {
      text: "Continue",
      onPress: () =>
        void connectHealth(send)
          .then(done)
          .catch((e: unknown) => Alert.alert(`${storeName} isn't connected`, e instanceof Error ? e.message : "Try again from You.")),
    },
  ]);
}

/* ------------------------------------------------------------- Today */

/** The card on Today: a few plain lines when connected, or a quiet offer when not. */
export function HealthToday({ doc, change }: { doc: MemberDoc; change: Send }) {
  const data = doc.member.wearable;
  const [offer, setOffer] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    offerOnToday(Boolean(data)).then((o) => live && setOffer(o), () => undefined);
    return () => {
      live = false;
    };
  }, [data]);

  if (!data) {
    if (!offer || !storeName) return null;
    return (
      <Card style={{ marginTop: 18 }}>
        <Kicker>{`Works with ${storeName}`}</Kicker>
        <Txt style={styles.body}>
          {`If you wear a watch or carry your phone, Project You can read your sleep, resting heart rate, heart rate variability, steps and workouts from ${storeName}, so you and Deepika can see how your week is going. It only reads, never writes, and it's entirely optional.`}
        </Txt>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Button label={`Connect ${storeName}`} onPress={() => ask(change, () => undefined)} />
          </View>
          <View style={{ width: 10 }} />
          <View style={{ flex: 1 }}>
            <Button
              kind="secondary"
              label="Not now"
              onPress={() => {
                setOffer(false);
                void notNow();
              }}
            />
          </View>
        </View>
      </Card>
    );
  }

  const reading = readWearable(data, localDay(new Date()));
  if (!reading) return null;
  const shown = reading.lines.filter((l) => l.key !== "hrv").slice(0, 4);
  return (
    <>
      <Pressable
        testID="health-card"
        accessibilityRole="button"
        accessibilityLabel={`Your week from ${reading.sourceName}. ${shown.map((l) => `${l.label}: ${l.value}. ${l.sentence}`).join(" ")} Opens your fortnight.`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
      >
        <View style={styles.head}>
          <HeartPulse size={18} color={color.stretch} strokeWidth={1.8} />
          <Kicker>{`Your week · from ${reading.sourceName}`}</Kicker>
        </View>
        {shown.length === 0 ? (
          <Txt style={styles.body}>{reading.note ?? `Nothing has come through from ${reading.sourceName} yet.`}</Txt>
        ) : (
          shown.map((l) => (
            <View key={l.key} style={styles.line}>
              <Txt style={styles.lineLabel}>{l.label}</Txt>
              <Txt style={styles.lineValue}>{l.value || "—"}</Txt>
              <Txt variant="small" style={styles.lineSentence}>
                {l.sentence}
              </Txt>
            </View>
          ))
        )}
        {reading.note && shown.length > 0 && <Txt style={[styles.body, { marginTop: 10 }]}>{reading.note}</Txt>}
        <Txt variant="small" style={styles.footer}>
          {`Deepika sees this next to your check-ins. ${privacyLine(reading.sourceName)}`}
        </Txt>
        <Txt style={styles.more}>See your fortnight</Txt>
      </Pressable>
      {open && <HealthSheet data={data} reading={reading} onClose={() => setOpen(false)} />}
    </>
  );
}

/* ---------------------------------------------------------- fortnight */

function HealthSheet({ data, reading, onClose }: { data: WearableData; reading: WearableReading; onClose: () => void }) {
  const today = localDay(new Date());
  return (
    <Sheet visible onClose={onClose} title={`Your fortnight · from ${reading.sourceName}`}>
      <ScrollView style={{ maxHeight: 600 }}>
        <Bars data={data} today={today} field="sleepMinutes" label="Sleep each night" unit={(v) => `${Math.floor(v / 60)} h ${Math.round(v % 60)} m`} />
        <Bars data={data} today={today} field="steps" label="Steps each day" unit={(v) => `${Math.round(v)}`} />
        {reading.lines.map((l) => (
          <View key={l.key} style={styles.line}>
            <Txt style={styles.lineLabel}>{l.label}</Txt>
            <Txt style={styles.lineValue}>{l.value || "—"}</Txt>
            <Txt variant="small" style={styles.lineSentence}>
              {l.sentence}
            </Txt>
          </View>
        ))}
        {reading.note && <Txt style={[styles.body, { marginTop: 12 }]}>{reading.note}</Txt>}
        <Txt variant="label" style={{ marginTop: 20 }}>
          How these lines are worked out
        </Txt>
        {WEARABLE_RULES.map((rule) => (
          <Txt key={rule} variant="small" style={styles.rule}>
            {`• ${rule}`}
          </Txt>
        ))}
        <Txt variant="small" style={[styles.footer, { marginBottom: 12 }]}>
          {`Deepika sees the same lines in her console. ${privacyLine(reading.sourceName)}`}
        </Txt>
      </ScrollView>
    </Sheet>
  );
}

/** Fourteen days as quiet bars, oldest on the left. No goal line, nothing to close. */
function Bars({
  data,
  today,
  field,
  label,
  unit,
}: {
  data: WearableData;
  today: string;
  field: "sleepMinutes" | "steps";
  label: string;
  unit: (v: number) => string;
}) {
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const byDate = new Map(data.days.map((d) => [d.date, d[field]]));
  const values = dates.map((d) => byDate.get(d));
  const known = values.filter((v): v is number => typeof v === "number");
  if (known.length < 2) return null;
  const max = Math.max(...known);
  const summary = dates
    .map((d, i) => (typeof values[i] === "number" ? `${shortDate(d)} ${unit(values[i] as number)}` : null))
    .filter(Boolean)
    .join(", ");
  return (
    <View style={{ marginTop: 14 }} accessible accessibilityLabel={`${label}: ${summary}`}>
      <Txt variant="label">{label}</Txt>
      <View style={styles.bars}>
        {values.map((v, i) => (
          <View key={dates[i]} style={styles.barSlot}>
            <View style={[styles.bar, { height: typeof v === "number" ? Math.max(3, (v / max) * 64) : 3, opacity: typeof v === "number" ? 1 : 0.25 }]} />
          </View>
        ))}
      </View>
      <View style={styles.barDates}>
        <Txt variant="small">{shortDate(dates[0])}</Txt>
        <Txt variant="small">{shortDate(dates[13])}</Txt>
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- You */

/** On You: what it is, connecting it, refreshing it, and turning it off. */
export function HealthPanel({ doc, change }: { doc: MemberDoc; change: Send }) {
  const data = doc.member.wearable;
  const [busy, setBusy] = useState<"sync" | "off" | null>(null);
  if (!storeName && !data) return null;
  const name = storeName ?? (data?.source === "health_connect" ? "Health Connect" : "Apple Health");

  return (
    <Card style={{ marginTop: 14 }}>
      <View style={styles.head}>
        <HeartPulse size={18} color={color.stretch} strokeWidth={1.8} />
        <Kicker>{name}</Kicker>
      </View>
      <Txt variant="title" style={{ marginTop: 4 }}>{`Works with ${name}`}</Txt>
      <Txt style={styles.body}>{healthPanelCopy(name)}</Txt>
      <Txt variant="small" style={{ marginTop: 10 }}>
        {data
          ? `Connected. Last read ${data.syncedAt ? shortDate(localDay(new Date(data.syncedAt))) : "—"}.`
          : "Not connected."}
      </Txt>
      {data ? (
        <>
          <Button
            kind="secondary"
            label="Read again now"
            busy={busy === "sync"}
            onPress={async () => {
              setBusy("sync");
              const ok = await syncHealthQuietly(change, true);
              setBusy(null);
              if (!ok) Alert.alert("Nothing new was read", `Check that Project You is allowed in ${settingsPath}.`);
            }}
          />
          <Button
            kind="plain"
            label={`Turn off ${name}`}
            busy={busy === "off"}
            onPress={() =>
              Alert.alert(
                `Turn off ${name}?`,
                `Project You stops reading ${name}, and what it kept from it is deleted, for you and for Deepika. To remove its permission as well: ${settingsPath}.`,
                [
                  { text: "Keep it on", style: "cancel" },
                  {
                    text: "Turn off",
                    style: "destructive",
                    onPress: async () => {
                      setBusy("off");
                      await disconnectHealth(change);
                      setBusy(null);
                    },
                  },
                ]
              )
            }
          />
          <Button kind="plain" label="Open the phone's settings" onPress={() => void openHealthSettings()} />
        </>
      ) : storeName ? (
        <Button label={`Connect ${name}`} onPress={() => ask(change, () => undefined)} />
      ) : null}
    </Card>
  );
}

function Kicker({ children }: { children: string }) {
  return (
    <Txt variant="label" style={{ color: color.stretch }}>
      {children}
    </Txt>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18, backgroundColor: color.card, borderRadius: 18, borderWidth: 1, borderColor: color.line, padding: 18 },
  head: { flexDirection: "row", alignItems: "center", gap: 8 },
  body: { marginTop: 8, color: color.inkSoft },
  row: { flexDirection: "row", marginTop: 14 },
  line: { marginTop: 12 },
  lineLabel: { fontFamily: font.semibold, fontSize: 16 },
  lineValue: { fontSize: 17, color: color.ink },
  lineSentence: { fontSize: 15, marginTop: 1 },
  footer: { marginTop: 14, color: color.inkFaint },
  more: { marginTop: 10, color: color.stretch, fontFamily: font.semibold },
  rule: { marginTop: 6 },
  bars: { flexDirection: "row", alignItems: "flex-end", height: 70, marginTop: 8, gap: 3 },
  barSlot: { flex: 1, alignItems: "stretch", justifyContent: "flex-end" },
  bar: { backgroundColor: color.min, borderRadius: 3 },
  barDates: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
});
