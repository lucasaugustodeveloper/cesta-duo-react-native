# Tasks

## 1. Dados e regras de resumo

- [ ] 1.1 Configurar Jest 30 com `jest-expo` e React Native Testing Library 14 ou posterior, instalando versões compatíveis via `npx expo install`; verificar que o script de teste executa um caso simples sem dependência de serviço externo.
- [ ] 1.2 Expor a consulta de listas do usuário pela camada de dados remotos, reutilizando contratos da API e sessão guest; verificar resposta válida e erro tipado com uma chamada real à API.
- [ ] 1.3 Implementar ou reutilizar cálculos puros de contagem, marcados, progresso e total estimado/gasto; cobrir com Jest lista vazia, linhas sem preço/peso e arredondamento em centavos.
- [ ] 1.4 Implementar ordenação por atividade mais recente separada por status; cobrir com Jest a ordem de listas ativas e concluídas, inclusive datas iguais.

## 2. Estrutura e componentes da Home

- [ ] 2.1 Criar a tela e componentes sob `src/features/home/` e manter `src/app/index.tsx` como composição de rota; verificar que a rota renderiza a feature sem lógica de domínio embutida.
- [ ] 2.2 Construir cabeçalho com marca, ação “+ NOVA LISTA”, títulos das seções e cartão de lista ativa usando `src/theme/tokens.ts`; conferir visualmente a hierarquia da referência em aparelho Android.
- [ ] 2.3 Construir cartão de lista concluída com status, contagens, progresso, gasto e data, mantendo a seção após as listas ativas; conferir alinhamento e legibilidade com valores longos.
- [ ] 2.4 Implementar controles de cartão e menu de lista respeitando papel e status; verificar que selecionar abre o detalhe correto e ações de renomear/excluir aparecem apenas para criador em lista ativa.
- [ ] 2.5 Cobrir com React Native Testing Library cartões ativos/concluídos, rótulos acessíveis e menu por papel; verificar que as ações só aparecem nos estados permitidos.

## 3. Estados e integração

- [ ] 3.1 Conectar a Home à consulta de listas e renderizar carregamento, sucesso com dados e sucesso vazio; conferir que seção vazia não aparece e estado vazio oferece criação.
- [ ] 3.2 Implementar erro recuperável e ação de tentar novamente; simular falha e confirmar que nova tentativa atualiza a Home sem exibir falso estado vazio.
- [ ] 3.3 Integrar os destinos de criação e detalhe às rotas dos respectivos fluxos da Fase 1; percorrer Home → criar lista → detalhe e voltar à Home com a lista refletida.
- [ ] 3.4 Ajustar acessibilidade, safe areas e adaptação a fontes ampliadas; verificar nomes acessíveis, alvos de toque de 44 pontos e ausência de corte em tela estreita.
- [ ] 3.5 Cobrir com React Native Testing Library carregamento, vazio, erro, retry e criação offline usando respostas controladas; verificar as transições de estado e ações visíveis.
- [ ] 3.6 Cobrir navegação Home → criação/detalhe com `expo-router/testing-library`; verificar destinos de listas ativas e concluídas.
- [ ] 3.7 Quando o percurso da Fase 1 estiver completo, executar um fluxo Maestro no Android para guest → Home → criar lista → detalhe e registrar o resultado no gate da fase.
- [ ] 3.8 Rodar o script de testes, `npx expo lint` e `npx tsc --noEmit`; resolver erros introduzidos na implementação da Home.
