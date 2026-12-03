import { BellRing, Clock } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Alert, RefreshControl, View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { CondoRow } from "../../src/components/CondoRow";
import { Body, Button, Card, IconTile, Notice, Screen, StatusPill, Title } from "../../src/components/ui";
import { registerForPush } from "../../src/push";
import { colors, space } from "../../src/theme";

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" }) : null;

export default function Waiting() {
  const { membership, refresh, signOut } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [pushOn, setPushOn] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Pede permissão aqui: é quando o aviso de aprovação faz sentido para o morador.
  useEffect(() => {
    void registerForPush(true).then(setPushOn);
  }, []);

  async function update() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  function cancel() {
    Alert.alert("Cancelar solicitação?", "Você poderá escolher outro condomínio em seguida.", [
      { text: "Voltar", style: "cancel" },
      {
        text: "Cancelar solicitação",
        style: "destructive",
        onPress: async () => {
          try {
            await api.cancelMembershipRequest();
            await refresh();
          } catch (e) {
            setError((e as Error).message);
          }
        },
      },
    ]);
  }

  const unit = [membership?.unit && `Unidade ${membership.unit}`, membership?.block && `Bloco ${membership.block}`].filter(Boolean).join(" · ");

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={update} />}>
      <View style={{ gap: space(4), marginTop: space(6) }}>
        <IconTile size={56}>
          <Clock size={26} color={colors.ink} />
        </IconTile>
        <StatusPill label="Aguardando aprovação" tone="warning" />
        <Title>Solicitação enviada</Title>
        <Body muted>
          A administração do condomínio vai conferir seus dados. Assim que o acesso for aprovado, o chat com o assistente é liberado.
        </Body>
      </View>

      {membership?.condo ? (
        <Card>
          <CondoRow condo={membership.condo} />
          {unit ? <Body>{unit}</Body> : null}
          {membership.requested_at ? <Body muted>Enviada em {formatDate(membership.requested_at)}</Body> : null}
        </Card>
      ) : null}

      {pushOn ? (
        <Notice tone="success">Você vai receber uma notificação quando a administração responder.</Notice>
      ) : pushOn === false ? (
        <View style={{ flexDirection: "row", gap: space(3), alignItems: "center" }}>
          <BellRing size={20} color={colors.muted} />
          <Body muted style={{ flex: 1, fontSize: 14 }}>
            Notificações desativadas. Abra o app ou toque em "Atualizar status" para ver a resposta.
          </Body>
        </View>
      ) : null}

      {error ? <Notice>{error}</Notice> : null}

      <View style={{ flex: 1 }} />
      <Button label="Atualizar status" onPress={update} loading={refreshing} />
      <Button label="Cancelar solicitação" variant="secondary" onPress={cancel} />
      <Button label="Sair da conta" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
