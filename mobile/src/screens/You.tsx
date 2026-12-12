/**
 * Her account: who is signed in, signing out, where to get help, the privacy
 * policy, and deleting the account and everything in it from inside the app,
 * which both stores require of an app where accounts are made.
 */
import { useState } from "react";
import { Alert, Linking, Platform, ScrollView, StyleSheet, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { pages, SUPPORT_EMAIL } from "../config";
import { color } from "../theme";
import type { Change, MemberDoc } from "../types";
import { HealthPanel } from "./Health";
import { Button, Card, Txt } from "../ui";

type Props = {
  doc: MemberDoc;
  change: (c: Change, quiet?: boolean) => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onDelete: () => Promise<boolean>;
};

export function You({ doc, change, onSignOut, onDelete }: Props) {
  const [busy, setBusy] = useState<"out" | "delete" | null>(null);

  const askDelete = () => {
    const go = async () => {
      setBusy("delete");
      const ok = await onDelete();
      if (!ok) setBusy(null);
    };
    const warning =
      "This removes your account and everything in it straight away: your check-ins, what you logged, and your messages with Deepika. It cannot be undone.";
    if (Platform.OS === "web") {
      if (globalThis.confirm?.(warning)) void go();
      return;
    }
    Alert.alert("Delete your account?", warning, [
      { text: "Keep my account", style: "cancel" },
      { text: "Delete everything", style: "destructive", onPress: () => void go() },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Txt variant="display" accessibilityRole="header">
        You
      </Txt>
      <Card style={{ marginTop: 20 }}>
        <Txt variant="label">Signed in as</Txt>
        <Txt variant="title" style={{ marginTop: 6 }}>
          {doc.member.name}
        </Txt>
        <View style={{ height: 14 }} />
        <Button
          kind="secondary"
          label="Sign out"
          busy={busy === "out"}
          onPress={async () => {
            setBusy("out");
            await onSignOut();
          }}
        />
      </Card>

      {/* Apple Health, named and explained where it is connected (App Review 2.5.1). */}
      <HealthPanel doc={doc} change={change} />

      <Card style={{ marginTop: 14 }}>
        <Txt variant="title">Help with the app</Txt>
        <Txt style={{ marginTop: 6, color: color.inkSoft }}>
          Something not working, or a question about your account? Write to {SUPPORT_EMAIL}. For anything about your
          plan, message Deepika from the Coach tab.
        </Txt>
        <Button
          kind="plain"
          label="Email for help"
          onPress={() =>
            Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Help with Project You")}`).catch(() =>
              Alert.alert("Email for help", `Write to ${SUPPORT_EMAIL} from any email app.`)
            )
          }
        />
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Txt variant="title">Your data</Txt>
        <Txt style={{ marginTop: 6, color: color.inkSoft }}>
          Only you and Deepika can see what you log. There are no ads and nothing is sold.
        </Txt>
        <Button kind="plain" label="Read the privacy policy" onPress={() => WebBrowser.openBrowserAsync(pages.privacy)} />
        <Button testID="delete" kind="secondary" label="Delete my account" busy={busy === "delete"} onPress={askDelete} />
      </Card>

      <Txt variant="small" style={styles.footnote}>
        Project You is coaching, not medical care. Nothing in the app is a diagnosis or a treatment plan. If something
        about your health worries you, please see a doctor.
      </Txt>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 140 },
  footnote: { marginTop: 24, textAlign: "center" },
});
