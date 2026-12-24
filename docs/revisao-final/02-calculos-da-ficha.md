# 02 — Cálculos da ficha (atributos, CA, BBA, salvaguardas, PV, estamina, carga, deslocamento, RM, RD)

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Tudo o que a ficha **calcula sozinha** a partir de atributos, raça, classe, tamanho, itens e condições: modificador de atributo, ajustes de tamanho e raça, CA (e CA de toque), BBA, salvaguardas, PV (dados, Constituição, PV temporários, ferimentos), estamina (fórmula, perda, gastos), carga e suas penalidades, deslocamento, iniciativa (só o modificador; a **ordem** de iniciativa está fora de escopo), RM, RD e resistências, tamanho, sentidos e idiomas.
Fica de fora: perícias ([03](03-pericias.md)), mecânica de d20, vantagem e rolagens ([01](01-rolagens-e-testes.md)), ataque e dano em combate ([04](04-ataque-e-acerto.md)), permissões ([18](18-permissoes-seguranca.md)). Teleporte, ordem de iniciativa e crafting: fora (F).

Fontes do livro (Livro do Jogador, páginas impressas): atributos p.5–7, PV e ferimentos p.10, PV temporários e CA p.11, estamina p.12–13, BBA, CA de toque e tamanho p.14, salvaguardas e nível p.15, subtipo p.16, RD p.19, carga p.375, RM p.386, condições p.370. As tabelas do livro são imagens; as do código foram comparadas com as páginas renderizadas.

