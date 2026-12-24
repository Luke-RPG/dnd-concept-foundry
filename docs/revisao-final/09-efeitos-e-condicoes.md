# 09 — Efeitos e condições

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Cobre cada condição do Capítulo 8 (p.370–373): Cego, Surdo, Abalado/Medo I–IV, Apavorado, Exausto I–VI, Paralisado, Petrificado, Atordoado, Enjoado, Zonzo, Sangrando, Agarrado, Confuso, Desajeitado, Surpreso, Exaurido, Estressado, Frustrado, Enfraquecido, Trauma I–III, Caído, Fatigado, Indefeso/Inconsciente, Estupefato, Fascinado, mais Carga Média/Pesada (p.375), ferimentos (p.10) e estamina reduzida (p.12). Para cada uma: números, duração, remoção, se o código **aplica à ficha** (roteiro RR-3) e **reverte ao remover** (RR-7).
Fica de fora: Fome/Sede, Privação do Sono, Cansaço, venenos e doenças ([11](11-descanso-tempo-perigos.md)); uso das condições dentro do ataque ([04](04-ataque-e-acerto.md)); morrendo ([12](12-combate.md)).

Páginas: numeração impressa no rodapé do livro (sumário e PDF ~3 números adiante).

**Como o sistema funciona (E1):** cada condição é um efeito gravado na ficha (`flags.dnd-concept.spellFx`) por `setCondition` (`foundry/conditions.ts:106-116`). Os números vêm da tabela `CONDITION_FX_RAW` (`data/item-automation.ts:191-283`) e das regras `CONDITION_RULES` (`engine/conditions/condition-rules.ts:38-80`). A ficha recalcula os valores derivados a cada abertura (`models/actor.ts:155-163`: perda de Des na CA, deslocamento, PV máximos). Nada derivado é gravado, então remover a condição devolve os números sozinho (comprovado só no código; falta E4).

