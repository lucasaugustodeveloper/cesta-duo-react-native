# Design — Cesta Duo Mobile

## Direção

Adaptar os fluxos do app Vue para uma interface Android nativa, usando componentes e padrões nativos. Priorizar leitura no mercado, operação com uma mão e acessibilidade. A marca é **Cesta Duo**; “Prumo” nos mocks é antiga. A direção dark segue as seis imagens em `screenshot/`. Manter Roboto e Lora.

## Telas

1. Home: listas ativas, concluídas e ação de criar lista.
2. Lista ativa: nome, sincronização, total, progresso, categorias, itens e ação de adicionar/finalizar.
3. Adicionar/editar item: nome, unidade, quantidade/peso, preço opcional, categoria, notas e prévia.
4. Edição rápida de quantidade/peso ou preço.
5. Compartilhar: link, copiar, WhatsApp e gerar novo link para criador.
6. Confirmação de finalização: itens marcados, não marcados e sem preço/peso.
7. Lista concluída: gasto, data e indicação “não comprado”.
8. Entrada por link: carregando, entrou, inválido/expirado ou lista concluída.

## Componentes e estados

Cartão de lista com progresso e menu por papel; linha de item com checkbox, nome, medida, preço e exclusão confirmável; indicador sincronizado/sincronizando/offline/pendências; formulários que respeitam teclado e safe areas; estados vazios, carregamento e erro recuperável.

## Acessibilidade e conteúdo

Usar escala de fonte do sistema, VoiceOver/TalkBack, safe areas e alvos interativos de pelo menos 44 pontos como meta. Não depender apenas de cor para estado. Marcar item não muda sua posição. Categoria pode usar emoji conforme domínio.

Usar pt-BR e formatos `R$ 1.234,56`, `0,756` e `dd/MM/aaaa`. Rótulos de referência: “Listas ativas”, “Concluídas”, “Adicionar item”, “Finalizar compra”, “Sem preço”, “Peso a definir”, “Offline” e “N alterações pendentes”.

## Referências visuais recebidas

As imagens são referências de aparência e composição. Textos e valores são exemplos; a marca d’água do gerador não faz parte do produto.

- `CestaDuo - Home.png`: cabeçalho com marca verde e “+ NOVA LISTA”, seções de listas ativas e concluídas, cartões com progresso, data e valor, e botão flutuante “+”. O destino desse botão deve ser definido na implementação para evitar duplicar a ação de nova lista sem propósito.
- `CestaDuo - Lista de Compras.png`: cabeçalho com voltar, nome, sincronização e compartilhar; cartão de total estimado e progresso; itens agrupados; rodapé com finalizar e adicionar. Checkbox verde em itens marcados, nome riscado e lixeira na linha.
- `CestaDuo - Adicionar Item.png`: formulário escuro com nome, quantidade, seletor UN/KG, preço por unidade, prévia do cálculo, chips de categoria, notas e ações “ADICIONAR E CONTINUAR” e “ADICIONAR”. Fechamento no cabeçalho.
- `CestaDuo - Compartilhar Lista.png`: diálogo sobre a tela, texto explicativo, campo de link, copiar, WhatsApp e gerar novo link em destaque de atenção.
- `CestaDuo - Finalizar Lista.png`: diálogo sobre a lista, contagem de marcados e não marcados, aviso de irreversibilidade, valor e ações finalizar/cancelar.
- `CestaDuo - Lista Finalizada.png`: cabeçalho com voltar, cartão de status concluído, gasto e data; itens comprados e não comprados em cartões somente leitura.

## Linguagem visual

Fundo azul-marinho muito escuro; cabeçalhos, cartões e diálogos em azul-acinzentado; campos mais escuros; verde para ações, progresso, seleção e valores; branco para texto principal e cinza azulado para texto secundário. Usar cantos arredondados, cartões espaçados, títulos fortes, rótulos de seção em caixa alta e números destacados. Os valores exatos de cor, contraste, medidas e tipografia devem ser medidos e definidos como tokens durante a implementação; imagens não são especificação de acessibilidade.

Preservar regras funcionais não ilustradas: estado offline e pendências, campos opcionais, validações, acessibilidade, confirmação de lixeira e permissões. Não inferir novas categorias da amostra da lista finalizada; usar as categorias do domínio/API. O endereço visível na imagem de compartilhamento é ilustrativo e não comprova controle de domínio.

## Tokens medidos — Fase 0

Os seis PNGs de 375 px em `screenshot/` foram amostrados por frequência de cor. O fundo predominante é `#0F172A` e os cartões/diálogos usam `#1E293B`. O verde das ações varia entre `#17813E` e `#16A34A`; os tokens acessíveis estão em `src/theme/tokens.ts`. A barra branca com marca d'água no rodapé (`#F7F6F2`) não pertence ao produto, mas essa cor serve como texto claro.

| Uso | Par de cores | Contraste |
| --- | --- | --- |
| Texto principal no fundo | `#F7F6F2` / `#0F172A` | 16,51:1 |
| Texto principal no cartão | `#F7F6F2` / `#1E293B` | 13,53:1 |
| Texto secundário no cartão | `#94A3B8` / `#1E293B` | 5,71:1 |
| Destaque no fundo | `#22C55E` / `#0F172A` | 7,83:1 |
| Texto branco no botão verde | `#FFFFFF` / `#15803D` | 5,02:1 |

Esses pares atendem a WCAG AA para texto normal (4,5:1). Roboto segue como corpo e Lora como marca; o carregamento das fontes é tarefa de implementação da interface. Espaçamento, raios e alvo mínimo de 44 pontos têm valores iniciais centralizados para ajuste em aparelho.
