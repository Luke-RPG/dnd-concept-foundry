# 05 — Dano

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Cobre: dados de dano, atributo no dano, dano por tamanho, multiplicador de crítico e o que **não** multiplica, brutal, dano extra, tipos de dano, RD, resistência a energia, vulnerabilidade, imunidade, ordem das mitigações, PV temporário, ferimentos (dano causado e recebido), dano maciço, dano não letal, dano em área com salvaguarda «metade», efeitos de dano das tabelas de crítico e dano em objetos (dureza/PV).
Fica de fora: acerto ([04](04-ataque-e-acerto.md)); morrer/estabilizar ([12](12-combate.md)); numéricos das condições ([09](09-efeitos-e-condicoes.md)). A ordem oficial do cálculo está em `docs/DAMAGE-SEQUENCE.md` (ADR-039/085).

Páginas: uso a numeração impressa no rodapé do livro (sumário e PDF estão ~3 números adiante).

**Ficha-teste** (igual à de [04](04-ataque-e-acerto.md)): Atacante A, Força 16 (+3), espada longa **1d8**, ameaça 19–20, ×2. Alvo B: Médio, Con 14, PV 60/60 (ou 100/100 onde indicado), CA 22. Dados fixos: d8 = 4, d6 = 4, d10 = 5 (quando não indicado outro valor). Todos os testes partem de um acerto já confirmado (ver 04).

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-DMG-01 | Dano corpo a corpo = dados da arma + modificador de Força (+ bônus). | 5–6, 342 | A | `engine/combat/sheet-data.ts:95` (strDamage), `engine/combat/damage.ts:124-172` | CONFERE |
| RV-DMG-02 | Arma de duas mãos corpo a corpo: 1,5× o mod. de Força no dano, divisão arredonda para baixo. | 5–6, 4 | A | `sheet-data.ts:95` (`str15` = floor(mod × 1,5)) | CONFERE |
| RV-DMG-03 | Dano à distância não soma Força (só se a arma permitir). | 5–6 | A | `sheet-data.ts:24,95` (damageAbility «none/str/str15») | CONFERE |
| RV-DMG-04 | Não há dano mínimo: o total pode chegar a 0. | 342 | A | `damage.ts:124-172` (piso 0) | CONFERE |
| RV-DMG-05 | Multiplicar dano de crítico: só o dado da arma; Força, bônus fixos e dados extras não multiplicam. | 342 | A | `damage.ts:95-110` (plan: `count × critMultiplier`), ADR-042 | CONFERE |
| RV-DMG-06 | Crítico por investida: fator +1 categoria (×2→×3). | 354 | A | `pipeline.ts:52-67` (critMultiplier + charge) | CONFERE |
| RV-DMG-07 | Ataque brutal: +1 dado puro da arma, sem modificadores, só quando não é crítico. | 353 | A | `damage.ts:95-110` (brutalDice), `pipeline.ts:52-67` | CONFERE |
| RV-DMG-08 | Dano por tamanho do portador/criatura Grande: dado sobe uma casa na tabela. | 343 | A | `engine/combat/weapon-size.ts:21-27` (usa colunas «Dano (M)/(G)» da tabela de armas) | CONFERE (Grande) |
| RV-DMG-09 | Dano por tamanho Enorme, Imenso, Colossal: progressão própria (ex.: 1d8 → 2d6 → 3d6 → 4d6 → 6d6). | 343 | A | `weapon-size.ts:21-27` (usa a coluna G também para Enorme+) | DIVERGE |
| RV-DMG-10 | Golpe desarmado e armas naturais de criaturas maiores (tabela da p.343). | 343 | A | `engine/combat/sheet-data.ts` (`stepDie` só cadeia 6/8/10/12, comentário do código admite tabela «não transcrita») | NÃO AUTOMATIZADO |
| RV-DMG-11 | Dano sem tipo = concussivo; golpe desarmado = 1d6 + Força concussivo. | talento Golpe Desarmado, ADR-073 | A | `engine/combat/unarmed.ts`, `sheet-data.ts` (tipo padrão) | CONFERE |
| RV-DMG-12 | «Não letal» do golpe desarmado: o livro cita mas não diz o que muda. | talento Golpe Desarmado | [?] | `foundry/unarmed.ts:2` (só texto, sem efeito) | AMBÍGUO |
| RV-DMG-13 | RD vale só contra ataque físico; mesmo com RD, sofre no mínimo 1 de dano. | 19 | A | `damage.ts:128-172` (rdMinimumApplied) | CONFERE |
| RV-DMG-14 | «RD x/−» reduz qualquer físico; RD com exceção (x/tipo) é ignorada pelo tipo citado. | 19 | A | `sheet-data.ts` (`parseRdList`, ignoreRd) | CONFERE |
| RV-DMG-15 | Mais de uma RD: vale a maior, não somam (ADR-085; o livro não fala). | ADR-085 | [?] | `damage.ts:128-172` | AMBÍGUO |
| RV-DMG-16 | Resistência a elemento: reduz de qualquer fonte e pode levar o dano a 0. | 19 | A | `damage.ts:128-172` (`max(0, …)` por componente) | CONFERE |
| RV-DMG-17 | Vulnerabilidade: dano dobrado. | 19 | A | `damage.ts:128-172` | CONFERE |
| RV-DMG-18 | Imunidade anula o dano daquele tipo. | 19 | A | `damage.ts:128-172` | CONFERE |
| RV-DMG-19 | Percentuais (Incorpóreo 50%, Enxame −20%), arredondando para baixo. | 19 | A | `damage.ts:128-172` (percentual `floor(total × percent / 100)`) | CONFERE (mecanismo; quem tem o percentual vem da criatura) |
| RV-DMG-20 | Ordem das mitigações: imunidade → vulnerabilidade → RD ou resistência → percentuais → PV temporário → PV. | ADR-039, DAMAGE-SEQUENCE | A | `damage.ts:128-172` | CONFERE (decisão) |
| RV-DMG-21 | PV temporário de fontes diferentes: consome do menor para o maior; mesma fonte não soma. | 11 | A | `damage.ts:128-172`, `engine/hit-points.ts` | CONFERE |
| RV-DMG-22 | Ferimentos mudam o dano **causado** (−1d3 / −1d4 / −1d6) e o **recebido** (+1d4; +1d8 e +1d4; +1d12, +1d8 e +1d4). | 10 | A | `damage.ts:17-22,86-90` | CONFERE |
| RV-DMG-23 | Tipo do dano extra recebido por ferimento. | 10 | [?] | `damage.ts:90` (componente 0) | AMBÍGUO |
| RV-DMG-24 | Dano maciço: golpe físico único que inflige 50 + valor de Constituição (pequena 30, grande 60, enorme 90; imensa/colossal imunes) sem matar → Fortitude CD 13 + ¼ do dano total; falha = morte. | 342 | A | `damage.ts:14,166-172,177-184`, `pipeline.ts:64-66` | CONFERE |
| RV-DMG-25 | O que conta para o dano maciço: «dano total» do golpe ou só o que entrou em PV real. | 342 | [?] | `damage.ts:166-169` (só o que entrou em PV real, depois de PV temp) | AMBÍGUO |
| RV-DMG-26 | Dano maciço não vale com múltiplos ataques. | 342 | A | `damage.ts:166-169` (só componente 0 físico, único) | CONFERE |
| RV-DMG-27 | Dano em área com salvaguarda «metade»: sucesso reduz à metade, arredondando para baixo. | 4, magias | P | `engine/spells/cast.ts:38-42`, `foundry/spell-runtime.ts:149,405` | CONFERE |
| RV-DMG-28 | Trauma II/III reduzem o dano das armas (−1d8 / −2d12). | 373 | A | `condition-rules.ts:67-69`, `sheet-data.ts` (penaltyDice) | CONFERE |
| RV-DMG-29 | Tabelas de crítico com dano: «+2d10», «+3d10», «dano maximizado»; a tabela deve ser rolada **antes** do dano. | 364 | A | `foundry/critical-tables.ts:100-116` (`extraDamageFx`; se o dano já saiu, aviso «ExtraLate») | DIVERGE (ordem não imposta) |
| RV-DMG-30 | Arma elemental: jogador escolhe entre as tabelas de crítico (ex.: cortante ou fogo). | 364 | A | `foundry/critical-tables.ts:72-77` (chooseTable) | CONFERE |
| RV-DMG-31 | Dano em objeto: a dureza reduz cada golpe; PV 0 = destruído. | 355, 376 | A | `engine/items/durability.ts:18-22` | CONFERE (item na ficha) |
| RV-DMG-32 | Dano em área/digestão/lava só afeta objeto se ≥ 10× PV do item; item com metade dos PV ou menos dá metade do benefício. | 355, 376 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-DMG-33 | Ataque a item específico em criatura: dureza abate o golpe (CA + Reflexo + parte do corpo). | 354–355 | A | não encontrado (`object-adjust.ts` é outro assunto) | NÃO AUTOMATIZADO |
| RV-DMG-34 | PV 0 = incapacitado; negativo = morrendo; morte em «−10 + estamina total». | 9 | [?] | `damage.ts:120-122` (`dead` se hp ≤ −(10 + estamina máx)) | AMBÍGUO (leitura adotada) |
| RV-DMG-35 | Dano de uma única vez pode ser dividido em tipos (arma + elemento): cada componente mitiga por seu tipo. | 19 | A | `damage.ts:128-172` | CONFERE |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Fluxo: botão de ataque → cartão → botão **Dano**; ler PV de B antes e depois.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-DMG-T01 | ★ | Acerto comum (d20=15, CA 22); dano com d8=4. | 4 + 3 (For) = **7**. PV de B: 60 → **53**. | pendente | pendente | E0 |
| RV-DMG-T02 | ★ | Crítico ×2 confirmado; d8=4 nos dois dados. | 2 × 4 = 8 (só o dado) + 3 (Força não dobra) = **11**. PV: 60 → **49**. Errado seria 14 (dobrar Força). | pendente | pendente | E0 |
| RV-DMG-T03 | ★ | Investida com crítico confirmado, d8=4. | Multiplicador ×3: 3 × 4 = 12 + 3 = **15**. PV: 60 → **45**. | pendente | pendente | E0 |
| RV-DMG-T04 | ★ | Acerto brutal (d20=17); dados: d8 da arma = 4, d8 extra = 4. | 4 + 4 (+1 dado puro) + 3 (Força, só uma vez) = **11**. PV: 60 → **49**. O dado extra não ganha modificador. | pendente | pendente | E0 |
| RV-DMG-T05 | | Espada com +2 de dano fixo de item e 1d6 de fogo; d6 = 3. Comum, depois crítico. | Comum: 4 + 3 + 2 + 3 (fogo) = **12** (9 físico + 3 fogo). Crítico: dado da arma ×2 = 8; Força 3, +2 e fogo 3 não multiplicam → 8 + 3 + 2 + 3 = **16**. | pendente | pendente | E0 |
| RV-DMG-T06 | ★ | B com RD 5/−; atacar com a espada (dano 7) e depois com uma adaga 1d4 (d4 = 1, Força +3, dano total 4). | 7 − 5 = **2**. Adaga: 4 − 5 < 1 → **1** (mínimo). PV: 60 → 58 e depois 57. | pendente | pendente | E0 |
| RV-DMG-T07 | | B com resistência a fogo 5. Dano de fogo 3 e depois 12. | 3 − 5 → **0** (pode zerar). 12 − 5 = **7**. | pendente | pendente | E0 |
| RV-DMG-T08 | ★ | B com vulnerabilidade a fogo; dano de fogo 7. B com imunidade a fogo; mesmo dano. | Vulnerável: 7 × 2 = **14**. Imune: **0**. | pendente | pendente | E0 |
| RV-DMG-T09 | | Ordem: B com vulnerabilidade a cortante e RD 5/−. Dano da espada 7 (cortante). | Vulnerável primeiro: 7 × 2 = 14; depois RD: 14 − 5 = **9**. (Ordem inversa daria 4.) PV: 60 → 51. | pendente | pendente | E0 |
| RV-DMG-T10 | | PV temporário: B com 5 PV temporários (fonte única); dano 7. | 5 absorvem, 2 passam: temp **0**, PV 60 → **58**. | pendente | pendente | E0 |
| RV-DMG-T11 | ★ | Ferimento do atacante: A com PV 30/60 (Machucado); d3 = 2; d8 = 4. | 4 + 3 − 2 = **5**. Com A Ferido (PV 18/60) e d4 = 3: 4 + 3 − 3 = **4**. Com A Ferido Gravemente (PV 6/60) e d6 = 5: 4 + 3 − 5 = **2**. | pendente | pendente | E0 |
| RV-DMG-T12 | ★ | Ferimento do alvo: B com PV 30/60 (Machucado), d4 = 3; depois B com PV 18/60 (Ferido), d4 = 3 e d8 = 5. | Machucado: 7 + 3 = **10**. Ferido: 7 + 3 + 5 = **15** (+1d4 e +1d8). PV de B muda conforme o ponto de partida (anotar). | pendente | pendente | E0 |
| RV-DMG-T13 | ★ | Dano maciço: B com 100/100 PV, Con 14. Item de teste dá +54 de dano fixo. d8 = 4. | Limiar = 50 + 14 = **64**. 4 + 3 + 54 = 61 < 64 → **sem teste**. Com +57: 4 + 3 + 57 = **64** → teste de Fortitude **CD 13 + ⌊64/4⌋ = 29**; falha = morte. | pendente | pendente | E0 |
| RV-DMG-T14 | | Dano maciço com PV temporário: mesmo golpe de 64, B com 20 PV temporários. | Dano total 64; só 44 entram em PV real. Código atual: 44 < 64 → **sem teste**. Livro fala «dano total» → conferir o que o Mestre decide (ver ACH-503). | pendente | pendente | E0 |
| RV-DMG-T15 | | Dano maciço em criatura Grande (limiar 60 + Con) e Imensa (imune). | Grande Con 14: **74**. Imensa: nunca testa, mesmo com 200 de dano. | pendente | pendente | E0 |
| RV-DMG-T16 | | Criatura Grande/Enorme usa espada longa 1d8 (tabela p.343): d6 = 4. | Grande: 1d8 → **2d6** = 8 (+ Força). Enorme: **3d6** = 12 (+ Força). Imenso 4d6 = 16, Colossal 6d6 = 24. Código atual dá 2d6 para Enorme também (ACH-501). | pendente | pendente | E0 |
| RV-DMG-T17 | | Arma de duas mãos com Força 17 (mod +3): `str15`. | ⌊3 × 1,5⌋ = ⌊4,5⌋ = **4**. Montante 2d6 (d6 = 4): 8 + 4 = **12**. | pendente | pendente | E0 |
| RV-DMG-T18 | | Tabela de crítico Cortante, linha 8: crítico confirmado, rolar a tabela **antes** de aplicar o dano; d10 = 5 nos dois dados. | +2d10 = **10** + 11 (crítico ×2) = **21**; PV 60 → **39**; B fica Sangrando (−1 PV no início do turno de B). Se o Dano for clicado antes da tabela: cartão avisa «extra tardio» (ver ACH-504). | pendente | pendente | E0 |
| RV-DMG-T19 | | Linha 12 (maximizado): arma 1d8. | Dados no máximo: 8 + 3 = **11** (e Sangrando). Se for crítico, perguntar ao Mestre se o ×2 vale (ver ACH-505). | pendente | pendente | E0 |
| RV-DMG-T20 | | Trauma II no atacante: dano −1d8 (d8 = 5). | 4 + 3 − 5 = **2**. Trauma III com 2d12 = 9: 4 + 3 − 9 = −2 → **0** (piso 0). | pendente | pendente | E0 |
| RV-DMG-T21 | | Dano de magia em área com «metade» (escolher magia de dano do compêndio; anotar nome e dados). | Se o total rolado é 25: falha = **25**; sucesso = ⌊25 / 2⌋ = **12**. | pendente | pendente | E0 |
| RV-DMG-T22 | | Dano em objeto: item com dureza 5, PV 20; golpe de 11, depois golpe de 4. | 11 − 5 = **6** → PV 14. 4 − 5 < 0 → **0** (nada). Em 0 PV: aviso «destruído» (o item não é apagado). | pendente | pendente | E0 |
| RV-DMG-T23 | | Golpe desarmado de A (sem arma). d6 = 4. | 4 + 3 = **7**, tipo **concussivo**, sem ameaça e sem ataque de oportunidade a ser dado (ver 04). | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Crítico dobra também a Força e os bônus fixos | T02: PV de B cai 14 em vez de 11 | Corrigir o plano de rolagem (`damage.ts` plan) para multiplicar só o dado da arma | P0 |
| Brutal soma modificador ao dado extra ou junto com crítico | T04: 11, não 14 | Ajustar `brutalDice` | P1 |
| RD zerando o dano (sem mínimo 1) | T06: com dano 3 o PV não pode ficar igual | Manter `rdMinimumApplied` | P1 |
| RD aplicada a dano de elemento | RD 5/− contra fogo 7: deve dar 7 | Aplicar RD só a físico | P1 |
| Ordem das mitigações trocada (RD antes de vulnerabilidade) | T09: 9, não 4 | Respeitar DAMAGE-SEQUENCE | P1 |
| Dano maciço lido com modificador de Con em vez do valor (14, não +2) | T13: limiar deve ser 64, não 52 | Confirmar a leitura do livro com Lucas (RV-DMG-24) | P1 |
| Dano maciço dispara várias vezes ou em ataques múltiplos | Ataque total com 2 golpes de 40 | Testar só o golpe único | P2 |
| Dano maciço aplicado a criatura Imensa/Colossal | T15 | Manter `SIZE_BASE` nulo | P2 |
| Dano por tamanho Enorme+ usa a coluna «G» | T16: Enorme com 2d6 em vez de 3d6 | Transcrever a tabela da p.343 para o código | P1 |
| Ferimento do atacante reduzindo o dano abaixo de 0 no cartão (valor negativo) | T20 | Manter piso 0 | P2 |
| Ferimento do alvo adicionando só o dado maior (ignorar o cumulativo +1d4) | T12: soma deve ser 8 no Ferido | Conferir `RECEIVED_EXTRA` | P1 |
| PV temporário consumido na ordem errada | Alvo com 2 fontes de PV temporário (3 e 8); dano 5 | Consumir primeiro a menor | P2 |
| Dano em área com «metade» arredondando para cima | T21: 13 em vez de 12 | Usar `floor` | P2 |
| Dano cai em PV de outro alvo por conta de alvo errado selecionado | Ver na cartão o nome do alvo | Conferir seleção antes de clicar «Dano» | P1 |
| Jogador clica «Dano» duas vezes e aplica duas vezes | PV cai o dobro | Usar o ledger idempotente (`combat-runtime.ts:326`) | P0 |
| Efeito extra de crítico (+2d10) perdido porque o dano já foi aplicado | T18 com ordem invertida | Exigir a tabela antes do botão Dano ou somar depois | P3 |

