import { ShieldAlert } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { Body, Button, IconTile, Screen, StatusPill, Title } from "../../src/components/ui";
import { colors, space } from "../../src/theme";

export default function Suspended() {
  const { membership, refresh, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  return (
    <Screen>
      <View style={{ gap: space(4), marginTop: space(6) }}>
        <IconTile size={56}>
          <ShieldAlert size={26} color={colors.warning} />
        </IconTile>
        <StatusPill label="Acesso suspenso" tone="warning" />
        <Title>Seu acesso está suspenso</Title>
        <Body muted>
          A administração{membership?.condo ? ` do ${membership.condo.name}` : ""} suspendeu temporariamente o seu acesso ao assistente.
          Para voltar a usar, fale com a administração do condomínio.
        </Body>
        {membership?.decision_reason ? <Body>Motivo: {membership.decision_reason}</Body> : null}
      </View>
      <View style={{ flex: 1 }} />
      <Button
        label="Atualizar status"
        loading={loading}
        onPress={async () => {
          setLoading(true);
          await refresh();
          setLoading(false);
        }}
      />
      <Button label="Sair da conta" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
