# Cesta Duo para React Native

1. SEMPRE EXECUTAR TODOS OS TESTES, ANTES DE DIZER QUE ESTÁ PRONTO
2. Se não conseguir ou não soubre, pare e me avide. Não mexa no que já está funcionando só para uma parte rodar.
3. Rode os testes e lint antes de dizer que terminou. Se falhar, me mostre o erro.
4. Mude só o necessário para a tarefa. Quer refatorar algo? Pergunte antes.
5. Siga as pastas, os nomes e as bibliotecas que o projeto já usa. Dependência nova, só perguntando antes.
6. Config local e arquivos de ambiente (.env, .env.local) nunca entram no commit.
   6.1 Mudanças de config no diff: me avide antes.
   6.2 Migration, scherma e dados de produção: Só com o meu Ok.
7. Nunca utuiliza nenhuma bilbioteca que esteja em RC.
8. Nunca troque as extensões do projeto.

Aplicativo Expo para listas de compras compartilhadas entre duas pessoas, com sincronização em tempo real e edição de itens offline. Este repositório migra para mobile o projeto Vue em `../cesta-duo`; a API existente continua sendo a fonte da verdade.

## Documentação

- [Produto](docs/PRD.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Design](docs/DESIGN.md)
- [Regras de desenvolvimento](docs/RULES.md)
- [Plano de trabalho](docs/TASKS.md)

As regras do app Vue são a referência funcional. Decisões específicas da implementação nativa estão marcadas como propostas.

## Estado atual

O projeto é um scaffold Expo SDK 58 com React Native 0.88, TypeScript strict e Expo Router. Ainda não implementa as funcionalidades do Cesta Duo: não há cliente da API, autenticação guest, Socket.IO, persistência de listas ou fila offline.

## Desenvolvimento

Não há `bun.lock`; use npm:

```bash
npm install
npx expo start
npx expo lint
npx tsc --noEmit
```

Instale bibliotecas compatíveis com Expo usando `npx expo install <pacote>`. Módulos nativos fora do Expo Go exigem development build.

## Origem

A especificação detalhada original está em `../cesta-duo/docs/`. Mudanças de produto devem manter ambos os projetos alinhados ou registrar a divergência.

## Referências de tela

A pasta `screenshot/` contém seis referências dark para Home, lista ativa, adicionar item, compartilhamento, finalização e lista concluída. A interpretação e os estados não ilustrados estão em [Design](docs/DESIGN.md).
