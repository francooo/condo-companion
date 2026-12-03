import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, ChevronRight, FileText, X } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { api } from "../../src/api/client";
import { Body, Card, Eyebrow, IconTile, Notice, Screen } from "../../src/components/ui";
import { colors, fonts, radius, space } from "../../src/theme";

/** Texto da página citada pelo assistente, com navegação entre páginas do documento. */
export default function SourceScreen() {
  const { documentId, pagina } = useLocalSearchParams<{ documentId: string; pagina?: string }>();
  const [page, setPage] = useState(Math.max(1, Number(pagina) || 1));
  const query = useQuery({ queryKey: ["doc-page", documentId, page], queryFn: () => api.documentPage(documentId, page) });
  const total = query.data?.document.page_count;

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space(3) }}>
        <IconTile>
          <FileText size={22} color={colors.ink} />
        </IconTile>
        <View style={{ flex: 1 }}>
          <Eyebrow>Fonte consultada</Eyebrow>
          <Text style={s.filename} numberOfLines={2}>
            {query.data?.document.filename ?? "Documento"}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={10} onPress={() => router.back()} style={s.close}>
          <X size={20} color={colors.ink} />
        </Pressable>
      </View>

      {query.isLoading ? (
        <ActivityIndicator color={colors.ink} style={{ marginTop: space(8) }} />
      ) : query.isError ? (
        <Notice>{(query.error as Error).message}</Notice>
      ) : (
        <Card>
          <Eyebrow>
            Página {page}
            {total ? ` de ${total}` : ""}
          </Eyebrow>
          <Body selectable>{query.data?.content || "Esta página não tem texto extraído."}</Body>
        </Card>
      )}

      {total && total > 1 ? (
        <View style={s.pager}>
          <Pressable
            accessibilityRole="button"
            disabled={page <= 1}
            onPress={() => setPage((p) => p - 1)}
            style={[s.pageBtn, page <= 1 && { opacity: 0.4 }]}
          >
            <ChevronLeft size={18} color={colors.ink} />
            <Text style={s.pageText}>Anterior</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={page >= total}
            onPress={() => setPage((p) => p + 1)}
            style={[s.pageBtn, page >= total && { opacity: 0.4 }]}
          >
            <Text style={s.pageText}>Próxima</Text>
            <ChevronRight size={18} color={colors.ink} />
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  filename: { fontFamily: fonts.displaySemi, fontSize: 17, color: colors.ink },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface },
  pager: { flexDirection: "row", justifyContent: "space-between" },
  pageBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(1),
    paddingHorizontal: space(4),
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pageText: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
});
