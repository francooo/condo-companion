import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { api } from "./api/client";

const PUSH_KEY = "condoapp.pushToken";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Pede permissão (se `ask`), obtém o token do Expo Push e registra no servidor.
 * Silencioso em caso de falha: o app funciona sem notificações.
 */
export async function registerForPush(ask: boolean): Promise<boolean> {
  try {
    if (!Device.isDevice) return false;
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("default", {
        name: "Avisos do condomínio",
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted" && ask) ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== "granted") return false;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) {
      console.warn("[push] projectId do EAS ausente: rode `eas init` para ativar as notificações.");
      return false;
    }
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await api.registerPushToken(token, Platform.OS);
    await SecureStore.setItemAsync(PUSH_KEY, token);
    return true;
  } catch (e) {
    console.warn("[push] não foi possível ativar as notificações:", e);
    return false;
  }
}

/** Desvincula o aparelho da conta (no logout), enquanto o token de sessão ainda vale. */
export async function unregisterPush() {
  try {
    const token = await SecureStore.getItemAsync(PUSH_KEY);
    if (!token) return;
    await api.removePushToken(token).catch(() => undefined);
    await SecureStore.deleteItemAsync(PUSH_KEY);
  } catch {
    // sem token salvo
  }
}
