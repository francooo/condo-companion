import { router } from "expo-router";
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { signInWithGoogle } from "../../src/auth/google";
import { BrandLogo } from "../../src/components/BrandLogo";
import { GoogleIcon } from "../../src/components/GoogleIcon";
import { Body, Button, Field, Link, Notice, Screen, Title, type TextInputRef } from "../../src/components/ui";
import { colors, fonts, space } from "../../src/theme";

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"email" | "google" | null>(null);
  const passwordRef = useRef<TextInputRef>(null);

  async function submit() {
    if (!email.trim() || !password) return setError("Informe e-mail e senha.");
    setError(null);
    setLoading("email");
    try {
      const { token } = await api.login(email.trim(), password);
      await signIn(token);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  async function google() {
    setError(null);
    setLoading("google");
    try {
      const token = await signInWithGoogle();
      if (token) await signIn(token);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <Screen>
      <View style={{ gap: space(2), marginTop: space(4) }}>
        <View style={{ marginBottom: space(4) }}>
          <BrandLogo compact />
        </View>
        <Title>Entrar</Title>
        <Body muted>Use a mesma conta da versão web do Condo App.</Body>
      </View>

      {error ? <Notice>{error}</Notice> : null}

      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <Field
        ref={passwordRef}
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <View style={{ alignItems: "flex-end" }}>
        <Link label="Esqueci minha senha" onPress={() => router.push("/recuperar-senha")} />
      </View>

      <Button label="Entrar" onPress={submit} loading={loading === "email"} disabled={loading !== null} />

      <View style={{ flexDirection: "row", alignItems: "center", gap: space(3) }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
        <Text style={{ fontFamily: fonts.body, color: colors.muted }}>ou</Text>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
      </View>

      <Button
        label="Entrar com Google"
        variant="secondary"
        icon={<GoogleIcon />}
        onPress={google}
        loading={loading === "google"}
        disabled={loading !== null}
      />

      <View style={{ flexDirection: "row", justifyContent: "center", gap: space(2), marginTop: space(2) }}>
        <Body muted>Ainda não tem conta?</Body>
        <Link label="Criar conta" onPress={() => router.replace("/cadastro")} />
      </View>
    </Screen>
  );
}
