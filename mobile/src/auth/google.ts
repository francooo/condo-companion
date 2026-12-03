import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { API_URL } from "../config";

WebBrowser.maybeCompleteAuthSession();

/**
 * Login com Google pelo mesmo fluxo da web: o servidor faz o OAuth e devolve o token
 * para o app pelo deep link (condoapp://auth#token=...).
 * Retorna o token, `null` se a pessoa fechou o navegador, ou lança com a mensagem de erro.
 */
export async function signInWithGoogle(): Promise<string | null> {
  const redirect = Linking.createURL("auth");
  const result = await WebBrowser.openAuthSessionAsync(
    `${API_URL}/auth/google?redirect=${encodeURIComponent(redirect)}`,
    redirect
  );
  if (result.type !== "success") return null;

  const fragment = result.url.split("#")[1] ?? "";
  const params = new URLSearchParams(fragment);
  const token = params.get("token");
  if (token) return token;
  throw new Error(params.get("error") ?? "Não foi possível entrar com o Google.");
}
