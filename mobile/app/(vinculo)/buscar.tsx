import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Search } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/auth/AuthContext";
import { CondoRow } from "../../src/components/CondoRow";
import { Body, Button, Eyebrow, Field, Notice, Screen, Title } from "../../src/components/ui";
import { colors, space } from "../../src/theme";

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function FindCondo() {
  const { user, signOut } = useAuth();
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim(), 300);
  const search = useQuery({
    queryKey: ["condo-search", term],
    queryFn: () => api.searchCondos(term),
    enabled: term.length >= 2,
  });

  return (
    <Screen>
      <View style={{ gap: space(2), marginTop: space(4) }}>
        <Eyebrow>Olá{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""}</Eyebrow>
        <Title>Encontre seu condomínio</Title>
        <Body muted>Busque pelo nome, endereço ou cidade. A administração do condomínio vai aprovar o seu acesso.</Body>
      </View>

      <Field
        label="Buscar condomínio"
        value={q}
        onChangeText={setQ}
        placeholder="Ex.: Residencial Mont Blanc"
        autoCorrect={false}
        returnKeyType="search"
      />

      {term.length < 2 ? (
        <View style={{ alignItems: "center", gap: space(2), paddingVertical: space(6) }}>
          <Search size={28} color={colors.muted} />
          <Body muted style={{ textAlign: "center" }}>
            Digite pelo menos 2 letras para buscar.
          </Body>
        </View>
      ) : search.isLoading ? (
        <ActivityIndicator color={colors.ink} style={{ marginTop: space(6) }} />
      ) : search.isError ? (
        <Notice>{(search.error as Error).message}</Notice>
      ) : search.data?.condos.length ? (
        <View style={{ gap: space(3) }}>
          {search.data.condos.map((c) => (
            <CondoRow
              key={c.id}
              condo={c}
              onPress={() => router.push({ pathname: "/confirmar/[condoId]", params: { condoId: c.id } })}
            />
          ))}
        </View>
      ) : (
        <Notice tone="info">
          Nenhum condomínio encontrado para "{term}". Confira o nome ou fale com a administração para saber se o condomínio já usa o
          Condo App.
        </Notice>
      )}

      <View style={{ flex: 1 }} />
      <Button label="Sair da conta" variant="ghost" onPress={signOut} />
    </Screen>
  );
}