## 5. Melhorias sugeridas
- Transcrever a tabela «Progressão de Dano conforme o Tamanho» (p.343) como dados e usar nas armas e armas naturais; hoje só Grande está correto.
- Travar o botão «Dano» até a tabela de crítico ser rolada (ou somar o extra tardio automaticamente) — o livro manda rolar antes.
- Mostrar no cartão a conta passo a passo (dados, Força, extras, mitigações) para o jogador conferir.
- Decidir com Lucas: Con do dano maciço (valor 14 ou modificador +2), quanto conta do dano (total ou só PV real), várias RD, e o que «não letal» faz.
- Criar o efeito do «dano não letal» do golpe desarmado (por exemplo, PV não passa de 0) se Lucas quiser.
- Automatizar dureza e PV de objetos no ataque a item específico e dano ≥ 10× PV (p.355).

## 6. Status e achados
Auditoria só de leitura (E1); nenhum teste foi rodado no Foundry. 35 regras: 25 CONFERE, 2 DIVERGE, 3 NÃO AUTOMATIZADO, 5 AMBÍGUO. Achados:
- **ACH-501 (P1)** Dano por tamanho Enorme/Imenso/Colossal usa a coluna «G» da tabela de armas; o livro tem progressão própria (p.343). Armas naturais e golpe desarmado de criaturas maiores também não têm a tabela (RV-DMG-09/10).
- **ACH-502 (P3)** Algumas armas da tabela divergem da progressão genérica da p.343 (ex.: Pistola de Pólvora 1d10→2d10 contra 2d8, Devastadora 1d12→2d12 contra 3d6, Espada Bastarda 1d10→2d6 contra 2d8, Chakram 1d8→1d10 contra 2d6); vêm da tabela de armas do livro — Lucas decide qual vale.
- **ACH-503 (P2)** Dano maciço: o código conta só o que entra em PV real (depois do PV temporário); o livro diz «dano total» (RV-DMG-25). Também o valor de Con é a pontuação (14 → limiar 64) — confirmar.
- **ACH-504 (P3)** Efeito de dano da tabela de crítico rolada depois do botão Dano vira «extra tardio»; o livro manda rolar antes (RV-DMG-29).
- **ACH-505 (P3)** «Dano maximizado» da tabela e crítico: o livro não diz se o ×2 vale em cima do máximo.
- **ACH-506 (P3)** Dano em objeto: faltam a regra de 10× PV para área/digestão/lava e a de «metade dos PV, metade do benefício» (RV-DMG-32/33).
- **ACH-507 (P3)** «Dano não letal» do golpe desarmado só existe em texto; sem efeito mecânico (RV-DMG-12).
- **ACH-508 (P3)** Mais de uma RD: vale a maior (ADR-085); o livro não decide.
