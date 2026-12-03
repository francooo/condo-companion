/** Endereço do backend (o mesmo da versão web na Vercel). Pode ser trocado por EXPO_PUBLIC_API_ORIGIN. */
export const API_ORIGIN = (process.env.EXPO_PUBLIC_API_ORIGIN ?? "https://agentedecondo.vercel.app").replace(/\/$/, "");
export const API_URL = `${API_ORIGIN}/api`;

/** URL absoluta para caminhos da API (logotipo do condomínio etc.). */
export const assetUrl = (path: string | null | undefined) => (path ? `${API_ORIGIN}${path}` : null);