**Ficha-teste:** Alvo B (Médio, Des 14 mod +2, CA 22 já contando o +2 de Des, Fort +6, PV 60/60, deslocamento 9 m). Atacante A (BBA +5, For +3 → ataque +8). Dados fixos informados em cada caso.

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-CND-01 | Medo I (Assustado): 20% de chance de perder o turno. | 370 | A | `condition-rules.ts:57` (`skip: 20`), `foundry/condition-turns.ts:44-45` (rola d100 e só **avisa** no chat) | CONFERE (número); não pula o turno |
| RV-CND-02 | Medo II (Abalado): −2 em ataque, resistências, perícias e testes de atributo. | 370 | A | `item-automation.ts:~230`, `condition-rules.ts:58` | CONFERE |
| RV-CND-03 | Medo III (Apavorado): nunca ataca nem se aproxima da fonte do medo, nem age ofensivamente contra ela. | 370 | I | `condition-rules.ts:59` (`manual: true`) | NÃO AUTOMATIZADO |
| RV-CND-04 | Medo IV (Amedrontado): 60% de perder o turno, −3 na CA, ataque, resistências, perícias e atributo. | 370 | A | `condition-rules.ts:60`, `item-automation.ts:~232` | CONFERE (números); perda do turno só avisa |
| RV-CND-05 | Exausto I: desvantagem em testes de atributo e de perícia. | 370 | A | `condition-rules.ts:47` (abilityDis/skillDis «all») | CONFERE |
| RV-CND-06 | Exausto II: deslocamento pela metade. | 370 | A | `condition-rules.ts:48`, `models/actor.ts:161` | CONFERE |
| RV-CND-07 | Exausto III: desvantagem em ataques e resistências; não corre. | 370 | A | `condition-rules.ts:49` | CONFERE |
| RV-CND-08 | Exausto IV: PV máximos pela metade, −5 em perícias, fica zonzo. | 370 | A | `condition-rules.ts:50`, `item-automation.ts:~222`, `models/actor.ts:162` | CONFERE |
| RV-CND-09 | Exausto V: deslocamento 0, −6 em Fortitude e Reflexo, fica enjoado. | 370 | A | `condition-rules.ts:51` (`brings: Enjoado`), `item-automation.ts:~223` | CONFERE |
| RV-CND-10 | Exausto VI: cai a −9 PV e fica sangrando. | 370 | A | `condition-rules.ts:53` (só liga Sangrando; PV não muda) | DIVERGE |
| RV-CND-11 | Cada nível de exaustão acumula os anteriores (ADR-074): ligar o V liga I–IV; desligar volta ao anterior. | 370, ADR-074 | A | `condition-rules.ts` (`after`), `foundry/conditions.ts` | CONFERE |
| RV-CND-12 | Paralisado: −10 CA, perde Des na CA, falha em Reflexo, ataques contra ele com vantagem, perde o turno. | 371 | A | `condition-rules.ts:59` (skip 100 só avisa), `item-automation.ts:~236` | CONFERE (números); perda do turno só avisa |
| RV-CND-13 | Atordoado: −8 CA, perde Des, falha em Reflexo, Vontade com desvantagem, Fortitude CD 20 no início do turno para não cair, perde o turno. | 371 | A | `condition-rules.ts:40`, `condition-turns.ts:23-26` | CONFERE |
| RV-CND-14 | Atordoado larga o que está segurando. | 371 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-CND-15 | Enjoado: −1 ataque, resistência e perícias. | 371 | A | `item-automation.ts:~215` | CONFERE |
| RV-CND-16 | Zonzo: não pode fazer ação total. | 371 | A | `condition-rules.ts:67` (noFull) | CONFERE |
| RV-CND-17 | Sangrando: −1 PV no início de cada turno. | 371 | A | `condition-rules.ts:61`, `condition-turns.ts:19-21` | CONFERE |
| RV-CND-18 | Petrificado: +10 CA natural, falha em Reflexo, vantagem contra ele, perde o turno. | 371 | A | `condition-rules.ts:60`, `item-automation.ts:~237` | CONFERE |
| RV-CND-19 | Petrificado: peso triplicado, sem bônus nem cura, morre após 1 h (médio) / 3 h / 6 h / 15 h / 24 h (colossal). | 371 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-CND-20 | Agarrado: −4 CA, perde Des na CA. | 371 | A | `condition-rules.ts:39`, `item-automation.ts:192` | CONFERE |
| RV-CND-21 | Cego: −12 ataque, desvantagem, perde Des, +6 moral e vantagem contra ele, testes de visão falham. | 372 | A | `condition-rules.ts:42`, `item-automation.ts:~196` | CONFERE |
| RV-CND-22 | Cego: 10% de chance de acertar o oponente certo ao atacar sem vê-lo (combater cego). | 359 | I | não encontrado | NÃO AUTOMATIZADO |
| RV-CND-23 | Surdo: −2 ataque; atacar contra ele +1; testes de audição falham. | 372 | A | `condition-rules.ts:43` | CONFERE |
| RV-CND-24 | Confuso: 1d100 no início do turno (01–25 move, 26–50 nada, 51–75 deita, 76–100 larga o item); Vontade −5 e desvantagem. | 372 | A | `condition-rules.ts:44`, `condition-turns.ts:35-38` | CONFERE |
| RV-CND-25 | Desajeitado: −1 ataque, Reflexo e perícias físicas; conjurar exige Concentração CD 14. | 372 | A | `condition-rules.ts:45`, `item-automation.ts:~199` | CONFERE |
| RV-CND-26 | Surpreso: perde Des na CA e não usa ação rápida; não age na 1ª rodada. | 344, 372 | P | `condition-rules.ts:62` | CONFERE (CA e ação rápida); «não age» não imposto |
| RV-CND-27 | Exaurido (−2 físicas e Fort), Estressado (−2 mentais e Reflexo), Frustrado (−2 sociais e Vontade): duram até o descanso completo. | 372 | A | `item-automation.ts:~217-219`, `foundry/hit-die.ts:83-103` | CONFERE |
| RV-CND-28 | Enfraquecido: −1 **e** desvantagem em testes de atributo físico. | 373 | A | `condition-rules.ts:46` (só desvantagem; `item-automation.ts:~201` linha vazia) | DIVERGE |
| RV-CND-29 | Trauma I: −1 ataque e CA, 10% perder conjuração, +4 dano recebido, zonzo se Con ≤ 12; 1 h para sair. | 373 | A | `condition-rules.ts:65`, `item-automation.ts:~253` | CONFERE |
| RV-CND-30 | Trauma II: −2 ataque/CA/Fort/Reflexo, −1d8 dano com armas, 20% falha, +6 dano recebido, não corre, −1,5 m; 2 h. | 373 | A | `condition-rules.ts:66`, `sheet-data.ts` (penaltyDice) | CONFERE |
| RV-CND-31 | Trauma III: −9 ataque/CA/Fort/Reflexo, −2d12 dano, 40% falha, +9 dano recebido, −6 m, não corre; 12 h. | 373 | A | `condition-rules.ts:67`, `item-automation.ts:~255` | CONFERE |
| RV-CND-32 | Trauma II/III «somam-se» ao anterior: as penalidades se acumulam (ADR-074) ou só vale o maior? O livro não diz de que modo soma. | 373 | [?] | `condition-rules.ts` (`after: Trauma I/II` liga os anteriores e os efeitos somam) | AMBÍGUO |
| RV-CND-33 | Trauma sai com descanso de 1 h / 2 h / 12 h; −4 manobras físicas; sujeito a misericórdia (III). | 373 | I | não encontrado (recuperação manual) | NÃO AUTOMATIZADO |
| RV-CND-34 | Caído: −4 CA, −8 Reflexo; corpo a corpo contra ele +4 moral e vantagem. | 373, 359–361 | A | `condition-rules.ts:41`, `item-automation.ts:~195` | CONFERE |
| RV-CND-35 | Fatigado: −1 CA e −1 Fortitude; correr custa 1 de estamina. | 373 | A | `item-automation.ts:~213` | CONFERE (números); custo de estamina NÃO AUTOMATIZADO |
| RV-CND-36 | Indefeso/Inconsciente: todo golpe o atinge; perde Des, −9 Reflexo, −4 Vontade, desvantagem em qualquer d20; sem ação rápida. | 347, 373 | A | `condition-rules.ts:79` (só acerto automático e perde o turno) | DIVERGE |
| RV-CND-37 | Estupefato: conjurar exige Concentração CD 14 + círculo da magia. | 373 | A | `condition-rules.ts:47`, `foundry/spell-runtime.ts:213` | CONFERE |
| RV-CND-38 | Fascinado: −1 em perícias mentais e sociais; Percepção com desvantagem. | 373 | A | `item-automation.ts:~211`, `condition-rules.ts:50` | CONFERE |
| RV-CND-39 | Carga Média: metade do deslocamento, −4 iniciativa, perde Des, sem ação total, −4 ataque. | 375 | A | `condition-rules.ts:73`, `item-automation.ts:~257` | CONFERE |
| RV-CND-40 | Carga Pesada: 3 m, −8 iniciativa, perde Des, sem ação total, −6 ataque, não corre, −6 Reflexo. | 375 | A | `condition-rules.ts:74`, `item-automation.ts:~258` | CONFERE |
| RV-CND-41 | Carga Pesada: 1 ponto de exaustão por hora. | 375 | A | não encontrado (só lembrete na condição) | NÃO AUTOMATIZADO |
| RV-CND-42 | Limites da tabela de carga (Força 1–26) e liga/desliga sozinho ao chegar ou ultrapassar a carga. | 375 | A | `engine/inventory/load.ts:7-23`, `foundry/load-sync.ts:17-39` | CONFERE |
| RV-CND-43 | Força 27 ou mais: carga média = Força × 13 kg, pesada = Força × 19 kg (decisão de Lucas, ADR-087; o livro diz «x10 kg»). | 375, ADR-087 | A | `engine/inventory/load.ts:18` | CONFERE (decisão) |
| RV-CND-44 | Ferimentos ligam sozinhos: Machucado ≤ 50% PV, Ferido ≤ 30%, Ferido Gravemente ≤ 10%, com os números de ataque/CA/resistência/perícias e deslocamento. | 10 | A | `engine/combat/vitals.ts:18-30`, `foundry/vitals.ts:161-181`, `item-automation.ts:~247-249` | CONFERE |
| RV-CND-45 | Ferimentos também reduzem manobras físicas (−1/−2/−3). | 10 | A | só no texto da nota | NÃO AUTOMATIZADO |
| RV-CND-46 | Arredondamento dos limites de ferimento com PV máximo que não divide certo (ex.: 50% de 25). | 10, 4 | [?] | `vitals.ts:18-30` (arredonda para baixo) | AMBÍGUO |
| RV-CND-47 | Estamina na metade: −3 em ataque/resistência/perícia/atributo, −1 CA, −3 m; zerada: 4 pontos de exaustão. | 12 | A | `vitals.ts:18-30`, `condition-rules.ts:70`, `foundry/vitals.ts:161-181` | CONFERE |
| RV-CND-48 | «Perde o turno» (Medo I/IV, Paralisado, Atordoado, Petrificado, Indefeso): o sistema deveria pular a ação; hoje só avisa no chat. | 370–373 | P | `condition-turns.ts:40-45` | NÃO AUTOMATIZADO |
| RV-CND-49 | Condição aplicada muda os números da ficha (RR-3) e **volta ao remover** (RR-7), inclusive depois de recarregar. | AGENTS.md | A | `foundry/conditions.ts:106-116`, `models/actor.ts:155-163` | CONFERE (E1) |
| RV-CND-50 | Duração: a condição dura o que a fonte disser (magia/efeito); o sistema grava `endsAt` e remove pelo relógio do mundo. | 370–373 | P | `foundry/conditions.ts` (seconds), expiração por relógio **não conferida** | AMBÍGUO |
| RV-CND-51 | Cair para PV negativo apaga bônus e efeitos não-condição, mas mantém as condições. | 9 | A | `engine/combat/dying.ts:keepsAfterFall`, `foundry/vitals.ts:35` | CONFERE |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Aplicar a condição pela ficha/Ferramentas do Mestre; anotar CA, ataque, deslocamento e PV antes e depois; remover e conferir a volta aos números originais; recarregar a página no meio.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-CND-T01 | ★ | Aplicar **Paralisado** em B. | CA = 22 − 2 (Des) − 10 = **10**. Reflexo falha sozinho; ataque contra B com vantagem (fixos 8 e 15 → usa 15): 15 + 8 = **23 ≥ 10**. Remover → CA volta a **22**. | pendente | pendente | E0 |
| RV-CND-T02 | ★ | **Atordoado** em B; começar o turno de B com Fortitude d20 = 13, depois d20 = 14. | CA = 22 − 2 − 8 = **12**. d20 = 13: 13 + 6 = 19 < 20 → falha → B fica **Caído** (CA 12 − 4 = **8**, Reflexo −8). d20 = 14: 20 ≥ 20 → passa. Aviso «perde o turno» no chat. | pendente | pendente | E0 |
| RV-CND-T03 | ★ | **Cego** em A, depois em B. A ataca com d20 fixos 15 e 6. | A cego: ataque 8 − 12 = **−4**, desvantagem → d20 = 6: 6 − 4 = **2** (erra qualquer CA razoável). B cego: CA 22 − 2 (perde Des) = 20; atacante comum com vantagem (15 e 8 → 15) +6 moral: 15 + 8 + 6 = **29 ≥ 20**. | pendente | pendente | E0 |
| RV-CND-T04 | | **Surdo** em A e em B. d20 = 15. | A surdo: 15 + 8 − 2 = **21**. Contra B surdo: 15 + 8 + 1 = **24**. Teste de audição falha sozinho. | pendente | pendente | E0 |
| RV-CND-T05 | ★ | Ligar **Exausto III** em B e ir subindo até VI, voltando depois. Deslocamento 9 m, PV 60. | I: desvantagem em testes de atributo/perícia. II: desloc. **4,5 m**. III: desvantagem em ataque/resistência, não corre (liga I e II). IV: PV máx 60 → **30**, −5 perícias, zonzo. V: desloc. **0**, Fort −6 e Reflexo −6, Enjoado (−1 ataque, resistência, perícias). VI: livro manda PV **−9** e Sangrando; sistema liga só Sangrando (ver ACH-903). Remover o V: volta ao IV (30 PV máx). | pendente | pendente | E0 |
| RV-CND-T06 | | **Medo I** e **Medo IV**: virar o turno do alvo com d100 = 20, 21, 55 e 61. | Medo I (20%): d100 = 20 ≤ 20 → perde o turno; 21 → age. Medo IV (60%): 55 → perde; 61 → age. Medo IV: CA 22 − 3 = **19**; A com Medo IV: 15 + 8 − 3 = **20**. Aviso só no chat (não pula o turno). | pendente | pendente | E0 |
| RV-CND-T07 | | **Medo II** em A. d20 = 15. | 15 + 8 − 2 = **21**; teste de atributo e de perícia com −2. | pendente | pendente | E0 |
| RV-CND-T08 | ★ | **Trauma I, depois II, depois III** em B (aplicar em sequência). | I: CA 21, +4 de dano recebido. Com II ligado também o I: CA 22 − 1 − 2 = **19**, dano recebido +4 + 6 = **+10** (sistema soma). III: CA 22 − 1 − 2 − 9 = **10**, +4 + 6 + 9 = **+19**. O livro diz «soma-se», mas não diz se os números se somam ou se vale só o maior (ver ACH-903). Atacante: −1d8 de dano com Trauma II (d8 = 5): dano 4 + 3 − 5 = 2. | pendente | pendente | E0 |
| RV-CND-T09 | ★ | **Carga**: Força 10, encher inventário até 32,9 kg, 33 kg, 49,9 kg e 50 kg. | 32,9: sem carga. **33 kg: Carga Média** (ataque −4, iniciativa −4, perde Des na CA, desloc. metade, sem ação total). 49,9: ainda média. **50 kg: Carga Pesada** (ataque −6, iniciativa −8, Reflexo −6, desloc. **3 m**, não corre). Tirar peso: volta sozinha. | pendente | pendente | E0 |
| RV-CND-T10 | ★ | **Carga com Força 27, 30 e 26**. | Força 26: 306,5 / 460 kg (tabela). **Força 27: média 27 × 13 = 351 kg, pesada 27 × 19 = 513 kg.** Força 30: **390 / 570 kg**. Testar 350,9 (leve) e 351 (Média). | pendente | pendente | E0 |
| RV-CND-T11 | ★ | **Ferimentos**: B com PV máx 60; baixar para 31, 30, 19, 18, 7, 6 e 0. | 31: nada. 30: **Machucado** (≤ 50%: ataque −1, CA −1, resistências −1, perícias mentais/sociais −1, físicas −3, 5% falha de magia). 19: Machucado. 18: **Ferido** (−2/−2/−2, físicas −4, 10% falha, −1,5 m). 7: Ferido. 6: **Ferido Gravemente** (−3, físicas −5, 15% falha, metade do deslocamento, não corre). 0: incapacitado. Subir o PV remove sozinho. | pendente | pendente | E0 |
| RV-CND-T12 | | **Arredondamento do ferimento** com PV máx 25. | 50% = 12,5; sistema usa 12 (arredonda para baixo, p.4): 12 → Machucado, 13 → nada. Lucas confirma (ACH-905). | pendente | pendente | E0 |
| RV-CND-T13 | | **Estamina**: estamina máx 20; baixar para 11, 10 e 0. | 11: nada. **10: Estamina Reduzida** (−3 ataque/resistência/perícia/atributo, CA −1, −3 m). **0: 4 pontos de exaustão** → Exausto IV (uma vez). Recuperar estamina remove a Reduzida. | pendente | pendente | E0 |
| RV-CND-T14 | | **Enfraquecido** em B: teste de Força com d20 fixos 15 e 8, mod. +3. | Livro: desvantagem **e** −1: 8 + 3 − 1 = **10**. Sistema hoje: 8 + 3 = **11** (ACH-902). | pendente | pendente | E0 |
| RV-CND-T15 | | **Fatigado**, **Enjoado** e **Desajeitado** em B. | Fatigado: CA **21**, Fort **+5**. Enjoado: ataque −1, resistência −1, perícias −1. Desajeitado: ataque −1, Reflexo −1, perícias físicas −1; conjurar pede Concentração CD 14. | pendente | pendente | E0 |
| RV-CND-T16 | | **Sangrando**: virar 3 turnos de B (PV 60). | 59 → 58 → **57**. Sem teste de cura automático. | pendente | pendente | E0 |
| RV-CND-T17 | | **Confuso**: virar turno com d100 = 10, 40, 60, 90. | 10 (01–25) move-se aleatório; 40 (26–50) não faz nada; 60 (51–75) **cai (Caído)**; 90 (76–100) larga o que segura. Vontade −5 e desvantagem. | pendente | pendente | E0 |
| RV-CND-T18 | | **Agarrado**, **Surpreso** e **Petrificado**. | Agarrado: CA 22 − 4 − 2 (perde Des) = **16**. Surpreso: CA **20**, sem ação rápida. Petrificado: CA 22 + 10 = **32**, Reflexo falha, vantagem contra; peso triplo e limite de horas **não** automatizados. | pendente | pendente | E0 |
| RV-CND-T19 | ★ | **Remover e recarregar** (RR-7): aplicar Cego em A, anotar números, recarregar a página, remover. | Cego some e os números voltam a +8 de ataque, CA 22. Depois do recarregar, os números do Cego continuam enquanto ligado. Ctrl+Z/desfazer da ficha não deixa resto. | pendente | pendente | E0 |
| RV-CND-T20 | | **Exaurido/Estressado/Frustrado** e descanso longo. | Exaurido: perícias físicas −2, Fort −2; Estressado: mentais −2, Reflexo −2; Frustrado: sociais −2, Vontade −2. **Descanso longo remove os três.** | pendente | pendente | E0 |
| RV-CND-T21 | | **Estupefato** ao conjurar magia de 3º círculo. | Concentração CD 14 + 3 = **17**; falhou = perde a conjuração. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Condição liga mas número não muda na ficha (RR-3 falha) | T01: CA continua 22 | Conferir leitura de `spellFx` e `#applyConditions` | P0 |
| Condição removida mas o número continua (RR-7 falha) | T19: números depois de remover | Verificar se a ficha recalcula e se algum valor foi gravado por engano | P0 |
| Exaustão não liga os níveis anteriores / não volta ao anterior | T05 | Revisar `after` em `setCondition` | P1 |
| Perda de Des na CA contada duas vezes (Atordoado + Carga) | Condições juntas: a CA nunca desce além da Des do alvo | Só perder a Des uma vez | P1 |
| Deslocamento da Exaustão II e da Carga Média multiplicados em cascata | Ficha com as duas: 9 m → 4,5 m (não 2,25) | Definir se duas «metades» acumulam | P2 |
| Trauma soma números onde o livro quer só o maior | T08 | Decisão de Lucas (ACH-903) | P2 |
| Condição «Cego» some ao reabrir a ficha (flag perdida) | T19 | Revisar gravação da flag | P1 |
| Ferimento liga na hora errada (51% em vez de 50%) ou não desliga ao curar | T11 | Rever `woundState` | P1 |
| Carga liga com item guardado em recipiente que não deveria contar | Colocar item dentro de bolsa e conferir peso | Ver `loadOf` | P2 |
| Carga com Força 27+ sem tabela (sem limite) | T10 | Garantir fórmula ADR-087 | P1 |
| Aviso «perde o turno» sem o turno ser pulado; jogador age mesmo assim | T02/T06: o token ainda tem ação | Pedir ao Mestre pular na mão ou automatizar | P2 |
| Condição aplicada em alvo que não é o selecionado | Ver o nome do token no chat | Confirmar alvo antes de aplicar | P2 |
| Jogador consegue ligar/desligar condição de outra ficha | Jogador tenta aplicar Cego no token do Mestre | Só dono (ou Mestre) escreve (ADR-041) | P0 |
| Condição sem fonte some junto com efeito de magia ao encerrar | Magia que traz «Cego» termina e remove a condição de outra fonte | Conferir o campo `source` do efeito | P2 |
| Estamina zerada liga Exausto IV várias vezes (acumulando 4 pontos de novo) | Zerar a estamina duas vezes | Garantir «uma vez» (`vitals.ts`) | P2 |

