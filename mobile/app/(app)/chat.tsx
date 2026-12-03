import { useNetInfo } from "@react-native-community/netinfo";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowUp, Sparkles, SquarePen, WifiOff } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ApiError, api, isNetworkError } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { CondoLogo } from "../../src/components/CondoRow";
import { MessageBubble, type UiMessage } from "../../src/components/MessageBubble";
import { Body, Notice, Screen } from "../../src/components/ui";
import { colors, fonts, radius, space } from "../../src/theme";

const MAX_CHARS = 2000;

export default function Chat() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const net = useNetInfo();
  const offline = net.isConnected === false;

  const agentQuery = useQuery({ queryKey: ["agent"], queryFn: api.agent });
  const agent = agentQuery.data?.agent;

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [text, setText] = useState("");
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [agentBlocked, setAgentBlocked] = useState(false);
  const conversationRef = useRef<string | null>(null);
  const listRef = useRef<FlatList<UiMessage>>(null);

  // Abre a conversa escolhida no histórico, ou começa uma nova (id vazio).
  useEffect(() => {
    const target = id || null;
    if (target === conversationRef.current) return;
    conversationRef.current = target;
    setNotice(null);
    if (!target) {
      setMessages([]);
      return;
    }
    setLoadingConversation(true);
    api
      .conversation(target)
      .then(({ messages: list }) => {
        if (conversationRef.current === target) setMessages(list);
      })
      .catch((e: Error) => setNotice(e.message))
      .finally(() => setLoadingConversation(false));
  }, [id]);

  const send = useCallback(async (question: string, replaceLocalId?: string) => {
    const localId = replaceLocalId ?? `local-${Date.now()}`;
    const local: UiMessage = {
      id: localId,
      conversation_id: conversationRef.current ?? "",
      role: "user",
      content: question,
      outcome: null,
      intent: null,
      sources: [],
      created_at: new Date().toISOString(),
      local: "sending",
    };
    setNotice(null);
    setMessages((list) => (replaceLocalId ? list.map((m) => (m.id === localId ? local : m)) : [...list, local]));

    try {
      const res = await api.sendQuestion(question, conversationRef.current ?? undefined);
      const isNew = conversationRef.current !== res.conversation.id;
      conversationRef.current = res.conversation.id;
      setMessages((list) => [...list.filter((m) => m.id !== localId), res.user_message, res.assistant_message]);
      if (isNew) router.setParams({ id: res.conversation.id });
    } catch (e) {
      setMessages((list) => list.map((m) => (m.id === localId ? { ...m, local: "failed" } : m)));
      if (e instanceof ApiError && e.code === "agent_unavailable") setAgentBlocked(true);
      else if (!isNetworkError(e)) setNotice((e as Error).message);
    }
  }, []);

  async function retry(messageId: string) {
    setRetryingId(messageId);
    try {
      const { assistant_message } = await api.retryMessage(messageId);
      setMessages((list) => list.map((m) => (m.id === messageId ? assistant_message : m)));
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setRetryingId(null);
    }
  }

  function submit(value = text) {
    const q = value.trim();
    if (!q || offline || blocked) return;
    setText("");
    void send(q);
  }

  const blocked = agentBlocked || agent?.enabled === false;
  const sending = messages.some((m) => m.local === "sending");
  const condoName = user?.condo_branding?.display_name ?? user?.condo_name ?? "Seu condomínio";

  return (
    <Screen scroll={false} edges={["top"]}>
      <View style={s.header}>
        <CondoLogo condo={{ logo_url: user?.condo_branding?.logo_url ?? null }} size={40} />
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle} numberOfLines={1}>
            {agent?.name ?? "Assistente"}
          </Text>
          <Text style={s.headerSub} numberOfLines={1}>
            {blocked ? "Indisponível" : "Disponível"} · {condoName}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nova conversa"
          hitSlop={10}
          onPress={() => router.setParams({ id: "" })}
          style={s.iconButton}
        >
          <SquarePen size={20} color={colors.ink} />
        </Pressable>
      </View>

      {offline ? (
        <View style={s.offline}>
          <WifiOff size={16} color={colors.warning} />
          <Text style={[s.headerSub, { color: colors.warning }]}>Sem conexão. Conecte-se à internet para enviar perguntas.</Text>
        </View>
      ) : null}

      {loadingConversation || agentQuery.isLoading ? (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <ActivityIndicator color={colors.ink} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: space(5), gap: space(4), flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              retrying={retryingId === item.id}
              onRetry={() => retry(item.id)}
              onResend={() => send(item.content, item.id)}
            />
          )}
          ListEmptyComponent={
            <View style={{ gap: space(4), flex: 1, justifyContent: "flex-end" }}>
              <View style={s.greeting}>
                <View style={s.spark}>
                  <Sparkles size={20} color={colors.ink} />
                </View>
                <Body>{agent?.greeting ?? "Olá! Pergunte sobre as regras e os documentos do seu condomínio."}</Body>
              </View>
              {!blocked && agent?.suggestions?.length ? (
                <View style={{ gap: space(2) }}>
                  <Text style={s.suggestTitle}>Sugestões</Text>
                  {agent.suggestions.map((sug) => (
                    <Pressable key={sug} onPress={() => submit(sug)} style={({ pressed }) => [s.suggestion, pressed && { opacity: 0.7 }]}>
                      <Text style={s.suggestionText}>{sug}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          }
          ListFooterComponent={
            sending ? (
              <View style={[s.typing]}>
                <ActivityIndicator size="small" color={colors.muted} />
                <Text style={s.headerSub}>{agent?.name ?? "Assistente"} está consultando os documentos…</Text>
              </View>
            ) : undefined
          }
        />
      )}

      <View style={{ paddingHorizontal: space(4), gap: space(2) }}>
        {blocked ? <Notice tone="warning">O assistente deste condomínio ainda não foi liberado pela administração.</Notice> : null}
        {notice ? <Notice>{notice}</Notice> : null}
      </View>

      <View style={s.composer}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={blocked ? "Assistente indisponível" : "Pergunte sobre o seu condomínio"}
          placeholderTextColor="#9A9A9A"
          multiline
          maxLength={MAX_CHARS}
          editable={!blocked}
          style={s.input}
          accessibilityLabel="Sua pergunta"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar pergunta"
          onPress={() => submit()}
          disabled={!text.trim() || offline || blocked}
          style={[s.send, (!text.trim() || offline || blocked) && { opacity: 0.4 }]}
        >
          <ArrowUp size={20} color={colors.ink} strokeWidth={2.5} />
        </Pressable>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(3),
    paddingHorizontal: space(5),
    paddingVertical: space(3),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerTitle: { fontFamily: fonts.displaySemi, fontSize: 17, color: colors.ink },
  headerSub: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, flexShrink: 1 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  offline: { flexDirection: "row", gap: space(2), alignItems: "center", backgroundColor: colors.warningSoft, paddingHorizontal: space(5), paddingVertical: space(2) },
  greeting: { flexDirection: "row", gap: space(3), backgroundColor: colors.bubbleAssistant, borderRadius: radius.lg, padding: space(4) },
  spark: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
  suggestTitle: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase", color: colors.muted },
  suggestion: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space(4) },
  suggestionText: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  typing: { flexDirection: "row", gap: space(2), alignItems: "center", marginTop: space(2) },
  composer: { flexDirection: "row", alignItems: "flex-end", gap: space(2), padding: space(3), paddingHorizontal: space(4) },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 140,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: space(4),
    paddingTop: 13,
    paddingBottom: 13,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  send: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.brand, alignItems: "center", justifyContent: "center" },
});