**Personagem de referência A** (usado nos casos): Humano Guerreiro nível 5, médio. For 16, Des 14, Con 14, Int 10, Sab 12, Car 8 (valores finais, sem ajuste racial). Modificadores +3/+2/+2/0/+1/−1. Dado de vida d8 (Humano). Tabela do Guerreiro no nível 5: BBA +2, Fort +2, Ref +1, Von +1.

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-FIC-01 | Modificador de atributo = (pontuação − 10) dividido por 2, arredondando para baixo (1 → −5, 10 → 0, 18 → +4, 58 → +24) | 5 | A | `src/engine/stats.ts:30-33` | CONFERE |
| RV-FIC-02 | Cada tamanho tem teto de For/Des/Con (Médio 24/22/24, Grande 38/18/38…); itens e efeitos temporários podem passar | 5 | A | `src/engine/rules.ts:7-18`; aviso `aboveCap` em `stats.ts:63-75` (não corta o valor) | CONFERE |
| RV-FIC-03 | Atributo físico 0 ou menos = morte; mental/social 1 ou menos = indefeso | 5 | P | só aviso (decisão F1-R-LIMIT); sem condição automática | NÃO AUTOMATIZADO |
| RV-FIC-04 | Ajuste de atributo do tamanho (Grande For+4 Des−2 Con+2; Enorme +12/−4/+6; Imenso +30/−8/+10; Colossal +42/−10/+18; só atributos físicos) | 14 | A | `stats.ts:63-75`; valores em `rules.ts:7-18` | CONFERE |
| RV-FIC-05 | Raça e subtipo somam ajustes de atributo, BBA e salvaguardas (tabela de subtipos) | 16 | A | `src/engine/progression/subtypes.ts` (`SUBTYPE_TABLE`, `effectiveBonuses`); `progression/derive.ts` | CONFERE (amostra de 20 linhas; tabela inteira não varrida) |
| RV-FIC-06 | Cada atributo alimenta: For = ataque e dano corpo a corpo, Fort; Des = ataque à distância, CA, Reflexo; Con = PV por nível, Fort; Int = pontos de perícia, Reflexo; Sab/Car = Vontade; Sab/Int/Car = dano de magia | 6-7 | A | `stats.ts:25-29` (`SAVE_ATTRIBUTES`), `stats.ts:86-94` | CONFERE |
| RV-FIC-07 | A salvaguarda usa o atributo "pertinente"; o livro lista dois atributos por salvaguarda; o código usa o **maior** (Fort = maior de For/Con; Ref = maior de Des/Int; Von = maior de Sab/Car) | 6-7, 15 | [?] | `stats.ts:25-29`, `stats.ts:38-51` (decisão F1-Q-01) | AMBÍGUO |
| RV-FIC-08 | Salvaguarda = d20 + bônus base da classe + modificador do atributo (+ ajuste de tamanho) | 15 | A | `stats.ts:38-51`, `stats.ts:99-101` (Vontade: tamanho 0) | CONFERE |
| RV-FIC-09 | Ajuste de tamanho nas salvaguardas (Grande Fort+2/Ref−2; Pequeno Ref+1; Enorme +6/−4; Imenso +10/−8; Colossal +16/−10) | 14 | A | `rules.ts:7-18` | CONFERE |
| RV-FIC-10 | Tabela geral por nível (talento 1/3/6/9/12/15/18; treino 2/5/7/9/10/13/14/17/19; ataque extra 5/14/20…) | 15 | A | `src/engine/progression/class-table.ts` (`GENERAL_LEVEL_TABLE`) | CONFERE |
| RV-FIC-11 | CA = 10 + armadura + escudo + Des + tamanho + deflexão + natural + sorte | 11 | A | `stats.ts:83-85` | CONFERE |
| RV-FIC-12 | Bônus de CA não se acumulam, vale o maior; **só sorte** soma | 11 | [?] | `src/engine/rolls/modifiers.ts` (sorte, circunstância e sem tipo somam); `src/engine/modifiers/resolver.ts:~125` (só sorte e circunstância somam; sem tipo cai em "maior"). Circunstância soma na CA por decisão F2-Q-02 | AMBÍGUO (ver ACH-209) |
| RV-FIC-13 | Armadura limita o bônus máximo de Des na CA (ex.: cota de malha +2) | 275-276 | A | `src/models/actor.ts:165-256` (`dexCap`), `stats.ts:83-85` | CONFERE |
| RV-FIC-14 | Tamanho na CA: Pequeno +1, Grande −1, Enorme −3, Imenso −8, Colossal −11 | 11, 14 | A | `rules.ts:7-18` | CONFERE |
| RV-FIC-15 | CA de toque = 10 + Des + tamanho + deflexão + sorte (sem armadura, escudo, natural) | 14 | A | `stats.ts:76-82`, `base-rules.ts:16-21` (sem limite de Des da armadura: o livro não manda aplicar) | CONFERE |
| RV-FIC-16 | Desprevenido, ataque surpresa, carga média/pesada: perde o bônus de Des na CA | 11, 344, 375 | P | `src/models/actor.ts:155-163` (`loseDex`: tira Des só se positivo, da CA e da CA de toque); aplicado por carga; "surpresa" é marcação manual | NÃO AUTOMATIZADO (surpresa) |
| RV-FIC-17 | BBA por nível: 1-3 +1, 4-6 +2, 7-9 +3, 10-12 +4, 13-15 +5, 16-18 +6, 19-20 +8 (o texto diz "igual ao nível"; a tabela é a que vale — decisão F1-Q-05) | 14 | A | `rules.ts:5` (`STANDARD_BBA`), `stats.ts:34-37` | CONFERE |
| RV-FIC-18 | Tabela de BBA e salvaguardas por classe (ex.: Guerreiro nível 1-3: BBA/Fort +1, Ref/Von 0; nível 4: 2/2/1/1…) | 156 em diante | A | `progression/derive.ts` (linha da classe substitui a base); `content/samples/amostras-f5.json` | CONFERE (Guerreiro, Ladino, Mago; as outras classes não foram varridas) |
| RV-FIC-19 | Ataque corpo a corpo = BBA + For; à distância = BBA + Des | 14 | A | `stats.ts:86-94` (`bbaMode` auto/base/total) | CONFERE |
| RV-FIC-20 | PV: 1º nível dado máximo; demais rolados, mínimo metade do dado | 10 | A | `src/engine/hit-points.ts:7-20` | CONFERE |
| RV-FIC-21 | Constituição soma PV a cada nível; o texto fala "nível subsequente", mas a decisão F1-Q-03 aplica mod Con também no 1º | 6, 10 | [?] | `hit-points.ts:46-69` | AMBÍGUO |
| RV-FIC-22 | Se Con muda, os PV mudam retroativamente | 6 | A | `hit-points.ts:46-69` (PV derivado, nunca gravado como base) | CONFERE |
| RV-FIC-23 | Tamanho maior dá dados de vida extras (+3dX Grande, +8 Enorme, +24 Imenso, +36 Colossal) e Con de tamanho | 10, 14 | P | só aviso `sizeConPending` em `hit-points.ts:66`; valores `bonusDice` existem em `rules.ts:7-18` mas não entram no PV | NÃO AUTOMATIZADO |
| RV-FIC-24 | PV 0 = incapacitado; −1 = morrendo; morte em −10 e estamina total | 10 | A | `src/engine/combat/dying.ts:10` (usa estamina **máxima**; o livro não diz se atual ou máxima) | AMBÍGUO |
| RV-FIC-25 | PV temporário: mesma fonte nunca soma; fontes diferentes são consumidas da menor para a maior | 11 | A | `src/applications/actor-sheet.ts:506-516` (erro `TempDuplicate`); `src/engine/combat/damage.ts:161-163` | CONFERE |
| RV-FIC-26 | PV temporário nunca passa dos PV máximos | 11 | [?] | `actor-sheet.ts:506-516` não confere o teto | AMBÍGUO (ver ACH-202) |
| RV-FIC-27 | Ferimentos: Machucado a 50% ou menos, Ferido a 30%, Ferido Gravemente a 10% dos PV máximos | 10 | A | `src/engine/combat/vitals.ts:18-24` (≤, arredonda para baixo; ADR-039/079) | CONFERE |
| RV-FIC-28 | Penalidades de ferimento em ataque, CA, resistências, manobras, perícias físicas/mentais/sociais (Machucado −1/−1/−1/−1, −3 físicas, −1; Ferido −2…, −4, −2; Grave −3…, −5, −3) | 10 | A | `src/data/item-automation.ts:223-228`; `src/engine/conditions/condition-rules.ts:64-79` | CONFERE |
| RV-FIC-29 | Ferimento: dano causado −1d3 / −1d4 / −1d6; dano recebido +1d4 / +1d8 (mais 1d4) / +1d12 (mais 1d4 e 1d8) | 10 | A | `src/engine/combat/damage.ts:17-22` (`DEALT_PENALTY`, `RECEIVED_EXTRA`) | CONFERE |
| RV-FIC-30 | Ferimento: falha de magia 5% / 10% / 15%; deslocamento −1,5 m (Ferido) e metade sem correr (Grave) | 10 | A | `condition-rules.ts:64-79` (`castFail`, `speedAdd`, `speedMult`, `noRun`) | CONFERE |
| RV-FIC-31 | Ressuscitar: −1 num atributo aleatório e −1 estamina máxima | 11 | I | não existe | NÃO AUTOMATIZADO |
| RV-FIC-32 | Estamina = base do tamanho (4/5/7/14/29/66) + mod Con + Fort base + Von base + BBA + mod do maior atributo | 12 | A | `src/engine/base-rules.ts:2-15`, `stats.ts:102-109`, BBA sem penalidade temporária `stats.ts:96` (ADR-085) | CONFERE |
| RV-FIC-33 | Concentração com 10 graduações dá +3 de estamina | 22 | A | `stats.ts:102-109` (`concentrationBonus`) | CONFERE |
| RV-FIC-34 | Estamina gasta em: correr, ataque total ferido, 6 testes físicos/dia ferido, Defesa Total ferido, Agarrar ferido, Encontrão ferido | 12 | P | não há débito automático (só gasto voluntário em `src/engine/combat/stamina-spend.ts`) | NÃO AUTOMATIZADO |
| RV-FIC-35 | Recuperação de estamina: 1 ponto a cada 20 minutos de descanso | 12 | [?] | `stamina-spend.ts` (`longRestStamina` devolve tudo; ADR-080) | AMBÍGUO |
| RV-FIC-36 | Estamina na metade: −3 ataque/resistência/perícia/atributo, −1 CA, −3 m deslocamento; estamina zerada = 4 pontos de exaustão | 12 | A | `src/engine/combat/vitals.ts:18-24`; `src/foundry/vitals.ts:36-40` (Exausto IV); `item-automation.ts:228` | CONFERE |
| RV-FIC-37 | Gastos de estamina (CA 1-3 sorte, resistência 1-3 sorte, movimento +1,5 m por ponto, iniciativa 1-5, acerto 1-5, dano crítico/brutal 1-9, RD 1-3, Dano Duplo, Dano Mágico, Livramento) | 13 | A | `stamina-spend.ts` (`SPEND_OPTIONS`); `src/foundry/stamina-spend.ts` | CONFERE (limites); AMBÍGUO nas leituras "+1 por ponto" e "proporção de 2" (ADR-080) |
| RV-FIC-38 | Carga por Força 1 a 26 (tabela de média e pesada em kg) | 375 | A | `src/engine/inventory/load.ts:7-11` (`TABLE`), `load.ts:15-19` | CONFERE (104 de 104 no Foundry real, OK-01) |
| RV-FIC-39 | Força 27 ou mais: o livro traz só "x10kg" sem fórmula clara; Lucas decidiu média = Força × 13 e pesada = Força × 19 (ADR-087) | 375 | [?] | `load.ts:18` (editado, não instalado: 0.87.3) | AMBÍGUO (decidido; falta conferir no Foundry) |
| RV-FIC-40 | "Chegue ou ultrapasse" a carga média/pesada: já vale a penalidade | 375 | A | `load.ts:21-23` (`loadState`, comparação `>=`); `src/foundry/load-sync.ts` | CONFERE |
| RV-FIC-41 | Carga média: deslocamento ½, −4 iniciativa, perde Des na CA, sem rodada completa, −4 ataque | 375 | A | `condition-rules.ts:64-79`; `item-automation.ts:223-228` | CONFERE |
| RV-FIC-42 | Carga pesada: deslocamento 3 m, −8 iniciativa, −6 ataque, −6 Reflexo, perde Des, não corre, 1 exaustão por hora | 375 | A | `condition-rules.ts:64-79`; `item-automation.ts:223-228` (sem a exaustão por hora) | DIVERGE (falta exaustão; ver ACH-206) |
| RV-FIC-43 | Itens dentro de contêiner e moedas (0,01 kg cada) entram no peso | 270, 375 | A | `load.ts:29-34`; `src/foundry/load-sync.ts` | CONFERE |
| RV-FIC-44 | Bônus de carga de raça (Loxodonte +100 kg) e de itens (+85 kg) | raças; itens | A | não existe | NÃO AUTOMATIZADO (ver ACH-205) |
| RV-FIC-45 | Deslocamento: o da raça; senão o do tamanho (6/9/12/15/18/21 m); valor manual vence | 14, raças | A | `stats.ts:112-114`; `src/engine/traits/traits.ts` (`mergeSpeeds`) | CONFERE |
| RV-FIC-46 | Armadura/exaustão/ferimento/carga alteram o deslocamento (somar, multiplicar, teto) | 10, 370, 375 | A | `src/models/actor.ts:161`; vários modificadores usam o **menor** resultado em vez de compor (ver ACH-207) | AMBÍGUO |
| RV-FIC-47 | Redução de deslocamento por armadura (ex.: de 9 para 6 m) | 275-276 | A | `src/engine/armor/penalties.ts` (só aplica se a base for exatamente o valor "de" da armadura) | DIVERGE para base diferente de 9 m (ver ACH-204) |
| RV-FIC-48 | Iniciativa = d20 + mod Des (aqui só o modificador; a ordem fica fora) | 344 | A | `stats.ts:115` | CONFERE |
| RV-FIC-49 | RM: valor da raça/habilidade (ex.: Alto elfo 8 + metade do nível) e teste do conjurador 1d20 + nível contra a RM; só magia de alvo único | raças; 386 | A | `src/engine/traits/traits.ts:66-67` (`spellResistance`); ADR-055 e emenda | CONFERE |
| RV-FIC-50 | RD: reduz dano físico, exceto o tipo depois da barra; "RD x/−" vale contra qualquer físico; sempre sobra 1 de dano; várias RD: vale a que mais corta | 19 | A | `src/engine/combat/damage.ts:141-148` (ADR-085) | CONFERE |
| RV-FIC-51 | Resistência a elemento reduz qualquer fonte e pode chegar a 0; imunidade zera | 19 | A | `damage.ts:149` | CONFERE |
| RV-FIC-52 | Dano Maciço: limiar base por tamanho (Pequeno 30, Médio 50, Grande 60, Enorme 90; Imenso e Colossal "−" = imunes) | 14 | A | `damage.ts:14,76,166` — a lista de tamanhos usa `immense`, mas o ator guarda `gargantuan` | DIVERGE (ver ACH-203) |
| RV-FIC-53 | Sentidos (visão no escuro, na penumbra…): vale o de maior alcance; valor manual vence | raças, 8-9 | A | `traits.ts` (`SENSES`, `mergeSenses`); `src/engine/vision/vision.ts` (alcance padrão 12 m) | CONFERE |
| RV-FIC-54 | Idiomas: união das fontes (raça, classe, manual) | raças | A | `traits.ts` (idiomas); "escolher um regional" fica na fase de escolhas | CONFERE (parcial) |
| RV-FIC-55 | Tamanho: bônus de combate de tamanho (Grande +1 moral em manobras etc.) e Fome | 14 | P | só `SIZE_RULES` (CA, BBA, Fort, Ref, atributos, deslocamento); sem os bônus de manobra e fome | NÃO AUTOMATIZADO |
| RV-FIC-56 | A ficha, o chat e a barra lateral mostram o mesmo valor derivado (não se grava derivado como base) | AGENTS.md | A | `src/models/actor.ts` (`prepareDerivedData` → `deriveActorWithModifiers`) | CONFERE (E1; falta E4) |

