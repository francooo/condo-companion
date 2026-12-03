import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router, useFocusEffect } from "expo-router";
import { ChevronRight, FileText, MessageCircle, Trash2 } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "../../src/api/client";
import type { ConversationSummary } from "../../src/api/types";
import { Body, Eyebrow, IconTile, Notice, Screen, Title } from "../../src/components/ui";
import { colors, fonts, radius, space } from "../../src/theme";

const when = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
};

export default function HistoryScreen() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const qc = useQueryClient();

  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const list = useQuery({ queryKey: ["conversations", term], queryFn: () => api.conversations(term) });

  // Volta para a aba: atualiza com as conversas novas do chat.
  useFocusEffect(
    useCallback(() => {
      void list.refetch();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
  );

  function remove(c: ConversationSummary) {
    Alert.alert("Apagar conversa?", `"${c.title}" será removida do seu histórico.`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Apagar",
        style: "destructive",
        onPress: async () => {
          try {
            await api.deleteConversation(c.id);
            await qc.invalidateQueries({ queryKey: ["conversations"] });
          } catch (e) {
            Alert.alert("Não foi possível apagar", (e as Error).message);
          }
        },
      },
    ]);
  }

  return (
    <Screen scroll={false} edges={["top"]}>
      <FlatList
        data={list.data?.conversations ?? []}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: space(5), gap: space(3), flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} />}
        ListHeaderComponent={
          <View style={{ gap: space(4), marginBottom: space(2) }}>
            <View style={{ gap: space(1) }}>
              <Eyebrow>Suas conversas</Eyebrow>
              <Title>Histórico</Title>
            </View>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Buscar nas conversas"
              placeholderTextColor="#9A9A9A"
              style={s.search}
              returnKeyType="search"
            />
            {list.isError ? <Notice>{(list.error as Error).message}</Notice> : null}
          </View>
        }
        ListEmptyComponent={
          list.isLoading ? (
            <ActivityIndicator color={colors.ink} style={{ marginTop: space(8) }} />
          ) : (
            <View style={{ alignItems: "center", gap: space(3), marginTop: space(10) }}>
              <IconTile size={56}>
                <MessageCircle size={26} color={colors.ink} />
              </IconTile>
              <Body muted style={{ textAlign: "center" }}>
                {term ? `Nenhuma conversa encontrada para "${term}".` : "Suas conversas com o assistente aparecem aqui."}
              </Body>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.navigate({ pathname: "/chat", params: { id: item.id } })}
            onLongPress={() => remove(item)}
            style={({ pressed }) => [s.row, pressed && { opacity: 0.8 }]}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={s.title} numberOfLines={2}>
                {item.title}
              </Text>
              <View style={{ flexDirection: "row", gap: space(2), alignItems: "center" }}>
                <Text style={s.meta}>
                  {when(item.updated_at)} · {item.message_count} mensagens
                </Text>
                {item.has_sources ? <FileText size={13} color={colors.muted} /> : null}
              </View>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Apagar conversa" hitSlop={10} onPress={() => remove(item)}>
              <Trash2 size={18} color={colors.muted} />
            </Pressable>
            <ChevronRight size={18} color={colors.muted} />
          </Pressable>
        )}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  search: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: space(4),
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(3),
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space(4),
  },
  title: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.muted },
});
