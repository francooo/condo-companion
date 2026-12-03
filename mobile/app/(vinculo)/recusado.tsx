import { XCircle } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { Body, Button, Card, IconTile, Notice, Screen, StatusPill, Title } from "../../src/components/ui";
import { colors, space } from "../../src/theme";

export default function Rejected() {
  const { membership, refresh, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function chooseAnother() {
    setLoading(true);
    try {
      await api.cancelMembershipRequest();
      await refresh(); // volta para a busca
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={{ gap: space(4), marginTop: space(6) }}>
        <IconTile size={56}>
          <XCircle size={26} color={colors.danger} />
        </IconTile>
        <StatusPill label="Solicitação recusada" tone="danger" />
        <Title>Não foi possível aprovar seu acesso</Title>
        <Body muted>
          A administração{membership?.condo ? ` do ${membership.condo.name}` : ""} recusou a solicitação. Confira os dados ou fale com a
          administração do condomínio.
        </Body>
      </View>

      {membership?.decision_reason ? (
        <Card>
          <Body style={{ fontSize: 14 }} muted>
            Motivo informado
          </Body>
          <Body>{membership.decision_reason}</Body>
        </Card>
      ) : null}

      {error ? <Notice>{error}</Notice> : null}

      <View style={{ flex: 1 }} />
      <Button label="Escolher outro condomínio" onPress={chooseAnother} loading={loading} />
      <Button label="Sair da conta" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
