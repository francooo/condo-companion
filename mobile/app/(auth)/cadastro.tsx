import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { Body, Button, Checkbox, Field, Link, Notice, Screen, Title } from "../../src/components/ui";
import { space } from "../../src/theme";

export default function Signup() {
  const { signIn } = useAuth();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function submit() {
    if (!form.full_name.trim() || !form.email.trim() || !form.password) return setError("Preencha nome, e-mail e senha.");
    if (form.password.length < 6) return setError("A senha deve ter pelo menos 6 caracteres.");
    if (!terms) return setError("É preciso aceitar os termos de uso para criar a conta.");
    setError(null);
    setLoading(true);
    try {
      const { token } = await api.signup({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        accept_terms: true,
      });
      await signIn(token);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: space(2), marginTop: space(4) }}>
        <Title>Criar conta</Title>
        <Body muted>Depois do cadastro, você escolhe o seu condomínio e a administração aprova o acesso.</Body>
      </View>

      {error ? <Notice>{error}</Notice> : null}

      <Field label="Nome completo" value={form.full_name} onChangeText={set("full_name")} autoComplete="name" textContentType="name" />
      <Field
        label="E-mail"
        value={form.email}
        onChangeText={set("email")}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
      />
      <Field
        label="Celular (opcional)"
        value={form.phone}
        onChangeText={set("phone")}
        keyboardType="phone-pad"
        autoComplete="tel"
        placeholder="(11) 90000-0000"
      />
      <Field
        label="Senha"
        value={form.password}
        onChangeText={set("password")}
        secureTextEntry
        autoComplete="new-password"
        hint="Pelo menos 6 caracteres."
      />
      <Checkbox checked={terms} onChange={setTerms}>
        Li e aceito os termos de uso e a política de privacidade do Condo App.
      </Checkbox>

      <Button label="Criar conta" onPress={submit} loading={loading} />

      <View style={{ flexDirection: "row", justifyContent: "center", gap: space(2) }}>
        <Body muted>Já tem conta?</Body>
        <Link label="Entrar" onPress={() => router.replace("/login")} />
      </View>
    </Screen>
  );
}
