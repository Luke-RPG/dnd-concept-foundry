# 01 — Rolagens e testes (d20, vantagem, salvaguarda, modificadores, rolagem secreta)

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Como o sistema **rola e soma** um teste: d20 puro, teste de atributo, salvaguarda (resistência), teste de perícia, iniciativa (só o modificador), vantagem e desvantagem (2d20 maior/menor), a janela de modificadores ligáveis (ADR-059), tipos de bônus, dados de bônus, d20 natural 1 e 20 em testes, rolagem pública/do Mestre/cega/própria, e se **ficha, janela de rolagem e chat mostram o mesmo número**.
Fica de fora: o cálculo de cada base (atributo, salvaguarda, CA, estamina: [02](02-calculos-da-ficha.md); perícias: [03](03-pericias.md)), ataque, crítico de arma e dano ([04](04-ataque-e-acerto.md)), permissões de edição ([18](18-permissoes-seguranca.md)). **Ordem de iniciativa** está fora de escopo (F): só o modificador é testado aqui.

Regras do livro que valem aqui (Livro do Jogador): vantagem e desvantagem e "arredonde para baixo" p.4; atributos p.5-7; CA e "só sorte soma" p.11; estamina p.12-13; salvaguarda p.15; perícias p.21 e Forçar p.36; iniciativa p.344.

