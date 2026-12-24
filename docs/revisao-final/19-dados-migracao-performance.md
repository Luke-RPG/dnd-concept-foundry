# 19 — Dados persistidos, migração e desempenho

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditor: código e segurança (só leitura). Conclusões abaixo são E0/E1; as medidas de desempenho **não foram feitas** (precisam do Foundry real). Regra de Lucas (README item 14): cada teste vale só no Foundry real, como Mestre **e** Jogador, de preferência ao mesmo tempo.

## 1. Escopo
Formato dos dados salvos (`TypeDataModel` de ator e item, flags, settings), `schemaVersion` e migração, valores padrão, itens antigos (sem `upgrades`), campos desconhecidos, ator sem classe/raça, `NaN`/`null` em derivados, ida e volta de importação/exportação, e orçamento de desempenho para o mundo de ~4.300 itens (4.278 itens, 945 magias). Fora: conteúdo das descrições ([16](16-textos-e-tabelas.md)), imagens ([15](15-imagens-e-icones.md)), instalação ([20](20-instalacao-e-github.md)).

### 1.1 O que está salvo e onde
| Dado | Onde | Observação |
|---|---|---|
| Ficha (atributos, perícias, PV, estamina, ranks, identidade) | `Actor.system` (`ConceptActorModel`, `src/models/actor.ts`) | derivados **não** são salvos (`#derive` recalcula a cada `prepareDerivedData`) |
| Itens (categoria, arma, gear, durabilidade, usos, aprimoramentos) | `Item.system` (`ConceptItemModel`, `src/models/item.ts`) | `upgrades` é `SchemaField` com valor inicial |
| Efeitos de magia, condições ligadas por item, ledger de combate | `flags.dnd-concept.*` no ator (`spellFx`, `condOn`, `combatLedger`) | cresce com o uso |
| Estado de ataque/dano | `flags.dnd-concept.strike` na **mensagem de chat** | mensagens apagadas = estado perdido |
| Operações do Mestre (desfazer) | JournalEntry oculto (`combatOpsJson`, limite 64) | só o Mestre grava |
| Relógio, calendário, necessidades, benefícios do grupo | settings de **mundo** `clockRunning`, `clockSync`, `calendarEvents`, `partyBenefits` | legíveis por todos (ver [18](18-permissoes-seguranca.md) ACH-185) |
| HUD (ligado/escala) | settings de **cliente** | por navegador |

## 2. Regras do livro e veredito
Esta área confere contratos de dados, não regras de livro.

