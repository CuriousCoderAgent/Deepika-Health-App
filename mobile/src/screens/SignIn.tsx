/**
 * Signing in, or making an account. The same accounts as the website: one
 * username and password works in both, and so do Google and Apple.
 *
 * Google opens the server's own Google flow in the system's sign-in sheet and
 * comes back with a code only this app can redeem; Apple is native, checked by
 * the server against Apple's keys (lib/appSignIn.ts, ADR-003). As on the
 * website, signing in never makes an account: "Create your account" does.
 * Offering Google means offering Sign in with Apple too (App Store 4.8).
 */
import { useEffect, useRef, useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import * as WebBrowser from "expo-web-browser";
import { api, ApiError } from "../api";
import { GoogleMark } from "../GoogleMark";
import { color, font, size, TAP } from "../theme";
import { Button, Txt } from "../ui";

/** Where the sign-in sheet hands back: `scheme` in app.json, and APP_RETURN on the server. */
const RETURN = "projectyou://auth";

/** What to say when Google comes back without signing her in. The server only
 *  ever sends one of these words; anything else reads as "didn't go through". */
const GOOGLE_SAYS: Record<string, string> = {
  "no-account":
    "No account is connected to that Google account yet. New here? Tap \u201cNew here? Create your account\u201d, then Continue with Google. Already have one? Sign in with your username, and connect Google on the website from Your account.",
  cancelled: "Google sign-in was cancelled. Nothing was changed.",
  unverified: "Google hasn\u2019t confirmed that email address yet, so it can\u2019t be used to sign in here.",
  coach: "Deepika\u2019s console is on the website. This app is for members.",
  closed: "Signing up isn\u2019t open yet. Deepika can add you.",
};
const GOOGLE_FAILED = "Google sign-in didn\u2019t go through. Please try again, or sign in with your username.";

/** One value from the address the sheet came back to. Plain parsing: a custom
 *  scheme is not something every URL implementation on a phone reads alike. */
function param(url: string, name: string): string | null {
  const m = url.match(new RegExp(`[?&]${name}=([^&#]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [making, setMaking] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<false | "form" | "google" | "apple">(false);
  const [problem, setProblem] = useState("");
  const [methods, setMethods] = useState({ google: false, apple: false });
  const [appleHere, setAppleHere] = useState(false);
  // Apple shares a name only the first time. If that first try is turned away
  // (no account yet), the name is kept for the try on "Create your account".
  const appleName = useRef("");

  useEffect(() => {
    api.methods().then(setMethods, () => undefined);
    if (Platform.OS === "ios") AppleAuthentication.isAvailableAsync().then(setAppleHere, () => undefined);
  }, []);

  const google = async () => {
    setBusy("google");
    setProblem("");
    try {
      const { url, key } = await api.googleStart(making ? "create" : "signin");
      const result = await WebBrowser.openAuthSessionAsync(url, RETURN);
      if (result.type !== "success") return; // closed the sheet: nothing to say
      const code = param(result.url, "code");
      if (!code) {
        setProblem(GOOGLE_SAYS[param(result.url, "error") ?? ""] ?? GOOGLE_FAILED);
        return;
      }
      await api.googleRedeem(code, key);
      onSignedIn();
    } catch (e) {
      setProblem(e instanceof ApiError ? e.message : GOOGLE_FAILED);
    } finally {
      setBusy(false);
    }
  };

  const apple = async () => {
    setBusy("apple");
    setProblem("");
    try {
      const { nonce, ticket } = await api.appleTicket();
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
        nonce,
      });
      const given = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ");
      if (given) appleName.current = given;
      await api.apple({
        identityToken: credential.identityToken,
        authorizationCode: credential.authorizationCode,
        ticket,
        intent: making ? "create" : "signin",
        name: appleName.current,
        typedName: name.trim(),
      });
      onSignedIn();
    } catch (e) {
      if ((e as { code?: string })?.code === "ERR_REQUEST_CANCELED") return;
      setProblem(e instanceof ApiError ? e.message : "Sign in with Apple didn\u2019t go through. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const go = async () => {
    setBusy("form");
    setProblem("");
    try {
      if (making) {
        await api.signUp(name.trim(), username.trim(), password);
      } else {
        const { role } = await api.signIn(username.trim(), password);
        if (role !== "member") {
          // Deepika's console is on the website; this app is for members.
          await api.signOut().catch(() => undefined);
          setProblem("Deepika's console is on the website. This app is for members.");
          return;
        }
      }
      onSignedIn();
    } catch (e) {
      setProblem(e instanceof ApiError ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const ready = username.trim() && password && (!making || name.trim());

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        {/* Deepika's logo, exactly as she made it, lifted off its white so it
            sits on the screen itself (brand/make-assets.mjs). */}
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
          accessibilityRole="header"
          accessibilityLabel="Project You by Deepika. Your journey to better health."
        />
        <Txt style={styles.lede}>
          Strength, energy and steadiness — built around your actual life, with someone who actually knows you.
        </Txt>

        {appleHere && methods.apple && (
          <View style={{ marginTop: 6, pointerEvents: busy ? "none" : "auto" }}>
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={
                making
                  ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP
                  : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
              }
              buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={14}
              style={styles.apple}
              onPress={apple}
            />
          </View>
        )}
        {methods.google && (
          <Pressable
            testID="google"
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            accessibilityState={{ disabled: Boolean(busy), busy: busy === "google" }}
            disabled={Boolean(busy)}
            onPress={google}
            style={({ pressed }) => [styles.google, (pressed || busy) && { opacity: 0.6 }]}
          >
            <GoogleMark />
            <Txt style={styles.googleText}>Continue with Google</Txt>
          </Pressable>
        )}
        {(methods.google || (appleHere && methods.apple)) && (
          <>
            <Txt variant="small" style={styles.hint}>
              {making
                ? "Makes your account from your name. No password to remember."
                : "For an account you made with Google or Apple, or connected to Google."}
            </Txt>
            <View style={styles.or} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View style={styles.rule} />
              <Txt variant="small" style={{ marginHorizontal: 10 }}>
                or
              </Txt>
              <View style={styles.rule} />
            </View>
          </>
        )}

        {making && (
          <Field label="Your name" value={name} onChange={setName} autoComplete="name" textContentType="name" />
        )}
        <Field
          label="Username"
          value={username}
          onChange={setUsername}
          autoComplete="username"
          textContentType="username"
          lower
        />
        <Field
          label="Password"
          value={password}
          onChange={setPassword}
          secure
          autoComplete={making ? "new-password" : "current-password"}
          textContentType={making ? "newPassword" : "password"}
          onSubmit={ready ? go : undefined}
        />
        {making && <Txt variant="small">At least 8 characters.</Txt>}

        {problem ? (
          <Txt style={styles.problem} accessibilityRole="text">
            {problem}
          </Txt>
        ) : null}

        <View style={{ height: 18 }} />
        <Button
          testID="go"
          label={making ? "Create your account" : "Sign in"}
          onPress={go}
          busy={busy === "form"}
          disabled={!ready || Boolean(busy)}
        />
        <Button
          kind="plain"
          label={making ? "I already have an account" : "New here? Create your account"}
          onPress={() => {
            setMaking((m) => !m);
            setProblem("");
          }}
        />
        <Txt variant="small" style={styles.forgot}>
          Forgotten your password? Deepika can set you a new one.
        </Txt>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  secure?: boolean;
  lower?: boolean;
  autoComplete?: "name" | "username" | "current-password" | "new-password";
  textContentType?: "name" | "username" | "password" | "newPassword";
  onSubmit?: () => void;
}) {
  return (
    <View style={{ marginTop: 14 }}>
      <Txt style={styles.fieldLabel}>{props.label}</Txt>
      <TextInput
        accessibilityLabel={props.label}
        value={props.value}
        onChangeText={props.onChange}
        secureTextEntry={props.secure}
        autoCapitalize={props.lower || props.secure ? "none" : "words"}
        autoCorrect={false}
        autoComplete={props.autoComplete}
        textContentType={props.textContentType}
        returnKeyType={props.onSubmit ? "go" : "next"}
        onSubmitEditing={props.onSubmit}
        maxFontSizeMultiplier={1.6}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 40 },
  // The logo's own shape, trimmed to the drawing (brand/make-assets.mjs): 720 × 601.
  // A size in numbers and "contain", so no screen can crop it.
  logo: { alignSelf: "center", width: 260, height: 217 },
  lede: { textAlign: "center", color: color.inkSoft, marginTop: 10, marginBottom: 18 },
  fieldLabel: { fontFamily: font.medium, fontSize: 15, marginBottom: 6 },
  input: {
    minHeight: TAP + 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    paddingHorizontal: 14,
    fontFamily: font.body,
    fontSize: size.body,
    color: color.ink,
  },
  problem: { color: color.attention, marginTop: 14 },
  apple: { width: "100%", height: TAP + 6 },
  google: {
    marginTop: 10,
    minHeight: TAP + 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleText: { fontFamily: font.semibold, fontSize: size.body, color: color.ink },
  hint: { textAlign: "center", marginTop: 8 },
  or: { flexDirection: "row", alignItems: "center", marginTop: 14, marginBottom: 2 },
  rule: { flex: 1, height: 1, backgroundColor: color.line },
  forgot: { textAlign: "center", marginTop: 6 },
});