Personagem de referência A (de [02](02-calculos-da-ficha.md)): Humano Guerreiro 5, For +3, Des +2; Fort 5, Ref 3, Von 2; iniciativa +2; Atletismo com 5 graduações = 8.

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-ROL-01 | Teste de atributo = d20 + modificador do atributo | 4-7 | A | `src/engine/checks.ts:41-44` (`kind: "ability"`, base = modificador derivado) | CONFERE |
| RV-ROL-02 | d20 puro, sem bônus | 4 | A | `checks.ts:38-40` (`kind: "d20"`, base 0) | CONFERE |
| RV-ROL-03 | Vantagem: joga dois d20 e fica o maior; desvantagem: fica o menor | 4 | A | `checks.ts:71-86` (`resolveCheck`) e `checks.ts:87-90` (`2d20kh1`, `2d20kl1`) | CONFERE |
| RV-ROL-04 | Vantagem e desvantagem **ao mesmo tempo**: o livro não diz o que acontece; a janela mostra nenhuma das duas marcadas (anulam-se) | 4 | [?] | `src/foundry/roll-adapter.ts:106` (`advSelected`/`disSelected` só marcam se só uma fonte existe) | AMBÍGUO |
| RV-ROL-05 | Fontes de vantagem/desvantagem vêm de condições, efeitos e do livro (talento + graduação) e aparecem já marcadas na janela; o jogador pode mudar | 22-35, 370 | A | `roll-adapter.ts:61-97`; `src/engine/situations/catalog.ts:33,56` (`adv(...)`); `src/engine/conditions/condition-rules.ts:48-71,91-110` (`rollEffects`) | CONFERE |
| RV-ROL-06 | Toda divisão do jogo arredonda **para baixo** | 4 | A | `src/engine/stats.ts:30-33`, `src/engine/base-rules.ts:22-25` (`halfFloor`), `src/engine/hit-points.ts:7-20`, `src/engine/traits/traits.ts:66-67` | CONFERE |
| RV-ROL-07 | Salvaguarda = d20 + bônus base + modificador do atributo (+ tamanho); atributo e base: ver [02](02-calculos-da-ficha.md) | 15 | A | `checks.ts:45-48` (`kind: "save"`); `stats.ts:38-51` | CONFERE |
| RV-ROL-08 | Em salvaguarda, 1 natural é falha e 20 natural é sucesso (só salvaguarda) | 15 | A | `checks.ts:80-83` (`automatic = kind === "save" && (kept === 1 \|\| kept === 20)`); só quando há CD | CONFERE |
| RV-ROL-09 | Em teste de **perícia**, 1 natural nunca falha sozinho e 20 natural nunca é sucesso sozinho | 21 | A | `checks.ts:80-83` (perícia nunca é `automatic`) | CONFERE |
| RV-ROL-10 | O que é sucesso contra uma CD: o livro não escreve "igual ou maior"; o sistema usa total ≥ CD | 4, 21 | [?] | `checks.ts:83` (`total >= spec.dc`) | AMBÍGUO |
| RV-ROL-11 | Teste de perícia = d20 + graduações + atributo + bônus (detalhes em [03](03-pericias.md)) | 21-36 | A | `checks.ts:27-30,52-60` | CONFERE |
| RV-ROL-12 | Bônus de **sorte** sempre somam; bônus de circunstância e "sem tipo" também somam na janela | 11 | A | `src/engine/rolls/modifiers.ts` (`stackModifiers`); ADR-059 | CONFERE |
| RV-ROL-13 | Outros tipos de bônus (competência, moral, deflexão, racial, item…): vale o **maior**; penalidades do mesmo tipo: vale a **pior**. O livro só diz isto expressamente para a CA ("nenhum bônus na CA é cumulativo, exceto sorte") | 11 | [?] | `rolls/modifiers.ts`; `src/engine/modifiers/resolver.ts:~125` | AMBÍGUO (extensão decidida no ADR-059) |
| RV-ROL-14 | "Sem tipo": a janela soma; o motor de stats (CA, BBA) trata como "maior" | 11 | [?] | `rolls/modifiers.ts` ≠ `resolver.ts:~125` (ver ACH-209 em [02](02-calculos-da-ficha.md)) | AMBÍGUO |
| RV-ROL-15 | Dados de bônus (ex.: +1d6 do Mestre/talento) são rolados à parte e aparecem no chat | 36, talentos | A | `roll-adapter.ts:160` (`postBonusDice`) | CONFERE |
| RV-ROL-16 | Modificador condicional de item com usos: ligar gasta 1 uso (uma vez por item); sem uso restante não vale | itens | A | `roll-adapter.ts:~127-134` (`usesFor`, `spendUse`, `blocked`) | CONFERE |
| RV-ROL-17 | Condições entram na rolagem: Machucado/Ferido/Ferido Gravemente (ataque, resistência, perícias), Estamina Reduzida (−3 em tudo, inclusive atributo), Carga (ataque, iniciativa, Reflexo), Exaustão (desvantagem, −5 perícias) | 10, 12, 370, 375 | A | `src/engine/conditions/condition-rules.ts:48-71,91-110`; `src/data/item-automation.ts:205-228` | CONFERE |
| RV-ROL-18 | Penalidade de armadura/escudo entra em teste de perícia com For ou Des | 276 | A | `roll-adapter.ts:59-60` | CONFERE |
| RV-ROL-19 | Estamina Reduzida: −3 também em teste de atributo | 12 | A | `condition-rules.ts` (`abilityMod -3`, vale só em testes de atributo; `rollEffects` l.91-110) | CONFERE |
| RV-ROL-20 | Iniciativa = d20 + modificador de Destreza (só o modificador; a ordem fica fora) | 344 | A | `checks.ts:49-51` (`kind: "initiative"`), `stats.ts:115`; penalidades de carga na janela | CONFERE |
| RV-ROL-21 | Estamina gasta como bônus de sorte em Fort/Ref/Von, teste de atributo físico, perícia (1 a 3) e iniciativa (1 a 5) | 13 | A | `src/engine/combat/stamina-spend.ts`; `src/foundry/stamina-spend.ts` | CONFERE (leituras "+1 por ponto" em [?], ADR-080) |
| RV-ROL-22 | O Mestre decide quando rolar em segredo (Percepção, Sentir Motivação, Falsificação, Disfarces); o sistema oferece modos: público, só Mestre, cego, só eu | 31, 32, 35 | P | `roll-adapter.ts:17` (`MESSAGE_MODES`), `roll-adapter.ts:~117` | CONFERE |
| RV-ROL-23 | Rolagem "só Mestre" ou "cega" sem Mestre conectado é recusada (não eleva permissões, ADR-037) | AGENTS.md | A | `roll-adapter.ts:124` (`ErrorNoGmRecipient`) | CONFERE |
| RV-ROL-24 | Ficha, janela e chat mostram o mesmo número. Janela = chat (conferido no código por `ErrorRollMismatch`); ficha ≠ janela quando há penalidade de armadura ou Forçar | AGENTS.md | A | `roll-adapter.ts:146` (janela=chat); `src/applications/actor-sheet.ts:244-256` e `src/foundry/skill-total.ts` (ficha sem armadura/Forçar) | DIVERGE (ACH-301 em [03](03-pericias.md)) |
| RV-ROL-25 | Valor ainda não informado ("pendente") impede a rolagem com mensagem | AGENTS.md | A | `checks.ts:64` (`ErrorPendingRoll`) | CONFERE |
| RV-ROL-26 | Se a ficha mudar entre abrir a janela e confirmar, a rolagem é recusada (sem valor velho) | AGENTS.md | A | `roll-adapter.ts:23,121,143,157` (`assertUnchanged`, `checkSession`) | CONFERE |
| RV-ROL-27 | Forçar: ação livre depois de falhar; rola de novo com +1d6; falha acumula −2 por grupo | 36 | A | `src/foundry/progression.ts:104-116`; `skills.ts:88-98` | CONFERE |
| RV-ROL-28 | Falsificação e Disfarces: o Mestre rola em segredo para o jogador nunca saber a qualidade | 31, 32 | I | só texto; o Mestre escolhe "só Mestre" manualmente | NÃO AUTOMATIZADO |
| RV-ROL-29 | 20 e 1 naturais em **teste de atributo** e d20 puro: o livro não define efeito automático | 4-7 | [?] | `checks.ts:80-83` (nenhum automático) | AMBÍGUO |

