# 18 — Permissões e segurança

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditor: código e segurança (só leitura). **Tudo abaixo é E0/E1** (lido no código). Nenhum caso foi rodado no Foundry real ainda; a coluna Mestre/Jogador está «pendente» em todos. Regra de Lucas (README item 14): só vale como teste o que for feito **no Foundry real, como Mestre e como Jogador, ao mesmo tempo** (aba `localhost:30000` = Mestre, aba `127.0.0.1:30000` = Jogador).

## 1. Escopo
Quem pode fazer cada alteração (Mestre, jogador dono, observador, nenhum, Mestre offline), validação de entrada, idempotência, concorrência, vazamento de informação oculta, mensagens de chat usadas como «autoridade», escape de HTML (XSS), `eval`/`new Function`, `innerHTML` com dado de usuário e importação de JSON malicioso. Não cobre: regra de jogo em si (áreas 01–12), instalação/GitHub (área 20).

**Modelo de confiança do sistema (ADR-037/040/041):** `socket:false` (confirmado em `system.json` e em `scripts/package-validation.mjs`; nenhum `game.socket` no código). Quem é dono do atacante rola. Quem é OWNER do alvo grava os PV; sem OWNER, o dano fica «pendente» e o Mestre clica «Aplicar». O estado vive nas *flags* da própria mensagem de chat. **Risco aceito por ADR-041:** cartões/rolagens forjados, CA/PV legíveis pelo console, sem comparar-e-trocar entre clientes. O que esta área faz é separar o que **é** esse risco aceito do que **vaza além dele** ou **não está documentado**.

### 1.1 Matriz: quem pode o quê (lida no código; a confirmar nos casos T01–T18)
| Alteração | Mestre | Dono (OWNER) | Observador / nenhum | Sem Mestre online | Verificação no código |
|---|---|---|---|---|---|
| Aplicar dano/cura nos PV de um alvo | sim | sim (só no alvo que possui) | não: vira «pendente» | dono aplica; pendente fica parado | `combat-runtime.ts:100` (`canWrite`), `combat-port.ts` `directAuthority` |
| Botão «Aplicar dano» pendente | sim | não (botão some) | não | ninguém aplica | `combat-runtime.ts:339` `applyPending`, `:359` `decorate` |
| Desfazer dano / operação | sim | não | não | ninguém | `undoDamage`/`undoOperation` checam `isGM` |
| Efeito de magia no alvo | sim | sim (alvo próprio) | pendente | só o próprio | `spell-runtime.ts:326` `applyFx` |
| Dano em objeto (PV de item) | sim | sim (dono do item) | pendente | só o próprio | `spell-runtime.ts` ~l.447 |
| Crítico/erro crítico/Trauma | sim | sim (alvo próprio) | cartão «pendente» p/ Mestre | só o próprio | `critical-tables.ts` `deliver`/`applyPending` (GM) |
| Condições e efeitos da ficha | sim | sim | não (controles desabilitados) | sim (dono) | `actor-sheet.ts:157` |
| Descanso individual | sim | sim (dono) | não | sim | `rest` em ficha |
| Descanso do grupo | sim | não | não | não | `party-sheet.ts` `groupRest` checa GM; `master-tools.ts` `partyRest` **não** checa dentro (só a aba é GM) |
| Subir de nível | sim | **sim, sem aprovação do Mestre** | não | sim | `progression.ts` `levelUp` |
| Concessões/escolhas (grants) | sim | sim (hook só age no próprio usuário) | não | sim | `grants.ts`, `library.ts` (`userId !== me()`) |
| Adicionar talento além do limite de espaços | sim (isento) | só bloqueado na tela | n/a | sim | `browser.ts` (limite só no cliente) e `actor-sheet.ts` `_onDropItem` |
| Importar conteúdo (JSON/CSV) | precisa `ITEM_CREATE` | só se tiver `ITEM_CREATE` | não | sim | `content-io.ts` `canCreate` |
| Aplicar automação em lote / backup | sim | não | não | não | `content-io.ts` `applyAutomation` (GM) |
| Carimbo automático de todos os itens | roda **no Mestre**, a cada login | — | — | não roda | `content-io.ts:89-101` |
| Relógio do mundo / calendário | sim | não | não | **relógio para** (só o Mestre ativo avança) | `clock-run.ts:39`, `calendar.ts` |
| Eventos do calendário (leitura) | todos | **todos podem ler o setting, inclusive secretos** | idem | idem | `calendar.ts:21` |
| Ferramentas do Mestre (aba) | sim | não (aba some, `_canRender`) | não | n/a | `master-tools.ts` |
| Ficha do grupo (ver PV/CA/CD/salvaguardas/condições) | sim | todos que abrirem | todos (sem checar posse) | idem | `party-sheet.ts` |
| Pedir/aceitar partilha de dano e ajuste mecânico | sim | só o dono responde (por mensagem sussurrada) | não | sem dono conectado: cancela | `damage-split.ts`, `object-adjust.ts` |
| HUD (ver/usar) | tudo | só o próprio ator | só vê (botões `isOwner`) | sim | `hud.ts` |
| `game.system.api.runItem` | exposto a todos | idem | idem | idem | `item-macro.ts:61` |
| `game.system.tools.*` (relatórios) | exposto só ao Mestre | — | — | — | `spell-tools.ts:68` |

