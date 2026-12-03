import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { Manrope_700Bold, Manrope_800ExtraBold } from "@expo-google-fonts/manrope";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, canUseChat, sessionHome, useAuth } from "../src/auth/AuthContext";
import { colors } from "../src/theme";

void SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

/** Telas permitidas em cada estado da sessão; fora delas, o app leva ao destino certo. */
function isAllowed(segments: string[], home: string, approved: boolean) {
  const [group, screen] = segments;
  if (home === "/boas-vindas") return group === "(auth)";
  if (approved) return group === "(app)" || group === "fonte";
  if (group !== "(vinculo)") return false;
  if (home === "/buscar") return screen === "buscar" || screen === "confirmar";
  return `/${screen}` === home;
}

function SessionGate() {
  const { status, user, membership, refresh } = useAuth();
  const segments = useSegments() as string[];
  const router = useRouter();

  useEffect(() => {
    if (status !== "ready") return;
    void SplashScreen.hideAsync();
    const home = sessionHome(user, membership);
    if (!isAllowed(segments, home, canUseChat(user))) router.replace(home as never);
  }, [status, user, membership, segments, router]);

  // Ao voltar para o app ou tocar numa notificação, o vínculo pode ter mudado (aprovado, recusado, suspenso).
  useEffect(() => {
    const appState = AppState.addEventListener("change", (s) => {
      if (s === "active") void refresh();
    });
    const received = Notifications.addNotificationReceivedListener(() => void refresh());
    const tapped = Notifications.addNotificationResponseReceivedListener(() => void refresh());
    return () => {
      appState.remove();
      received.remove();
      tapped.remove();
    };
  }, [refresh]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="fonte/[documentId]" options={{ presentation: "modal" }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="dark" />
          <SessionGate />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
