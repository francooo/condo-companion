import { router } from "expo-router";
import { AlertTriangle, FileText, RotateCcw } from "lucide-react-native";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import type { ChatMessageRecord } from "../api/types";
import { colors, fonts, radius, space } from "../theme";

/** Mensagem na tela: registro do servidor ou pergunta ainda local (enviando / falhou ao enviar). */
export type UiMessage = ChatMessageRecord & { local?: "sending" | "failed" };

const OUTCOME_NOTE: Partial<Record<NonNullable<ChatMessageRecord["outcome"]>, string>> = {
  not_found: "Não encontrei isso nos documentos do condomínio.",
  out_of_scope: "Pergunta fora dos assuntos do condomínio.",
};

export function MessageBubble({
  message,
  onRetry,
  onResend,
  retrying,
}: {
  message: UiMessage;
  onRetry?: () => void;
  onResend?: () => void;
  retrying?: boolean;
}) {
  const mine = message.role === "user";
  const failedAnswer = message.role === "assistant" && message.outcome === "error";
  const note = message.outcome ? OUTCOME_NOTE[message.outcome] : undefined;

  return (
    <View style={{ alignItems: mine ? "flex-end" : "flex-start", gap: space(1.5) }}>
      <View style={[s.bubble, mine ? s.mine : s.theirs, failedAnswer && s.failed]}>
        {failedAnswer ? (
          <View style={{ flexDirection: "row", gap: space(2), alignItems: "center" }}>
            <AlertTriangle size={16} color={colors.danger} />
            <Text style={[s.text, { color: colors.danger, flex: 1 }]}>Erro temporário ao responder.</Text>
          </View>
        ) : (
          <Text style={s.text} selectable>
            {message.content}
          </Text>
        )}

        {note ? <Text style={s.note}>{note}</Text> : null}

        {message.sources?.length ? (
          <View style={{ gap: space(2), marginTop: space(1) }}>
            <Text style={s.sourcesTitle}>Fontes consultadas</Text>
            {message.sources.map((src, i) => (
              <Pressable
                key={`${src.document_id}-${src.page}-${i}`}
                accessibilityRole="link"
                accessibilityLabel={`Abrir ${src.filename}${src.page ? `, página ${src.page}` : ""}`}
                onPress={() =>
                  router.push({ pathname: "/fonte/[documentId]", params: { documentId: src.document_id, pagina: String(src.page ?? 1) } })
                }
                style={({ pressed }) => [s.source, pressed && { opacity: 0.7 }]}
              >
                <FileText size={16} color={colors.brandDark} />
                <Text style={s.sourceText} numberOfLines={1}>
                  {src.filename}
                  {src.page ? ` · pág. ${src.page}` : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {message.local === "sending" ? <Text style={s.meta}>Enviando…</Text> : null}
      {message.local === "failed" ? (
        <Pressable onPress={onResend} accessibilityRole="button" style={s.action} hitSlop={8}>
          <RotateCcw size={14} color={colors.danger} />
          <Text style={[s.meta, { color: colors.danger }]}>Não enviada. Toque para reenviar</Text>
        </Pressable>
      ) : null}
      {failedAnswer ? (
        <Pressable onPress={onRetry} disabled={retrying} accessibilityRole="button" style={s.action} hitSlop={8}>
          {retrying ? <ActivityIndicator size="small" color={colors.ink} /> : <RotateCcw size={14} color={colors.ink} />}
          <Text style={[s.meta, { color: colors.ink }]}>Tentar de novo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  bubble: { maxWidth: "88%", borderRadius: radius.lg, paddingHorizontal: space(4), paddingVertical: space(3), gap: space(2) },
  mine: { backgroundColor: colors.brandSoft, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: colors.bubbleAssistant, borderBottomLeftRadius: 6 },
  failed: { backgroundColor: colors.dangerSoft },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  note: { fontFamily: fonts.medium, fontSize: 13, color: colors.warning },
  sourcesTitle: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 0.6, textTransform: "uppercase", color: colors.muted },
  source: {
    flexDirection: "row",
    alignItems: "center",
    gap: space(2),
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space(3),
    paddingVertical: space(2),
  },
  sourceText: { flex: 1, fontFamily: fonts.medium, fontSize: 14, color: colors.ink },
  meta: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  action: { flexDirection: "row", alignItems: "center", gap: space(1.5) },
});
