# Condo App: app do morador (Expo)

App mobile só para o morador. Ele permite:

- entrar ou criar conta;
- pedir vínculo com o condomínio;
- acompanhar a aprovação;
- conversar com o assistente.

Usa a mesma API da versão web (`https://agentedecondo.vercel.app/api`) e o mesmo banco Neon. A gestão do condomínio continua na web.

## Rodar em desenvolvimento

```bash
cd mobile
npm install
npx expo start
```

Para usar uma API local, crie `mobile/.env.local` com `EXPO_PUBLIC_API_ORIGIN=http://<ip-do-computador>:3001`. Não use `localhost`, porque o celular não alcança esse endereço.

Login com Google e notificações push não funcionam no Expo Go. Para testá-los, use um build de desenvolvimento:

```bash
npx eas-cli@latest build -p android --profile development
```

## Gerar o APK para compartilhar

```bash
npx eas-cli@latest login     # conta Expo
npx eas-cli@latest init      # só na primeira vez: cria o projeto no EAS e grava o projectId no app.json
npx eas-cli@latest build -p android --profile preview
```

Ao terminar, o EAS mostra a URL do build. Quem abrir a URL no Android baixa e instala o APK. É preciso permitir a instalação de apps de fora da Play Store.

### Pelo GitHub Actions (sem usar a cota da Expo)

O workflow `.github/workflows/mobile-apk.yml` gera o APK no próprio GitHub com `eas build --local`. Ele usa a mesma chave de assinatura da conta Expo, então o APK novo instala por cima do anterior. O resultado sai como uma Release `APK do morador #N` com o arquivo `.apk`.

- **Quando roda:** manualmente, pela aba Actions, em "APK do app mobile" → "Run workflow"; ou a cada push na `main` que mude `mobile/`.
- **Pré-requisito:** o secret `EXPO_TOKEN` no repositório. Crie o token em expo.dev → Account settings → Access tokens e grave com `gh secret set EXPO_TOKEN`.

## Notificações push (Android)

O push de "acesso aprovado" ou "recusado" exige:

1. **Migration `0009_push_tokens`:** rode `npm run db:migrate` em `server/`.
2. **Firebase:**
   - crie um projeto no Firebase;
   - adicione um app Android com o package `br.com.condoapp.morador`;
   - baixe o `google-services.json` para `mobile/` e adicione `"googleServicesFile": "./google-services.json"` em `expo.android` no `app.json`.
3. **Credencial FCM V1:** no Firebase, em Contas de serviço, gere uma chave privada (JSON) e envie com `npx eas-cli@latest credentials` → Android → Google Service Account → FCM V1. Não faça commit dessa chave.
4. **Novo build do APK.**

Sem essa configuração, o app funciona normalmente. O morador vê a resposta da administração ao abrir o app ou ao tocar em "Atualizar status".

## Login com Google

O servidor devolve o token para o app pelo deep link `condoapp://auth`. A variável `MOBILE_REDIRECT_PREFIXES` do backend define os destinos aceitos. O padrão é `condoapp://`. Em desenvolvimento com Expo Go, inclua também `exp://`.

## Estrutura

- `app/`: telas (expo-router):
  - `(auth)`: conta;
  - `(vinculo)`: vínculo;
  - `(app)`: abas Chat, Histórico e Perfil;
  - `fonte/`: página citada.
- `src/api/`: cliente da API e tipos. Os tipos são cópia de `src/lib/api.ts` da web; mantenha os dois em sincronia.
- `src/auth/`: sessão (token no SecureStore), estado do vínculo e Google.
- A guarda de sessão em `app/_layout.tsx` leva cada estado (sem conta, sem vínculo, aguardando, recusado, suspenso, aprovado) à tela certa.