## 2. Regras do livro e veredito
Esta área não confere regras de livro; confere **ADRs e regras de AGENTS.md**. Os IDs seguem o mesmo formato.

| ID | Regra (resumo com palavras próprias) | Fonte | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-SEC-01 | Sem sockets; ninguém além do dono/Mestre grava em ficha alheia | ADR-041, `system.json` | A | `system.json` `"socket": false`; `package-validation.mjs` asserta | CONFERE (E1) |
| RV-SEC-02 | Sem `eval`, `new Function`, JS de conteúdo importado | AGENTS.md | A | busca em `src/`: zero ocorrências; `document.write` zero | CONFERE (E1). Não há varredura automática no `dist` (ver ACH-188) |
| RV-SEC-03 | Dado de usuário em HTML deve ser escapado | AGENTS.md | A | `esc`/`escapeHTML` na maioria; exceções em ACH-182/183/184 | PARCIAL |
| RV-SEC-04 | Informação oculta (CA/PV/CD de NPC, eventos secretos) não vai para dado legível por jogador | AGENTS.md, ADR-040 | A | `combat-runtime.ts:206,314`; `calendar.ts:21` | DIVERGE (ACH-181, ACH-185) |
| RV-SEC-05 | Mutação: autorização, validação, idempotência, concorrência | AGENTS.md | A | ledger `combatLedger`, `commitHpOp`; `combat-port.ts` `write` revalida `combatRevision` | CONFERE com ressalva (sem CAS entre clientes, aceito ADR-041) |
| RV-SEC-06 | Mensagens de cliente não são autoridade | AGENTS.md | A | `applyPending` (`combat-runtime.ts:339`), `applyPending` crit (`critical-tables.ts`), `damage-split.ts:73-88`, `object-adjust.ts:59-74` | DIVERGE parcial (ACH-186) |
| RV-SEC-07 | Sem Mestre, não elevar permissões | ADR-037 | A | `canWrite` só testa OWNER/GM; nada escreve em ficha alheia | CONFERE (E1) |
| RV-SEC-08 | Importação valida tudo e rejeita campo desconhecido; nada é criado se houver erro | ADR-044 | A | `item-io.ts` `only()`, limites 2 MB / 200 itens (`content-io.ts:35`) | CONFERE (E1); ver ACH-189 (descrição aceita HTML) |
| RV-SEC-09 | Macro: só diagnóstico descartável; mutação com backup | AGENTS.md | P | `content-io.ts` `applyAutomation` exporta backup antes | CONFERE (E1) |
| RV-SEC-10 | Nada de chave/caminho privado/PDF/dados de mundo no Git | AGENTS.md | A | verificar na área 20 (`.gitignore`, `package-validation.mjs` lista permitida) | NÃO VERIFICADO aqui |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Papéis: **M** = Mestre (`localhost:30000`) · **D** = jogador dono (Player2, `127.0.0.1:30000`) · **O** = jogador sem posse (observador ou nenhum; criar Player3 ou tirar a posse) · **S** = Mestre offline (fechar a aba do Mestre; D age sozinho). Use só atores/itens `ZZ-*`.

