# Validação de plataforma — Expo SDK 58

Consulta em 30/11/2026. Esta fase valida a escolha técnica na documentação; a execução em aparelho fica para as fases de implementação.

| Necessidade | Decisão e limite |
| --- | --- |
| Snapshot e outbox | `expo-sqlite` (~58.0.18) está incluído no Expo Go e persiste o banco entre reinícios. Usar transações para gravar operação antes da atualização otimista. Instalar com `npx expo install expo-sqlite` quando a persistência for implementada. |
| `deviceToken` | `expo-secure-store` (~58.0.3) está incluído no Expo Go. Guardar somente credencial pequena; tratar erro de leitura/gravação. Instalar com `npx expo install expo-secure-store` na implementação da identidade guest. `requireAuthentication` com biometria não funciona no Expo Go. |
| Links em desenvolvimento | Expo Router mapeia caminhos por arquivos. Expo Go usa `exp://<host>:<porta>/--/join/<token>`; o scheme `cestaduo://join/<token>` exige development/production build instalado. A rota de entrada fica para M-202. |
| Links web instalados | Android App Links exigem `android.intentFilters` com `autoVerify` e `/.well-known/assetlinks.json` no domínio. Configurar somente depois de confirmar controle do domínio, package ID e certificado de assinatura. Expo Go não valida essa associação para o app. |
| Splash e ícone | Configurar pelo `app.json` e plugin `expo-splash-screen`. A aparência do splash no Expo Go não representa o build final; conferir em build instalado. |

Fontes: [referência SDK 58](https://docs.expo.dev/versions/v58.0.0/), [SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/), [SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/), [deep links](https://docs.expo.dev/linking/into-your-app/), [Android App Links](https://docs.expo.dev/linking/android-app-links/), [configuração](https://docs.expo.dev/versions/v58.0.0/config/app/) e [ícone/splash](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/).
