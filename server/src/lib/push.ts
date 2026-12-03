import { query } from "../db.js";

/**
 * Notificações push do app mobile via Expo Push (https://docs.expo.dev/push-notifications/sending-notifications/).
 * Best-effort: qualquer falha é registrada no log e nunca interrompe a operação que disparou o aviso.
 */
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

export const isExpoPushToken = (v: unknown): v is string =>
  typeof v === "string" && /^Expo(nent)?PushToken\[[^\]]{10,}\]$/.test(v);

interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

interface ExpoTicket {
  status: "ok" | "error";
  details?: { error?: string };
}

export async function sendPushToUser(userId: string, msg: PushMessage): Promise<void> {
  try {
    const { rows } = await query<{ token: string }>("SELECT token FROM push_tokens WHERE user_id = $1", [userId]);
    if (!rows.length) return;

    const res = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(rows.map((r) => ({ to: r.token, sound: "default", ...msg }))),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn(`[push] Expo respondeu ${res.status}`);
      return;
    }

    // Aparelhos que desinstalaram o app ou revogaram a permissão: o token não serve mais.
    const { data } = (await res.json()) as { data?: ExpoTicket[] };
    const stale = rows.filter((_, i) => data?.[i]?.details?.error === "DeviceNotRegistered").map((r) => r.token);
    if (stale.length) await query("DELETE FROM push_tokens WHERE token = ANY($1)", [stale]);
  } catch (e) {
    console.warn("[push] falha ao enviar notificação:", e);
  }
}
