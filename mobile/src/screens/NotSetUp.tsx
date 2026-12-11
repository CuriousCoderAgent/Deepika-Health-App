/**
 * Shown to someone who has an account but has not been through first-run.
 * First-run in the app is the next thing built (it asks exactly what the
 * website's does, app/onboarding/page.tsx); until then this says plainly where
 * to finish, rather than showing an empty Today.
 */
import { StyleSheet, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { ORIGIN } from "../config";
import type { MemberDoc } from "../types";
import { Button, Card, Txt } from "../ui";

export function NotSetUp({ doc, onRefresh }: { doc: MemberDoc; onRefresh: () => Promise<void> }) {
  return (
    <View style={styles.page}>
      <Txt variant="display" accessibilityRole="header">
        Welcome, {doc.member.name.split(" ")[0]}.
      </Txt>
      <Card style={{ marginTop: 20 }}>
        <Txt>
          A few questions come first, so your plan is built from your answers. For now they are on the website: sign in
          there with the same username and password, then come back here.
        </Txt>
        <View style={{ height: 14 }} />
        <Button label="Answer them on the website" onPress={() => WebBrowser.openBrowserAsync(ORIGIN)} />
        <Button kind="plain" label="I've answered them" onPress={onRefresh} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({ page: { flex: 1, paddingHorizontal: 20, paddingTop: 16 } });
