import { Building2, ChevronRight } from "lucide-react-native";
import { Image, Pressable, Text, View } from "react-native";
import type { CondoSummary } from "../api/types";
import { assetUrl } from "../config";
import { colors, fonts, radius, space } from "../theme";
import { IconTile } from "./ui";

export const condoAddress = (c: CondoSummary) => [c.address, [c.city, c.state].filter(Boolean).join(" - ")].filter(Boolean).join(", ");

export function CondoLogo({ condo, size = 48 }: { condo: Pick<CondoSummary, "logo_url">; size?: number }) {
  const uri = assetUrl(condo.logo_url);
  if (uri) return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 3.2 }} accessibilityIgnoresInvertColors />;
  return (
    <IconTile size={size}>
      <Building2 size={size * 0.46} color={colors.ink} />
    </IconTile>
  );
}

export function CondoRow({ condo, onPress }: { condo: CondoSummary; onPress?: () => void }) {
  const address = condoAddress(condo);
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: space(3),
        padding: space(4),
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <CondoLogo condo={condo} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: colors.ink }}>{condo.name}</Text>
        {address ? <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted }}>{address}</Text> : null}
      </View>
      {onPress ? <ChevronRight size={20} color={colors.muted} /> : null}
    </Pressable>
  );
}