| ID | Regra (resumo com palavras próprias) | Fonte | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-DAD-01 | Dados declarativos, IDs estáveis, sem derivados salvos como base | AGENTS.md | A | `models/actor.ts:165-167` (`#derive` lê `toObject()` e escreve só em `this.derived`) | CONFERE (E1) |
| RV-DAD-02 | Item antigo (sem `upgrades`, sem `durability`) abre com valores padrão | contrato do `TypeDataModel` | A | `models/item.ts:97-98` (campos com `initial`) | CONFERE em teoria (E1); testar com item real de 0.86 (T01) |
| RV-DAD-03 | `schemaVersion` com plano de migração | boa prática | A | `actor.ts:68`, `item.ts:42` (`choices:[1]`); `migrateData` só no ator (`actor.ts:121`) | PARCIAL: item sem `migrateData`; versão 2 futura **não carrega** em sistema antigo (ACH-191) |
| RV-DAD-04 | Campo desconhecido no dado salvo não derruba a ficha | Foundry (descarta no `cleanData`) | A | `ConceptActorModel`/`ConceptItemModel` | CONFERE em teoria (E0); T02 |
| RV-DAD-05 | Ator sem classe/raça mostra valores padrão e **nunca** `NaN` | AGENTS.md (derivados `null`) | A | `actor.ts` `migrateData` (Inepto padrão), derivados `value:null` quando faltam dados | CONFERE em teoria; `tests/` cobrem motor; T03 no Foundry |
| RV-DAD-06 | Exportar → importar devolve o mesmo item | ADR-044 | A | `item-io.ts:32` (`pick` de exportação), `:46` (`only` da importação) | **DIVERGE**: `upgrades`, `usesSpent`, `durability` ficam de fora (ACH-192) |
| RV-DAD-07 | Importação não altera item existente e não cria nada se houver erro | ADR-044 | A | `content-io.ts` `importItems` | CONFERE (E1) |
| RV-DAD-08 | Sem tempo/intervalo sem limpeza | AGENTS.md (qualidade) | A | `clock-run.ts:39` `setInterval` (registrado uma vez por cliente) | CONFERE com ressalva (ACH-196) |
| RV-DAD-09 | O sistema não mexe em dados de usuário sem pedido | AGENTS.md | A | `content-io.ts:94-101` `activateAutoStamp` grava em **todos** os itens do mundo e das fichas a cada login do Mestre | PARCIAL (ACH-195) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
| ID | ★ | Passos (curtos) | Valor esperado | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-DAD-T01 | ★ | Abrir um item criado em 0.86.x (sem `upgrades`) no mundo copiado; abrir aba Aprimoramentos; salvar. | Abre sem erro; `upgrades` com padrão (nível 0, sem apelido); salvar não corrompe; sem aviso de validação no console. | pendente | pendente | E0 |
| RV-DAD-T02 | ★ | No console: `await Item.create({name:"ZZ-X",type:"basic",system:{categoria_inventada:1,weapon:{campoNovo:2}}})`. | Cria, descarta o campo desconhecido, sem exceção; `item.toObject().system` não contém o campo. | pendente | pendente | E0 |
| RV-DAD-T03 | ★ | Criar ator `character` sem classe, sem raça, sem itens (`ZZ-Vazio`). Abrir a ficha como Mestre e como Jogador dono. | Atributos «Inepto» padrão; CA/PV/BBA/salvaguardas mostram valor ou «—», **nunca** `NaN`, `undefined` ou `null` na tela. Console limpo. | pendente | pendente | E0 |
| RV-DAD-T04 | ★ | `Object.values(actor.system.derived)` recursivamente: procurar `NaN`/`Infinity`. Repetir com ator completo e com ator vazio. | Nenhum `NaN`/`Infinity`. `null` só onde o contrato diz (valor pendente). | pendente | pendente | E0 |
| RV-DAD-T05 | ★ | Exportar um item com aprimoramentos (apelido, propriedades) → importar → exportar de novo → comparar JSON. | Os dois JSON idênticos. **Hoje falha:** `upgrades` perdido (ACH-192). | pendente | pendente | E1 |
| RV-DAD-T06 |  | Exportar item com `usesSpent = 2` e durabilidade parcial → importar. | Importado volta com padrão (usos zerados) por desenho? Decidir: perder `usesSpent` na exportação é aceitável (é estado), mas `durability` máximo não. | pendente | pendente | E1 |
| RV-DAD-T07 | ★ | Recarregar (F5) com ficha aberta, ataque pendente e efeito de magia ativo. | Tudo igual; nenhum derivado salvo; nenhum erro. | pendente | pendente | E0 |
| RV-DAD-T08 |  | Apagar a mensagem de chat de um ataque pendente. | Aviso claro no cartão relacionado; PV do alvo não mudam; sem exceção. | pendente | pendente | E0 |
| RV-DAD-T09 | ★ | Medir: abrir ficha de personagem com **300 itens** (`ZZ-Mochila`). Tempo da primeira renderização, da re-renderização ao editar 1 campo e ao criar 1 item. | Orçamento: abrir ≤ 1,0 s; re-renderizar ≤ 250 ms; criar 1 item ≤ 400 ms (Mestre). Registrar números reais. | pendente | pendente | E0 |
| RV-DAD-T10 | ★ | Criar 300 itens de uma vez (`createEmbeddedDocuments`) com a ficha aberta. | Ficha **não** redesenha 300 vezes (hoje `dnd-concept.ts:82-85` reseta e redesenha por item). Orçamento: ≤ 3 s total, ≤ 5 redesenhos. | pendente | pendente | E1 |
| RV-DAD-T11 | ★ | Abrir «Navegar» de equipamento (≈ 4.000 itens) e de magias (945). Medir abrir, digitar 3 letras na busca, marcar 2 filtros. | Abrir ≤ 1,5 s; filtrar ≤ 150 ms por tecla; memória estável ao fechar e reabrir 10 vezes. | pendente | pendente | E0 |
| RV-DAD-T12 |  | Entrar como Mestre (`ready`): medir o tempo de `activateAutoStamp` com 4.278 itens e sem mudança. | Zero atualizações enviadas ao servidor e ≤ 300 ms; hoje percorre e compara todos (ACH-195). | pendente | pendente | E1 |
| RV-DAD-T13 | ★ | Com Mestre e Jogador conectados: Jogador aplica 10 danos seguidos em 10 tokens. Contar chamadas de `renderChatMessageHTML` e redesenhos do HUD/Ficha do Grupo (contadores de hook no console). | HUD ≤ 1 redesenho por rajada (debounce 60 ms); Ficha do Grupo ≤ 1 por 200 ms. Sem aumento contínuo de memória. | pendente | pendente | E0 |
| RV-DAD-T14 |  | Abrir/fechar a ficha 20 vezes; contar `getEventListeners(document)` e `window` no DevTools antes e depois. | Contagem estável (sem acúmulo). Hooks `Hooks.events` do sistema não crescem. | pendente | pendente | E0 |
| RV-DAD-T15 |  | Chat com 500 mensagens (inclui cartões de ataque e de magia): rolar e recarregar. | Primeira pintura ≤ 2 s; cada `renderChatMessageHTML` ≤ 5 ms (somar os ~10 ganchos). | pendente | pendente | E0 |
| RV-DAD-T16 |  | Calcular o tamanho de `flags.dnd-concept` de um ator usado há muito (`JSON.stringify(actor.flags).length`) e do `combatOpsJson`. | `combatLedger` e `spellFx` com limite; JournalEntry ≤ 64 operações; flag por ator ≤ 50 KB. | pendente | pendente | E0 |
| RV-DAD-T17 | ★ | Mundo copiado: instalar 0.87.2 sobre mundo gravado em 0.86 e abrir como Mestre e Jogador. | Mundo abre; nenhum item/ator perde campo; log do carimbo (`AutoDone`) informa só o que mudou. | pendente | pendente | E0 |

