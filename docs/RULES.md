# Regras de desenvolvimento — Cesta Duo Mobile

## Fontes de verdade

- Produto: [PRD.md](PRD.md).
- Arquitetura: [ARCHITECTURE.md](ARCHITECTURE.md).
- Interface: [DESIGN.md](DESIGN.md).
- Ordem: [TASKS.md](TASKS.md).
- Contratos da origem: `../cesta-duo/docs/`; registrar divergências no documento dono e manter projetos alinhados.

## Regras

- TypeScript strict e Expo Router. Arquivos em `src/app/` são rotas; lógica reutilizável fica fora delas.
- Consultar docs Expo SDK 58 antes de usar APIs Expo/React Native; instalar módulos com `npx expo install`.
- Não editar diretórios nativos gerados manualmente.
- Componentes não fazem chamadas HTTP ou socket diretamente; usar adaptadores de `api/` e `realtime/`.
- Dinheiro, quantidades, categorias e validação ficam em funções puras em `domain/`, alinhadas à cópia Vue/API.
- Persistir mutação offline antes da atualização otimista; retirar da fila apenas após confirmação.
- Dinheiro em centavos e quantidades em milésimos; nunca usar ponto flutuante para cálculo monetário.
- Marcar item não o reordena. Lista concluída é somente leitura.
- Permissões são impostas pela API; ocultar ação na UI não substitui autorização.
- Interface em pt-BR; tokens e credenciais nunca em logs.
- Considerar safe areas, alvos acessíveis e leitores de tela.
- Antes de adicionar dependência nativa, confirmar compatibilidade e necessidade de development build.

## Qualidade

Scripts atuais: `npx expo lint` e `npx tsc --noEmit`. Criar testes de domínio e sincronização antes de expandir os fluxos. Validar comportamento de plataforma em Android e iOS. Não há testes de produto configurados ainda.

## Referências visuais

- Usar os seis arquivos de `screenshot/` e as descrições de `DESIGN.md` para composição das telas.
- Implementar tema dark com tokens centralizados; validar contraste e tamanhos de toque, pois as imagens são referências visuais.
- Preservar os requisitos de estados vazios, erros, offline e permissões mesmo quando não aparecem nos screenshots.
- O link e os dados mostrados nos exemplos não são configuração de produção.