## 5. Melhorias sugeridas
- Fazer a ficha **pular de fato** o turno de quem está Paralisado, Atordoado, Petrificado, Inconsciente (e o sorteio de Medo I/IV), ou ao menos marcar no rastreador.
- Completar Indefeso/Inconsciente e Enfraquecido com os números do livro (ACH-901/902).
- Exausto VI: aplicar PV −9 (com confirmação do Mestre) além de Sangrando.
- Petrificado: peso ×3 e relógio de morte (1 h médio… 24 h colossal) como lembrete automático.
- Carga Pesada: lembrete de 1 exaustão por hora com botão de aplicar.
- Mostrar na ficha uma lista «o que está me afetando» com os números somados de cada condição.
- Decidir se Trauma soma ou só vale o maior e documentar em ADR.

## 6. Status e achados
Auditoria só de leitura (E1); nada foi aplicado no Foundry. 51 regras: 37 CONFERE, 3 DIVERGE, 8 NÃO AUTOMATIZADO, 3 AMBÍGUO. Todos os números de CONDITION_FX_RAW foram comparados um a um com as páginas 370–373 e 375 do texto; só as divergências abaixo foram achadas. Achados:
- **ACH-901 (P1)** Indefeso/Inconsciente (e Morrendo) só dão acerto automático e perda do turno; faltam −9 Reflexo, −4 Vontade, desvantagem e perda total de Des (RV-CND-36, igual a ACH-401).
- **ACH-902 (P2)** Enfraquecido aplica só a desvantagem; falta o −1 em testes de atributo físico (RV-CND-28).
- **ACH-903 (P2)** Exausto VI não leva o PV a −9; só liga Sangrando (RV-CND-10). Trauma «soma-se» ao anterior: o sistema soma os números e o livro não esclarece (RV-CND-32).
- **ACH-904 (P2)** «Perde o turno» só avisa no chat (Medo I/IV, Paralisado, Atordoado, Petrificado) (RV-CND-48).
- **ACH-905 (P3)** Arredondamento dos limites de ferimento com PV máximo que não divide certo (RV-CND-46); expiração por relógio das condições não foi conferida (RV-CND-50).
- **ACH-906 (P3)** Petrificado (peso ×3, limite de tempo, sem bônus nem cura), Atordoado largando itens, Cego 10%, Carga Pesada 1 exaustão por hora, Fatigado perdendo estamina ao correr e Medo III são só texto (RV-CND-03/14/19/22/35/41).
- **ACH-907 (P3)** Ferimentos reduzem manobras físicas (−1/−2/−3); só no texto (RV-CND-45).
