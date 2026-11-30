# Plano de trabalho — Cesta Duo Mobile

`[ ]` pendente · `[x]` concluído. A documentação está pronta; funcionalidades do produto ainda não foram implementadas neste repositório.

## Fase 0 — Fundação

- [x] **M-001** Documentar produto e arquitetura alvo a partir do app Vue, separando proposta do estado real.
- [x] **M-002** Confirmar os contratos documentados da API; implementar cliente sem alterar backend.
- [x] **M-003** Validar deep links, SQLite e armazenamento seguro na documentação SDK 58 e Expo Go. Ver [validação](EXPO-SDK-58.md).
- [x] **M-004** Medir e definir tokens do tema dark a partir dos seis screenshots; manter Roboto/Lora e validar contraste.
- [x] **M-005** Ajustar nome, slug, scheme, ícones e splash para Cesta Duo.

## Fase 1 — Vertical slice

- [ ] **M-101** Estrutura de módulos e domínio alinhados à API/Vue.
- [ ] **M-102** Identidade guest e cliente HTTP com persistência segura.
- [ ] **M-103** Home funcional com estados de carregamento e vazio.
- [ ] **M-104** Criar lista online e abrir detalhe.
- [ ] **M-105** Exibir, criar e marcar item com atualização online.
- [ ] **M-106** Socket.IO e recuperação ao voltar do background.

## Fase 2 — Fluxos

- [ ] **M-201** Editar item, ajuste rápido, preço, quantidade e validações.
- [ ] **M-202** Compartilhar link/WhatsApp e entrar por deep link, incluindo erros; domínio proposto `cestaduo.app` sujeito a confirmação de controle.
- [ ] **M-203** Renomear/excluir lista e aplicar permissões por papel.
- [ ] **M-204** Finalizar compra e exibir histórico somente leitura.
- [ ] **M-205** Implementar as seis referências visuais com componentes nativos, estados não ilustrados e acessibilidade; definir a função do botão flutuante da Home.

## Fase 3 — Offline e entrega

- [ ] **M-301** Persistir listas e snapshot local em SQLite.
- [ ] **M-302** Outbox persistente com gravação prévia, rebase, idempotência, retry e conflitos.
- [ ] **M-303** Validar edição offline após encerrar e reabrir, reconexão e conflito de finalização.
- [ ] **M-304** Validar Android/iOS: teclado, safe areas, links e retomada.
- [ ] **M-305** Preparar distribuição Android para uso pessoal; continuar com Expo Go até necessidade de development build.
- [ ] **M-306** Revisar segurança, privacidade e desempenho antes da publicação.
