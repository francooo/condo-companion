import { useQueryClient } from "@tanstack/react-query";
import * as SecureStore from "expo-secure-store";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, api, setApiHandlers, setApiToken } from "../api/client";
import type { Membership, Profile } from "../api/types";
import { registerForPush, unregisterPush } from "../push";

const TOKEN_KEY = "condoapp.token";

interface AuthState {
  /** `loading` só na abertura do app, enquanto lê o token salvo. */
  status: "loading" | "ready";
  user: Profile | null;
  membership: Membership | null;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Recarrega conta e vínculo (ex.: "Atualizar status", volta ao app, push recebido). */
  refresh: () => Promise<void>;
  setUser: (user: Profile) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthState["status"]>("loading");
  const [user, setUser] = useState<Profile | null>(null);
  const [membership, setMembership] = useState<Membership | null>(null);
  const tokenRef = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const clear = useCallback(async () => {
    tokenRef.current = null;
    setApiToken(null);
    setUser(null);
    setMembership(null);
    // Outra conta pode entrar no mesmo aparelho: nada da sessão anterior fica em cache.
    queryClient.clear();
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }, [queryClient]);

  const refresh = useCallback(async () => {
    if (!tokenRef.current) return;
    try {
      const [{ user: me }, { membership: m }] = await Promise.all([api.me(), api.membership()]);
      setUser(me);
      setMembership(m);
    } catch (e) {
      // 401 já limpa a sessão pelo handler; erro de rede mantém o último estado conhecido.
      if (e instanceof ApiError && e.status === 401) await clear();
    }
  }, [clear]);

  const signIn = useCallback(
    async (token: string) => {
      tokenRef.current = token;
      setApiToken(token);
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await refresh();
      // Se a permissão já foi dada antes, reativa o aparelho sem perguntar de novo.
      void registerForPush(false);
    },
    [refresh]
  );

  const signOut = useCallback(async () => {
    await unregisterPush();
    await clear();
  }, [clear]);

  useEffect(() => {
    setApiHandlers({ unauthorized: () => void clear(), membershipRequired: () => void refresh() });
  }, [clear, refresh]);

  useEffect(() => {
    (async () => {
      const saved = await SecureStore.getItemAsync(TOKEN_KEY);
      if (saved) {
        tokenRef.current = saved;
        setApiToken(saved);
        await refresh();
      }
      setStatus("ready");
    })();
  }, [refresh]);

  const value = useMemo(
    () => ({ status, user, membership, signIn, signOut, refresh, setUser }),
    [status, user, membership, signIn, signOut, refresh]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth fora do AuthProvider");
  return ctx;
}

/** Vínculo aprovado (ou administração da plataforma): libera o chat. Mesma regra do servidor. */
export function canUseChat(user: Profile | null) {
  if (!user) return false;
  return user.role === "superadmin" || (Boolean(user.condo_id) && user.membership_status === "approved");
}

/** Para onde a sessão deve estar, conforme a conta e o vínculo. */
export function sessionHome(user: Profile | null, membership: Membership | null): string {
  if (!user) return "/boas-vindas";
  if (canUseChat(user)) return "/chat";
  switch (membership?.status ?? user.membership_status) {
    case "pending":
      return "/aguardando";
    case "rejected":
      return "/recusado";
    case "suspended":
      return "/suspenso";
    default:
      return "/buscar";
  }
}