**Contagem desta área (56 regras):** CONFERE 38 · DIVERGE 3 · NÃO AUTOMATIZADO 7 · AMBÍGUO 8 (linhas com ressalva contam pelo primeiro termo do veredito).

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Fazer cada caso **duas vezes**: com o Mestre editando a ficha e com o Jogador (dono) editando a própria ficha; depois recarregar (F5) e desfazer a alteração. Se possível, os dois conectados ao mesmo tempo, conferindo se o outro vê o mesmo número.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-FIC-T01 | ★ | Digitar na ficha a pontuação 1, 8, 9, 10, 11, 12, 16, 18, 58 e ler o modificador | (v−10)/2 para baixo: 1 → −5; 8 → −1; 9 → −1; 10 → 0; 11 → 0; 12 → +1; 16 → +3; 18 → +4; 58 → +24 (confere a tabela p.5) | pendente | pendente | E0 |
| RV-FIC-T02 | ★ | Montar o Personagem A (Humano Guerreiro 5, atributos acima, sem armadura). Ler BBA, salvaguardas, CA, toque, iniciativa, deslocamento | BBA da classe +2; corpo a corpo 2+3 = **+5**; distância 2+2 = **+4**. Fort 2 + max(For +3, Con +2) = **5**. Ref 1 + max(Des +2, Int 0) = **3**. Von 1 + max(Sab +1, Car −1) = **2**. CA 10 + 2 = **12**; toque 10 + 2 = **12**. Iniciativa **+2**. Deslocamento **9 m** | pendente | pendente | E0 |
| RV-FIC-T03 | ★ | Personagem A: PV com 1º nível d8 máximo e rolados 5, 3, 8, 2 (níveis 2 a 5) | 1º = 8. Rolados com mínimo 4 (metade de 8): 5, **4**, 8, **4** = 21. Dados = 29. Con: 5 níveis × +2 = 10. PV máximos = **39** (decisão F1-Q-03) | pendente | pendente | E0 |
| RV-FIC-T04 | ★ | Personagem A: ler estamina máxima | 5 (médio) + 2 (Con) + 2 (Fort base) + 1 (Von base) + 2 (BBA) + 3 (maior mod, For) = **15** | pendente | pendente | E0 |
| RV-FIC-T05 | ★ | Vestir cota de malha (+5 de armadura, Des máx +2) no personagem com Des 18 | CA = 10 + 5 + 2 (Des limitado de +4 para +2) = **17** (exemplo do livro p.275-276). Toque: 10 + 4 = **14** (sem armadura, sem limite) | pendente | pendente | E0 |
| RV-FIC-T06 | ★ | Personagem A com PV máx 39: baixar os PV atuais a 20, 19, 12, 11, 4, 3 e olhar as condições | Limiares com arredondamento para baixo: Machucado até **19** (50% de 39 = 19,5); Ferido até **11** (11,7); Ferido Gravemente até **3** (3,9). PV 20 = nenhuma; 19 = Machucado; 12 = Machucado; 11 = Ferido; 4 = Ferido; 3 = Ferido Gravemente | pendente | pendente | E0 |
| RV-FIC-T07 | ★ | Personagem A em cada ferimento: ler ataque corpo a corpo, CA, Fort, deslocamento, falha de magia | Machucado: ataque 5−1 = **+4**, CA 12−1 = **11**, Fort 5−1 = **4**, falha 5%. Ferido: ataque **+3**, CA **10**, Fort **3**, deslocamento 9−1,5 = **7,5 m**, falha 10%. Ferido Gravemente: ataque **+2**, CA **9**, Fort **2**, deslocamento **4,5 m e sem correr**, falha 15%. Dano causado −1d3 / −1d4 / −1d6; dano recebido +1d4 / +1d8+1d4 / +1d12+1d8+1d4 | pendente | pendente | E0 |
| RV-FIC-T08 | ★ | Personagem A: estamina atual 8, depois 7, depois 0 | 8: sem condição (8×2 = 16 > 15). 7: **Estamina Reduzida** (14 ≤ 15): ataque 5−3 = **+2**, resistências −3 (Fort **2**), perícias −3, CA 12−1 = **11**, deslocamento 9−3 = **6 m**. 0: **Exausto IV** (4 pontos de exaustão) | pendente | pendente | E0 |
| RV-FIC-T09 | ★ | Personagem com Força 16, 26, 27 e 30 (valores finais): ver limites de carga | For 16: média **76,5 kg**, pesada **115 kg**. For 26: **306,5** e **460**. For 27 (ADR-087): 27×13 = **351** e 27×19 = **513**. For 30: **390** e **570** | pendente | pendente | E0 |
| RV-FIC-T10 | ★ | Força 27: carregar 350,99 kg, 351 kg, 512,99 kg, 513 kg (itens e moedas) | 350,99 = leve (sem condição); 351 = **Carga Média** (chegou); 512,99 = Carga Média; 513 = **Carga Pesada** | pendente | pendente | E0 |
| RV-FIC-T11 | ★ | Personagem A em Carga Média e depois Carga Pesada | Média: deslocamento 9 → **4,5 m**, iniciativa 2−4 = **−2**, CA perde Des = **10** (toque **10**), ataque corpo a corpo 5−4 = **+1**, sem rodada completa. Pesada: deslocamento **3 m**, iniciativa 2−8 = **−6**, CA **10**, ataque 5−6 = **−1**, Reflexo 3−6 = **−3**, sem correr, 1 exaustão por hora (hoje não aplica) | pendente | pendente | E0 |
| RV-FIC-T12 | ★ | PV temporários: dar 10 da fonte A ao Personagem A (PV 30/39), tentar dar 5 da fonte A de novo, dar 6 da fonte B, causar 8 de dano | Segunda concessão da fonte A: **recusada** ("mesma fonte nunca soma"). Fontes A=10 e B=6. Dano 8 consome da menor para a maior: B 6 → 0, depois A 2 → A=**8**. PV continua **30** | pendente | pendente | E0 |
| RV-FIC-T13 | | Gnomo (Pequeno), sem classe, For 10 Des 12 Con 12 Int 14 digitados; subtipo Gnomo (For −2, Int +2). Ler atributos finais, CA, toque, Reflexo, deslocamento, estamina | For 8 (−1), Int 16 (+3). CA 10 + 1 (Des) + 1 (Pequeno) = **12**; toque 10 + 1 + 1 = **12**. Reflexo = base 0 + max(Des +1, Int +3) + 1 (Pequeno) = **4** (conferir na p.16 se o subtipo soma salvaguarda). Deslocamento **6 m**. Estamina = 4 + 1 (Con) + bases (0) + maior mod 3 = **8** | pendente | pendente | E0 |
| RV-FIC-T14 | | Criatura Grande (For 20, Des 12, Con 16 digitados). Ler atributos, CA, deslocamento, BBA e salvaguardas de tamanho | For 24 (+7), Des 10 (0), Con 18 (+4). CA = 10 + 0 − 1 = **9**. Deslocamento **12 m**. BBA de tamanho **+2**; Fort **+2**; Ref **−2**. Estamina inclui base **7**. **PV: deveriam ter +3 dados e mod Con do tamanho — aviso "Con do tamanho pendente" deve aparecer** (não automatizado) | pendente | pendente | E0 |
| RV-FIC-T15 | | Subir a Con do Personagem A de 14 para 16 | Mod Con +2 → +3. PV: 5 níveis × +1 a mais = **+5** → **44** (retroativo, p.6). Estamina: +1 → **16** | pendente | pendente | E0 |
| RV-FIC-T16 | | Gastar estamina do Personagem A: 2 pontos em CA defensiva | Estamina 15 → **13**. CA +2 de sorte → **14** (bônus de sorte soma) | pendente | pendente | E0 |
| RV-FIC-T17 | | RD 5/− contra 8 de dano cortante; depois contra 4; resistência a fogo 5 contra 4 de fogo | 8 − 5 = **3**; 4 − 5 → mínimo **1** (dano físico); fogo 4 − 5 → **0** (resistência pode zerar) | pendente | pendente | E0 |
| RV-FIC-T18 | | Alto elfo nível 7: ler RM. Conjurador nível 7 lança magia de alvo único contra essa RM | RM = 8 + metade do nível (7/2 = 3 para baixo) = **11**. Teste do conjurador 1d20 + 7 ≥ 11: precisa de **4 ou mais** no dado | pendente | pendente | E0 |
| RV-FIC-T19 | | Anão: ler sentidos e deslocamento; somar Visão no Escuro manual de 18 m | Deslocamento **6 m**. Visão no Escuro da raça; valor manual de 18 m vence o da raça | pendente | pendente | E0 |
| RV-FIC-T20 | | Bônus de CA: dois bônus de **sorte** +1 e +1, e dois de **deflexão** +2 e +1 | Sorte soma: +2. Deflexão não soma: vale **+2** (livro p.11). CA = 10 + Des + 2 + 2 | pendente | pendente | E0 |
| RV-FIC-T21 | | Dois bônus de **circunstância** +2 e +1 na CA | **Livro**: só sorte soma → vale **+2**. O código soma (decisão F2-Q-02) → +3. Registrar o que a ficha mostra e pedir decisão a Lucas | pendente | pendente | E0 |
| RV-FIC-T22 | | Dano Maciço contra criatura Imensa (id interno `gargantuan`) | Livro p.14: Imenso é **imune** a dano maciço. O motor pode **recusar o dano** ("Tamanho desconhecido") — confirmar no Foundry (ACH-203) | pendente | pendente | E0 |

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Aplicar dano em alvo Imenso é recusado porque `damage.ts` conhece `immense` e o ator usa `gargantuan` | Criar ator Imenso, atacar, clicar "Aplicar dano" (RV-FIC-T22) | Trocar a chave `immense` por `gargantuan` em `SIZE_BASE` e adicionar teste com o id real | P1 |
| PV de criatura Grande ou maior ficam abaixo do livro (faltam dados e Con do tamanho) | RV-FIC-T14: comparar PV com 3dX + mod Con | Decisão de Lucas (F1-Q-03-T); depois implementar e testar | P2 |
| Carga Força 27+ ainda usa o valor antigo (×10) por falta de instalar 0.87.3 | RV-FIC-T09/T10: Força 27 deve dar 351/513 | Instalar a versão e repetir os casos | P2 |
| Carga pesada não gera exaustão por hora; item sem proficiência não gera 2 exaustões | Deixar tempo passar (ou conferir por texto) e ler condições | Criar condição periódica ou lembrete manual; decisão de Lucas | P2 |
| Redução de deslocamento de armadura some quando a base não é a do "de" da armadura (ex.: 7,5 m ou 12 m) | Vestir armadura média em Gnomo (6 m) e Humano com deslocamento manual 12 m | Reduzir proporcionalmente ou por diferença, não por comparação exata | P2 |
| Condições de deslocamento não se compõem (carga + ferimento + estamina usam o menor, não o resultado acumulado) | Aplicar Ferido (−1,5) e Estamina Reduzida (−3) juntos: esperado 9 − 1,5 − 3 = 4,5 m; ler o valor | Decidir regra (somar adições, depois multiplicar) e registrar no ADR | P3 |
| Circunstância soma na CA e valores "sem tipo" se comportam diferente no motor de stats e na janela de rolagem | RV-FIC-T20/T21 e conferir um efeito "sem tipo" | Unificar `resolver.ts` e `rolls/modifiers.ts` ou documentar a diferença | P3 |
| PV temporário acima dos PV máximos é aceito | Dar 60 de PV temporário a um personagem de PV máximo 39 | Decidir se o teto vale para temporários e limitar | P3 |
| "Morrer em −10 mais estamina" usa estamina máxima; se o livro quis a atual, a morte vem cedo demais ou tarde demais | Zerar a estamina atual e levar PV até −10 | Perguntar a Lucas; ajustar `dying.ts:10` | P3 |
| Troca de Con (ex.: item) muda PV atual e máximo de modo errado (PV atual passando do máximo) | RV-FIC-T15 e depois voltar a Con a 14 | Limitar PV atual ao máximo ao reduzir | P2 |
| Valor na barra lateral, na ficha e no chat diferem (cache de derivado) | Mudar um atributo, recarregar, comparar os três lugares | Corrigir `prepareDerivedData`; derivado nunca gravado | P1 |
| Jogador não vê a própria ficha atualizar depois da edição do Mestre (ou o contrário) | Os dois conectados: Mestre muda Des, Jogador lê CA sem recarregar | Verificar hook de atualização do ator | P2 |
| Edição do modificador de atributo sem reflexo em estamina (maior atributo muda e a estamina não) | Subir Int acima do maior mod; ler estamina | Conferir `stats.ts:102-109` | P2 |

