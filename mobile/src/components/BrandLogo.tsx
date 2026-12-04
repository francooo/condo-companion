import { Building2 } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme";

/** Marca "condo app", igual à da web (src/components/app/Brand.tsx): ícone amarelo com o prédio + wordmark. */
export function BrandLogo({ compact, tagline }: { compact?: boolean; tagline?: string }) {
  const tile = compact ? 36 : 56;
  return (
    <View style={s.row} accessibilityRole="header" accessibilityLabel="condo app">
      <View style={[s.tile, { width: tile, height: tile, borderRadius: compact ? 12 : 16 }]}>
        <Building2 size={compact ? 20 : 28} color={colors.ink} />
      </View>
      <View>
        <Text style={[s.word, { fontSize: compact ? 18 : 24 }]}>condo app</Text>
        {tagline ? <Text style={s.tagline}>{tagline}</Text> : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  tile: { backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  word: { fontFamily: fonts.display, color: colors.ink, letterSpacing: -0.4 },
  tagline: { fontFamily: fonts.medium, fontSize: 11, letterSpacing: 1.8, textTransform: "uppercase", color: colors.muted },
});
