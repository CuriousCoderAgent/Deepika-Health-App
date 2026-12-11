/**
 * The few pieces every screen is built from. Sizes follow the website's
 * accessibility floor (CLAUDE.md): 17pt body text, 44pt tap targets, and text
 * that grows with the phone's own text-size setting.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, font, size, TAP } from "./theme";

type TxtProps = {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  variant?: "body" | "small" | "title" | "display" | "label";
  numberOfLines?: number;
  accessibilityRole?: "header" | "text";
};

/** Text in the app's type. "label" is the small spaced capitals above a section. */
export function Txt({ children, style, variant = "body", numberOfLines, accessibilityRole }: TxtProps) {
  return (
    <Text
      numberOfLines={numberOfLines}
      accessibilityRole={accessibilityRole}
      maxFontSizeMultiplier={1.6}
      style={[styles.base, styles[variant], style]}
    >
      {children}
    </Text>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "plain";
  busy?: boolean;
  disabled?: boolean;
  testID?: string;
};

export function Button({ label, onPress, kind = "primary", busy, disabled, testID }: ButtonProps) {
  const off = disabled || busy;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(off), busy: Boolean(busy) }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        kind === "primary" && styles.primary,
        kind === "secondary" && styles.secondary,
        kind === "plain" && styles.plain,
        (pressed || off) && { opacity: off ? 0.45 : 0.8 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={kind === "primary" ? "#fff" : color.ink} />
      ) : (
        <Txt style={[styles.buttonText, kind === "primary" && { color: "#fff" }, kind === "plain" && { color: color.stretch }]}>
          {label}
        </Txt>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** A sheet from the bottom of the screen, over a dimmed Today. */
export function Sheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
      <View style={[styles.sheet, { paddingBottom: 20 + insets.bottom }]} accessibilityViewIsModal>
        <View style={styles.grabber} />
        <View style={styles.sheetHead}>
          <Txt variant="title" style={{ flex: 1 }} accessibilityRole="header">
            {title}
          </Txt>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
            <Txt style={{ fontSize: 22, color: color.inkSoft }}>×</Txt>
          </Pressable>
        </View>
        {children}
      </View>
    </Modal>
  );
}

export type ToastNote = { text: string; undo?: () => void } | null;

/** "Recorded", with Undo, as on the website. Gone after a few seconds. */
export function Toast({ note, onDone }: { note: ToastNote; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const fade = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState<ToastNote>(null);
  useEffect(() => {
    if (!note) return;
    setShown(note);
    Animated.timing(fade, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    const t = setTimeout(() => {
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        setShown(null);
        onDone();
      });
    }, 4500);
    return () => clearTimeout(t);
  }, [note, fade, onDone]);
  if (!shown) return null;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[styles.toast, { bottom: 84 + insets.bottom, opacity: fade }]}
    >
      <Txt style={{ color: "#fff", flex: 1 }}>{shown.text}</Txt>
      {shown.undo && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            shown.undo?.();
            setShown(null);
            onDone();
          }}
          style={styles.undo}
        >
          <Txt style={{ color: color.min, fontFamily: font.semibold }}>Undo</Txt>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { color: color.ink, fontFamily: font.body, fontSize: size.body, lineHeight: 24 },
  body: {},
  small: { fontSize: size.small, lineHeight: 20, color: color.inkSoft },
  title: { fontFamily: font.semibold, fontSize: size.title, lineHeight: 26 },
  display: { fontFamily: font.display, fontSize: size.display, lineHeight: 34 },
  label: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, letterSpacing: 2, color: color.inkFaint, textTransform: "uppercase" },
  button: { minHeight: TAP + 6, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  primary: { backgroundColor: color.ink },
  secondary: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  plain: { backgroundColor: "transparent", minHeight: TAP },
  buttonText: { fontFamily: font.semibold, fontSize: size.body },
  card: {
    backgroundColor: color.card,
    borderRadius: 22,
    padding: 18,
    shadowColor: "#15232F",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  scrim: { flex: 1, backgroundColor: "rgba(21,35,47,0.35)" },
  sheet: { backgroundColor: color.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10 },
  grabber: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: color.line, marginBottom: 12 },
  sheetHead: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  close: { width: TAP, height: TAP, alignItems: "center", justifyContent: "center", marginRight: -10 },
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    backgroundColor: color.ink,
    borderRadius: 14,
    paddingHorizontal: 16,
    minHeight: TAP + 8,
    flexDirection: "row",
    alignItems: "center",
  },
  undo: { minHeight: TAP, minWidth: TAP, justifyContent: "center", paddingHorizontal: 8 },
});
