# 04 — Ataque e acerto

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Cobre: jogada de ataque (d20 + BBA + atributo + bônus), acerto contra a CA e a CA de toque, 1 e 20 naturais, ameaça de crítico por arma, confirmação, ataque brutal, ataque total/múltiplo/investida, duas armas, ataque à distância (margem de alcance), alcance, flanquear, cobertura, desprevenido/indefeso, ataque de oportunidade, tabelas de crítico e de erro crítico (só a parte «rolar»; o efeito de dano delas está em [05](05-dano.md)).
Fica de fora: dano e multiplicador ([05](05-dano.md)); numéricos de cada condição ([09](09-efeitos-e-condicoes.md)); ações, posturas e morrendo ([12](12-combate.md)); ordem de iniciativa e teleporte (classe F).

**Numeração de páginas:** uso a página impressa no rodapé do livro (a mesma que o código e as ADRs citam). O sumário do livro e o PDF estão uns 3 números adiante (ex.: «Efeitos de dano críticos» aparece no sumário em 367, impressa 364).

**Ficha-teste usada nos cálculos** (criar em branco no mundo de teste, nada de campanha):
- **Atacante A:** Guerreiro, tamanho Médio, BBA +5, Força 16 (mod +3), Destreza 14 (mod +2), Constituição 14, PV 60. Espada longa 1d8 (ameaça 19–20, ×2), sem bônus mágico, sem talentos.
- **Alvo B:** CA 22 (ajustar com bônus de item se preciso), PV 60, Con 14, Médio.
- Dados **fixos** (o Mestre usa o campo de dado fixo/`/r 1d20=15` ou a macro de teste; no Foundry real o teste só vale se o dado rolado aparecer no cartão).
- Bônus de ataque base de A = 5 + 3 = **+8**.

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-ATK-01 | Ataque = 1d20 + bônus (BBA + modificador do atributo + bônus de arma/regras). | 342, 14 | A | `engine/combat/sheet-data.ts:76-128` (buildAttacker), `engine/combat/attack.ts:72` | CONFERE |
| RV-ATK-02 | Total igual ou maior que a CA acerta. | 342 | A | `engine/combat/attack.ts:72-91` | CONFERE |
| RV-ATK-03 | 1 natural sempre erra, mesmo com total alto. | 342 | A | `attack.ts:72-91` | CONFERE |
| RV-ATK-04 | 20 natural sempre acerta (mesmo contra CA impossível) e é ameaça. | 342 | A | `attack.ts:72-91` | CONFERE |
| RV-ATK-05 | Ameaça de crítico = d20 natural na faixa da arma (ex.: 19–20); precisa **acertar**. | 342, 353 | A | `attack.ts:72-91` (threat = acerto e natural ≥ critMin); `sheet-data.ts` (critMin − regras) | CONFERE |
| RV-ATK-06 | Confirmação = nova jogada de ataque contra a mesma CA; só então é crítico. | 342 | A | `attack.ts:99-110`, `engine/combat/pipeline.ts:39-67`, `foundry/combat-runtime.ts:258` | CONFERE |
| RV-ATK-07 | Na confirmação, 1 natural falha e 20 natural confirma (leitura aplicada, decisão de Lucas; o livro só diz «jogar de novo»). | 342 | [?] | `attack.ts:99-110` | AMBÍGUO |
| RV-ATK-08 | Crítico confirmado impõe Trauma (sobe um nível por crítico, ADR-083). | 342, 373 | A | `foundry/critical-tables.ts:118-122`, `foundry/combat-runtime.ts:258` | CONFERE |
| RV-ATK-09 | Ataque brutal: ataque que acerta numa faixa 2 números abaixo da ameaça (19–20 → 17–18) e não é crítico dá +1 dado puro da arma, sem modificadores. | 353 | A | `attack.ts:72-91` (brutalDepth), `pipeline.ts:39-67` | CONFERE |
| RV-ATK-10 | Crítico Aprimorado desce a ameaça (19→18) e a faixa brutal acompanha (16–17). Ataque Brutal Aprimorado aumenta a faixa em 3 categorias. | 353 | A | `sheet-data.ts` (critShift/ brutalDepth) | CONFERE |
| RV-ATK-11 | Investida: ação total, ≥ 3 m em linha reta, +2 moral no ataque, −2 CA até o próximo turno, brutal automático se não for crítico, fator de crítico +1 categoria (×2→×3). | 354 | A | `engine/combat/actions.ts:44-67`, `pipeline.ts` (charge) | CONFERE |
| RV-ATK-12 | Ataque total (ação total) sofre −3 CA até o próximo turno. | 346 | A | `actions.ts:44-67` (acPenalty) | CONFERE |
| RV-ATK-13 | Ataques múltiplos de formas/armas acumulam −5; Ataque Extra não impõe penalidade. | 17 | A | `actions.ts:44-67` | CONFERE |
| RV-ATK-14 | Duas armas: sem talento −8, Combater com Duas Armas −6, Maior −5 (com Ataque Extra a mesma penalidade em todos). | 363 | A | `actions.ts:34`, `actions.ts:59` | CONFERE |
| RV-ATK-15 | Força no ataque corpo a corpo; Destreza no ataque à distância e toque à distância. | 5–6, 14 | A | `sheet-data.ts:76-128` (attackAbility) | CONFERE |
| RV-ATK-16 | Vantagem e desvantagem: 2d20 maior/menor; se há as duas, cancelam. | 4 | A | `attack.ts:35` (rollMode), ADR-039 | CONFERE |
| RV-ATK-17 | Ferimentos mudam o ataque: Machucado −1, Ferido −2, Ferido Gravemente −3. | 10 | A | `data/item-automation.ts:191-283` (efeitos das condições), `foundry/vitals.ts:161-181` | CONFERE |
| RV-ATK-18 | CA = 10 + armadura + escudo + Des + tamanho + deflexão + natural + sorte; só bônus de sorte acumula, os demais valem o maior. O ataque lê a CA da ficha. | 11 | A | `sheet-data.ts:76-128` (buildTarget; o cálculo da CA em si é da ficha) | CONFERE (uso) |
| RV-ATK-19 | Ataque de toque usa CA de toque = 10 + Des + tamanho + deflexão + sorte (sem armadura/escudo/natural). | 14 | P | `sheet-data.ts` (defense sempre «normal»); magias de toque tratam à parte | NÃO AUTOMATIZADO (no fluxo de arma) |
| RV-ATK-20 | Ataque à distância além da margem de alcance: −4 e desvantagem. | 342 | A | não encontrado (sem referência a incrementos em `combat-runtime.ts`) | NÃO AUTOMATIZADO |
| RV-ATK-21 | Arma à distância contra oponente a 1,5 m: −4 e provoca; arma de haste a 1,5 m: desvantagem e provoca. | 344–345 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-ATK-22 | Alcance por tamanho da criatura/arma e área ameaçada (quadrados adjacentes; haste 3 m etc.). | 344 | [?] | `engine/combat/opportunity.ts:30` (reachCells ≤ 9 m, pelo texto de alcance da arma) | AMBÍGUO (não li a regra de alcance por tamanho; o código só usa o texto da arma) |
| RV-ATK-23 | Flanquear: +2 moral para ambos os atacantes em quadrados opostos do alvo. | 354–355 | A | `opportunity.ts:22` (isFlanking), `foundry/combat-runtime.ts:172` (−2 na defesa só corpo a corpo) | CONFERE |
| RV-ATK-24 | Flanquear à distância (o livro não restringe a corpo a corpo). | 354–355 | [?] | `combat-runtime.ts:172` (só corpo a corpo) | AMBÍGUO |
| RV-ATK-25 | Cobertura leve +2 CA, média +6, total = não se pode acertar. | 355 | A | `condition-rules.ts:77` («Cobertura Total» noHit), efeitos de Cobertura em `item-automation.ts` | CONFERE |
| RV-ATK-26 | Desprevenido/Surpreso perde Des na CA; surpreso não age na 1ª rodada e não usa ação rápida. | 344 | P | `condition-rules.ts:62` (loseDex, noQuick) | CONFERE (CA); não impõe «não age» |
| RV-ATK-27 | Indefeso: corpo a corpo acerta sem jogar; à distância +10 sorte; perde Des, −9 Reflexo, −4 Vontade, d20 com desvantagem. | 347, 373 | A | `condition-rules.ts:79` (só autoHit + skip), `condition-rules.ts:111-122` | DIVERGE |
| RV-ATK-28 | Ataque de oportunidade: 1 por rodada; sair da área sem Desengajar provoca; conjurar/beber poção/manobras provocam. | 344–345 | P | `foundry/opportunity.ts:15-68,89-99` (aviso por sussurro, não faz o ataque); `engine/combat/opportunity.ts` (PROVOKING) | NÃO AUTOMATIZADO (só aviso, ADR-081) |
| RV-ATK-29 | Caído: −4 CA, −8 Reflexo; corpo a corpo contra ele +4 moral e vantagem; à distância −4. | 359–361, 373 | A | `condition-rules.ts:41` (vsMelee adv +4), numéricos em `item-automation.ts` | CONFERE (corpo a corpo); à distância NÃO AUTOMATIZADO |
| RV-ATK-30 | Cego: −12 no ataque e desvantagem; agressores +6 e vantagem. Surdo: −2; contra ele +1. | 359, 372 | A | `condition-rules.ts:42-43` | CONFERE |
| RV-ATK-31 | Bônus morais contra o alvo (Cego +6, Caído +4, Surdo +1, flanco +2) – só sorte e circunstância acumulam; outros tipos valem o maior (ADR-039 item 7). | 11, ADR-039 | [?] | `condition-rules.ts:111-122` (`bonus += part.bonus`: soma todos) | DIVERGE |
| RV-ATK-32 | Perdendo CA: a partir do 3º oponente adjacente, −1 CA por oponente a mais. | 356 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-ATK-33 | Defesa Total (+4 sorte CA, ação padrão), Lutar na Defensiva (+1 sorte CA, −1 ataque), Lutar na Ofensiva (+1 sorte ataque e dano, −1 CA). | 361 | A | `engine/combat/stances.ts:20`, `foundry/stances.ts` | CONFERE |
| RV-ATK-34 | Golpe de Misericórdia (ação total, crítico automático, Fortitude CD 10 + dano). | 347 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-ATK-35 | Atacar item específico do corpo (CA + Reflexo + ajuste por parte do corpo) e Desarmar/Fintar/Derrubar/Encontrão/Estourada/Agarrar. | 354–356 | P | só `engine/combat/grapple.ts`, `foundry/object-adjust.ts` (não é ataque a item); PENDENCIAS.md linha 696 | NÃO AUTOMATIZADO |
| RV-ATK-36 | Tabela de crítico Cortante (d20, 20 linhas) transcrita igual à imagem da p.364; efeitos «+2d10», «maximizado» e «+3d10» viram dano extra. | 364 | P | `data/crit-tables.ts:18-38`, `foundry/critical-tables.ts:100-116` | CONFERE (cortante) |
| RV-ATK-37 | Demais tabelas de crítico (perfurante, concussivo, fogo, necrótico, ácido, sônico, energia, veneno, radiante, frio, eletricidade). | 365–366 | [?] | `data/crit-tables.ts:40-166` | AMBÍGUO (só existem em imagem; não conferi linha a linha) |
| RV-ATK-38 | Erro crítico (1 natural): tabela por tipo de arma; clava d20, arcos d10, mangual d10, natural cortante d6; «Nascido com a Sorte» é imune. | 367–368 | P | `data/crit-tables.ts:168-290`, `foundry/critical-tables.ts:125-138` | CONFERE (clava, arcos, natural cortante vistos); demais AMBÍGUO |
| RV-ATK-39 | Golpe desarmado: 1d6 + Força concussivo; só ameaça com o talento (ou Monge). | talento Golpe Desarmado | A | `engine/combat/unarmed.ts`, `foundry/unarmed.ts` | CONFERE |
| RV-ATK-40 | Rolagem de ataque gera cartão com botões de ataque→confirmar→dano; sem alvo = só rolagens; dono do token rola (ADR-041). | ADR-041 | A | `foundry/combat-runtime.ts:133,172,226,244` | CONFERE |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Convenção: «Atacante A» e «Alvo B» da seção 1. Ataque total de A = d20 + 8. Registrar o que aparece no cartão e o PV antes/depois.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-ATK-T01 | ★ | A ataca B (CA 22) com d20 = 15. | 15 + 5 (BBA) + 3 (For) = **23**; 23 ≥ 22 → **acerta**. Com CA 24 do alvo → erra (23 < 24). Com CA 23 → acerta (igual acerta). | pendente | pendente | E0 |
| RV-ATK-T02 | ★ | A ataca B com d20 = 1 e CA 5 (muito baixa). | 1 + 8 = 9 ≥ 5, mas **1 natural erra sempre** → erro; cartão oferece «Rolar erro crítico». Nenhum botão de dano. | pendente | pendente | E0 |
| RV-ATK-T03 | ★ | A ataca B com d20 = 20 e CA 40. | 20 + 8 = 28 < 40, mas **20 natural acerta sempre** e é ameaça → cartão pede confirmação. | pendente | pendente | E0 |
| RV-ATK-T04 | ★ | Ameaça por faixa: A (espada longa 19–20) rola 19, depois 18, depois 17, depois 16 contra CA 22. | d20=19: 27 ≥ 22 acerta e **ameaça** (confirmar). d20=18: 26 acerta, **brutal** (faixa 17–18), não é ameaça. d20=17: 25 acerta, **brutal**. d20=16: 24 acerta **comum** (sem brutal). | pendente | pendente | E0 |
| RV-ATK-T05 | ★ | Brutal exige acerto: A rola 17 contra CA 30. | 17 + 8 = 25 < 30 → **erra**, sem brutal e sem botão de dano. | pendente | pendente | E0 |
| RV-ATK-T06 | ★ | Confirmação: após ameaça (d20=19), confirmar com d20=10, depois repetir com d20=14 e CA 22; depois com d20=1 e com d20=20 (CA 40). | d20=10: 18 < 22 → **não confirma** (dano normal, sem Trauma). d20=14: 22 ≥ 22 → **confirma**. d20=1: falha mesmo se total alto. d20=20 (CA 40): confirma. | pendente | pendente | E0 |
| RV-ATK-T07 | ★ | Crítico confirmado em B: ver ficha de B antes e depois. | B ganha **Trauma I** automaticamente (primeiro crítico); segundo crítico confirmado → **Trauma II** (soma ao I); cartão ganha «Rolar tabela de crítico». | pendente | pendente | E0 |
| RV-ATK-T08 | | Crítico Aprimorado (critMin 18): A com o talento rola 18 e 16 e 15. | 18 → ameaça (acerta se total ≥ CA); faixa brutal passa a 16–17: d20=16 e 17 brutal; d20=15 acerto comum (23 ≥ 22). | pendente | pendente | E0 |
| RV-ATK-T09 | ★ | Investida: A move ≥ 3 m em linha reta e usa Investida com d20=12 contra CA 22. | 12 + 8 + **2 moral** = **22** ≥ 22 → acerta; como não é crítico, o dano ganha **brutal automático** (+1d8 puro); CA de A cai **−2** até o próximo turno. | pendente | pendente | E0 |
| RV-ATK-T10 | | Investida em crítico: d20=19, confirma. | Multiplicador passa de ×2 para **×3** (ver RV-DMG-T03). | pendente | pendente | E0 |
| RV-ATK-T11 | ★ | Ataque total com Ataque Extra (2 ataques) com d20=15 nos dois. | Os dois: 15 + 8 = **23**, **sem** penalidade; CA de A −3 até o próximo turno. | pendente | pendente | E0 |
| RV-ATK-T12 | | Duas armas: A com duas espadas curtas, d20 = 15 em todos. Sem talento, depois com «Combater com Duas Armas», depois «Maior». | Sem talento: 15 + 8 − 8 = **15**. Com talento: 15 + 8 − 6 = **17**. Maior: 15 + 8 − 5 = **18**. Cada mão faz 1 ataque (2 no total, mais Ataque Extra). | pendente | pendente | E0 |
| RV-ATK-T13 | | Flanquear: A e aliado em quadrados opostos de B. d20 = 12 contra CA 22. | 12 + 8 + 2 moral = **22** ≥ 22 → acerta. Sem flanco: 20 < 22 → erra. | pendente | pendente | E0 |
| RV-ATK-T14 | | Cobertura: B atrás de cobertura leve e depois média; A rola d20 = 16 (total 24). | Leve: CA 22 + 2 = 24 → 24 ≥ 24 acerta. Média: CA 22 + 6 = 28 → erra. Total: não pode ser atacado (código marca impossível). | pendente | pendente | E0 |
| RV-ATK-T15 | ★ | Alvo B com Caído, A ataca corpo a corpo com d20 = 10 (em seguida à distância). | Corpo a corpo: vantagem (2d20, fixos 10 e 15 → usa 15), +4 moral: 15 + 8 + 4 = **27** ≥ 22. À distância: livro dá −4 (conferir se o sistema aplica; esperado hoje: **não aplica**, ver ACH). | pendente | pendente | E0 |
| RV-ATK-T16 | ★ | Alvo B Indefeso/Inconsciente. A ataca corpo a corpo e à distância. | Livro: corpo a corpo acerta sem jogar; à distância +10 sorte; B perde Des na CA (−2), −9 Reflexo, −4 Vontade e desvantagem em d20. O sistema deve mostrar acerto automático; conferir se ele aplica os outros números (esperado hoje: **não**, ACH-401). | pendente | pendente | E0 |
| RV-ATK-T17 | | Ferimento do atacante: A com PV 30/60 (Machucado), 18/60 (Ferido) e 6/60 (Ferido Gravemente). d20 = 15. | Machucado: 15 + 8 − 1 = **22**. Ferido: 15 + 8 − 2 = **21**. Ferido Gravemente: 15 + 8 − 3 = **20**. | pendente | pendente | E0 |
| RV-ATK-T18 | ★ | Erro crítico: A (Clava) rola 1 natural, aperta «Rolar erro crítico» e depois força a linha 7 da tabela d20. | Linha 7 (clava): Trauma II automaticamente em **A** (não no alvo). Com o talento «Nascido com a Sorte»: cartão diz que é imune e nada acontece. | pendente | pendente | E0 |
| RV-ATK-T19 | | Alcance (não automatizado): A usa arco curto contra alvo além da margem de alcance, d20 = 15. | Livro: −4 e desvantagem. Se desvantagem (2d20 menor, fixos 15 e 8 → 8): 8 + 8 − 4 = **12**. Sistema hoje deve mostrar 23 (sem aplicar). Registrar como divergência confirmada. | pendente | pendente | E0 |
| RV-ATK-T20 | | Perdendo CA (não automatizado): A (CA 22) cercado por 3 oponentes adjacentes. | Livro: 3º oponente → −1 CA = **21**; 4º → 20. Sistema hoje: CA continua 22. | pendente | pendente | E0 |
| RV-ATK-T21 | | Ataque de oportunidade: A sai de um quadrado adjacente a B sem Desengajar (B ameaça). | Livro: B pode atacar A (1 por rodada). Sistema: sussurro de aviso ao dono de B; **nenhum ataque é feito sozinho**. Com B Atordoado/Paralisado/Caído: sem aviso (não ameaça). | pendente | pendente | E0 |
| RV-ATK-T22 | | Defesa Total e Lutar na Defensiva. | Defesa Total: CA 22 → **26** (+4 sorte) até o início do próximo turno do atacante; Lutar na Defensiva: CA 23, ataque 15 + 8 − 1 = **22**, deslocamento −1,5 m. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Acerto calculado como `>` em vez de `≥` (CA igual deveria acertar) | T01 com CA 23: deve acertar | Conferir comparação em `attack.ts:72-91` | P1 |
| 20 natural não acerta contra CA muito alta, ou 1 natural acerta com total alto | T02 e T03 | Corrigir ordem das verificações naturais | P0 |
| Ameaça sem exigir acerto (d20 = 19 contra CA alta marca crítico) | Ataque com d20 = 19 contra CA 40: não pode haver botão de confirmação | Exigir `hit` antes de `threat` | P1 |
| Faixa brutal errada depois de Crítico Aprimorado (continua 17–18) | T08 | Recalcular brutalDepth a partir do critMin final | P2 |
| Brutal junto com crítico (somando +1 dado onde não deveria) | T04 com d20 = 19 confirmado: dano só crítico | Garantir `brutal = !critical` | P1 |
| Investida sem +2 moral, sem −2 CA ou sem brutal automático | T09: total 22 e CA do atacante | Revisar `actions.ts` e `pipeline.ts` | P1 |
| Penalidade de duas armas errada para o talento (−8 em vez de −6) | T12 | Revisar mapa `TWO_WEAPON` e a leitura do talento | P1 |
| Bônus morais contra o alvo somando (Cego +6, Caído +4, flanco +2 = +12) | Alvo Cego e Caído ao mesmo tempo: cartão lista as duas notas e subtrai da CA | Decidir com Lucas: só o maior (ADR-039 item 7) | P2 |
| Jogador não consegue atacar sem token de alvo / dono errado rola | Jogador sem alvo selecionado; ataque em token que não é dele | Ver ADR-041: sem alvo = só rolagens | P2 |
| Cartão de ataque duplicado ao clicar duas vezes (duas confirmações, dois Traumas) | Clicar rápido em «Confirmar» | Usar a trava `critDone` e idempotência do ledger | P1 |
| Trauma aplicado ao atacante em vez do alvo | T07: conferir qual ficha mudou | Revisar `critical-tables.ts:118` | P1 |
| Erro crítico aplicado ao alvo em vez do atacante | T18 | Revisar `rollFumbleTable` (payload ao atacante) | P1 |
| Alcance à distância ignorado e o jogador acha que o sistema bloqueia | T19 | Documentar para o Mestre aplicar na mão ou automatizar | P2 |
| Flanquear contado também em ataques à distância ou ignorando tamanho/posição | Posicionar aliados fora de quadrados opostos | Revisar `isFlanking` (segmento ≤ 0,5 do centro) | P2 |
| Cartão de ataque mostra bônus diferente da ficha (bônus de arma duplicado) | Comparar cartão com a ficha em A | Revisar `buildAttacker` | P1 |

