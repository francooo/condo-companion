// Tipos da API usados pelo app do morador. Cópia do que existe em src/lib/api.ts (web): manter em sincronia.

export type MembershipStatus = "pending" | "approved" | "rejected" | "suspended" | null;

export interface Branding {
  display_name: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  logo_url: string | null;
  cover_url: string | null;
}

export interface Profile {
  id: string;
  email: string;
  condo_id: string | null;
  role: string;
  full_name: string | null;
  active: boolean;
  condo_name?: string | null;
  phone?: string | null;
  unit?: string | null;
  block?: string | null;
  membership_status: MembershipStatus;
  condo_branding?: Branding | null;
  has_password?: boolean;
}

export interface CondoSummary {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  state: string | null;
  primary_color?: string | null;
  logo_url?: string | null;
}

export interface Membership {
  status: MembershipStatus;
  unit: string | null;
  block: string | null;
  requested_at: string | null;
  decided_at: string | null;
  decision_reason: string | null;
  terms_accepted: boolean;
  condo: CondoSummary | null;
}

export interface ChatSource {
  document_id: string;
  filename: string;
  page: number | null;
}

export type ChatOutcome = "answered" | "not_found" | "out_of_scope" | "error";

export interface ChatMessageRecord {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  outcome: ChatOutcome | null;
  intent: string | null;
  sources: ChatSource[];
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface ConversationSummary extends Conversation {
  message_count: number;
  has_sources: boolean;
}

export interface AgentPublic {
  name: string;
  greeting: string;
  suggestions: string[];
  avatar_icon: string;
  enabled: boolean;
}

export interface ChatResponse {
  conversation: Conversation;
  user_message: ChatMessageRecord;
  assistant_message: ChatMessageRecord;
}

export interface DocumentPage {
  document: { id: string; filename: string; page_count: number };
  page: number;
  content: string;
}
