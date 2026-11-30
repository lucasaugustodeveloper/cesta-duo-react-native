# Arquitetura — Cesta Duo Mobile

## Estado atual

Expo SDK 58, React Native 0.88.1, React 19.3, TypeScript strict e Expo Router. Entry `expo-router/entry`; rotas em `src/app/`. O projeto ainda é o template Expo, sem integração funcional ou persistência do produto. Android é o alvo inicial; Expo Go é o ambiente inicial.

## Direção

- API NestJS/PostgreSQL existente em projeto separado é a fonte da verdade.
- REST para leituras e escritas autenticadas como guest. IDs dos itens gerados no cliente e escritas idempotentes.
- Socket.IO para eventos; autorização de sala permanece no backend.
- Ao conectar ou voltar ao primeiro plano, buscar estado completo e reconciliar eventos.
- Separar domínio, API, persistência, sincronização e UI. Rotas coordenam tela e navegação.

## Stack definida

- **Dados remotos:** TanStack Query para consultas, cache em memória, invalidação e estados de mutação. Não manter cópias paralelas dos mesmos dados em uma store global.
- **HTTP:** adaptador em `src/api/` usando `ky`, com URL configurável, timeout, autenticação e conversão de erros; componentes não chamam a rede diretamente.
- **Contratos e validação:** Zod para validar entradas e respostas nos limites da aplicação; regras de negócio e tipos centrais permanecem em `src/domain/` e compatíveis com Vue/API.
- **Formulários:** React Hook Form para estado, validação e submissão de formulários de lista e item; regras puras seguem no domínio.
- **Tempo real:** `socket.io-client` encapsulado em `src/realtime/`; eventos atualizam ou invalidam consultas TanStack Query após validação e deduplicação.
- **Identidade:** `expo-secure-store` para o `deviceToken`, nunca SQLite ou logs.
- **Persistência offline:** `expo-sqlite` para snapshot e outbox persistentes; entra na Fase 3. Na Fase 1, o cache remoto é em memória e a API é a fonte persistente.
- **Conectividade e IDs:** `@react-native-community/netinfo` para estado de rede; `expo-crypto` para IDs de itens/operações idempotentes quando exigidos pelo contrato.
- **UI:** componentes React Native nativos e tokens existentes. Não adotar Tailwind, biblioteca de componentes ou store global nesta etapa.

Dependências Expo nativas devem ser instaladas com `npx expo install` e conferidas para SDK 58/Expo Go. As bibliotecas JavaScript devem ter versões compatíveis com React Native 0.88.1. Nenhuma dependência é considerada instalada só por estar definida neste documento.

## Estrutura alvo

```text
src/
  app/                 # rotas Expo Router
  components/          # componentes compartilhados
  features/home/       # fluxos por funcionalidade
  features/lists/
  features/items/
  features/sharing/
  domain/              # dinheiro, categorias e validação
  api/                 # REST e contratos
  realtime/            # Socket.IO e ciclo de vida
  storage/             # snapshot e outbox
  state/               # estado compartilhado
  theme/               # tokens visuais
```

Estrutura proposta, a refinar no primeiro vertical slice.

## Dados e contratos

Manter compatibilidade com `../cesta-duo/src/domain/` e com a API. Domínio: lista (ID, nome, status, criador, membros, datas e itens); item (ID cliente, nome, categoria, UN/KG, quantidade em milésimos, preço em centavos opcional, notas, marcado e datas); finalização (data e snapshot); operação pendente (ID idempotente, lista, tipo, payload e ordem local).

Na Fase 3, persistir listas, snapshot e outbox em SQLite no dispositivo. Guardar `deviceToken` em armazenamento seguro do sistema, separado do SQLite. Nunca registrar tokens, Authorization ou payload sensível. Selecionar módulos compatíveis com SDK 58 e Expo Go; migrar para development build se necessário.

Não alterar o backend. Base URL de produção documentada: `https://cesta-duo-api.onrender.com`; desenvolvimento local: `http://localhost:3001` (em aparelho físico, usar endereço de rede acessível).

## Sincronização e offline

1. Inicializar guest e carregar snapshot local para renderizar sem aguardar rede.
2. Buscar dados pelo REST e reaplicar sobre eles as operações ainda pendentes.
3. Conectar Socket.IO e assinar listas autorizadas.
4. Para mutação offline de item, persistir primeiro na outbox e só então atualizar a UI otimisticamente.
5. Enviar em ordem ao recuperar conexão; remover da fila apenas após confirmação e reconciliar eventos/respostas.
6. Tratar 404/409 como acesso perdido ou lista removida/finalizada, com aviso. Tratar 422/429 como validação/limite. Erros de rede e 5xx usam retry com backoff.
7. Ao retornar do background, refazer fetch e reinscrever sockets; o sistema pode ter suspendido a conexão.

Snapshot e outbox devem sobreviver à terminação do processo. Não presumir Background Sync nem envio com o app encerrado. A implementação permanece pendente.

## Rotas previstas

- `/`: Home.
- `/list/[id]`: lista ativa ou concluída.
- `/join/[token]`: deep link, entrada e estados inválido/concluído.
- Sheets ou modais: item, ajuste rápido, compartilhamento e confirmação de finalização.

A rota por ID é proposta; a origem Vue usa token na URL. O domínio proposto é `cestaduo.app`, sujeito ao controle do usuário. Android App Links requerem associação de domínio e configuração de asset links; no Expo Go, validar pelo scheme de desenvolvimento. Normalizar o deep link após vincular.

## Plataforma e segurança

Usar Expo Router. Consultar docs oficiais da versão SDK 58 antes de implementar APIs Expo/RN, conforme AGENTS.md. Configurar comportamento nativo via app config e plugins; não criar/editar `ios/` ou `android/` manualmente quando CNG estiver ativo.

A API impõe permissões e validações; eventos saem após commit. Ordenar atualizações por `updatedAt`, desduplicar por ID e manter estados explícitos para cold start, falha de rede e link inválido.

## Apresentação

Implementar as seis telas e diálogos conforme as referências em `screenshot/` e [DESIGN.md](DESIGN.md), com navegação e controles apropriados ao Android. Centralizar tokens do tema dark e manter estado de tela separado da persistência SQLite e da sincronização. Os screenshots não definem contratos de API nem estados offline.
