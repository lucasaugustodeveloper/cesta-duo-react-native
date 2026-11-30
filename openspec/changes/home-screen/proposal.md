# Proposal

## Why

A Home é o ponto de entrada do app e ainda não tem comportamento de produto implementado. A referência visual define a hierarquia da tela, mas precisamos de critérios observáveis para que listas reais, estados vazios/erro e ações de navegação funcionem de forma consistente.

## What Changes

- Definir a Home com cabeçalho da marca, ação de criar lista e seções “Listas ativas” e “Concluídas”.
- Especificar os dados, ordenação, indicadores de progresso e valores exibidos nos cartões de cada seção.
- Definir carregamento, erro recuperável e listas vazias; manter “+ NOVA LISTA” como ação de criação na Home.
- Delimitar as ações dos cartões e do menu de lista conforme estado e permissões já existentes.

## Capabilities

### New Capabilities
- `home`: Apresentação das listas do usuário e navegação/ações disponíveis na tela inicial.

### Modified Capabilities
- Nenhuma.

## Impact

- Rota `src/app/index.tsx` e módulos de Home em `src/features/home/` (propostos na arquitetura).
- Consumo da consulta de listas e navegação Expo Router; sem alteração de API ou dependências previstas.
- Referência visual `screenshot/CestaDuo - Home.png`; regras de produto e tokens em `docs/PRD.md`, `docs/DESIGN.md` e `src/theme/tokens.ts`.