## 5. Melhorias sugeridas
- Mostrar na ficha **como** cada número foi composto (passar o mouse em CA, BBA, salvaguardas, estamina e PV: "10 + 2 Des + 1 tamanho…"), para o jogador conferir sem abrir o livro. É o que torna os casos acima fáceis de testar.
- Avisar quando um valor passar do teto do tamanho e quando atributo físico chegar a 0 (hoje só o aviso de teto existe).
- Botão "Gastar estamina por motivo do livro p.12" (correr, ataque total ferido…) com contador por dia, em vez de edição manual.
- Registrar em `docs/DECISIONS.md` as leituras [?] desta área: salvaguarda "maior atributo", Con no 1º nível, circunstância na CA, teto de PV temporário, morte "−10 + estamina".
- Conferir **todas** as 42 linhas de tabela de classe e a tabela de subtipos inteira com o livro (a revisão só conferiu amostras): o harness pode comparar um JSON do livro digitado à mão.

## 6. Status e achados
**Estado:** código lido e comparado com o livro (E1); nenhum caso rodado no Foundry real (todos "pendente", E0). A parte de carga 26 valores × 4 pesos já tem E4 (OK-01), mas só do Mestre e antes da regra 27+.

Achados (registrar também em [ACHADOS.md](ACHADOS.md)):
| ID | Grav. | Achado | Evidência | Situação |
|---|---|---|---|---|
| ACH-203 | **P1** | `damage.ts:14` usa `immense`, mas o id do ator é `gargantuan`: dano contra Imenso pode ser rejeitado ("Tamanho desconhecido"). O teste Node usa `'immense'` e não pega o erro. | E1 | aberto |
| ACH-201 | P2 | PV de tamanho Grande+ sem dados extras nem Con de tamanho (só aviso). Decisão F1-Q-03-T pendente. | E1 | decisão de Lucas |
| ACH-204 | P2 | Redução de deslocamento da armadura só funciona se a base for exatamente o "de" da armadura. | E1 | aberto |
| ACH-206 | P2 | Carga pesada (exaustão por hora) e armadura sem proficiência (2 exaustões) não aplicam exaustão. | E1 | aberto |
| ACH-213 | P2 | Carga Força 27+ (×13/×19) corrigida no código, ainda não instalada nem conferida (C-01). | E2 | aguardando instalar |
| ACH-202 | P3 | PV temporário não tem teto igual aos PV máximos. | E1 | decisão de Lucas |
| ACH-205 | P3 | Bônus de carga da raça (Loxodonte +100 kg) e de itens (+85 kg) não entram. | E1 | aberto |
| ACH-207 | P3 | Multiplicadores e somas de deslocamento não se compõem (usa o menor). | E1 | decisão de Lucas |
| ACH-208 | P3 | Perdas de estamina do livro p.12 não são automáticas; descanso longo devolve toda a estamina (livro: 1 ponto por 20 min). | E1 | decisão ADR-080 |
| ACH-209 | P3 | Circunstância soma na CA (F2-Q-02) contra "só sorte soma" do livro; "sem tipo" soma na rolagem e vira "maior" no motor de stats. | E1 | decisão de Lucas |
| ACH-210 | P3 | Atributo físico ≤ 0 e mental/social ≤ 1 só avisam; sem condição automática. | E1 | decisão F1-R-LIMIT |
| ACH-211 | P3 | Ressuscitar (−1 atributo, −1 estamina) não existe na ficha. | E1 | interpretativo |
| ACH-212 | P3 | Limite de morte usa estamina máxima; livro não diz se atual ou máxima. | E1 | decisão de Lucas |
| ACH-214 | P3 | Salvaguarda usa "maior dos dois atributos" (F1-Q-01); o livro lista os dois sem dizer "maior". | E1 | decisão registrada |
