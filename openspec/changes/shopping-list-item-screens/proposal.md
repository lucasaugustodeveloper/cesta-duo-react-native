# Proposal

## Why

Depois da Home, a pessoa precisa acompanhar e alterar uma compra compartilhada durante o uso no mercado. A rota de detalhe atual só apresenta nome e itens, e ainda não há formulário mobile para adicionar ou editar um item.

## What Changes

- Definir a tela de lista ativa e concluída: cabeçalho, sincronização, resumo, progresso, itens agrupados por categoria e ações disponíveis por estado.
- Definir interações de marcar, adicionar, editar, ajustar rapidamente quantidade/preço, excluir com confirmação e finalizar com confirmação.
- Definir o formulário de adicionar/editar item, seus campos opcionais, validação, prévia do total e ações de salvar/continuar.
- Especificar carregamento, falhas recuperáveis, conectividade, acessibilidade e adaptação ao teclado e fontes ampliadas.

## Capabilities

### New Capabilities

- `shopping-list`: Visualização e interação com listas ativas e concluídas.
- `item-entry`: Criação e edição de itens da lista.

### Modified Capabilities

Nenhuma.

## Impact

- Rotas `src/app/list/[id].tsx` e folhas/telas em `src/features/lists/` e `src/features/items/`.
- Consultas e mutações existentes em `src/api/lists.ts`; categorias, cálculos de dinheiro e tokens existentes.
- Referências `screenshot/CestaDuo - Lista de Compras.png` e `screenshot/CestaDuo - Adicionar Item.png`; regras em `docs/PRD.md`, `docs/DESIGN.md` e a implementação de origem em `../cesta-duo/src/views/ListView.vue` e `../cesta-duo/src/components/ItemSheet.vue`.
- Sem alteração no contrato da API. A persistência offline exigiu `expo-sqlite` e os IDs idempotentes usam `expo-crypto`, ambos nas versões compatíveis com o SDK 58.
