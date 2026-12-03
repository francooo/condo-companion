import { API_URL } from "../config";
import type {
  AgentPublic,
  ChatMessageRecord,
  ChatResponse,
  CondoSummary,
  Conversation,
  ConversationSummary,
  DocumentPage,
  Membership,
  Profile,
} from "./types";

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Erro de rede (sem resposta do servidor): o app trata como "sem conexão". */
export const isNetworkError = (e: unknown) => e instanceof ApiError && e.status === 0;

let token: string | null = null;
let onUnauthorized: (() => void) | null = null;
let onMembershipRequired: (() => void) | null = null;

export function setApiToken(value: string | null) {
  token = value;
}
export function setApiHandlers(handlers: { unauthorized: () => void; membershipRequired: () => void }) {
  onUnauthorized = handlers.unauthorized;
  onMembershipRequired = handlers.membershipRequired;
}

async function request<T>(path: string, init: { method?: string; body?: unknown; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (token && init.auth !== false) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError("Sem conexão com o servidor. Verifique sua internet.", 0);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized?.();
    if (res.status === 403 && data?.code === "membership_required") onMembershipRequired?.();
    throw new ApiError(data?.error ?? "Algo deu errado. Tente novamente.", res.status, data?.code);
  }
  return data as T;
}

export const api = {
  // Conta
  login: (email: string, password: string) =>
    request<{ token: string; user: Profile }>("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  signup: (body: { full_name: string; email: string; phone?: string; password: string; accept_terms: boolean }) =>
    request<{ token: string; user: Profile }>("/auth/signup", { method: "POST", body, auth: false }),
  forgotPassword: (email: string) =>
    request<{ success: true }>("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
  me: () => request<{ user: Profile }>("/auth/me"),
  updateMe: (body: { full_name?: string; phone?: string }) => request<{ user: Profile }>("/me", { method: "PATCH", body }),
  changePassword: (current_password: string, new_password: string) =>
    request<{ success: true }>("/me/password", { method: "POST", body: { current_password, new_password } }),
  registerPushToken: (pushToken: string, platform: string) =>
    request<{ success: true }>("/me/push-token", { method: "POST", body: { token: pushToken, platform } }),
  removePushToken: (pushToken: string) =>
    request<{ success: true }>("/me/push-token", { method: "DELETE", body: { token: pushToken } }),

  // Vínculo
  membership: () => request<{ membership: Membership }>("/me/membership"),
  searchCondos: (q: string) => request<{ condos: CondoSummary[] }>(`/condos/search?q=${encodeURIComponent(q)}`),
  condoSummary: (id: string) => request<{ condo: CondoSummary }>(`/condos/${encodeURIComponent(id)}/summary`),
  requestMembership: (body: { condo_id: string; unit: string; block?: string; invite_code?: string; accept_terms?: boolean }) =>
    request<{ success: true }>("/me/membership-request", { method: "POST", body }),
  cancelMembershipRequest: () => request<{ success: true }>("/me/membership-request", { method: "DELETE" }),

  // Chat
  agent: () => request<{ agent: AgentPublic }>("/agent"),
  sendQuestion: (question: string, conversation_id?: string) =>
    request<ChatResponse>("/chat", { method: "POST", body: { question, conversation_id } }),
  retryMessage: (id: string) =>
    request<{ assistant_message: ChatMessageRecord }>(`/chat/messages/${id}/retry`, { method: "POST" }),
  conversations: (q = "") =>
    request<{ conversations: ConversationSummary[] }>(`/conversations${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  conversation: (id: string) =>
    request<{ conversation: Conversation; messages: ChatMessageRecord[] }>(`/conversations/${id}`),
  deleteConversation: (id: string) => request<void>(`/conversations/${id}`, { method: "DELETE" }),
  documentPage: (id: string, page: number) => request<DocumentPage>(`/documents/${id}/pages/${page}`),
};