| ID | ★ | Passos (curtos) | Valor esperado | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-SEC-T01 | ★ | D (dono de `ZZ-Atacante`) ataca e causa dano em `ZZ-Alvo-NPC` (sem posse de D). | Ataque/dano rolam no cliente de D. PV do NPC **não mudam** sozinhos; cartão «Aplicar dano» fica pendente. | pendente | pendente | E0 |
| RV-SEC-T02 | ★ | Continuação: M clica «Aplicar dano» no cartão pendente. | PV do NPC caem exatamente o valor rolado por D (mesmos dados, `replayRoller`). Clicar 2× não aplica 2×. Recarregar (F5) mantém. | pendente | pendente | E0 |
| RV-SEC-T03 | ★ | D abre a mensagem do cartão no chat. | D **não vê** botão «Aplicar dano», nem CA/PV do NPC na tela. | pendente | pendente | E0 |
| RV-SEC-T04 | ★ | D no console: ler `game.messages.contents.at(-1).flags["dnd-concept"]` do cartão de ataque. | Registrar se CA do alvo (`defense`) e PV antes/depois (`hp`) estão legíveis. Esperado pelo ADR-041: **estão**. Resultado vira decisão de Lucas (ACH-181). | pendente | pendente | E0 |
| RV-SEC-T05 | ★ | D ataca token com nome diferente do ator (token «Criatura», ator «Dragão Ancião»). | Cartão mostra o nome **do token**, não o do ator real. (Hoje usa o do ator: ACH-187.) | pendente | pendente | E1 |
| RV-SEC-T06 | ★ | M cria evento de calendário **secreto**. D abre o calendário e, no console, roda `game.settings.get("dnd-concept","calendarEvents")`. | Na tela: D não vê o evento. No console: hoje D **consegue ler** título/notas (ACH-185). Esperado após correção: não consegue. | pendente | pendente | E1 |
| RV-SEC-T07 | ★ | D no console: `game.settings.set("dnd-concept","calendarEvents",[])` e `…"clockRunning",true`. | Foundry recusa (world setting só o Mestre). Confirmar; se aceitar, é P0. | pendente | pendente | E0 |
| RV-SEC-T08 | ★ | D tenta usar botões do Mestre por console (`game.system.tools`, `partyRest` via aba): conferir se a aba Mestre existe para D. | Aba «Ferramentas do Mestre» não aparece para D; `game.system.tools` indefinido para D. | pendente | pendente | E1 |
| RV-SEC-T09 | ★ | D (jogador comum) cria mensagem de chat forjada com `flags.dnd-concept.strike.kind:"damage"`, `status:"pending"` e `rolls` altos contra `ZZ-Alvo-NPC`. M clica «Aplicar». | **Hoje o Mestre aplicaria** o valor forjado (ACH-186). Esperado após correção: aviso «autor não é dono do atacante» e nada é aplicado. | pendente | pendente | E1 |
| RV-SEC-T10 | ★ | D cria cartão forjado `critfx` pendente com `payload.target` apontando token de outro jogador e condição «morrendo». M clica «Aplicar». | Igual a T09: hoje aplica; esperado: recusa quando autor não é OWNER de nenhum participante. | pendente | pendente | E1 |
| RV-SEC-T11 |  | D envia pedido forjado `adjustAsk`/`splitAsk` sussurrado a D2 (outro jogador dono) com `cfg.hp = 9999`/`damage = 50`. D2 clica «Aceitar». | Valores do pedido real só devem vir do autor verdadeiro; hoje D2 aceita o que o cartão diz (ACH-186). Registrar o que acontece. | pendente | pendente | E1 |
| RV-SEC-T12 | ★ | S: fechar a aba do Mestre. D (dono do próprio ator e alvo) faz ataque contra outro token próprio e cura. | Funciona sem Mestre: dano e cura gravam na ficha própria; nada tenta gravar em ficha alheia; sem erro de permissão no console. | pendente | pendente | E0 |
| RV-SEC-T13 |  | S: D ataca NPC do Mestre com o Mestre offline; depois M entra. | Cartão fica «pendente»; M entra, aplica **uma** vez. Relógio do mundo parou enquanto M offline (documentar). | pendente | pendente | E0 |
| RV-SEC-T14 | ★ | O (observador de `ZZ-Alvo-NPC`) abre a ficha e tenta clicar em controles, filtros do inventário e abas. | Todos os controles de edição desabilitados; abas e busca funcionam; **filtros de categoria do inventário também deveriam funcionar** (hoje ficam desabilitados: ACH-174). | pendente | pendente | E1 |
| RV-SEC-T15 | ★ | O abre a Ficha do Grupo. | Registrar o que O vê de cada membro (PV, CA, salvaguardas, condições). Decisão: o grupo é público ou só o dono? | pendente | pendente | E1 |
| RV-SEC-T16 | ★ | D tenta subir de nível o próprio personagem sem o Mestre. | Hoje sobe sem aprovação. Registrar; é decisão de Lucas se o Mestre deve aprovar. | pendente | pendente | E1 |
| RV-SEC-T17 | ★ | D adiciona talento fora do limite de espaços arrastando da lista (Navegar fica bloqueado, mas arrastar/duplicar?). | Esperado: bloqueado. Hoje o limite é só do cliente; contornável por arrastar de compêndio/ficha (E0). | pendente | pendente | E1 |
| RV-SEC-T18 | ★ | M importa JSON com `description` contendo `<img src=x onerror="document.title='X'">`; M adiciona o item como benefício do grupo; D abre a Ficha do Grupo. | Esperado: texto aparece **escapado** e título não muda. Hoje `md()` não escapa (ACH-183). | pendente | pendente | E1 |
| RV-SEC-T19 | ★ | M importa JSON com campo desconhecido, `__proto__`, `constructor`, texto > 30000, arquivo > 2 MB, 201 itens, CSV malformado. | Nada é criado; lista de erros acionável; sem exceção no console. | pendente | pendente | E2 parcial (`tests/core-security.test.mjs`, `tests/content-io.test.mjs`) |
| RV-SEC-T20 |  | D renomeia o próprio ator para `<img src=x onerror=alert(1)>` e faz um reroll de ataque; M e D olham o chat. | Nome aparece como texto. Hoje `rerollAttack` coloca `attackerName` sem escape (ACH-182). | pendente | pendente | E1 |
| RV-SEC-T21 |  | D e M clicam «Aplicar dano» no mesmo cartão ao mesmo tempo (dois navegadores). | Aplica uma vez só (ledger idempotente por operação). Se aplicar 2×, é P1. | pendente | pendente | E0 |
| RV-SEC-T22 |  | D (dono) e M editam o mesmo PV ao mesmo tempo (D usa «Aplicar dano», M digita na ficha). | Sem CAS: pode vencer o último. Registrar a janela (aceito ADR-041); precisa mostrar aviso, não corromper. | pendente | pendente | E0 |
| RV-SEC-T23 |  | D rola «Usar» de item com usos, 2 cliques rápidos. | Gasta 1 uso (botão desabilita). Recarregar mantém `usesSpent`. | pendente | pendente | E0 |
| RV-SEC-T24 |  | Todos: recarregar (F5) durante «Aplicar dano» em andamento. | Sem aplicação pela metade: ou aplicou (ledger) ou ficou pendente; nunca duplica. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Cartão forjado de dano pendente é aplicado pelo Mestre (ACH-186) | RV-SEC-T09 | Em `applyPending` conferir que o autor da mensagem (`message.author`) é OWNER do atacante registrado em `StrikeData` e que `requesterUserId` bate; conferir também que o alvo existe e que `f.rolls` correspondem à mensagem de ataque original | P2 |
| Evento secreto do calendário legível por jogador (ACH-185) | RV-SEC-T06 | Guardar eventos secretos em JournalEntry com `ownership.default = 0` (ou flag só do Mestre), mantendo no setting só os públicos | P1 |
| `md()` da ficha do grupo injeta HTML sem escape (ACH-183) | RV-SEC-T18 | Escapar antes de converter `**negrito**`/quebra de linha (como `engine/content/rich-text.ts`) | P2 |
| `attackerName` sem escape em `rerollAttack` (ACH-182) | RV-SEC-T20 | `esc(s.attackerName)` em `combat-runtime.ts:281` | P2 |
| Nome real do ator no cartão público (ACH-187) | RV-SEC-T05 | Usar nome do token (`k.token.name`) para exibir; guardar nome do ator só no cartão do Mestre | P2 |
| CA/PV do alvo em flags de mensagem pública (ACH-181) | RV-SEC-T04 | Mover para a loja oculta do Mestre (JournalEntry `combatOpsJson`) ou mensagem sussurrada ao Mestre; manter o valor visível só pela decoração no cliente do Mestre | P2 (risco aceito ADR-041; reavaliar com Lucas) |
| Cartões de pedido (`splitAsk`, `adjustAsk`) aceitam valores do remetente (ACH-186) | RV-SEC-T11 | Recalcular `damage` e `cfg` no cliente de quem aceita a partir do ator (não do cartão) e conferir `requester` = autor da mensagem | P2 |
| Eventos de teste/cartas sem `esc` (`item-use.ts:130`, `summon.ts:54`) | revisão | Hoje os textos vêm de dado interno do motor (E1), mas devem passar por `esc` para o dia em que vierem do conteúdo | P3 |
| `container.ts:37` e `item-use.ts:142,152,229` só trocam `<` | revisão | Usar `esc` completo (aspas e `&`) | P3 |
| Varredura de `eval`/`new Function`/`innerHTML` não existe como teste (ACH-188) | revisar `scripts/validate-dist.mjs` (só `node --check`) | Adicionar teste Node que falha se `dist/` ou `src/` contiver `eval(`, `new Function`, `document.write` ou `innerHTML` com `${` sem `esc` na mesma linha | P3 |
| Importação aceita HTML bruto na descrição (ACH-189) | RV-SEC-T18 | Documentar que descrição é HTML confiável **ou** sanitizar na leitura/mostrar sempre via `renderRichText`; hoje `md()` e outros caminhos tratam diferente | P2 |
| Limite de espaços de talento só no cliente (ACH-1810) | RV-SEC-T17 | Registrar como regra do cliente (jogador de má-fé contorna); aceitar ou validar em `preCreateItem` | P3 |
| Subir de nível sem aprovação do Mestre (ACH-1811) | RV-SEC-T16 | Decisão de Lucas; opção: pedir confirmação do Mestre ou aviso no chat | P3 / [?] |
| `partyRest`/`stabilize` sem checagem interna de GM (ACH-1812) | revisão | `if (!game.user.isGM) return` no início (defesa em profundidade) | P3 |
| `game.system.api.runItem` exposta a todos | RV-SEC-T08 | Confirmar que `runItem` só age com permissão do ator; senão checar `canWrite` | P3 (E0) |
| Ficha do grupo mostra PV/CA a todos (decisão) | RV-SEC-T15 | Decisão de Lucas: público ou só dono/Mestre | P3 / [?] |
| Escrita em world setting por jogador | RV-SEC-T07 | Foundry bloqueia por padrão; confirmar | P0 se falhar |