★ = crítico.

### 3.1 Como medir (receitas para o harness)
Todas no console do navegador do Mestre (aba `localhost:30000`) e repetir no Jogador (`127.0.0.1:30000`).
- **Tempo de renderizar ficha:** `const t=performance.now(); await actor.sheet.render({force:true}); performance.now()-t`.
- **Tempo de derivar:** `console.time("d"); actor.reset(); console.timeEnd("d")` (chama `prepareDerivedData`).
- **Contar redesenhos:** embrulhar `ConceptActorSheet.prototype._renderHTML`/`render` com contador e criar 300 itens.
- **Contar ganchos:** `Object.fromEntries(Object.entries(Hooks.events).map(([k,v])=>[k,v.length]))` antes/depois de abrir e fechar janelas (deve voltar ao mesmo).
- **Chat:** envolver `Hooks.call` ou medir `performance.measure` por mensagem renderizada.
- **Memória:** `performance.memory.usedJSHeapSize` (Chrome) antes/depois de 10 aberturas do Navegar.
- **Dados do mundo:** `game.items.size` (esperado 4.278), `game.items.contents.filter(i=>i.system.category==="spell").length` (esperado 945).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| `refresh` reseta o ator e redesenha a ficha a cada `createItem/updateItem/deleteItem`, sem debounce (ACH-193) | RV-DAD-T10 | Agrupar com `requestAnimationFrame` ou debounce de ~50–100 ms por ator | P2 |
| `#derive` chama `slugOf` e filtros sobre `items.contents` várias vezes, mais `this.toObject()` a cada derivação (ACH-194) | RV-DAD-T09 | Montar um índice por `slug`/categoria **uma vez** por derivação e reutilizar; memoizar `slugOf` por nome | P2 |
| `activateAutoStamp` roda `autoToWrite` em todos os itens do mundo e das fichas a cada login do Mestre (ACH-195) | RV-DAD-T12 | Gravar versão do carimbo em um setting do mundo e só rodar quando a versão do sistema mudar; manter `preCreateItem` | P2 |
| `setInterval` do relógio nunca é limpo (ACH-196) | revisão | Guardar o id e limpar em `Hooks.once("closeGame")`/ao desligar; é registrado uma vez por cliente (baixo risco) | P3 |
| Relógio do mundo para sem Mestre ativo | RV-SEC-T13 | Documentar no manual; avisar no relógio «parado — sem Mestre» | P3 |
| Exportação perde `upgrades`, `usesSpent`, `durability` e a importação os rejeita como «campo desconhecido» (ACH-192) | RV-DAD-T05 | Incluir `upgrades` e `durability` em `pick` e na lista `only`, com validação; deixar `usesSpent` fora de propósito (estado) e dizer isso | P2 |
| `schemaVersion` `choices:[1]`: item/ator salvo numa versão 2 futura **não abre** em versão 1 e o item sem `migrateData` não migra (ACH-191) | revisão | Antes da 1.0, definir política: `choices` livres (`>=1`) + `migrateData` por versão em ator **e** item; testar com fixtures | P2 |
| Hooks de HUD (14), Ficha do Grupo (~9), aura (8) e outros disparam em **todo** `updateActor/updateItem/updateToken` do mundo, em todos os clientes (ACH-197) | RV-DAD-T13 | Ignorar mudanças que não tocam campos relevantes (`changes` com `system.hp`, `flags.dnd-concept`...); debounce já existe, falta filtrar | P2 |
| `viewOf` (combate) chama `slugOf` em todos os itens várias vezes por alvo (ACH-194) | RV-DAD-T13 | Cache por rodada de ataque | P3 |
| `worldBenefits()` e `libraryItems()` refiltram todos os itens do mundo a cada chamada (ACH-198) | RV-DAD-T11 | Cache invalidado por `createItem/updateItem/deleteItem` de itens do mundo | P3 |
| Mais de 10 ganchos `renderChatMessageHTML`, cada um procurando sua flag | RV-DAD-T15 | Um único gancho que despacha por tipo de flag | P3 |
| `flags` do ator crescem sem limite (`spellFx`, `combatLedger`) | RV-DAD-T16 | Limpar expirados; limite por lista | P3 |
| Valores `NaN`/`Infinity` em derivado | RV-DAD-T04 | `safeNumber`/`null` no motor (testes `core-security` já cobrem o motor puro) | P1 se acontecer |
| Importar item com campo desconhecido falha com mensagem confusa | RV-SEC-T19 | Mensagem diz **qual** campo e **qual** linha (já faz; testar) | P3 |
| Mensagem de ataque apagada deixa o cartão sem estado | RV-DAD-T08 | Aviso «cartão sem dados»; já tratado por `StrikeBusy` (testar) | P3 |
| Campo de «nível» do ator `nullable` (1–20) e demais `integer()` aceitam `null` | RV-DAD-T03 | Telas e motor precisam tratar `null` (contrato atual); manter teste | P3 |
| `category` com `deity`/`social` duplicados em `choices` (`item.ts`) | revisão | Remover duplicata (inofensivo) | P3 |
| `system.json` compatibilidade fixa em 14.371 (min=verified=max) | revisão | Aceitável para a revisão; reavaliar antes do GitHub | P3 |

