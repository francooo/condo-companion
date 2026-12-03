import { Loading } from "../src/components/ui";

/**
 * Retorno do login com Google (condoapp://auth#token=...). O token é lido pela sessão do navegador
 * em login.tsx; esta rota só existe para o deep link não cair em "tela não encontrada".
 */
export default function AuthReturn() {
  return <Loading />;
}