**Contagem desta área (29 regras):** CONFERE 22 · DIVERGE 1 · NÃO AUTOMATIZADO 1 · AMBÍGUO 5.

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Rolar com o dado natural **conhecido** é difícil; por isso muitos casos usam "repetir até aparecer o natural" ou um macro de teste do Mestre que só rola o dado; o importante é **conferir a conta com o dado que saiu**. Sempre ler: botão da ficha, janela, cartão do chat.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-ROL-T01 | ★ | Teste de atributo For no Personagem A (For 16, +3). Dado que saiu: 12 | 12 + 3 = **15**. O cartão mostra dado 12, atributo +3, total 15 | pendente | pendente | E0 |
| RV-ROL-T02 | ★ | d20 puro; dado 14 | **14** (sem bônus nenhum) | pendente | pendente | E0 |
| RV-ROL-T03 | ★ | Fortitude do Personagem A (+5) contra CD 18: dado 14 e outro teste com dado 9 | 14 + 5 = **19**, 19 ≥ 18: **sucesso**. 9 + 5 = **14**, 14 < 18: **falha** | pendente | pendente | E0 |
| RV-ROL-T04 | ★ | Salvaguarda Vontade (+2) contra CD 5: dado natural 1; depois Reflexo (+3) contra CD 30: dado natural 20 | 1 + 2 = 3 < 5 mas é **falha automática** (1 natural). 20 + 3 = 23 < 30 mas é **sucesso automático** (20 natural). Resultado do cartão: "falha/sucesso automático" | pendente | pendente | E0 |
| RV-ROL-T05 | ★ | Atletismo (+8) contra CD 5 com natural 1; contra CD 30 com natural 20 | 1 + 8 = 9 ≥ 5: **sucesso** (1 natural não falha em perícia). 20 + 8 = 28 < 30: **falha** (20 natural não vence). Nenhum "automático" no cartão | pendente | pendente | E0 |
| RV-ROL-T06 | ★ | Atletismo com vantagem: dados 7 e 15; depois com desvantagem: dados 7 e 15 | Vantagem fica **15**, total 15 + 8 = **23**. Desvantagem fica **7**, total 7 + 8 = **15**. Fórmula do Foundry: `2d20kh1` e `2d20kl1`; o cartão mostra os dois dados e o que ficou | pendente | pendente | E0 |
| RV-ROL-T07 | ★ | Exausto I no Personagem A e rolar teste de perícia, depois teste de atributo | Os dois já abrem **desvantagem** marcada (2d20, fica o menor). Jogador pode desligar na janela? (o livro não impede; anotar) | pendente | pendente | E0 |
| RV-ROL-T08 | | Ligar vantagem (talento) e desvantagem (condição) ao mesmo tempo | Livro silencioso. O sistema deve deixar o **jogador decidir**: nenhuma marcada → d20 normal. Registrar o que a janela mostra e pedir decisão a Lucas | pendente | pendente | E0 |
| RV-ROL-T09 | ★ | Janela de modificadores no Atletismo (base 8): ligar sorte +1, sorte +2, competência +4, competência +2, penalidade sem tipo −3 | Sorte soma: +3. Competência não soma: vale **+4**. Penalidade: −3. Total base = 8 + 3 + 4 − 3 = **12** (o botão "Rolar (+12)" deve mostrar o mesmo) | pendente | pendente | E0 |
| RV-ROL-T10 | | Duas penalidades de mesmo tipo (−2 e −3 competência) e duas "sem tipo" (+1 e +1) | Penalidades do mesmo tipo: vale a **pior** (−3). Sem tipo: soma na janela (+2). Anotar a divergência com o motor de CA (ACH-209) | pendente | pendente | E0 |
| RV-ROL-T11 | ★ | Personagem A em Machucado, depois Estamina Reduzida: rolar Atletismo, Fortitude e teste de For | Machucado: Atletismo (física) 8 − 3 = **5**; Fort 5 − 1 = **4**. Estamina Reduzida (sozinha): Atletismo 8 − 3 = **5**; Fort 5 − 3 = **2**; teste de For +3 − 3 = **0**. Os dois juntos: Atletismo 8 − 3 − 3 = **2** | pendente | pendente | E0 |
| RV-ROL-T12 | ★ | Iniciativa do Personagem A: normal, em Carga Média, em Carga Pesada (dado 10) | Normal: 10 + 2 = **12**. Média (−4): 10 + 2 − 4 = **8**. Pesada (−8): 10 + 2 − 8 = **4**. (Só o número; a ordem de combate está fora) | pendente | pendente | E0 |
| RV-ROL-T13 | ★ | Modo de mensagem: Jogador rola "público", "só Mestre", "cega", "só eu" | Público: todos veem. Só Mestre: Mestre e autor veem. Cega: o **Mestre** vê o número; o jogador vê só que rolou. Só eu: ninguém mais vê | pendente | pendente | E0 |
| RV-ROL-T14 | ★ | Jogador escolhe "cega" com **nenhum Mestre conectado** | Rolagem **recusada** com mensagem "sem Mestre"; "público" continua funcionando; nada é gravado | pendente | pendente | E0 |
| RV-ROL-T15 | ★ | Jogador abre a janela de Atletismo, o Mestre muda a Força do personagem (16 → 18), jogador confirma | Rolagem **recusada** (ficha mudou) ou refeita com o valor novo; nunca com +3 velho. Nenhum cartão com número errado | pendente | pendente | E0 |
| RV-ROL-T16 | | Ficha sem a Força preenchida (campo vazio) e clicar em rolar | Mensagem "valor pendente"; nenhuma rolagem | pendente | pendente | E0 |
| RV-ROL-T17 | ★ | Comparar três lugares: ficha, botão "Rolar (+N)" da janela e cartão do chat, no Personagem A com e sem armadura de penalidade P | Sem armadura: **8, 8, 8**. Com armadura (P = 3): ficha mostra 8; janela e cartão 8 − 3 = **5** → o sistema atual diverge (ACH-301) | pendente | pendente | E0 |
| RV-ROL-T18 | | Forçar pelo botão do cartão após falhar Atletismo (dado 5 + 8 = 13 contra CD 15) | Nova rolagem `1d20 + 1d6 + 8`. Dados 11 e 3: total 11 + 3 + 8 = **22 ≥ 15**, sucesso. Se falhar: físicas −2 (ver [03](03-pericias.md)) | pendente | pendente | E0 |
| RV-ROL-T19 | | Item com modificador condicional de 2 usos: ligar em 3 rolagens seguidas | 1ª e 2ª: valem e gastam 1 uso cada; 3ª: modificador **não vale** (sem uso) | pendente | pendente | E0 |
| RV-ROL-T20 | | Gastar estamina como sorte: Fortitude, 2 pontos, no Personagem A (estamina 15) | Estamina **13**; Fort 5 + 2 = **7** (sorte soma com outros bônus) | pendente | pendente | E0 |
| RV-ROL-T21 | | Os dois conectados: o Jogador rola Percepção público; o Mestre vê o mesmo cartão e o mesmo total sem recarregar | Mesmo dado e mesmo total nas duas telas | pendente | pendente | E0 |

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Ficha mostra um total e o botão de rolar outro (armadura, Forçar) | RV-ROL-T17 | Incluir as mesmas linhas no cálculo da ficha (ACH-301) | P2 |
| Vantagem e desvantagem juntas viram vantagem ou desvantagem sem avisar | RV-ROL-T08 | Definir regra com Lucas e mostrar aviso "se anulam" | P3 |
| 1 e 20 naturais valendo automático em teste de perícia | RV-ROL-T05 | `checks.ts:80-83` deve manter `kind === "save"` | P1 |
| 1 natural em salvaguarda sem CD informada vira "falha" mesmo sem CD | Rolar Fort sem digitar CD | Só avaliar `outcome` quando `dc !== null` | P3 |
| Modificadores do mesmo tipo somando quando o livro manda o maior (competência, moral, deflexão) | RV-ROL-T09 | Ver `stackModifiers`; ajustar tipo ou regra | P2 |
| Tipo "sem tipo" somando em rolagem e não somando em CA | RV-ROL-T10 | Unificar ou documentar (ACH-209) | P3 |
| Rolagem usa valores velhos da ficha (janela aberta por muito tempo) | RV-ROL-T15 | Manter `assertUnchanged` e testar com edição real do Mestre | P2 |
| Rolagem cega mostra o número ao jogador, ou esconde do Mestre | RV-ROL-T13 | Usar `messageMode` do Foundry e não montar HTML próprio com o total | P1 |
| Cartão do chat editável pelo autor (a mensagem é do jogador): ele muda o total mostrado | Editar a própria mensagem de teste no Foundry e reler | Cartão de teste é só informação; evitar que outro sistema (ex.: botão Forçar) dependa do número gravado. Mesma raiz de S-01 | P3 |
| Dado falso: macro do jogador cria um cartão "falso" de rolagem | Procurar mensagens sem `Roll` anexado | Aplicar só efeitos de cartões com `roll` real; ver [18](18-permissoes-seguranca.md) | P2 |
| Exaustão I e III marcam desvantagem só em perícia/atributo ou só em ataque, errado | Aplicar cada nível e abrir cada tipo de teste | Conferir `skillDis`/`abilityDis` e `item-automation.ts:205-210` | P2 |
| Condição "Estamina Reduzida" aplica −3 em iniciativa (o livro lista ataque, resistência, perícia, atributo) | RV-ROL-T12 com estamina reduzida | Decidir se iniciativa conta como teste de atributo | P3 |
| Bônus de dado (+1d6) rolado mas não entra no total do cartão, ou entra duas vezes | Rolar com +1d6 ligado | Conferir `postBonusDice` e a soma | P2 |

