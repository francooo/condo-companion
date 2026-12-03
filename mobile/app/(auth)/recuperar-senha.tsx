import { router } from "expo-router";
import { MailCheck } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../../src/api/client";
import { Body, Button, Field, IconTile, Notice, Screen, Title } from "../../src/components/ui";
import { colors, space } from "../../src/theme";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!email.trim()) return setError("Informe seu e-mail.");
    setError(null);
    setLoading(true);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <Screen>
        <View style={{ gap: space(4), marginTop: space(8) }}>
          <IconTile size={56}>
            <MailCheck size={26} color={colors.ink} />
          </IconTile>
          <Title>Confira seu e-mail</Title>
          <Body muted>
            Se existir uma conta com {email.trim()}, enviamos um link para criar uma nova senha. O link vale por 60 minutos e abre no
            navegador. Depois, volte aqui e entre com a nova senha.
          </Body>
        </View>
        <Button label="Voltar para o login" onPress={() => router.replace("/login")} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ gap: space(2), marginTop: space(4) }}>
        <Title>Recuperar senha</Title>
        <Body muted>Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</Body>
      </View>
      {error ? <Notice>{error}</Notice> : null}
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        returnKeyType="send"
        onSubmitEditing={submit}
      />
      <Button label="Enviar link" onPress={submit} loading={loading} />
      <Button label="Voltar" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