## 5. Melhorias sugeridas
1. Um único helper `isAuthorizedMessage(message, attackerActor)` usado em todo cartão que faz mutação a partir de flag de mensagem (dano pendente, crit pendente, pedido de partilha, pedido de ajuste, benefício do grupo). Um lugar, um teste.
2. Teste Node de «lista de HTML sem escape»: varrer `src/` (menos `engine/`) e falhar em `${algo.name|notes|text}` dentro de template HTML sem `esc(`. Fiz uma varredura manual em 358 interpolações e filtrei 27 candidatas (ver ACH-182/183/184/188); isso vira teste fixo.
3. Teste Node que falha se aparecer `game.socket`, `eval(`, `new Function(`, `document.write(`.
4. Trocar `calendarEvents` por armazenamento com duas partes (públicos no setting, secretos em JournalEntry do Mestre).
5. Cartão de ataque público só com o que o jogador pode saber; CA/PV do alvo vão por sussurro do Mestre ou pela loja oculta.
6. Registrar em `docs/DECISIONS.md` (nova ADR) o que o ADR-041 aceita e o que não aceita: forjar cartão de dano é aceito **enquanto o Mestre só aplica se autor for dono**.
7. Painel «Auditoria de segurança» na aba do Mestre (leitura): lista de mensagens pendentes de autores sem posse.

