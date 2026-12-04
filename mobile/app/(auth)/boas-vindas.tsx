import { router } from "expo-router";
import { View } from "react-native";
import { BrandHero } from "../../src/components/BrandHero";
import { BrandLogo } from "../../src/components/BrandLogo";
import { Body, Button, Screen, Title } from "../../src/components/ui";
import { space } from "../../src/theme";

export default function Welcome() {
  return (
    <Screen contentStyle={{ justifyContent: "space-between" }}>
      <View style={{ gap: space(5) }}>
        <BrandLogo tagline="Morador" />
        <BrandHero height={240} />
        <Title>As regras do seu condomínio, respondidas na hora</Title>
        <Body muted>
          Pergunte ao assistente sobre o regimento, a convenção e os comunicados. Cada resposta mostra o documento e a página de onde
          veio.
        </Body>
      </View>
      <View style={{ gap: space(3) }}>
        <Button label="Entrar" onPress={() => router.push("/login")} />
        <Button label="Criar conta" variant="secondary" onPress={() => router.push("/cadastro")} />
      </View>
    </Screen>
  );
}
