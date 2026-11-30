# Plano de trabalho — Cesta Duo Mobile

`[ ]` pendente · `[x]` concluído. A documentação está pronta; funcionalidades do produto ainda não foram implementadas neste repositório.

## Fase 0 — Fundação

- [x] **M-001** Documentar produto e arquitetura alvo a partir do app Vue, separando proposta do estado real.
- [x] **M-002** Confirmar os contratos documentados da API; implementar cliente sem alterar backend.
- [x] **M-003** Validar deep links, SQLite e armazenamento seguro na documentação SDK 58 e Expo Go. Ver [validação](EXPO-SDK-58.md).
- [x] **M-004** Medir e definir tokens do tema dark a partir dos seis screenshots; manter Roboto/Lora e validar contraste.
- [x] **M-005** Ajustar nome, slug, scheme, ícones e splash para Cesta Duo.

## Fase 1 — Vertical slice

Objetivo: entregar um percurso utilizável no Android — abrir o app, obter identidade guest, ver/criar uma lista, incluir e marcar item e receber atualizações do servidor. Cada tarefa deixa uma tela ou comportamento verificável no aparelho; critérios de rede e API devem usar o backend existente, sem alterar seu contrato.

- [ ] **M-101 Estrutura funcional do app.** Organizar `src/` em `api/`, `domain/`, `features/home/`, `features/lists/`, `features/items/`, `realtime/`, `state/` e `storage/`; manter `src/app/` apenas para rotas e layouts. Configurar TanStack Query como cache de dados remotos e Zod nos limites da API; definir tipos compatíveis com `docs/ARCHITECTURE.md`. *Aceite:* Home e detalhe navegam por Expo Router; regra de domínio não depende de componentes; `tsc --noEmit` passa.
- [ ] **M-102 Identidade guest e cliente HTTP.** No primeiro início, chamar `POST /auth/guest`; persistir `deviceToken` em `expo-secure-store`, reutilizá-lo nas chamadas via adaptador `ky` com URL configurável, timeout e erros tipados; tratar falha/401 com estado recuperável. *Aceite:* instalação limpa cria identidade e abre Home; chamadas seguintes reutilizam sessão; token inválido não deixa tela presa; credenciais não aparecem em logs.
- [ ] **M-103 Home alimentada pela API.** Buscar listas do usuário com sessão válida; renderizar seções Ativas e Concluídas, cards com nome/progresso/contagem/total ou gasto/data e ordenação mais recente primeiro. Implementar estados de carregamento, erro com tentar novamente e vazio com chamada clara para criar lista. *Aceite:* dados reais da API aparecem após carregar; Home vazia e falha de rede têm apresentação e ação; tocar num card abre seu detalhe.
- [ ] **M-104 Criar lista e abrir detalhe.** Adicionar ação “Nova lista”, criar online com o nome padrão “Compras de dd/MM”, validar nome de 1–80 caracteres quando editável e consumir a resposta da API; navegar para `/list/[id]` usando o identificador retornado. Desabilitar criação sem conexão e informar o motivo. *Aceite:* lista criada aparece na Home e abre detalhe sem reiniciar; falha/limite da API mostra mensagem e não cria card fantasma.
- [ ] **M-105 Lista e primeira mutação de item.** No detalhe, buscar lista e itens via TanStack Query; mostrar cabeçalho, total, grupos por categoria e estados vazio/carregando/erro. Criar item com formulário React Hook Form (nome, unidade UN/KG, quantidade/peso, preço opcional e categoria), validar regras do domínio/Zod e enviar com ID gerado no cliente; marcar/desmarcar por estado explícito via API. *Aceite:* após mutação, reconsulta à API mantém o item; atualizar a tela também mantém o item vindo do servidor; marcação atualiza total e progresso; erro da API reverte ou sinaliza a mutação; item marcado não muda de posição. Persistência após encerrar o app é M-301.
- [ ] **M-106 Atualização ao vivo e retomada.** Conectar Socket.IO autenticado às listas acessíveis, aplicar eventos de item sem duplicar resposta REST e ordenar/reconciliar por `updatedAt`; ao voltar do background, refazer fetch e reinscrever salas. Exibir estado “Sincronizado”, “Sincronizando…” ou erro de conexão no detalhe. *Aceite:* dois dispositivos na mesma lista veem criação e marcação do outro sem recarregar; ao suspender e retomar o app, o estado converge com a API; reconexão não duplica itens.

**Gate da Fase 1:** concluir o percurso em aparelho Android conectado: guest → Home real → criar lista → criar e marcar item → atualização em outro dispositivo → sair e reabrir com estado consistente. Automatizar com Maestro o trecho guest → Home → criar lista → detalhe; validar manualmente a colaboração entre dois dispositivos e registrar dispositivo/versão, passos e resultado. Persistência offline completa, conflitos da outbox, links de convite, telas finais e distribuição permanecem nas fases seguintes.

## Fase 2 — Fluxos

- [ ] **M-201** Editar item, ajuste rápido, preço, quantidade e validações.
- [ ] **M-202** Compartilhar link/WhatsApp e entrar por deep link, incluindo erros; domínio proposto `cestaduo.app` sujeito a confirmação de controle.
- [ ] **M-203** Renomear/excluir lista e aplicar permissões por papel.
- [ ] **M-204** Finalizar compra e exibir histórico somente leitura.
- [ ] **M-205** Implementar as seis referências visuais com componentes nativos, estados não ilustrados e acessibilidade; omitir o botão flutuante da Home conforme a spec `home-screen`.

## Fase 3 — Offline e entrega

- [ ] **M-301** Persistir listas e snapshot local em SQLite.
- [ ] **M-302** Outbox persistente com gravação prévia, rebase, idempotência, retry e conflitos.
- [ ] **M-303** Validar edição offline após encerrar e reabrir, reconexão e conflito de finalização.
- [ ] **M-304** Validar Android/iOS: teclado, safe areas, links e retomada.
- [ ] **M-305** Preparar distribuição Android para uso pessoal; continuar com Expo Go até necessidade de development build.
- [ ] **M-306** Revisar segurança, privacidade e desempenho antes da publicação.