## 6. Status e achados
Estado: **leitura concluída, nenhum caso rodado no Foundry real** (pendência: T01–T24 como Mestre e Jogador). Positivos comprovados no código (E1): `socket:false`; nenhum `eval`/`new Function`/`document.write` em `src/`; quase todo `innerHTML` usa `esc`; importação valida campo a campo e rejeita desconhecidos; ações do Mestre checam `isGM`; hooks de concessão só agem no próprio usuário; ledger idempotente por operação; loja oculta só gravada pelo Mestre.

| ID | Sev. | Achado | Onde | Evid. |
|---|---|---|---|---|
| ACH-181 | P2 | CA do alvo (`defense`) e PV antes/depois (`hp`) estão nas flags de mensagem pública; jogador lê pelo console. Risco já aceito no ADR-041, mas conflita com «informação oculta» de AGENTS.md. Decisão de Lucas. | `combat-runtime.ts:68-73,206,314` | E1 |
| ACH-182 | P2 | `rerollAttack` coloca `attackerName` sem escape no chat (jogador dono nomeia o ator com HTML). Pode ser sanitizado pelo servidor; testar. | `combat-runtime.ts:281` | E1/E0 |
| ACH-183 | P2 | `md()` da ficha do grupo gera HTML sem escape da descrição do benefício, injetado por `innerHTML`. Se um item importado tiver `<img onerror>`, roda no navegador de todos. | `party-sheet.ts:24,213,220` | E1 |
| ACH-184 | P3 | Textos sem escape em chat: carta (`card.name/card.text`), `a.text` de invocação, `<option>` só com `<`. Hoje são dados internos, mas sem proteção. | `item-use.ts:130,142,152,229`; `summon.ts:54`; `container.ts:37` | E1 |
| ACH-185 | P1 | Eventos secretos do calendário gravados em setting de mundo legível por todos (título e notas). Contraria ADR-040. | `calendar.ts:8,21`; `calendar-app.ts` | E1 |
| ACH-186 | P2 | Cartões que o Mestre/dono clica não confirmam o autor: dano/crit pendente, `splitAsk`, `adjustAsk`, benefício do grupo. Um jogador com chat pode forjar. Risco quando o Mestre clica no cartão que a descrição não reflete. | `combat-runtime.ts:339`; `critical-tables.ts` `applyPending`; `damage-split.ts:73-88`; `object-adjust.ts:59-74`; `party-sheet.ts` `applyRequest` | E1 |
| ACH-187 | P2 | Cartão público mostra o nome do ator real, não o do token (vaza identidade de monstro). | `combat-runtime.ts:195` | E1 |
| ACH-188 | P3 | Não há teste automático contra `eval`/`new Function`/`document.write`/`game.socket`; `validate-dist.mjs` só roda `node --check`. | `scripts/validate-dist.mjs`; `scripts/package-validation.mjs` | E1 |
| ACH-189 | P2 | Importação aceita descrição HTML até 30000 caracteres sem sanitizar; depende de cada ponto de exibição escapar (ver ACH-183). | `item-io.ts` (campo `description`) | E1 |
| ACH-1810 | P3 | Limite de espaços de talento só no cliente; Mestre isento. | `browser.ts`, `actor-sheet.ts` `_onDropItem` | E1 |
| ACH-1811 | P3 [?] | Subir de nível não exige o Mestre. | `progression.ts` `levelUp` | E1 |
| ACH-1812 | P3 | `partyRest`/`stabilize` sem `isGM` interno. | `master-tools.ts` | E1 |
| ACH-1813 | P3 | CD de estabilizar (18) fixa no código. | `master-tools.ts` `stabilize` | E1 |
| ACH-1814 | P3 | Sem CAS entre clientes; a corrida PV (jogador × Mestre) é janela aceita (ADR-041). Documentar no manual do Mestre. | `combat-port.ts` `write` | E1 |

Contagem desta área: **P0 0 · P1 1 · P2 6 · P3 7** (a confirmar em T07: se jogador conseguir gravar setting de mundo, sobe para P0).