## 5. Melhorias sugeridas
1. **Orçamento de desempenho oficial** (valores numéricos da seção 3: abrir ficha ≤ 1,0 s com 300 itens, re-render ≤ 250 ms, Navegar ≤ 1,5 s, filtro ≤ 150 ms, login do Mestre sem 4.278 comparações). Registrar os números reais no `RELATORIO-FINAL.md`.
2. **Painel de diagnóstico** (só Mestre): `game.system.tools.perf()` que imprime contagem de ganchos, tempos de derivação e tamanho das flags. Descartável.
3. **Política de migração por escrito** (ADR): quando `schemaVersion` sobe, o que muda; `migrateData` no item; fixtures de itens/atores de 0.80, 0.86 e 0.87 em `tests/fixtures`.
4. **Teste Node de ida e volta**: exportar → importar → exportar é idempotente para todos os campos persistentes.
5. **Teste Node de `NaN`**: gerar atores aleatórios (vazio, sem classe, sem raça, 300 itens) e varrer `derived`.
6. **Carimbo por versão** em vez de por login (ACH-195).
7. **Debounce único** para `refresh` de ficha (ACH-193) e filtro de campos nos ganchos do HUD/Grupo (ACH-197).

## 6. Status e achados
Estado: **leitura concluída; nenhuma medida feita; nenhum caso rodado no Foundry real**. Positivos (E1): derivados não são salvos; importação rejeita campo desconhecido e não cria nada se há erro; limite de 200 itens e 2 MB; JournalEntry de operações com limite 64; `migrateData` do ator cobre ator sem dados.

