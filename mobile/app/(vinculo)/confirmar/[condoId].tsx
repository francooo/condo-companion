import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../../../src/api/client";
import { useAuth } from "../../../src/auth/AuthContext";
import { CondoRow } from "../../../src/components/CondoRow";
import { Body, Button, Checkbox, Field, Loading, Notice, Screen, Title } from "../../../src/components/ui";
import { space } from "../../../src/theme";

export default function ConfirmMembership() {
  const { condoId } = useLocalSearchParams<{ condoId: string }>();
  const { membership, refresh } = useAuth();
  const condo = useQuery({ queryKey: ["condo", condoId], queryFn: () => api.condoSummary(condoId) });
  const [form, setForm] = useState({ unit: "", block: "", invite_code: "" });
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const needsTerms = !membership?.terms_accepted;
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    if (!form.unit.trim()) return setError("Informe a sua unidade (apartamento ou casa).");
    if (needsTerms && !terms) return setError("É preciso aceitar os termos de uso para solicitar acesso.");
    setError(null);
    setLoading(true);
    try {
      await api.requestMembership({
        condo_id: condoId,
        unit: form.unit.trim(),
        block: form.block.trim() || undefined,
        invite_code: form.invite_code.trim() || undefined,
        accept_terms: needsTerms ? true : undefined,
      });
      await refresh(); // a guarda de sessão leva para "aguardando"
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }

  if (condo.isLoading) return <Loading />;
  if (!condo.data) {
    return (
      <Screen>
        <Notice>{(condo.error as Error | null)?.message ?? "Condomínio não encontrado."}</Notice>
        <Button label="Voltar para a busca" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: space(2), marginTop: space(4) }}>
        <Title>Confirme seu vínculo</Title>
        <Body muted>Informe a sua unidade. A administração confere os dados antes de liberar o acesso.</Body>
      </View>

      <CondoRow condo={condo.data.condo} />

      {error ? <Notice>{error}</Notice> : null}

      <Field label="Unidade" value={form.unit} onChangeText={set("unit")} placeholder="Ex.: 302" />
      <Field label="Bloco ou torre (opcional)" value={form.block} onChangeText={set("block")} placeholder="Ex.: B" />
      <Field
        label="Código de convite (opcional)"
        value={form.invite_code}
        onChangeText={set("invite_code")}
        autoCapitalize="characters"
        hint="Se a administração enviou um código, ele agiliza a aprovação."
      />
      {needsTerms ? (
        <Checkbox checked={terms} onChange={setTerms}>
          Li e aceito os termos de uso e a política de privacidade do Condo App.
        </Checkbox>
      ) : null}

      <Button label="Solicitar acesso" onPress={submit} loading={loading} />
      <Button label="Escolher outro condomínio" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