## 5. Melhorias sugeridas
- Automatizar a margem de alcance (−4 e desvantagem) e o ataque à distância contra adjacente (RV-ATK-20/21) a partir da distância token a token; hoje fica tudo na mão do Mestre.
- Automatizar «Perdendo CA» (RV-ATK-32) contando oponentes adjacentes na cena.
- Dar à Indefeso/Inconsciente os números completos do livro (−9 Reflexo, −4 Vontade, perde Des, desvantagem, +10 sorte à distância, ACH-401).
- Decidir a regra de bônus moral contra o alvo (soma ou maior) e registrar em ADR; hoje o código soma.
- Mostrar no cartão a nota «tipo do bônus» (moral/sorte/circunstância) para o Mestre auditar.
- Transcrever as demais tabelas de crítico/erro crítico direto do texto e conferir as imagens p.365–368 lado a lado numa sessão de revisão visual.
- (Proposta, depende de Lucas) Botão simples «Ataque de oportunidade» que já preenche o cartão contra o provocador.

## 6. Status e achados
Auditoria só de leitura (E1): nenhum teste foi rodado no Foundry. 40 regras listadas: 27 CONFERE, 2 DIVERGE, 7 NÃO AUTOMATIZADO, 4 AMBÍGUO. Achados:
- **ACH-401 (P1)** Indefeso/Inconsciente (e Morrendo, que o traz) só dá acerto automático e perde o turno; faltam −9 Reflexo, −4 Vontade, desvantagem, perda total de Des e o +10 sorte à distância (RV-ATK-27).
- **ACH-402 (P2)** Bônus morais contra o alvo somam em `condition-rules.ts:111-122`; ADR-039 diz que só sorte e circunstância acumulam (RV-ATK-31).
- **ACH-403 (P2)** Penalidade de alcance à distância e arma à distância/haste a 1,5 m não existem no código (RV-ATK-20/21).
- **ACH-404 (P2)** «Perdendo CA» (3º oponente adjacente em diante) não existe (RV-ATK-32).
- **ACH-405 (P2)** Caído à distância (−4) não é aplicado; só o corpo a corpo (RV-ATK-29).
- **ACH-406 (P3)** Golpe de Misericórdia, Fintar, Derrubar, Encontrão, Estourada, Desarmar e ataque a item específico não existem como ações (RV-ATK-34/35).
- **ACH-407 (P3)** Ataque de oportunidade só avisa; nenhum ataque é feito sozinho (decisão ADR-081, listada só para o teste).
- **ACH-408 (P3)** Tabelas de crítico p.365–366 e erro crítico (exceto clava, arcos e natural cortante) não conferidas contra a imagem.
- **ACH-409 (P3)** Alcance por tamanho (RV-ATK-22) e flanquear à distância (RV-ATK-24) dependem de decisão de Lucas.