| ID | Sev. | Achado | Onde | Evid. |
|---|---|---|---|---|
| ACH-191 | P2 | `schemaVersion` `choices:[1]` e `migrateData` só no ator; item sem migração. | `models/actor.ts:68,121`; `models/item.ts:42` | E1 |
| ACH-192 | P2 | Exportar/importar perde `upgrades`, `durability` (e `usesSpent`); a importação rejeita esses campos. | `engine/content/item-io.ts:32,46` | E1 |
| ACH-193 | P2 | `refresh` do ator (reset + render) por item criado/alterado/apagado, sem debounce. | `dnd-concept.ts:82-85` | E1 |
| ACH-194 | P2 | `#derive` e `viewOf` varrem todos os itens várias vezes (`slugOf`, filtros) e chamam `toObject()` a cada derivação. | `models/actor.ts:165-167`; `foundry/combat-port.ts` `viewOf` | E1 |
| ACH-195 | P2 | Carimbo automático percorre todos os itens do mundo e das fichas a cada login do Mestre. | `foundry/content-io.ts:94-101` | E1 |
| ACH-196 | P3 | `setInterval` do relógio sem `clearInterval`; relógio para sem Mestre ativo. | `foundry/clock-run.ts:39` | E1 |
| ACH-197 | P2 | Dezenas de ganchos `update*/create*/delete*` (35 linhas) e 14 do HUD, ~9 da Ficha do Grupo, 8 da aura rodam em todo update do mundo, em todos os clientes. | `applications/hud.ts`, `party-sheet.ts`, `aura-runtime.ts` | E1 |
| ACH-198 | P3 | `worldBenefits()`/`libraryItems()` refiltram o mundo todo a cada chamada. | `party-sheet.ts`, `library.ts` | E1 |
| ACH-199 | P3 | Mais de 10 ganchos `renderChatMessageHTML` independentes. | `combat-runtime.ts`, `spell-runtime.ts`, `needs.ts` e outros | E1 |

Contagem desta área: **P0 0 · P1 0 · P2 6 · P3 3** (P1 só se T04 achar `NaN`).
