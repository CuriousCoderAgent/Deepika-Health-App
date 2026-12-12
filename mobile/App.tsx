/**
 * Project You for members, on the phone. Deepika's console stays on the
 * website (docs/decisions/ADR-002-native-apps.md).
 *
 * What it holds: whether someone is signed in, and her record as the server
 * last sent it. Every change goes to the server and the record that comes
 * back replaces this one, so the rules live in one place. The last record is
 * also kept on the phone, so the app opens straight onto Today and still
 * shows it without a connection; signing out or deleting the account clears
 * it, as on the website.
 */
import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, Platform, Pressable, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { House, MessageCircle, UserRound } from "lucide-react-native";
import { Fraunces_500Medium } from "@expo-google-fonts/fraunces/500Medium";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { api, ApiError } from "./src/api";
import { color, TAP } from "./src/theme";
import type { Change, MemberDoc } from "./src/types";
import { Txt } from "./src/ui";
import { SignIn } from "./src/screens/SignIn";
import { Today } from "./src/screens/Today";
import { You } from "./src/screens/You";
import { FirstRun } from "./src/screens/FirstRun";
import { Coach } from "./src/screens/Coach";
import { unreadFromCoach } from "../lib/thread";
import { syncHealthQuietly } from "./src/health";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const CACHE = "project-you:record";
type Phase = "loading" | "signedOut" | "in";
type Tab = "today" | "coach" | "you";

const say = (title: string, message: string) => {
  if (Platform.OS === "web") globalThis.alert?.(`${title}\n\n${message}`);
  else Alert.alert(title, message);
};

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}

function Shell() {
  const [fontsLoaded, fontError] = useFonts({ Fraunces_500Medium, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  const [phase, setPhase] = useState<Phase>("loading");
  const [doc, setDoc] = useState<MemberDoc | null>(null);
  const [tab, setTab] = useState<Tab>("today");

  const keep = useCallback((next: MemberDoc | null) => {
    setDoc(next);
    if (next) void AsyncStorage.setItem(CACHE, JSON.stringify(next)).catch(() => undefined);
    else void AsyncStorage.removeItem(CACHE).catch(() => undefined);
  }, []);

  const signedOut = useCallback(() => {
    keep(null);
    setTab("today");
    setPhase("signedOut");
  }, [keep]);

  /** Her record from the server. Without a connection, what the phone last had stays on screen. */
  const refresh = useCallback(async () => {
    try {
      // A new account has nothing saved until its first change; asking the
      // server to mark messages read (there are none) makes its record.
      const next = (await api.record()) ?? (await api.change({ op: "read" }));
      keep(next);
      setPhase("in");
    } catch (e) {
      // 401: not signed in. 403: signed in as Deepika, whose console is on the website.
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) signedOut();
      // No connection and nothing kept on the phone: the sign-in screen, which says so on trying.
      else setPhase((p) => (p === "loading" ? "signedOut" : p));
    }
  }, [keep, signedOut]);

  // Opens on what the phone last had, then asks the server for today's.
  useEffect(() => {
    void (async () => {
      const cached = await AsyncStorage.getItem(CACHE).catch(() => null);
      if (cached) {
        try {
          setDoc(JSON.parse(cached) as MemberDoc);
          setPhase("in");
        } catch {
          /* a cache that cannot be read is simply not used */
        }
      }
      await refresh();
    })();
  }, [refresh]);

  // Back to the app after a while: the day may have moved on.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && phase === "in") void refresh();
    });
    return () => sub.remove();
  }, [phase, refresh]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && phase !== "loading") void SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded, fontError, phase]);

  /** One change, through the server. Quiet: no message if it fails, for a change she did not ask for. */
  const change = useCallback(
    async (c: Change, quiet = false) => {
      try {
        keep(await api.change(c));
        return true;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          signedOut();
          return false;
        }
        if (!quiet) say("Not saved", e instanceof ApiError ? e.message : "Something went wrong. Try again.");
        return false;
      }
    },
    [keep, signedOut]
  );

  // Apple Health, if she connected it: refreshed quietly when the app is open,
  // at most every half hour (src/health.ts). It never asks for anything.
  useEffect(() => {
    if (phase !== "in") return;
    void syncHealthQuietly(change);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") void syncHealthQuietly(change);
    });
    return () => sub.remove();
  }, [phase, change]);

  if (!(fontsLoaded || fontError) || phase === "loading") return <View style={styles.app} />;

  if (phase === "signedOut" || !doc) {
    return (
      <SafeAreaView style={styles.app}>
        <StatusBar style="dark" />
        <SignIn onSignedIn={refresh} />
      </SafeAreaView>
    );
  }

  // First run has no tabs, as on the website: there is nothing behind them yet.
  if (!doc.member.onboardedAt) {
    return (
      <SafeAreaView style={styles.app} edges={["top", "left", "right"]}>
        <StatusBar style="dark" />
        <View style={{ flex: 1 }}>
          <FirstRun doc={doc} change={change} />
        </View>
      </SafeAreaView>
    );
  }

  const unread = unreadFromCoach(doc.messages, doc.member.id);

  return (
    <SafeAreaView style={styles.app} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {tab === "today" ? (
          <Today doc={doc} change={change} refresh={refresh} />
        ) : tab === "coach" ? (
          <Coach doc={doc} change={change} refresh={refresh} />
        ) : (
          <You
            doc={doc}
            change={change}
            onSignOut={async () => {
              await api.signOut().catch(() => undefined);
              signedOut();
            }}
            onDelete={async () => {
              try {
                await api.deleteAccount();
                signedOut();
                return true;
              } catch (e) {
                say("Not deleted", e instanceof ApiError ? e.message : "Something went wrong. Try again.");
                return false;
              }
            }}
          />
        )}
      </View>
      <SafeAreaView edges={["bottom"]} style={styles.tabs}>
        <TabButton label="Today" icon={House} on={tab === "today"} onPress={() => setTab("today")} />
        <TabButton
          label="Coach"
          icon={MessageCircle}
          on={tab === "coach"}
          onPress={() => setTab("coach")}
          dot={unread > 0 && tab !== "coach"}
        />
        <TabButton label="You" icon={UserRound} on={tab === "you"} onPress={() => setTab("you")} />
      </SafeAreaView>
    </SafeAreaView>
  );
}

function TabButton({
  label,
  icon: Icon,
  on,
  onPress,
  dot,
}: {
  label: string;
  icon: typeof House;
  on: boolean;
  onPress: () => void;
  /** Something from Deepika she has not seen. Marigold: her voice. */
  dot?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={dot ? `${label}, new from Deepika` : label}
      onPress={onPress}
      style={styles.tab}
    >
      <View style={[styles.tabDot, on && { backgroundColor: color.effortTint }]}>
        <Icon size={22} color={on ? color.stretch : color.inkFaint} strokeWidth={1.8} />
        {dot && <View style={styles.unread} />}
      </View>
      <Txt variant="small" style={{ color: on ? color.stretch : color.inkFaint, fontSize: 13, marginTop: 2 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: color.paper },
  tabs: {
    flexDirection: "row",
    backgroundColor: color.card,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: TAP + 16, paddingVertical: 6 },
  tabDot: { width: 56, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  unread: {
    position: "absolute",
    top: 3,
    right: 14,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: color.marigold,
    borderWidth: 1.5,
    borderColor: color.card,
  },
});