## 5. Melhorias sugeridas
- Mostrar na janela de rolagem, em uma linha, a **fórmula completa** ("d20 + 5 graduações + 3 For − 3 armadura + 3 sorte") e copiar exatamente a mesma linha no cartão do chat.
- Mostrar um aviso discreto quando vantagem e desvantagem se anulam.
- Botão no cartão: "Pedir ao Mestre para repetir em segredo" (rolagem cega dos testes de Percepção/Sentir Motivação) sem o jogador saber o resultado.
- Mensagem visível quando a rolagem é recusada por mudança da ficha ("A ficha mudou, rolar de novo").
- Teste de regressão no harness: 50 combinações de dado natural × bônus × CD contra uma tabela escrita a mão (o oráculo é o livro, não o código).

## 6. Status e achados
**Estado:** código lido e comparado com o livro (E1); regras de d20, vantagem e salvaguarda estão corretas no motor; nenhum caso rodado no Foundry real (todos "pendente", E0). A parte de modo de mensagem e "recusa por ficha alterada" só se prova em sessão real com Mestre e Jogador ao mesmo tempo.

| ID | Grav. | Achado | Evidência | Situação |
|---|---|---|---|---|
| ACH-101 | P2 | Ficha, janela e cartão diferem quando há penalidade de armadura ou Forçar (mesmo achado de ACH-301 em [03](03-pericias.md)) | E1 | aberto |
| ACH-102 | P3 | Vantagem e desvantagem simultâneas: o livro não diz; o sistema deixa ambas desmarcadas | E1 | decisão de Lucas |
| ACH-103 | P3 | "Sucesso = total ≥ CD" não está escrito no livro | E1 | decisão registrada |
| ACH-104 | P3 | Tipos de bônus: a regra "só sorte soma" é do livro só para CA; a extensão a todas as rolagens vem do ADR-059; "sem tipo" soma em rolagem e não em CA (ACH-209) | E1 | decisão de Lucas |
| ACH-105 | P3 | 20 e 1 naturais em teste de atributo: livro não define (só salvaguarda) | E1 | decisão registrada |
| ACH-106 | P3 | Cartão de teste do chat é editável pelo autor (mesma causa do S-01 em ACHADOS.md); sem efeito de estado hoje, exceto o botão Forçar | E0 | verificar no Foundry |
