# 14 — Navegar, importação e exportação de conteúdo

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditor: código e segurança (só leitura). Tudo abaixo é E0/E1; nada foi aberto no Foundry real. Regra de Lucas (README item 14): cada teste vale só no Foundry real, como Mestre **e** Jogador, de preferência ao mesmo tempo (`localhost:30000` = Mestre, `127.0.0.1:30000` = Jogador).

## 1. Escopo
- **Navegar** (a «luneta»): janela de busca dos itens do **mundo** por tipo (classe, raça, talento, habilidade, magia, equipamento), com filtros, busca, descrição que abre, botão «Detalhes» e «Adicionar» (copia o item para a ficha). `src/foundry/browser.ts` (120 linhas), aberto por `actor-sheet.ts:448` (`browseItems`).
- **Janelas da biblioteca** (subtipos, antecedente, divindade, alinhamento, idiomas): `src/applications/library-dialogs.ts`, dados de `src/foundry/library.ts`.
- **Conteúdo local**: importar JSON/CSV de itens, modelo de armas, exportar item, «Aplicar automação» e carimbo automático: `src/foundry/content-io.ts` + motor puro `src/engine/content/item-io.ts`.
- **Painel de detalhes** das listas da ficha: `src/applications/detail-pane.ts`.
- Fora: texto/tabelas do livro ([16](16-textos-e-tabelas.md)), imagens ([15](15-imagens-e-icones.md)), permissões gerais ([18](18-permissoes-seguranca.md)), desempenho geral ([19](19-dados-migracao-performance.md)).

### 1.1 Mapa de funções e ações
| Função | Quem | O que faz | Grava |
|---|---|---|---|
| Abrir Navegar | dono da ficha (`actor.isOwner`); Mestre sempre | lista `game.items` da categoria | nada |
| Filtros (checkbox por faceta), busca, «posso pegar» (talentos) | quem abriu | só mostra/esconde `<li>` | nada |
| Detalhes | quem abriu | abre a ficha do item do mundo | nada |
| Adicionar | dono | `actor.createEmbeddedDocuments("Item",[src.toObject()])`; concessões rodam pelos ganchos `createItem` | item na ficha |
| Janelas da biblioteca | dono | marca/desmarca subtipo, antecedente, divindade, alinhamento, idioma; `ensureLibrary` oferece «cadastrar» ao Mestre | itens na ficha, `system.*` |
| Importar conteúdo | quem tem `ITEM_CREATE` | escolhe arquivo, valida, confirma, cria itens do mundo | itens do mundo |
| Modelo de armas (CSV) | quem tem `ITEM_CREATE` | baixa o modelo | nada |
| Exportar item | quem abre a ficha do item | baixa JSON do item | nada |
| Aplicar automação | só Mestre | grava `autoId`/`auto` nos itens do mundo; baixa backup antes | itens do mundo |
| Carimbo automático | Mestre, no login | preenche `autoId`/`auto`/`choices` vazios, em silêncio, em itens do mundo e das fichas | itens |

## 2. Regras do livro e veredito
Nota: os números «ADR-065/066» na coluna Fonte são os que o cabeçalho de `browser.ts` cita; em `docs/DECISIONS.md` esses números hoje tratam de outros assuntos (efeito após o resultado; invocação). Conferir qual ADR descreve o Navegar e corrigir o cabeçalho do código ou o documento (ACH-1418, P3). As regras vêm dos ADRs e do livro de regras (talentos, pré-requisitos). Pré-requisito de talento é lido do **texto** da descrição (`engine/feats/prereq.ts`).

