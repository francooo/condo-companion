import { Check } from "lucide-react-native";
import type { ComponentRef, ReactNode, Ref } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { colors, fonts, radius, space } from "../theme";

/** Tela padrão: fundo quente, área segura, rolagem e teclado. */
export function Screen({
  children,
  scroll = true,
  edges = ["top", "bottom"],
  contentStyle,
  refreshControl,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ComponentProps<typeof ScrollView>["refreshControl"];
}) {
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[styles.content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Body({
  children,
  style,
  muted,
  selectable,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  selectable?: boolean;
}) {
  return (
    <Text selectable={selectable} style={[styles.body, muted && { color: colors.muted }, style]}>
      {children}
    </Text>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const v = buttonVariants[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [styles.button, v.box, off && { opacity: 0.55 }, pressed && { opacity: 0.8 }, style]}
    >
      {loading ? (
        <ActivityIndicator color={v.text.color} />
      ) : (
        <>
          {icon}
          <Text style={[styles.buttonText, v.text]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const buttonVariants: Record<ButtonVariant, { box: ViewStyle; text: TextStyle }> = {
  primary: { box: { backgroundColor: colors.brand }, text: { color: colors.ink } },
  secondary: { box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }, text: { color: colors.ink } },
  ghost: { box: { backgroundColor: "transparent" }, text: { color: colors.ink } },
  danger: { box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.dangerSoft }, text: { color: colors.danger } },
};

export type TextInputRef = ComponentRef<typeof TextInput>;

export function Field({
  label,
  hint,
  style,
  ref,
  ...props
}: Omit<TextInputProps, "ref"> & { label: string; hint?: string; ref?: Ref<TextInputRef> }) {
  return (
    <View style={{ gap: space(1.5) }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput ref={ref} placeholderTextColor="#9A9A9A" style={[styles.input, style]} {...props} />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: "row", gap: space(3), alignItems: "flex-start" }}
    >
      <View style={[styles.checkbox, checked && { backgroundColor: colors.ink, borderColor: colors.ink }]}>
        {checked ? <Check size={14} color="#fff" strokeWidth={3} /> : null}
      </View>
      <Text style={[styles.body, { flex: 1, fontSize: 14 }]}>{children}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Mensagem de erro em destaque (vermelho suave). */
export function Notice({ children, tone = "danger" }: { children: ReactNode; tone?: "danger" | "warning" | "info" | "success" }) {
  const map = {
    danger: [colors.dangerSoft, colors.danger],
    warning: [colors.warningSoft, colors.warning],
    info: [colors.infoSoft, colors.info],
    success: [colors.successSoft, colors.success],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View accessibilityRole="alert" style={[styles.notice, { backgroundColor: bg }]}>
      <Text style={[styles.body, { color: fg, fontSize: 14 }]}>{children}</Text>
    </View>
  );
}

export function StatusPill({ label, tone }: { label: string; tone: "success" | "warning" | "danger" | "info" }) {
  const map = {
    success: [colors.successSoft, colors.success],
    warning: [colors.warningSoft, colors.warning],
    danger: [colors.dangerSoft, colors.danger],
    info: [colors.infoSoft, colors.info],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text style={{ fontFamily: fonts.semibold, fontSize: 13, color: fg }}>{label}</Text>
    </View>
  );
}

export function IconTile({ children, size = 48 }: { children: ReactNode; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 3.2, backgroundColor: colors.brandSoft, alignItems: "center", justifyContent: "center" }}>
      {children}
    </View>
  );
}

export function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={10}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
      <ActivityIndicator color={colors.ink} />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: space(6), gap: space(5), flexGrow: 1 },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 1.6, textTransform: "uppercase", color: colors.muted },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.8, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  label: { fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  hint: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: space(4),
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: space(6),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space(2),
  },
  buttonText: { fontFamily: fonts.semibold, fontSize: 16 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#BDBDBD",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: space(5), gap: space(3) },
  notice: { borderRadius: radius.md, padding: space(4) },
  pill: { flexDirection: "row", alignItems: "center", gap: space(1.5), alignSelf: "flex-start", borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: space(1) },
  dot: { width: 7, height: 7, borderRadius: 4 },
  link: { fontFamily: fonts.semibold, fontSize: 15, color: colors.brandDark, textDecorationLine: "underline" },
});
