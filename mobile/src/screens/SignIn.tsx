/**
 * Signing in, or making an account. The same accounts as the website: one
 * username and password works in both.
 */
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Sprout } from "lucide-react-native";
import { BRAND } from "../../../lib/brand";
import { api, ApiError } from "../api";
import { color, font, size, TAP } from "../theme";
import { Button, Txt } from "../ui";

export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [making, setMaking] = useState(false);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const go = async () => {
    setBusy(true);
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
        <View style={styles.mark}>
          <Sprout size={24} color={color.stretch} strokeWidth={1.8} />
        </View>
        <Txt variant="display" style={styles.brand} accessibilityRole="header">
          {BRAND}
        </Txt>
        <Txt style={styles.lede}>
          Strength, energy and steadiness — built around your actual life, with someone who actually knows you.
        </Txt>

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
          busy={busy}
          disabled={!ready}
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
  mark: {
    alignSelf: "center",
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: color.effortTint,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { textAlign: "center", marginTop: 16, fontSize: 34, lineHeight: 40 },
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
  forgot: { textAlign: "center", marginTop: 6 },
});
