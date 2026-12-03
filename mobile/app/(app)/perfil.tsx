import { useState } from "react";
import { Alert, View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { CondoRow } from "../../src/components/CondoRow";
import { Body, Button, Card, Eyebrow, Field, Notice, Screen, Title } from "../../src/components/ui";
import { space } from "../../src/theme";

export default function ProfileScreen() {
  const { user, membership, setUser, signOut } = useAuth();
  const [form, setForm] = useState({ full_name: user?.full_name ?? "", phone: user?.phone ?? "" });
  const [pwd, setPwd] = useState({ current: "", next: "" });
  const [msg, setMsg] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const [saving, setSaving] = useState<"profile" | "password" | null>(null);
  const isManager = user?.role === "admin" || user?.role === "superadmin";

  async function saveProfile() {
    setSaving("profile");
    setMsg(null);
    try {
      const { user: updated } = await api.updateMe({ full_name: form.full_name.trim(), phone: form.phone.trim() });
      setUser(updated);
      setMsg({ tone: "success", text: "Perfil atualizado." });
    } catch (e) {
      setMsg({ tone: "danger", text: (e as Error).message });
    } finally {
      setSaving(null);
    }
  }

  async function savePassword() {
    if (pwd.next.length < 6) return setMsg({ tone: "danger", text: "A nova senha precisa de ao menos 6 caracteres." });
    setSaving("password");
    setMsg(null);
    try {
      await api.changePassword(pwd.current, pwd.next);
      setPwd({ current: "", next: "" });
      setMsg({ tone: "success", text: user?.has_password === false ? "Senha criada." : "Senha alterada." });
    } catch (e) {
      setMsg({ tone: "danger", text: (e as Error).message });
    } finally {
      setSaving(null);
    }
  }

  function confirmSignOut() {
    Alert.alert("Sair da conta?", "Você vai precisar entrar de novo para usar o assistente.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => void signOut() },
    ]);
  }

  const unit = [membership?.unit && `Unidade ${membership.unit}`, membership?.block && `Bloco ${membership.block}`].filter(Boolean).join(" · ");

  return (
    <Screen edges={["top"]}>
      <View style={{ gap: space(1) }}>
        <Eyebrow>Sua conta</Eyebrow>
        <Title>Perfil</Title>
        <Body muted>{user?.email}</Body>
      </View>

      {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}

      {membership?.condo ? (
        <Card>
          <Eyebrow>Condomínio</Eyebrow>
          <CondoRow condo={membership.condo} />
          {unit ? <Body>{unit}</Body> : null}
        </Card>
      ) : null}
      {isManager ? <Notice tone="info">A gestão do condomínio (documentos, moradores e assistente) é feita na versão web.</Notice> : null}

      <Card>
        <Eyebrow>Dados pessoais</Eyebrow>
        <Field label="Nome completo" value={form.full_name} onChangeText={(v) => setForm((f) => ({ ...f, full_name: v }))} />
        <Field
          label="Celular"
          value={form.phone}
          onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))}
          keyboardType="phone-pad"
          placeholder="(11) 90000-0000"
        />
        <Button label="Salvar" onPress={saveProfile} loading={saving === "profile"} />
      </Card>

      <Card>
        <Eyebrow>{user?.has_password === false ? "Criar senha" : "Alterar senha"}</Eyebrow>
        {user?.has_password !== false ? (
          <Field
            label="Senha atual"
            value={pwd.current}
            onChangeText={(v) => setPwd((p) => ({ ...p, current: v }))}
            secureTextEntry
            autoComplete="password"
          />
        ) : (
          <Body muted style={{ fontSize: 14 }}>
            Sua conta entra pelo Google. Crie uma senha para entrar também com e-mail.
          </Body>
        )}
        <Field
          label="Nova senha"
          value={pwd.next}
          onChangeText={(v) => setPwd((p) => ({ ...p, next: v }))}
          secureTextEntry
          autoComplete="new-password"
        />
        <Button label="Salvar senha" variant="secondary" onPress={savePassword} loading={saving === "password"} />
      </Card>

      <Button label="Sair da conta" variant="danger" onPress={confirmSignOut} />
    </Screen>
  );
}