| ID | Regra (resumo com palavras próprias) | Fonte | Classe | Onde (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-NAV-01 | Navegar só abre para quem é dono da ficha | ADR-065 | A | `browser.ts:55` (`isOwner`) | CONFERE (E1) |
| RV-NAV-02 | Talentos: jogador só vê os tipos com espaço livre; Mestre vê todos | ADR-066 | A | `browser.ts:58-64` (`featSlotsOf`, `allowedFeatKinds`) | CONFERE na tela; só no cliente (ACH-1410 / [18] ACH-1810) |
| RV-NAV-03 | «Só os que posso pegar» (talentos) usa pré-requisito lido do texto | ADR-066 | P | `browser.ts:70` (`checkPrereq(parsePrereq(...))`) | PARCIAL: depende do texto; estados `ok`/`fail`/`unknown` |
| RV-NAV-04 | Só 1 classe e 1 raça por ficha; sem duplicata de mesmo nome (exceto equipamento) | ADR-065 | A | `browser.ts:111-112` | CONFERE (E1) |
| RV-NAV-05 | Adicionar copia o item do mundo e roda as concessões (classe/raça) como no arrastar | ADR-065 | A | `browser.ts:115` + ganchos `createItem` em `grants.ts`/`library.ts` | CONFERE em teoria; testar (T05) |
| RV-NAV-06 | O item copiado não leva dados do mundo (pasta, ordem, posse) | boa prática | A | `browser.ts:115` copia `src.toObject()` inteiro; `library-dialogs.ts:20` (`copyOf`) apaga `_id`, `folder`, `sort`, `ownership` | **DIVERGE** (ACH-1412) |
| RV-NAV-07 | Jogador só vê itens do mundo que o Foundry deixa ver (posse padrão) | Foundry | A | `browser.ts:56` lê `game.items`; `seedLibrary` cria com `ownership.default=2` | NÃO VERIFICADO: itens importados nascem com posse padrão «nenhuma» (ACH-1411) |
| RV-NAV-08 | Importação valida tudo, rejeita campo desconhecido, não cria nada se houver erro, máx. 200 itens e 2 MB | ADR-044 | A | `content-io.ts:35,47-50`; `item-io.ts:19,233` | CONFERE (E1) |
| RV-NAV-09 | Importação cria só itens do **mundo**, nunca compêndio, nunca altera item existente | ADR-044 | A | `content-io.ts:52` (`Item.createDocuments`, `type:"basic"`) | CONFERE (E1) |
| RV-NAV-10 | Exportar → importar devolve o mesmo item | ADR-044 | A | `item-io.ts:32` (`pick`) e `:46` (`only`) | **DIVERGE** (`upgrades`, `durability`; [19] ACH-192) |
| RV-NAV-11 | Aplicar automação grava só `autoId`/`auto` e baixa backup antes | ADR-070 | A | `content-io.ts:63-73` | CONFERE (E1) |
| RV-NAV-12 | Texto do item aparece escapado na lista e na janela de confirmação | AGENTS.md | A | `browser.ts` (`esc` em todos); `content-io.ts:48` `list()` com `esc` | CONFERE (E1) |
| RV-NAV-13 | Carimbo automático só preenche vazio e não regrava sem necessidade | ADR-070 | A | `content-io.ts:94-101` | PARCIAL: roda a cada login (ACH-1413) |
| RV-NAV-14 | A busca ignora acento/caixa e olha nome + início da descrição | ADR-065 | A | `browser.ts:75` (`data-search` = `normalizeTag(nome + 400 letras)`) | CONFERE (E1); descrição além de 400 letras não é buscada |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Use atores `ZZ-*` e itens `ZZ-*` para importação (apagar depois com `REV.limpar()`).

| ID | ★ | Passos (curtos) | Valor esperado | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-NAV-T01 | ★ | Jogador (Player2, dono de `ZZ-Personagem`) abre Navegar de **equipamento**, **magia**, **talento**, **classe**, **raça**. | Lista não vazia nos cinco. Contagens = as do Mestre (equipamento 3.xxx, magias 945). Se vier vazia só para o Jogador: posse padrão dos itens do mundo (ACH-1411). | pendente | pendente | E0 |
| RV-NAV-T02 | ★ | Abrir Navegar de **magias** (945) e **equipamento**: cronometrar «abrir», digitar `esp` na busca, marcar 2 círculos. | Abrir ≤ 1,5 s; busca ≤ 150 ms; contagem «N resultados» confere com `game.items.filter(...)` calculado no console. | pendente | pendente | E0 |
| RV-NAV-T03 | ★ | Filtros: marcar escola + tradição + círculo; desmarcar; «Limpar». Conferir contagem com script (`game.items.filter(i=>i.system.category==="spell"&&...)`). | A contagem na tela = a do script, em cada combinação; «Limpar» volta ao total (e religa «posso pegar»). | pendente | pendente | E0 |
| RV-NAV-T04 | ★ | Talentos: ficha com 1 espaço livre de um tipo. Abrir Navegar de talentos; marcar e desmarcar «posso pegar». Anotar 5 talentos com pré-requisito que a ficha **não** cumpre. | Com «posso pegar»: os 5 somem. Sem: aparecem com aviso de pré-requisito. Tipos sem espaço não aparecem para o Jogador; para o Mestre aparecem todos. | pendente | pendente | E0 |
| RV-NAV-T05 | ★ | Adicionar uma **classe** com concessões (ex.: a do teste de nível 1) e uma **raça**: conferir ficha antes/depois. | Ficha ganha item + concessões (talentos/habilidades/perícias de classe) como arrastar-e-soltar; PV/CA/BBA recalculados; sem erro no console; F5 mantém. | pendente | pendente | E0 |
| RV-NAV-T06 | ★ | Adicionar segunda classe e segunda raça; adicionar talento repetido; adicionar equipamento repetido. | Classe/raça: bloqueado com aviso; talento repetido: aviso «duplicado»; equipamento repetido: permite. | pendente | pendente | E1 |
| RV-NAV-T07 | ★ | Adicionar talento com todos os espaços ocupados, como Jogador; repetir como Mestre. | Jogador bloqueado; Mestre passa. Registrar também: arrastar o mesmo talento da lista de itens do mundo contorna o limite? | pendente | pendente | E1 |
| RV-NAV-T08 | ★ | Clicar «Adicionar» 2× rápido no mesmo item. | Um só item criado (botão desabilita). | pendente | pendente | E1 |
| RV-NAV-T09 | ★ | Adicionar item do mundo que está dentro de pasta e com posse alterada; conferir o item embutido (`item.toObject()` na ficha). | Item embutido **sem** `folder`/`ownership`/`sort` do mundo. Hoje esperado: vem com eles (ACH-1412). | pendente | pendente | E1 |
| RV-NAV-T10 | ★ | Importar JSON válido de 3 armas (`ZZ-Espada-1..3`) como Mestre; conferir itens criados; apagar. | 3 itens do mundo; campos iguais ao arquivo; nome escapado; `autoId` carimbado se o item é conhecido. | pendente | pendente | E0 |
| RV-NAV-T11 | ★ | Importar arquivos ruins: JSON truncado; campo desconhecido; `__proto__`; descrição > 30000; arquivo > 2 MB; 201 itens; CSV com linha curta; nome vazio; categoria inválida. | Cada um mostra erros acionáveis (linha/campo); **nenhum** item é criado; sem exceção no console. | pendente | pendente | E2 parcial |
| RV-NAV-T12 | ★ | Importar JSON com `<img src=x onerror=...>` na descrição e abrir o item em: ficha do item, Navegar, painel de detalhes, Ficha do Grupo (como benefício), chat «mostrar no chat». | Nunca executa script nem mostra imagem quebrada; sempre texto. Hoje a Ficha do Grupo não escapa (ACH-183 em [18]). | pendente | pendente | E1 |
| RV-NAV-T13 | ★ | Exportar um item com Aprimoramentos (apelido, propriedades, refinação) → importar de volta → exportar → comparar os JSON. | Idênticos. Hoje `upgrades` e `durability` somem (ACH-192 em [19]). | pendente | pendente | E1 |
| RV-NAV-T14 |  | Jogador **sem** `ITEM_CREATE` abre o diretório de Itens. | Botões «Importar» e «Modelo de armas» não aparecem; botão «Aplicar automação» só para o Mestre. | pendente | pendente | E1 |
| RV-NAV-T15 |  | Mestre: «Aplicar automação» com itens pendentes. Cancelar; aplicar. | Cancelar não grava. Aplicar baixa o JSON de backup **antes** e só muda `autoId`/`auto`; segundo clique mostra «nada a fazer». | pendente | pendente | E0 |
| RV-NAV-T16 |  | Entrar como Mestre duas vezes seguidas e medir/ver se o carimbo regrava (`updateItem` hooks contados). | Na segunda vez nenhum `updateDocuments` é enviado. Hoje percorre os 4.278 itens (ACH-1413). | pendente | pendente | E1 |
| RV-NAV-T17 |  | Janelas da biblioteca: subtipos, antecedente, divindade, alinhamento, idiomas — marcar/desmarcar como Jogador dono e como Mestre; observador abre? | Marcar cria/apaga o item da ficha uma vez; os travados pela raça não desmarcam; observador não grava; sem a biblioteca, Jogador vê aviso e Mestre vê o botão de cadastrar. | pendente | pendente | E0 |
| RV-NAV-T18 |  | Painel de detalhes (Magias/Inventário): clicar o nome de 10 linhas; redimensionar a janela; usar «Conjurar/Usar/Chat/Editar» do painel. | O painel mostra o item clicado; botões chamam o botão real da linha; em janela estreita volta a expandir a linha. | pendente | pendente | E0 |
| RV-NAV-T19 |  | Abrir/fechar Navegar 10×; medir listeners (`getEventListeners`) e memória. | Estável; nenhuma lista fica na memória. | pendente | pendente | E0 |
| RV-NAV-T20 |  | Navegar com Mestre offline (Jogador sozinho): abrir e adicionar item. | Funciona (grava em ficha própria); sem erro. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Jogador vê Navegar vazio porque itens importados têm posse padrão «nenhuma» (ACH-1411) | RV-NAV-T01 | Ao importar/semear, `ownership: {default: 2}` (observador) como `seedLibrary` já faz; para os 4.278 existentes, rotina do Mestre (com backup) | P1 se confirmado (a função principal não funciona para o jogador); P3 se o mundo já está certo |
| Adicionar copia `folder`/`ownership`/`sort` do mundo para a ficha (ACH-1412) | RV-NAV-T09 | Reusar `copyOf` de `library-dialogs.ts:20` em `browser.ts:115` | P3 |
| Carimbo automático percorre tudo a cada login (ACH-1413) | RV-NAV-T16 | Gravar versão do carimbo em setting do mundo; rodar só quando mudar | P2 |
| Navegar monta o HTML de todos os itens de uma vez, com até 6.000 letras de descrição por linha (+ 400 no atributo de busca + 160 de prévia): ~945 magias × ~6,5 KB ≈ 6 MB de texto em DOM (ACH-1414) | RV-NAV-T02, RV-NAV-T19 | Prévia curta no DOM e descrição inteira só ao abrir; lista virtualizada ou paginada; `input` com debounce de ~100 ms | P2 |
| Busca só olha 400 letras da descrição (ACH-1415) | RV-NAV-T03 | Documentar; ou indexar mais; avisar na tela | P3 |
| Pré-requisito lido do texto pode falhar para formato novo (`unknown`) (ACH-1416) | RV-NAV-T04 | Lista dos talentos `unknown` em relatório; teste Node com todos os textos reais (já há `tests/` de pré-requisito: ampliar para o mundo todo) | P2 |
| `plain()` remove tags: tabelas das descrições viram texto corrido na lista (ACH-1417) | RV-NAV-T03 | Mostrar descrição formatada no painel de detalhes; manter texto puro só na lista | P3 |
| Limite de talento só na tela (ACH-1410) | RV-NAV-T07 | Aceitar e documentar (ADR) ou validar em `preCreateItem` | P3 |
| Importação aceita HTML bruto na descrição (ACH-189 em [18]) | RV-NAV-T12 | Sanitizar na leitura ou escapar nos pontos de exibição | P2 |
| Exportação perde `upgrades` e `durability` (ACH-192) | RV-NAV-T13 | Incluir na lista e na validação | P2 |
| Diálogo do importar não mostra os avisos quando há >40 erros | RV-NAV-T11 | Já mostra «mais N»; manter | P3 |
| `Details` abre ficha de item do mundo que o Jogador não tem permissão de ver | RV-NAV-T01 | Esconder o botão sem permissão `LIMITED+` | P3 |
| `importItems` cria `type:"basic"` fixo | revisão | Correto para este sistema (único tipo de item); manter | — |
| Botões do diretório (importar/automação) são acrescentados a cada render, protegidos por `data-concept-*` | RV-NAV-T14 | Já evita duplicata; manter | P3 |

## 5. Melhorias sugeridas
1. Prévia curta no Navegar e descrição completa só ao expandir; busca com atraso (debounce).
2. Rotina do Mestre «Conferir posse dos itens do mundo» com relatório antes de qualquer gravação.
3. Reutilizar `copyOf` em todo «adicionar item do mundo para a ficha» (um só lugar).
4. Teste Node que lê **todos** os itens reais exportados do mundo e informa quais talentos têm pré-requisito `unknown`.
5. Selo de versão do carimbo automático.
6. Importar: opção «simular» (mostra o que seria criado, sem criar) já existe via confirmação; manter e mostrar também o que **mudaria** nos itens já existentes de mesmo nome (hoje o sistema não altera existentes: avisar quando houver nome repetido).
7. Exportar o item **inteiro** (inclui aprimoramentos) e permitir exportar vários itens de uma vez (pasta).

## 6. Status e achados
Estado: **leitura concluída; nada rodado no Foundry real** (T01–T20 pendentes). Positivos (E1): `esc` completo em toda a lista do Navegar e nas janelas de importação; importação sem criar nada quando há erro; limites de tamanho; backup antes de gravar automação; ganchos de botões sem duplicar.

| ID | Sev. | Achado | Onde | Evid. |
|---|---|---|---|---|
| ACH-1410 | P3 | Limite de espaços de talento só no cliente. | `browser.ts:58-64` | E1 |
| ACH-1411 | P1 (se confirmado) | Itens do mundo importados nascem com posse padrão «nenhuma»; Navegar do jogador pode vir vazio. Só se confirma no Foundry real. | `content-io.ts:52`; `browser.ts:56` | E0 |
| ACH-1412 | P3 | Navegar copia `folder`/`ownership`/`sort` do item do mundo para a ficha. | `browser.ts:115` × `library-dialogs.ts:20` | E1 |
| ACH-1413 | P2 | Carimbo automático percorre todos os itens a cada login do Mestre. | `content-io.ts:94-101` | E1 |
| ACH-1414 | P2 | Navegar põe a descrição (até 6.000 letras) de **todos** os itens no DOM; abrir pode ser lento (~6 MB só nas magias). | `browser.ts:75` | E1 |
| ACH-1415 | P3 | Busca só olha nome + 400 letras da descrição. | `browser.ts:75` | E1 |
| ACH-1416 | P2 | Pré-requisitos lidos do texto; estado `unknown` sem relatório global. | `browser.ts:70` | E1 |
| ACH-1417 | P3 | Tabelas da descrição viram texto corrido na lista (`plain`). | `browser.ts:24` | E1 |
| ACH-1418 | P3 | Cabeçalho de `browser.ts` cita ADR-065/066, que em `DECISIONS.md` tratam de outro assunto. | `browser.ts:2` ; `docs/DECISIONS.md` | E1 |

Contagem desta área (sem repetir achados de [18]/[19]): **P0 0 · P1 1 (a confirmar) · P2 3 · P3 5**.
