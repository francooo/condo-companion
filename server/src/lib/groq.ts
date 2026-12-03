const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// A Groq retira modelos antigos sem aviso (o llama-3.x saiu do catálogo e derrubou o chat).
// Os modelos podem ser trocados pelas variáveis de ambiente, sem novo deploy de código.
export const MODEL_FAST = process.env.GROQ_MODEL_FAST || "openai/gpt-oss-20b";
export const MODEL_CHAT = process.env.GROQ_MODEL_CHAT || "openai/gpt-oss-120b";
export const MODEL_DOCS = process.env.GROQ_MODEL_DOCS || "openai/gpt-oss-120b";

/** Tokens extras para modelos que raciocinam antes de responder: o raciocínio conta no max_tokens. */
const REASONING_BUDGET = 512;

interface GroqChatOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

function isReasoningModel(model: string) {
  return model.startsWith("openai/gpt-oss");
}

export async function groqChat(
  prompt: string,
  systemInstruction?: string,
  opts?: GroqChatOptions
): Promise<string> {
  const messages: { role: string; content: string }[] = [];
  if (systemInstruction) messages.push({ role: "system", content: systemInstruction });
  messages.push({ role: "user", content: prompt });

  const model = opts?.model || MODEL_CHAT;
  const maxTokens = opts?.maxTokens ?? 1024;
  const reasoning = isReasoningModel(model);

  const res = await fetch(process.env.GROQ_API_URL || GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: opts?.temperature ?? 0.3,
      max_tokens: reasoning ? maxTokens + REASONING_BUDGET : maxTokens,
      ...(reasoning ? { reasoning_effort: "low", include_reasoning: false } : {}),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("GROQ error:", err);
    throw new Error(`GROQ API error: ${err}`);
  }

  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content || "";
}
