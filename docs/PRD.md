# Produto — Cesta Duo Mobile

> Adaptado de `../cesta-duo/docs/PRD.md` (V1, 2026-11-09). O app Vue é a origem das regras de produto.

## Visão

Cesta Duo é uma lista de compras compartilhada por link, sem cadastro, para duas pessoas. Ambas editam a lista e acompanham mudanças em tempo real. O uso principal acontece no mercado, com uma mão e conexão instável.

## Objetivos

- Criar listas com itens, quantidade ou peso, preço opcional, categoria e observações.
- Compartilhar por link e colaborar em tempo real.
- Consultar listas já carregadas sem rede e editar itens; enviar alterações ao reconectar.
- Marcar itens, calcular totais, finalizar a compra e consultar histórico.
- Primeira entrega para Android, inicialmente distribuída para uso pessoal. iOS e publicação pública ficam para etapas futuras.

## Escopo V1

Home com listas ativas e concluídas; criação e gestão de listas; itens e edição rápida; compartilhamento e entrada por link; Socket.IO; snapshot e fila offline para mutações de item; finalização irreversível e histórico somente leitura.

Fora do escopo: login nesta fase, remoção individual de membro, exclusão de lista concluída, reabertura, dashboard, colar/exportar lista, push, múltiplas moedas, sugestão de itens e histórico de preços. O tema mobile será escuro.

## Decisões mobile confirmadas

- Android é a plataforma principal da primeira entrega.
- Usar Expo Go durante o desenvolvimento inicial; migrar para development build quando algum requisito nativo exigir.
- Consumir a API atual sem alterações.
- Manter identidade guest e `deviceToken`; contas e recuperação de listas ficam para uma fase posterior.
- Persistir listas, cache e operações offline em SQLite no dispositivo; guardar `deviceToken` em armazenamento seguro do sistema.
- Links de convite devem abrir diretamente o app instalado. Domínio proposto: `cestaduo.app`, sujeito a registro/controle e configuração de Android App Links.
- Compartilhamento limitado a link e WhatsApp.
- Usar navegação e componentes nativos. Os seis screenshots em `screenshot/` orientam o visual dark.
- Manter Roboto e Lora.
- Primeira distribuição para uso pessoal.

## Requisitos funcionais

- Home separa “Listas ativas” e “Concluídas”, mais recentes primeiro. Cards mostram nome, progresso, contagem e total ou gasto/data.
- Criar lista exige conexão. Nome padrão “Compras de dd/MM”. Nome entre 1 e 80 caracteres; só o criador renomeia e exclui lista ativa.
- Item: nome obrigatório de 1 a 80 caracteres; unidade UN ou KG; preço opcional; categoria padrão “Outros”; notas opcionais. UN exige quantidade maior que zero; KG pode ficar sem peso (`qtyMilli = 0`).
- Edição permitida enquanto ativa. Quantidade/peso e preço têm ajuste rápido. Exclusão pela linha pede confirmação; pelo formulário de edição é imediata.
- Marcar item não o reposiciona. Se faltar preço ou peso, oferecer preenchimento com opção de pular.
- Total inclui itens com preço e quantidade válidos. Itens sem preço/peso não entram; mostrar a quantidade sem preço.
- Itens agrupados por categoria em ordem fixa e, dentro de cada grupo, por criação.
- Compartilhamento por link, cópia e WhatsApp. Criador pode gerar novo link em lista ativa, removendo os outros membros e invalidando o link anterior.
- Link inválido ou expirado mostra erro. Link de lista concluída não aceita novos membros.
- Mudanças de outros membros aparecem sem recarregar; conexão e pendências são visíveis.
- Qualquer membro pode finalizar online com confirmação. Só itens marcados contam no gasto. A lista concluída é somente leitura.
- Offline: abrir snapshot de listas já carregadas; criar, editar, marcar e excluir itens localmente com fila persistente. Criar lista, entrar por link, renomear, sair, excluir lista, girar link e finalizar exigem rede.

## Regras de negócio

- Dinheiro em centavos inteiros; quantidade em milésimos inteiros.
- Total de linha: arredondar `qtyMilli × unitPriceCents ÷ 1000`.
- Total da lista soma todos os itens válidos; gasto final é snapshot dos itens marcados que têm peso e preço.
- Finalização é irreversível; lista concluída bloqueia alterações.
- A identidade guest é por dispositivo. Acesso à lista é concedido pelo vínculo/token conforme API.
- Limites vigentes na origem: 300 itens por lista, 50 listas ativas por usuário e throttling por dispositivo.
- Formatos pt-BR: `R$ 1.234,56`, quantidade `0,756`, data `dd/MM/aaaa`.

## Critérios de aceite

Duas pessoas em dispositivos distintos editam a mesma lista e recebem atualizações; snapshot abre sem rede; alterações pendentes sobrevivem ao encerramento e são reenviadas ao reabrir com conexão; conflitos por acesso removido ou lista finalizada geram aviso; finalização contabiliza somente itens marcados com peso e preço.

## Riscos e decisões pendentes

A fila exige IDs idempotentes e rebase sobre o estado do servidor. O sistema pode suspender o app em segundo plano, então não se deve prometer envio com o app encerrado. A disponibilidade e o controle do domínio proposto `cestaduo.app` precisam ser confirmados antes de configurar os links; os detalhes de tokens e estados não mostrados precisam ser definidos durante a implementação.

## Referências de interface

Os seis arquivos em `screenshot/` cobrem Home, lista ativa, adicionar item, compartilhamento, confirmação de finalização e lista concluída. Sua composição visual está registrada em [DESIGN.md](DESIGN.md). Estados offline, erros e permissões seguem os requisitos acima mesmo quando não aparecem nas imagens.
