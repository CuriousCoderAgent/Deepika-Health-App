/**
 * The Coach tab: her conversation with Deepika, as on the website
 * (app/member/coach/page.tsx), in the same order (lib/thread.ts) and the same
 * words. Opening it marks what Deepika sent as read; what the member wrote
 * stays unread until Deepika answers, so it keeps its place on her Radar.
 */
import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarClock, Mic, RefreshCw, Send } from "lucide-react-native";
import { whenLabel } from "../../../lib/calendar";
import { thread, unreadFromCoach } from "../../../lib/thread";
import { color, font, size, TAP } from "../theme";
import type { Change, MemberDoc } from "../types";
import { Card, Txt } from "../ui";

type Props = {
  doc: MemberDoc;
  change: (c: Change, quiet?: boolean) => Promise<boolean>;
  refresh: () => Promise<void>;
};

export function Coach({ doc, change, refresh }: Props) {
  const me = doc.member.id;
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const scroller = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  const messages = thread(doc.messages, me);
  const unread = unreadFromCoach(doc.messages, me);

  // Seen, once there is something to mark: a call only when it changes
  // something, and quietly, since nothing she did is lost if it fails.
  useEffect(() => {
    if (unread > 0) void change({ op: "read" }, true);
  }, [unread, change]);

  const upcoming = doc.sessions
    .filter((s) => s.memberId === me && s.status === "scheduled")
    .sort((a, b) => a.dayOffset - b.dayOffset)[0];
  const past = doc.sessions
    .filter((s) => s.memberId === me && s.status === "complete" && s.memberRecap)
    .sort((a, b) => b.dayOffset - a.dayOffset)[0];

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const ok = await change({ op: "message", body });
    setSending(false);
    if (ok) {
      setDraft("");
      requestAnimationFrame(() => scroller.current?.scrollToEnd({ animated: true }));
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      // It measures itself from the top of the screen's content, which starts below the status bar.
      keyboardVerticalOffset={insets.top}
    >
      <ScrollView
        ref={scroller}
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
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
          Deepika
        </Txt>
        <Txt variant="small" style={{ marginTop: 4 }}>
          Your coach, not a chatbot.
        </Txt>

        {upcoming && (
          <Card style={{ marginTop: 16, padding: 16 }}>
            <View style={styles.row}>
              <CalendarClock size={18} color={color.inkSoft} />
              <Txt style={[styles.strong, { flex: 1 }]}>
                {upcoming.type},{" "}
                {upcoming.dayOffset === 0
                  ? "today"
                  : upcoming.dayOffset === 1
                    ? "tomorrow"
                    : `in ${upcoming.dayOffset} days`}
              </Txt>
              <Txt variant="small">{upcoming.time}</Txt>
            </View>
            {upcoming.memberQuestions.length > 0 && (
              <View style={styles.divided}>
                <Txt variant="label">Your questions for this session</Txt>
                {upcoming.memberQuestions.map((q, i) => (
                  <Txt key={i} variant="small" style={{ marginTop: 6 }}>
                    {q}
                  </Txt>
                ))}
              </View>
            )}
          </Card>
        )}

        {messages.length === 0 && (
          <Card style={{ marginTop: 16, alignItems: "center" }}>
            <View style={styles.voiceDot}>
              <Mic size={20} color={color.marigoldDeep} />
            </View>
            <Txt style={[styles.strong, { marginTop: 12 }]}>No messages yet</Txt>
            <Txt variant="small" style={{ marginTop: 6, textAlign: "center" }}>
              Deepika usually sends a voice note before your first session. You can write to her here any time — she
              answers between clients, not instantly.
            </Txt>
          </Card>
        )}

        <View style={{ marginTop: 16, gap: 10 }}>
          {messages.map((msg) => {
            if (msg.kind === "plan_update") {
              return (
                <View key={msg.id} style={styles.planUpdate}>
                  <View style={styles.row}>
                    <RefreshCw size={14} color={color.inkSoft} />
                    <Txt variant="label">Plan update · {whenLabel(msg.dayOffset, msg.time)}</Txt>
                  </View>
                  <Txt variant="small" style={{ marginTop: 6 }}>
                    {msg.body}
                  </Txt>
                </View>
              );
            }
            const mine = msg.from === "member";
            return (
              <View
                key={msg.id}
                accessible
                accessibilityLabel={`${mine ? "You" : "Deepika"}, ${whenLabel(msg.dayOffset, msg.time)}: ${msg.body}`}
                style={[styles.bubble, mine ? styles.mine : styles.hers]}
              >
                {msg.kind === "voice" && (
                  <View style={[styles.row, { marginBottom: 8 }]}>
                    <View style={styles.voiceSmall}>
                      <Mic size={12} color="#fff" />
                    </View>
                    <Txt variant="small" style={{ color: color.marigoldDeep, fontSize: 12, letterSpacing: 1 }}>
                      VOICE NOTE · {msg.seconds}s
                    </Txt>
                  </View>
                )}
                <Txt style={mine ? { color: "#fff" } : undefined}>{msg.body}</Txt>
                <Txt
                  variant="small"
                  style={{ marginTop: 6, fontSize: 12, color: mine ? "rgba(255,255,255,0.6)" : "rgba(169,116,26,0.75)" }}
                >
                  {whenLabel(msg.dayOffset, msg.time)}
                </Txt>
              </View>
            );
          })}
        </View>

        {past?.memberRecap && (
          <Card style={{ marginTop: 16, padding: 16 }}>
            <Txt variant="label">From your last session</Txt>
            <Txt variant="small" style={{ marginTop: 6 }}>
              {past.memberRecap}
            </Txt>
            {past.commitments.map((c, i) => (
              <View key={i} style={[styles.row, { marginTop: 8, alignItems: "flex-start" }]}>
                <View style={[styles.dot, { backgroundColor: c.done ? color.target : color.sunk }]} />
                <Txt style={[{ flex: 1, fontSize: 15 }, c.done && { color: color.inkFaint, textDecorationLine: "line-through" }]}>
                  {c.text}
                </Txt>
              </View>
            ))}
          </Card>
        )}

        <Txt variant="small" style={{ marginTop: 20, color: color.inkFaint, fontSize: 13 }}>
          Deepika is a health coach and personal trainer. She does not diagnose conditions or advise on medication. For
          anything urgent or medical, contact your doctor rather than waiting for a reply here — she will help you prepare
          the questions.
        </Txt>
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          testID="message-draft"
          accessibilityLabel="Ask Deepika something"
          value={draft}
          onChangeText={setDraft}
          placeholder="Ask Deepika something"
          placeholderTextColor={color.inkFaint}
          multiline
          maxLength={4000}
          maxFontSizeMultiplier={1.6}
          style={styles.input}
        />
        <Pressable
          testID="message-send"
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !draft.trim() || sending, busy: sending }}
          disabled={!draft.trim() || sending}
          onPress={send}
          style={[styles.send, (!draft.trim() || sending) && { opacity: 0.3 }]}
        >
          <Send size={20} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  strong: { fontFamily: font.semibold },
  divided: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.line },
  voiceDot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: color.marigoldTint,
    alignItems: "center",
    justifyContent: "center",
  },
  voiceSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: color.marigold,
    alignItems: "center",
    justifyContent: "center",
  },
  planUpdate: { backgroundColor: color.sunk, borderRadius: 18, padding: 16 },
  bubble: { maxWidth: "86%", borderRadius: 18, padding: 16 },
  mine: { alignSelf: "flex-end", backgroundColor: color.ink },
  hers: {
    alignSelf: "flex-start",
    backgroundColor: color.marigoldTint,
    borderWidth: 1,
    borderColor: "rgba(217,154,43,0.25)",
  },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 9 },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: color.paper,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  input: {
    flex: 1,
    minHeight: TAP + 4,
    maxHeight: 140,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 11,
    fontFamily: font.body,
    fontSize: size.body,
    color: color.ink,
  },
  send: {
    width: TAP + 4,
    height: TAP + 4,
    borderRadius: 14,
    backgroundColor: color.ink,
    alignItems: "center",
    justifyContent: "center",
  },
});
