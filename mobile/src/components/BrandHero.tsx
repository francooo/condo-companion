import { Building2, Sparkles } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { colors, radius } from "../theme";

/** Painel creme com prédios e o "brilho" do assistente, como nos mockups (boas-vindas, login). */
export function BrandHero({ height = 200 }: { height?: number }) {
  return (
    <View style={[s.hero, { height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={s.row}>
        <View style={[s.tower, { height: height * 0.42 }]}>
          <Building2 size={28} color={colors.ink} />
        </View>
        <View style={[s.tower, s.tall, { height: height * 0.62 }]}>
          <Building2 size={36} color={colors.ink} />
        </View>
        <View style={[s.tower, { height: height * 0.5 }]}>
          <Building2 size={30} color={colors.ink} />
        </View>
      </View>
      <View style={s.spark}>
        <Sparkles size={22} color={colors.ink} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: colors.warm, borderRadius: radius.xl, overflow: "hidden", justifyContent: "flex-end", alignItems: "center" },
  row: { flexDirection: "row", alignItems: "flex-end", gap: 10 },
  tower: {
    width: 64,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    alignItems: "center",
    paddingTop: 14,
  },
  tall: { width: 78, backgroundColor: colors.brandSoft },
  spark: {
    position: "absolute",
    top: 22,
    right: 26,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.brand,
    alignItems: "center",
    justifyContent: "center",
  },
});
