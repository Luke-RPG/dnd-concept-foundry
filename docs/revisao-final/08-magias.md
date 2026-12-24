# 08 — Magias

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

> **Honestidade do método.** Esta passada foi só leitura (livros em texto, código, patches de dados, relatórios de bateria antigos). **Nada foi rodado no Foundry nesta revisão**: toda linha abaixo é **E0 ou E1**, salvo quando eu cito o relatório `docs/bateria/PROGRESSO.md` (aí é «informado por doc», E3 relatado por outra sessão, não conferido por mim). A exportação do mundo (`world-items.json`) é parcial: cada magia só traz `tradition, school, circle, areaShape, save, attack, durationKind` (sem dados, metros, RM, alcance). Por isso o «dado do sistema» da amostra vem de: `content/patches/magias-area-dano.json` (93 magias), `magias-efeitos-secundarios.json`, `magias-subtipos.json`, `SPELL_RULES` (`engine/spells/spell-rules.ts`), `SPELL_FX_TABLE` (`data/spell-fx-table.ts`) e da heurística `extract.ts` (que rodei em Node sobre o texto de cada magia). **O mundo real pode ter ajustes manuais do Mestre que não aparecem aqui**: onde digo «sistema não tem», leia «não achei no Git; conferir no Foundry». Sem texto copiado do livro: só números, nomes e páginas (ADR-087).

## 1. Escopo
Cobre **como uma magia vira automação** (mapa abaixo), as regras gerais de conjuração do Livro do Jogador Cap. IX (p.380–386) e as relacionadas (p.5–10, 179, 276, 358–359), e uma **amostra de 60 magias** (15 de cada livro). Fica de fora: acerto/dano genérico ([04](04-ataque-e-acerto.md), [05](05-dano.md)); numéricos das condições ([09](09-efeitos-e-condicoes.md)); descanso e recarga de espaços (área de descanso e recursos); **teleporte (ex.: Guardião Solar), ordem de iniciativa e crafting** (F).

Páginas: numeração impressa no rodapé. Livro do Jogador = «LJ»; Livros de Magias = «Arc.» (arcanas), «Div.» (divinas), «Silv.» (silvestres), «Som.» (sombrias).

### 1.1 Mapa — como uma magia vira automação
| Etapa | Onde é decidido | Arquivo (E1) |
|---|---|---|
| Dados da magia (campos) | item `spell` do mundo: círculo, escola, tradição, tempo, V/S/M, alcance, **forma e metros da área**, duração (`kind/value/perLevel/secret`), **ataque** (nenhum/toque/toque à distância), **teste** (nenhum/Fort/Ref/Von) + **efeito do sucesso** (anula/metade/especial), **RM sim/não** (`spellResistance`), `areaTurn` (reaplica no início do turno), 2º teste (`secondSave/Condition/Rounds/NeedsFail`), **dano** (`count, sides, perLevel, fromLevel, cap, flat, flatPerLevel, flatCap, flatAttr, type, category, requireTag`) + até 4 `damageExtra`, `specialistDc`, `specialistDamage` | `engine/spells/spell-data.ts` (`validateSpell`) |
| Preenchimento semi-automático do texto | heurística «AUT-6» lê o texto e sugere ataque/teste/área/dano; o Mestre confirma | `engine/spells/extract.ts` |
| **CD** | `10 + círculo do espaço + mod. do atributo-chave + bônus` (+ especialista da magia + efeitos ativos) | `engine/spells/cast.ts:21`; `foundry/spell-runtime.ts:268` |
| **Espaços** por nível, por atributo (ADR-079), usados, 1 concentração por vez | tabela da classe; fórmula `floor((mod−círculo)/4)+1`; Conjuração Livre | `cast.ts:15`; `engine/spells/ability-slots.ts`; `state.ts`; `slot-ops.ts` |
| **Preparo** (Mago, Clérigo…) / conhecidas | grimório e lista preparada por ficha | `engine/spells/prepared.ts`; `foundry/spell-prep.ts` |
| **Nível de conjurador** | escolhe entre o mínimo da magia (na classe) e o nível atual | `cast.ts:17-25` |
| Falhas: armadura, ferimento, condição, **defensiva**, provocação | % d100 + testes de Concentração antes de gastar o espaço | `spell-runtime.ts:209,229,246-255`; `engine/conditions/condition-rules.ts:43-70` |
| **Alvos de área** | quadrados do mapa: explosão, emanação, dispersão, cone, linha; token grande entra se tocar; altura | `engine/area/squares.ts`; `spell-runtime.ts:792-852` (`placeArea`); `area-overlay.ts` |
| **Dano por alvo** | dados no nível de conjurador (`damageDiceAt`), + mod. + fixos; salvaguarda por alvo; «metade»; evasão; RM; crítico só dos dados | `cast.ts:31-52`; `spell-damage.ts`; `spell-runtime.ts:343-461` |
| **Salvaguarda e RM** | `saveSucceeds` (1 falha, 20 passa); `beatsSpellResistance` (d20 + NC ≥ RM) | `cast.ts:51,65`; `spell-runtime.ts:388-390` |
| **Duração e término** | rodadas = 6 s, minutos = 60 s, horas = 3600 s no **relógio do mundo**; o hook `updateWorldTime` expira efeitos, áreas e invocações; «concentração», «instantânea», «permanente», «especial» = sem relógio | `spell-damage.ts` (`durationSeconds`); `spell-runtime.ts` (`activateSpells`) |
| **Efeitos que mudam a ficha** | linguagem de efeitos (`SPELL_FX_TABLE`, 275 linhas: `ca +4 armadura`, `resistencia +2 sorte`…) + `SPELL_RULES` (cura, `manual`, alvos máximos, filtros por tag) | `data/spell-fx-table.ts`; `spell-rules.ts`; `fx-sum.ts`; `fx-lines.ts` |
| **Concentração** | teste só rola e avisa; **não encerra** a magia; botão manual na ficha | `spell-runtime.ts:529-544`; `sheets/actor-sheet.ts:450` |
| **Dissipar** | Int vs CD 15 (ou 10 especialista) + nível do alvo; suprime 1 h | `engine/spells/dispel.ts:9` |
| **Invocação** | bloco de estatísticas por tabela; criatura nasce ligada à magia | `foundry/summon.ts`; `engine/summons/stat-block.ts` |
| **Metamagia / magia conjunta** | 30 talentos metamágicos com ajuste de nível (não vira gambiarra no dano); Oratório = cura em par | `engine/spells/metamagic.ts`; `spell-rules.ts:146` |
| Quem aplica | Jogador conjura e rola; **dano chega «aguardando o Mestre»** (ADR-037) | `spell-runtime.ts` (`rowAction`), `combat/…` |

## 2. Regras do livro e veredito
Legenda de veredito: CONFERE · DIVERGE · NÃO AUTOMATIZADO · AMBÍGUO. Toda linha é E1 (código lido); onde há prova no Foundry por outra sessão, anoto «(bateria)».

| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-MAG-01 | CD do teste de resistência = 10 + círculo da magia + modificador do atributo-chave da classe. | LJ 179 (Mago) e texto de cada classe | A | `cast.ts:21`; `spell-runtime.ts:268` | CONFERE |
| RV-MAG-02 | Conjurar em espaço de círculo maior que o da magia: CD sobe +1 por círculo (leitura de Lucas, ADR-065); o livro só permite o espaço maior. | LJ 179 (ADR-065) | [?] | `spell-runtime.ts:244` (confirmação «círculo maior»), `:268` (usa `slotCircle`) | AMBÍGUO (decisão de Lucas já tomada) |
| RV-MAG-03 | Especialista na escola: +1 na CD (Mago); alguns textos de magia dizem +2 e **o texto da magia manda**. | LJ 179; Arc. (texto de cada magia) | P | `spell-data.ts` (`specialistDc` por magia); `spell-runtime.ts:268` | AMBÍGUO (só vale o número cadastrado por magia; o +1 geral do Mago não é aplicado sozinho) |
| RV-MAG-04 | Espaços por nível e círculo vêm da tabela de cada classe (23 classes). | LJ (tabelas de classe) | A | `cast.ts:15`; ADR-063 | CONFERE |
| RV-MAG-05 | Espaços adicionais por atributo alto. O livro cita Sacerdote/Druida (Sab), Mago (Int), Feiticeiro/Bruxo (Car); Lucas estendeu a toda classe conjuradora (ADR-079). Fórmula `floor((mod−círculo)/4)+1` para mod ≥ círculo. | LJ 5–7 | [?] | `engine/spells/ability-slots.ts`; `tests/ability-slots.test.mjs` (+0…+24); bateria: Mago INT+6 nível 5 = +2/+2/+1 | CONFERE (com a decisão ADR-079) |
| RV-MAG-06 | Atributo-chave 9 ou menos: não conjura. O sistema só avisa, não bloqueia. | LJ 5–7 (página a confirmar) | P | `ability-slots.ts` (`cannotCast`); `spell-runtime.ts:75` | AMBÍGUO |
| RV-MAG-07 | Mago/Clérigo preparam magias antes (Mago: do grimório); outros usam lista conhecida. | LJ 179 e classes | A | `prepared.ts`; `spell-prep.ts` | CONFERE |
| RV-MAG-08 | Tempo de preparo (1 h) e descanso para recuperar espaços. | LJ classes | P | só botão de descanso; sem relógio de 1 h | NÃO AUTOMATIZADO |
| RV-MAG-09 | Nível de conjurador: pode conjurar com nível menor que o atual, nunca abaixo do mínimo da magia (também afeta o teste de RM). | LJ 383 | A | `cast.ts:17-25` (`minCasterLevel`, `casterLevelRange`) | CONFERE |
| RV-MAG-10 | «+1d6 por nível» conta a partir do nível mínimo da classe (decisão de Lucas 18/12): Bola de Fogo no Mago (mín. 5) = 6d6 no nível 5, 7d6 no 6… teto 10d6. `fromLevel` da magia sobrepõe. | Arc. 29; decisão | [?] | `cast.ts:31-37` | CONFERE (com a decisão) |
| RV-MAG-11 | «+N por nível (máximo +M)» = valor fixo **por nível de conjurador** (não por nível acima do mínimo). | Arc. 90 (Explosão Solar), Div. 32 | A | `cast.ts:32` (`flatPerLevel × cl`, teto `flatCap`) | CONFERE |
| RV-MAG-12 | Dano de magia soma o modificador do atributo-chave **só quando a magia é conjurada sem item** (varinha, pergaminho etc.); bônus extra vale uma vez por magia. | LJ 386 (código cita 383) | A | `spell-runtime.ts:259-268` (`flat = mod + …` também em `via`/varinha) | DIVERGE (ACH-803) |
| RV-MAG-13 | Ataque de toque: 1d20 + BBA + mod. de Destreza; crítico 20/×2. | LJ 381 | A | `spell-runtime.ts:351-353` | CONFERE |
| RV-MAG-14 | Crítico de magia: o livro diz «20 natural ×2» sem pedir confirmação; a regra geral de ataque (LJ 359) manda confirmar. O código confirma com 2º d20 e só dobra os dados. | LJ 381, 383, 359 | [?] | `spell-runtime.ts:357`; ADR-046 (pendente) | AMBÍGUO |
| RV-MAG-15 | Alcance: pessoal, toque, metros; alvo tem de estar dentro. A distância **não é conferida**; o alcance só aparece no cartão. | LJ 383 | P | `spell-runtime.ts:184` | NÃO AUTOMATIZADO (ACH-815) |
| RV-MAG-16 | Áreas (explosão, emanação, cone, linha, dispersão) com quadrados de 1,5 m; token Grande+ entra se algum quadrado toca; altura da área. | LJ 384–385 | A | `engine/area/squares.ts`; `area.test.mjs`; bateria: 87/87 posicionam | CONFERE |
| RV-MAG-17 | Quem entra na área: **todas** as criaturas (inclui o conjurador e aliados numa explosão). O sistema marca todos os tokens com ator que tocam a área, sem filtrar `hidden`; o Mestre desmarca à mão. | LJ 384–385 | P | `spell-runtime.ts:792-852` (`placeArea`) | CONFERE (marcação manual do Mestre) |
| RV-MAG-18 | Linha de efeito e cobertura: obstáculo entre origem e alvo bloqueia/protege. | LJ 384 | P | não existe cálculo | NÃO AUTOMATIZADO (ACH-815) |
| RV-MAG-19 | Salvaguarda = d20 + bônus ≥ CD; 1 natural falha, 20 natural passa. | LJ 15, 386 | A | `cast.ts:51` | CONFERE |
| RV-MAG-20 | Efeito do sucesso: anula, metade, ou especial; sem teste = dano pleno. | LJ 386 | A | `cast.ts:40-43` | CONFERE |
| RV-MAG-21 | Arredondamento da «metade» do dano (inteiro? para baixo?). O motor aplica 50% ao total já mitigado; o arredondamento não está no livro que li. | LJ 386 | [?] | `spell-damage.ts` (percentual) | AMBÍGUO |
| RV-MAG-22 | Teste de resistência pode ser **teste de atributo** (Força para evitar empurrão etc.). Só existem none/Fort/Ref/Von. | LJ 386 | P | `spell-data.ts` (`SAVES`) | NÃO AUTOMATIZADO (ACH-810) |
| RV-MAG-23 | Evasão / Evasão Aprimorada / Resoluto: sucesso em Ref «metade» = nada; falha = metade. | classes (Ladino, Monge, Inquisidor) | A | `cast.ts:44-49` | CONFERE |
| RV-MAG-24 | Resistência à Magia: 1d20 + nível de conjurador ≥ RM; só magia de **alvo único**; área não pede RM. | LJ 386 | A | fórmula `cast.ts:65` | CONFERE (fórmula) |
| RV-MAG-25 | Quais magias admitem RM: o livro **não traz** campo por magia. O sistema usa `spellResistance` (padrão falso, nunca preenchido pela extração) e o diálogo pré-preenche a RM com o campo manual `magicResistance`, **ignorando `traits.rm`** de raça/item. | LJ 386 | P | `spell-runtime.ts:388-390`; `models/actor.ts:145`; `extract.ts` | DIVERGE (ACH-804) |
| RV-MAG-26 | Duração em rodadas/minutos/horas termina sozinha no relógio do mundo. | LJ 385 | A | `spell-damage.ts` (`durationSeconds`); `spell-runtime.ts` (`updateWorldTime`) | CONFERE |
| RV-MAG-27 | Duração «N/nível», «especial», «até gastar», «concentração, 1 h» : fica sem relógio; o Mestre encerra. Na exportação ≈107 magias têm duração diferente do livro (a maioria «other»). | LJ 385; livros | P | `spell-damage.ts:durationSeconds` (=null) | NÃO AUTOMATIZADO (ACH-811) |
| RV-MAG-28 | Concentração — CD 10 + ½ dano + círculo (ferimento durante a conjuração); 9 + círculo (clima); 13 + círculo (movimentos violentos); 15 + círculo (defensiva). | LJ 382, 359 | A | `cast.ts:54-61` | CONFERE |
| RV-MAG-29 | Manter a magia de concentração ao sofrer dano: «CD 15 **ou** metade do dano» (ambíguo no texto). O código usa o **maior** dos dois. | LJ 382, 386 | [?] | `cast.ts:63` | AMBÍGUO |
| RV-MAG-30 | Falhar na concentração **encerra a magia**. O sistema só posta mensagem; a magia e os efeitos continuam ativos; nada dispara sozinho ao receber dano. | LJ 382 | A | `spell-runtime.ts:529-544`; `actor-sheet.ts:450` | NÃO AUTOMATIZADO (ACH-805) |
| RV-MAG-31 | Só uma magia de concentração por vez; nova concentração encerra a anterior. | LJ 382 (página a confirmar) | A | `engine/spells/state.ts` | AMBÍGUO (página não localizada) |
| RV-MAG-32 | Conjurar na defensiva: teste de Concentração CD 15 + círculo; falha = magia perdida (espaço gasto). | LJ 359 | A | `spell-runtime.ts:246-250`; `cast.ts:60` | CONFERE |
| RV-MAG-33 | Conjurar na área de ameaça provoca ataque de oportunidade; acerto cancela a magia; ação rápida nunca provoca. O sistema só **avisa** os oponentes. | LJ 382 | P | `spell-runtime.ts:253`; `foundry/opportunity.ts` | CONFERE (aviso; cancelamento é manual) |
| RV-MAG-34 | Falha de conjuração por ferimento: Machucado 5%, Ferido 10%, Ferido Gravemente 15%; Trauma I/II/III 10/20/40%. | LJ 10, 358 | A | `condition-rules.ts:64-70`; `spell-runtime.ts:246` | CONFERE (bateria: Ferido 10% na janela) |
| RV-MAG-35 | Armadura/escudo **não listados** na classe = falha automática (100%); uso sem talento = exaustão + metade dos bônus; só leve/escudo conforme a classe. | LJ 276 | A | `spell-runtime.ts:209,229`; `engine/armor/penalties.ts` | CONFERE (depende de `proficient` cadastrado) |
| RV-MAG-36 | **Surdo**: 40% de falha em magia com componente verbal. | LJ 358 | A | `condition-rules.ts:43` (Surdo sem `castFailPct`) | NÃO AUTOMATIZADO (ACH-808) |
| RV-MAG-37 | **Submerso**: 30% (e +20% se há componente material). | LJ 359 | A | não existe | NÃO AUTOMATIZADO (ACH-808) |
| RV-MAG-38 | **Agarrado**: sem S/M não conjura; só verbal com Concentração CD 16. **Montado**: Cavalgar CD 18 se semântico. | LJ 358–359 | A | não existe | NÃO AUTOMATIZADO (ACH-808) |
| RV-MAG-39 | **Estupefato**: Concentração CD 14 + círculo; **Desajeitado** CD 14. Falha = magia perdida, espaço gasto. | LJ 358 | A | `condition-rules.ts` (`concDc`); `spell-runtime.ts:251-254` | CONFERE (bateria) |
| RV-MAG-40 | Componentes V/S/M: sem verbal (silêncio, mordaça), sem semântico (mãos presas), sem material (bolsa) a magia não sai. Só exibidos. | LJ 383 | A | `spell-runtime.ts:183` | NÃO AUTOMATIZADO (ACH-808) |
| RV-MAG-41 | Tempo de conjuração (padrão/total/rápida/livre) consome a ação correspondente. O sistema não controla ações; só mostra o tempo. | LJ 383 | A | `spell-runtime.ts:187` | NÃO AUTOMATIZADO |
| RV-MAG-42 | Dissipar Magia: teste de Int vs CD 15 + nível do alvo (10 se especialista), 25 se item; suprime 1 h. Item mágico: pendente. | Arc. 29, 73 | A | `dispel.ts:9` | CONFERE (item mágico NÃO AUTOMATIZADO) |
| RV-MAG-43 | Invocação: criatura invocada com bloco de estatísticas, duração e ordem (age depois do conjurador). | Silv. 5 | P | `summon.ts`; `summon-stat-block.test.mjs` | CONFERE (parcial; sacrifício de espaços de A Fúria manual) |
| RV-MAG-44 | Metamagia: cada talento sobe o círculo do espaço pelo seu ajuste (mín. 1; Metamagia Nobre −1). | LJ (talentos metamágicos) | A | `engine/spells/metamagic.ts`; `spell-runtime.ts:214` | CONFERE (E1; amostrar 5 no Foundry) |
| RV-MAG-45 | Magia conjunta (Oratório Santificado): dois conjuradores, cura ao fim do turno dos aliados em 12 m; aceite do 2º conjurador. | Div. 34 | P | `spell-rules.ts:146` | CONFERE (parcial; aceite pelo Jogador real não testado) |
| RV-MAG-46 | «Voluntária» inclui o próprio conjurador; «conjurar uma magia» é sempre conjuração natural; trance (conjurar mais que o dobro do atributo por dia: dano ×1,5). | LJ 8–9 | P | não achei `trance` em `src/` | NÃO AUTOMATIZADO (ACH-816) |

### 2.1 Totais do veredito (RV-MAG-01…46)
**CONFERE 25 · DIVERGE 2 · NÃO AUTOMATIZADO 12 · AMBÍGUO 7** (total 46; contados por script sobre a tabela).

## 2.2 Amostra de 60 magias — livro × sistema
Para cada magia: o que o **livro** diz (números) e o que o **sistema** tem (patch/regras/extração; E1). «Sistema não tem» = não achei no Git. CD de todas = 10 + círculo + mod. (RV-MAG-01), então não repito. Em «Veredito» só a primeira palavra conta nos totais.

### Arcanas (15)
| # | Magia (círculo, página) | Livro | Sistema | Veredito |
|---|---|---|---|---|
| 1 | Bola de Fogo (3º, Arc. 29) | 6d6 fogo +1d6/nível, máx 10d6; explosão 6 m; Ref metade; esp. CD +2 | patch: explosão 6 m, Ref metade, 6d6 +1/nível teto 10, fogo; dados contam a partir do nível mín. da classe | CONFERE |
| 2 | Mísseis Mágicos (1º, Arc. 11) | 1/2/4/5 mísseis nos níveis 1/3/5/9; cada 1d4+1 energia, sem teste; esp. +2 por míssil | extração: **1 dano 1d4+1**; não há contagem de mísseis | DIVERGE (ACH-806) |
| 3 | Explosão Elétrica (3º, Arc. 39) | 6d6 elétrico +1d6/nível máx 7d6; 6 m; Ref metade; **+2d10 se armadura de metal** | patch: 6d6 +1/nível teto 7, explosão 6 m, Ref metade; `damageExtra` vazio | DIVERGE (ACH-807) |
| 4 | Cone de Frio (5º, Arc. 60) | 1d6/nível máx 18d6 (esp. 20d6); cone 18 m; Ref metade | patch: cone 18 m, 1d6 +1/nível, `fromLevel 1`, teto 18, frio; sem teto 20 de especialista | CONFERE (esp. = ACH-814) |
| 5 | Mãos Flamejantes (1º, Arc. 11) | 4d4 fogo; cone 9 m; esp. 4d4+4 | patch: cone 9 m, 4d4 fogo, Ref | CONFERE |
| 6 | Raio Polar (8º, Arc. 92) | linha 21 m; Fort metade; 1d6 frio/nível máx 22d6; falha: −4 Des (esp. −10) e ½ deslocamento por 9 rodadas | patch: linha 21 m, Fort metade, **sem dado principal**; efeito só `atributo:des −{4\|10}` (sem deslocamento) | DIVERGE (ACH-801) |
| 7 | Relâmpago (3º, Arc. 32) | linha 24 m; Ref metade; 1d6 elétrico/nível máx 10d6; +1d8 se armadura de metal; esp. 2d4/nível | patch: **forma «none»**, sem dado principal, só `damageExtra` 1d8 (metal) | DIVERGE (ACH-801, ACH-802) |
| 8 | Nevasca (3º, Arc. 39) | 6d6 frio +1d6/nível máx 8d6; 6 m; Ref metade; deslocamento ½ | patch: explosão 6 m, Ref metade, 6d6 +1/nível teto 8 | CONFERE (deslocamento ½ = ACH-813) |
| 9 | Armadura Arcana (1º, Arc. 9) | +4 armadura (esp. +5), «1 h/nível» | fx `ca +{4\|5} armadura`; duração «other» (não expira sozinha) | CONFERE (duração = ACH-811) |
| 10 | Estilhaçar (2º, Arc. 20) | 3d6 sônico; cone 9 m; Fort metade; Surdo 1 rodada se falha | patch: cone 9 m, Fort metade, 3d6 sônico + 2º efeito Surdo 1 rodada | CONFERE |
| 11 | Rajada Prismática (7º, Arc.) | cone 21 m, sem teste; d6 sorteia: 10 fogo, 30 ácido, 40 elétrico, atordoado, 35 frio, 15 energia; esp. +9 | `secondCondition` sorteado (ADR-077); bateria: «1d6 sorteia dano fixo e aplica» | CONFERE |
| 12 | Toque Chocante (0º, Arc. 7) | ataque de toque; 1d8+2 elétrico; Fort metade; +4 no ataque contra metal | extração: toque, 1d8+2, Fort; `attackVsTag armadura-metal` na regra | CONFERE (valor do bônus: conferir no Foundry, E0) |
| 13 | Explosão Solar (8º, Arc. 90) | explosão 21 m; Fort anula; 10d8 +1 fixo/nível (máx +16) fogo + cego; esp. +2/nível | patch: explosão 21 m, Fort anula, 10d8, `flatPerLevel 1`, `flatCap 16`; sem condição Cego | CONFERE (dano) / cego = ACH-813 |
| 14 | Dissipar Magia (3º, Arc. 29) | Int vs CD 15 + nível do alvo (25 item mágico); esp. base 10; 1 h | `dispel.ts`: base 15 / 10, +nível do alvo; item mágico pendente | CONFERE |
| 15 | Ressecar a Vida (8º, Arc. 92) | 12 m centrado no conjurador; Fort metade; 7d8 +1/nível (máx +16) necrótico (esp. 10d8); −10 Fort 5 rodadas | patch: emanação 12 m, 7d8, `flatPerLevel 1`, teto 16; fx `fortitude −10` (rodadas: conferir) | CONFERE (esp. 10d8 = ACH-814) |

### Divinas (15)
| # | Magia (círculo, página) | Livro | Sistema | Veredito |
|---|---|---|---|---|
| 16 | Curar Ferimentos Leves (1º, Div. 5) | cura 1d8 +1/nível (máx +5), voluntária, 6 m | `SPELL_RULES` C(«1d8», 5) | CONFERE (bateria: ponta a ponta) |
| 17 | Curar Ferimentos Graves em Massa (7º, Div. 40) | 3d8 +1/nível (máx +15); 1 criatura por nível | `C("3d8", 15, {targets:"level"})` | CONFERE |
| 18 | Luz do Dia (3º, Div. 14) | explosão 12 m a partir do conjurador; Von metade; 4d8 radiante; vampiros ×3 | patch: emanação, Von metade, 4d8 radiante; ×3 para vampiros não achei | CONFERE (×3 vampiro = ACH-817) |
| 19 | Palavra do Esplendor (0º, Div. 3) | 9 m do conjurador; Von metade; 1d6 radiante a oponentes | patch: emanação 9 m, 1d6 radiante, Von metade | CONFERE |
| 20 | Consagrar Terreno (2º, Div. 9) | 9 m; Von metade; 2d8 radiante só para corruptores que iniciam o turno; +2 cura na área | patch: explosão, 2d8, Von metade, `areaTurn`; +2 de cura e filtro «corruptor» manuais | CONFERE (bônus de cura manual) |
| 21 | Resistência (0º, Div. 3) | +1 divino em todas as salvaguardas, 4 rodadas, toque | fx `resistencia +1 divino`; 4 rodadas expiram | CONFERE |
| 22 | Expurgar Mortos-Vivos (6º, Div. 34) | 21 m; 5 radiante por nível, só mortos-vivos, sem teste | patch: explosão 21 m, `flatPerLevel 5`; filtro «morto-vivo» por tag | CONFERE |
| 23 | Pulso de Chamas Divinas (4º, Div. 22) | 9 m; Fort metade; dano fogo + radiante = Sabedoria total; cura iguais aliados; sem cura se não ferir ninguém | patch: `flatAttr wis`; cura pelo regra; **cura só se ferir** é pendência aberta | AMBÍGUO |
| 24 | Coral de Anjos (3º, Div. 16) | raio 6 m, concentração 1 min: +3 CA sorte, +1 divino Von | fx `ca +3 sorte\nvontade +1 divino`; duração concentração sem relógio | CONFERE (fim da concentração = ACH-805) |
| 25 | Benevolência (2º, Div. 12) | +2 sorte salvaguardas, 5 rodadas; vantagem em 1 d20; bom/leal +1d4 PV ao usar | `effects: resistencia +2 sorte`; vantagem e 1d4 manuais | CONFERE (poder manual) |
| 26 | Cólera de Deus (7º, Div. 41) | 105 m; 50 radiante sem teste; sacrifica espaços 0º–6º | patch: emanação 105 m, `flat 50`; sacrifício de espaços manual | CONFERE (custo manual) |
| 27 | Juízo Final (9º, Div. 43) | explosão 18 m; Fort anula petrificar; 22d8 +1/nível radiante | patch: 20d8 + 2d8 extra, `flatPerLevel 1`; Fort/Petrificado em 2º teste | CONFERE (total 22d8) |
| 28 | Guardião Solar (5º, Div. 32) | **teleporte** para 1,5 m de um aliado a ≥57 m; 4d6 +1/nível (máx +12) radiante em 9 m; Fort ou atordoado; só dia | patch: emanação 9 m, 4d6 +1/nível; teleporte e «só de dia» fora | NÃO AUTOMATIZADO (F: teleporte) |
| 29 | Oração Curativa (2º, Div. 11) | 5 + mod Sab criaturas; cada 1d10 + mod Sab | `heal {dice 1d10, wis, targets "wis+5"}` | CONFERE |
| 30 | Sopro Divino (4º, Div. 21) | mod Sab criaturas; 3d8 +1/nível (máx +10) | `C("3d8", 10, {targets:"wis"})` | CONFERE |

### Silvestres (15)
| # | Magia (círculo, página) | Livro | Sistema | Veredito |
|---|---|---|---|---|
| 31 | Chuva de Esporos (6º, Silv. 35) | 12 m; início do turno: Ref metade 5d4+5 ácido por nuvem; Fort ou paralisado/cego (sorteio) | patch: explosão, 5d4+5, Ref metade, 2º teste Fort `Paralisado\|Cego`; **cumulativo «por vez que a nuvem foi expelida»** não modelado | AMBÍGUO |
| 32 | Crescer Espinhos (3º, Silv. 12) | 9 m; início do turno; Ref metade 3d6+3 perfurante + 4d4+4 cortante; terreno difícil | patch: 3d6+3 perfurante + 4d4+4 cortante, `areaTurn`; terreno difícil à mão | CONFERE |
| 33 | Ira da Natureza (5º, Silv. 27) | 12 m; início do turno; Ref metade 3d8+3 concussivo + 4d4+4 perfurante | patch: 3d8+3 e 4d4+4, `areaTurn` | CONFERE |
| 34 | Cura Silvestre Moderada (3º, Silv. 13) | 2d10 +1/nível (máx +10) | `C("2d10", 10)` | CONFERE |
| 35 | Atrair Relâmpago (3º, Silv. 12) | 4d6 +4 elétrico; Fort metade; +1d4 se metal; paralisa 1 rodada se falha | patch: **sem dado principal**, só +1d4 metal; 2º efeito Paralisado 1 rodada | DIVERGE (ACH-801) |
| 36 | Pisada no Solo (4º, Silv. 21) | 4,5 m; médias ou menores; Ref metade 2d6+2 concussivo (Forma Selvagem 2d8+4); Fort ou atordoado | patch: emanação 4,5 m, 2d6+2; 2º teste Fort Atordoado 1 rodada; filtro tamanho e Forma Selvagem manuais | CONFERE (filtros manuais) |
| 37 | Enredar (1º, Silv. 5) | 9 m; início do turno; Ref anula: deslocamento 0 e −1 ataque | save na extração; sem dano; efeito condicional ao teste | AMBÍGUO |
| 38 | Nevoeiro (2º, Silv. 9) | 12 m, 1 min: −2 corpo a corpo, −4 distância, −6 Percepção, −1 Concentração | fx completo com condições «dentro do nevoeiro» | CONFERE |
| 39 | Relance da Natureza (5º, Silv. 30) | ação livre: +15 PV por magia de alvo único em resposta | `M(...)` manual | NÃO AUTOMATIZADO |
| 40 | Tempestade de Fogo e Gelo (6º, Silv. 34) | 6 m; Fort metade 6d4+6 fogo + 4d4+4 gelo; sorteio de crítico por fogo e gelo se falha | patch: 6d4+6 + extra 4d4+4; sorteio de efeitos de crítico à mão | CONFERE (sorteio manual) |
| 41 | Convocar Aliado da Natureza I (1º, Silv. 5) | invoca espírito animal, 1 min, ataques mágicos | invocação por tabela de bloco de estatísticas | CONFERE (parcial) |
| 42 | Tempestade da Vingança (9º, Silv. 45) | 18 m; 10d6+1/nv (máx +20) ácido, 5d8+1/nv (+15) elétrico, 5d8+1/nv (+10) frio; Ref ou atordoado | patch idêntico (3 danos); 2º teste Ref → Atordoado | CONFERE |
| 43 | Onda de Choque Terrestre (4º, Silv. 19) | 12 m; 4d6 concussivo sem teste; Ref ou cai | patch: emanação 12 m, 4d6; 2º teste Ref → Caído | CONFERE |
| 44 | Comunhão com a Natureza (5º, Silv. 27) | 9 m; início do turno: 1d10 + mod Con a aliados | `M(...)` manual | NÃO AUTOMATIZADO |
| 45 | Ventos Favoráveis (1º, Silv. 8) | aura 9 m: +1,5 m deslocamento base terrestre | fx `deslocamento…` | CONFERE |

### Sombrias (15)
| # | Magia (círculo, página) | Livro | Sistema | Veredito |
|---|---|---|---|---|
| 46 | Pulso Sinistro (4º, Som. 16) | 9 m do conjurador; Von anula; 7d4+7 energia; aliados e conjurador +2 PV | patch: explosão 9 m (livro: a partir do conjurador = emanação), Von anula, 7d4+7; **+2 PV de aliados não achei** | DIVERGE (ACH-818) |
| 47 | Pulso da Meia Noite (4º, Som. 18) | 6 m, 12 rodadas; início do turno: Fort ou −10% PV atuais e +1 exaustão; ≤12 PV imunes | patch: explosão, Fort, **sem dano** (percentual manual) | NÃO AUTOMATIZADO |
| 48 | Convocar Morcegos (2º, Som. 8) | 4,5 m; Ref metade 5d4 cortante + 2d4 sônico | patch idêntico | CONFERE |
| 49 | Hálito da Noite (1º, Som. 6) | cone 9 m; Fort metade 3d6 ácido | patch: cone 9 m, 3d6 ácido | CONFERE |
| 50 | Sugar Força Vital (2º, Som. 9) | 1d4 + mod Car necrótico, sem teste; conjurador cura o dano | `M(...)` manual | NÃO AUTOMATIZADO |
| 51 | Rajada Nociva (0º, Som. 3) | ação livre: liga à rajada mística, +1d4 e enjoado até o próximo turno | fx `dadoextra:rajada-mistica +1d4` | CONFERE |
| 52 | Aperto do Demônio (4º, Som. 17) | ataque de magia; Concentração CD 20 + Von do alvo; paralisa; concentração 2 rodadas | `M(...)` manual | NÃO AUTOMATIZADO |
| 53 | Rajada Necrótica (1º, Som. 6) | liga à rajada: +3d4 necrótico | **sem linha em `SPELL_FX_TABLE` nem `SPELL_RULES`** | DIVERGE (ACH-812) |
| 54 | Rajada do Trovão (2º, Som. 7) | liga: +1d8 e +2d4 elétrico; +1d4 se armadura de metal | fx `+1d8` e `+2d4`; extra 1d4 com tag metal | CONFERE |
| 55 | Rajada da Meia-Noite (3º, Som. 11) | liga: +1d10; à noite +3d8 se falhar Fort | sem linha de efeito | DIVERGE (ACH-812) |
| 56 | Sifão de Almas (4º, Som. 18) | Von anula; 4 rodadas; no início do turno novo Von ou 3d4+4 energia e −3 m deslocamento; conjurador cura o dano | sem regra nem fx | NÃO AUTOMATIZADO |
| 57 | Cone Sombrio (2º, Som. 7) | liga: +1d8 e a rajada vira cone 9 m | patch: cone 9 m **sem dado**; +1d8 sem fx | DIVERGE (ACH-812) |
| 58 | Rajada Cáustica (2º, Som. 7) | liga: +1d8 ácido e −3 CA armadura até o próximo turno | fx só `ca −3 armadura`; **+1d8 ácido ausente** | DIVERGE (ACH-812) |
| 59 | Manto de Baal (3º, Som. 12) | guarda metade do dano sofrido de armas como bônus na próxima rajada | `M(...)` manual | NÃO AUTOMATIZADO |
| 60 | Labirinto de Espinhos (3º, Som. 13) | 6 m; 16 quadrados escolhidos; início do turno: Ref anula 1d4+2 perfurante, 1d4+1 cortante, 1d4 necrótico; paralisa até o fim do próximo turno | patch `scatter` 6 m, 16 quadrados, `areaTurn`, 3 danos, Paralisado | CONFERE |

**Totais da amostra de 60:** CONFERE 39 · DIVERGE 10 · NÃO AUTOMATIZADO 8 · AMBÍGUO 3 (contados por script sobre as tabelas).

### 2.3 Outras magias lidas (fora das 60)
Chuva de Pedras (Arc. 19): 3d6 concussivo + 2d4 cortante + 1d4 perfurante, explosão 6 m, Ref metade; patch igual (CONFERE; esp. 3d8 não modelado = ACH-814). Impacto de Ácido (Arc. 40): 6d6 ácido, 9 m, Ref metade, −5 CA de armadura na falha: dano ok, **−5 CA ausente** (ACH-813). Implosão Necrótica (Arc. 40): 6d6 +1d6/nível máx 9d6, 6 m, Ref metade, **−3 Von** na falha ausente (ACH-813). Tempestade de Granizo (Arc. 33): 5d6+5 frio, 9 m, Ref metade, terreno difícil 4 rodadas (patch ok; terreno manual). Escudo Arcano (Arc. 10): +4 escudo (esp. +5), anula 99 dano de mísseis mágicos: fx só `ca +4 escudo` (absorção manual). Resistir Elemento (Arc. 23): 10 (esp. 12) de resistência, regra `{e} {10|12}` (CONFERE). Espiral de Gelo e Morte (Arc. 66): −29 PV máximo, mínimo 1: pendência aberta (`docs/PENDENCIAS-BATERIA-DE-TESTES.md`). Estação dos Ousados: **duas magias de mesmo nome (3º e 4º)** já em T-04; minha varredura achou «círculo 3 × 4» por causa disso, **não é divergência**.

## 2.4 Varredura geral livro × mundo (E1)
Cruzei **938 das 948 magias** do mundo (10 não casaram por nome: Convalescença Mágica, Curar Ferimentos Críticos em Massa, Globo de Invulnerabilidade Menor/Superior, Jornada a Lugar Nenhum, Magma Opus raios, Pacto da Convocação, Refletir Magia, Transgressão Temporal) com os 4 livros (arcanas 426, divinas 224, silvestres 188, sombrias 100). Resultado: círculo 0 divergências (fora o homônimo), tradição 0, escola 0 (515 sem escola são não-arcanas, esperado), duração diferente em ≈107 (quase todas «especial» ou «N/nível» guardadas como «other»), teste de resistência diferente em ≈66, forma de área: 60 magias com área no sistema que a minha leitura do texto não pegou (explosões «a partir do ponto» e emanações; plausível, cadastradas pelo texto) e **2 magias com linha no livro e «none» no sistema** (Relâmpago, Caminho de Gelo). Rodando a heurística `extract.ts` + patches sobre os 938 textos: **dano estruturado só em parte** (ex.: Arcanas 88 de 189 textos que citam dano; muitos são buffs, então não tomo esse número como falha, só como lista de conferência).

## 2.5 Classes de magia que o livro permite automatizar mas hoje são manuais
Esforço: P pequeno (dados/regra de 1 linha) · M médio (motor/UI de 1 dia) · G grande (várias telas). Prioridade 1 = afeta número de combate; 2 = conveniência; 3 = raro.

| # | Classe de magia (exemplos) | Hoje | Esforço | Prioridade |
|---|---|---|---|---|
| C1 | **Dano principal ausente** (Raio Polar, Relâmpago, Atrair Relâmpago, Sopro Congelante, Raio da Bruxa, Meteoro…) | patch/extração sem dados | P (só dados) | 1 |
| C2 | **RM por magia** e RM do `traits.rm` | tudo «sem RM» | P (regra) + decisão de Lucas | 1 |
| C3 | **Concentração**: encerrar ao falhar, teste automático ao sofrer dano, fim por tempo | só rola e avisa | M | 1 |
| C4 | **Surdo 40% / Submerso 30% / Agarrado / Montado / componentes V-S-M** | só texto | P (Surdo e Submerso) a M (componentes) | 1 |
| C5 | **Duração «N/nível» automática** (Armadura Arcana, Aura Anti-Corruptores, Amplificar Fé) | sem relógio | M (parse + `perLevel`) | 1 |
| C6 | **Dano de item sem mod. do atributo** (RV-MAG-12) | soma | P | 1 |
| C7 | **Mísseis Mágicos e multi-projétil** | 1 dano | P | 2 |
| C8 | **Rajadas místicas ligadas** sem fx (Rajada Necrótica, Cáustica, Cone Sombrio, Meia-Noite) | sem linha | P | 2 |
| C9 | **Efeitos secundários no teste falho**: −3 Von (Implosão Necrótica), −5 CA (Impacto de Ácido), ½ deslocamento (Nevasca, Raio Polar), Cego (Explosão Solar) | só no texto | M | 2 |
| C10 | **Teste de atributo no lugar de salvaguarda** (≈10: Catapulta, Lufada, Palma do Trovão…) | none | M | 2 |
| C11 | **PV temporários e cura fixa** (32+ magias `M(...)`: Vitalidade Falsa, Aura da Vitalidade, Surto Revigorante) | manual | M | 2 |
| C12 | **Dano por turno em alvo único** (Sifão de Almas, Pulso da Meia Noite 10% dos PV atuais) | manual | M | 2 |
| C13 | **Filtros de alvo** (tamanho, DV, morto-vivo, corruptor, «noite»; Padrão Hipnótico 6 DV, Leque Cromático) | sem filtro | M | 2 |
| C14 | **Falsos positivos de salvaguarda** (≈25 magias «Teste: não» com botão de save) | extract.ts pega «teste de X» do texto | P | 2 |
| C15 | **Especialista com dado maior** (Cone de Frio 20d6, Relâmpago 2d4/nível, Chuva de Pedras 3d8, Ressecar a Vida 10d8) | só dano fixo | P (campo `specialistDice`) | 3 |
| C16 | **Validação de alcance** (distância token a alvo; toque 1,5 m) | só texto | M | 2 |
| C17 | **Linha de efeito e cobertura** | nenhuma | G | 3 |
| C18 | **Controle de ações** (padrão/total/rápida/livre) e provocação cancelando magia | só aviso | G | 3 |
| C19 | **Magia conjunta e sacrifício de espaços** (Oratório, A Fúria, Cólera de Deus) | parcial/manual | M | 3 |
| C20 | **Tags do Cap. 1** (trance ×1,5, manto, prever, recapitular) | não achei | M | 3 |
| — | Teleporte (Guardião Solar), iniciativa, crafting | fora | — | F |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Preparação comum (RR-0, RR-1): no mundo «Laboratório» (Mestre `localhost:30000`, Player2 `127.0.0.1:30000`), criar clones `ZZ-` da ficha (ex.: `ZZ-Mago` classe Mago, `ZZ-Cler`, `ZZ-Alvo-A/B/C/D` Médios, Fort/Ref/Von conhecidos, PV 100), cena com grade de 1,5 m e **tokens em posições conhecidas**. O **Jogador conjura pelo botão real da ficha** (aba Magias), o **Mestre rola/aplica** (ADR-037). Dados fixos via `CONFIG.Dice.randomUniform`: **d6 = 4, d8 = 4, d4 = 4, d10 = 5**; o d20 de cada teste é dado na coluna «Passos». Atributo-chave: Mago Int; Clérigo Sab. Mod = ⌊(valor − 10) / 2⌋. Conferir sempre: diálogo, cartão de chat, ficha do alvo (PV) e console (RR-4, RR-10); depois recarregar (F5) e desfazer (RR-6, RR-7).

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-MAG-T01 | ★ | `ZZ-Mago` nível 7, Int 18 (+4). Conjurar **Bola de Fogo** em espaço 3º, centro no alvo A; B a 2 quadrados do centro; C a 6 quadrados (fora). d20 salv.: A=3 (Ref +2 = 5), B=15 (Ref +2 = 17). | **CD = 10 + 3 + 4 = 17.** Dados = 6d6 + 1d6 × (7 − 5) = **8d6** = 32; + mod 4 = **36**. A falha: 36 (PV 100 → 64). B passa (17 ≥ 17): metade = **18** (PV 82). C: 0. Conjurador e aliados dentro da área também marcados. | pendente | pendente | E0 |
| RV-MAG-T02 | ★ | Igual T01, mas `ZZ-Mago` nível 12. | Dados = 6 + (12 − 5) = 13 → **teto 10d6** = 40; + 4 = **44**; metade = **22**. CD continua 17. | pendente | pendente | E0 |
| RV-MAG-T03 |  | T01 com Mago especialista em evocação. | CD = 10 + 3 + 4 **+ 2** (texto da magia) = **19**. B com Ref total 17 agora **falha** (17 < 19) e leva 36. | pendente | pendente | E0 |
| RV-MAG-T04 | ★ | Geometria da explosão de 6 m (4 quadrados): alvos em linha reta do centro a 4 quadrados (A), 5 quadrados (B) e um token **Grande 2×2** cujo quadrado mais próximo está a 4 (C). | A dentro, B fora, C **dentro** (toca). Área de raio 4 = 69 quadrados (5-7-9-9-9-9-9-7-5). | pendente | pendente | E0 |
| RV-MAG-T05 | ★ | `ZZ-Mago` nível 5, Int 18 (+4). **Estilhaçar** (2º), cone 9 m (6 quadrados) com 4 alvos: A d20=4 (Fort +3 = 7), B d20=12 (Fort +6 = 18), C d20=**20** (Fort −2), D d20=**1** (Fort +30). | **CD = 10 + 2 + 4 = 16.** Dano = 3d6 = 12 + 4 = **16**. A falha: 16 e **Surdo 1 rodada**. B passa (18 ≥ 16): **8**, sem Surdo. C passa sempre (20 natural): 8. D falha sempre (1 natural): 16 + Surdo. | pendente | pendente | E0 |
| RV-MAG-T06 | ★ | `ZZ-Mago` nível 20, Int 22 (+6). **Cone de Frio** (5º), cone 18 m; alvo A (PV 100) falha, B passa. | CD = 10 + 5 + 6 = **21**. Dados = 1 + 1 × (20 − 1) = 20 → **teto 18d6** = 72; + 6 = **78**; B metade **39**. PV A = 22; B = 61. (Especialista: o livro permite 20d6, o sistema não — ACH-814.) | pendente | pendente | E0 |
| RV-MAG-T07 | ★ | `ZZ-Mago` nível 20, Int 20 (+5). **Explosão Solar** (8º), 21 m, A falha (Fort), B passa. | CD = 10 + 8 + 5 = **23**. Dano falha = 10d8 = 40 + (1 × 20, teto 16) **16** + 5 = **61** (PV 100 → 39) e **cego** (livro). Passou: **0** (anula). | pendente | pendente | E0 |
| RV-MAG-T08 | ★ | `ZZ-Mago` nível 20, Int 18 (+4). **Raio Polar** (8º), linha 21 m (**14 quadrados em linha reta**); A a 14, B a 15, C a 7. A falha Fort, C passa. | CD = 10 + 8 + 4 = **22**. Livro: 20d6 (máx 22d6) = 80 + 4 = **84**; passou **42**; falha também −4 Des e ½ deslocamento por 9 rodadas. B a 15 quadrados: **fora**. **Esperado hoje: DIVERGE** (sem dado principal e sem ½ deslocamento: ACH-801). | pendente | pendente | E0 |
| RV-MAG-T09 | ★ | Jogador com **varinha de Bola de Fogo** (ADR-070), Sab 18 (+4), alvo falha. | Livro (LJ 386): **sem** mod. do atributo em item → 6d6 = **24** (varinha usa o nível mínimo). Sistema soma +4 = **28**. **Esperado hoje: DIVERGE (ACH-803).** CD do item: [?]. | pendente | pendente | E0 |
| RV-MAG-T10 | ★ | `ZZ-Mago` nível 5, Int 18, conjurar **Bola de Fogo na defensiva**; d20 de Concentração 17 (+2 de bônus = 19) e depois 15 (+2 = 17). | CD de Concentração = 15 + 3 = **18**. 19 ≥ 18: conjura. 17 < 18: **magia perdida e espaço gasto**; sem oportunidade em ambos. Sem defensiva: aviso de ataque de oportunidade para os oponentes que ameaçam. | pendente | pendente | E0 |
| RV-MAG-T11 |  | Mago concentrando em Coral de Anjos (3º) sofre 20 de dano; depois 40 de dano. | Ferimento **durante a conjuração**: CD = 10 + 10 + 3 = **23**. Manter a concentração (ambíguo): com 40 de dano, sistema = máx(15, 20) = **20**; livro «15 ou metade» = 15 ou 20 → decisão de Lucas (RV-MAG-29). Falhar deve **encerrar** a magia e tirar CA +3 e Von +1; **hoje não encerra** (ACH-805). | pendente | pendente | E0 |
| RV-MAG-T12 | ★ | Mago com condição Ferido, depois Machucado, depois Ferido Gravemente; d100 = 10, 5, 15 e depois 11, 6, 16. | Falha de 10% / 5% / 15%: d100 igual à % **falha**; um a mais **conjura** (RV-MAG-34). | pendente | pendente | E0 |
| RV-MAG-T13 | ★ | Mago **Surdo**, magia com componente verbal, d100 = 40 e 41. | Livro: 40% de falha → 40 falha, 41 conjura. **Esperado hoje: DIVERGE** (nunca falha; ACH-808). | pendente | pendente | E0 |
| RV-MAG-T14 | ★ | Alvo único com **RM 20**, conjurador nível 7: d20 = 12 depois 13 (magia marcada com RM). Repetir com raça/item que dá `traits.rm` e campo manual vazio. | 12 + 7 = 19 < 20: **não afeta**. 13 + 7 = 20 ≥ 20: **afeta** (empate passa). **Esperado hoje:** o diálogo vem com RM = 0 se a RM está em `traits.rm` (ACH-804). Em área: RM não é pedida. | pendente | pendente | E0 |
| RV-MAG-T15 | ★ | Mago em armadura que a classe **não lista**, sem talento, conjura qualquer magia. | **100% de falha** (LJ 276): magia perdida. Com talento: sem falha automática, aplica exaustão/metade dos bônus conforme o livro. | pendente | pendente | E0 |
| RV-MAG-T16 | ★ | `ZZ-Cler` Sab 16 (+3): **Oração Curativa** (2º), 10 aliados; d10 = 6. | Alvos máximos = 5 + 3 = **8**; cada recupera 6 + 3 = **9** PV (sem passar do máximo). | pendente | pendente | E0 |
| RV-MAG-T17 |  | `ZZ-Cler` nível 3 e depois nível 10: **Curar Ferimentos Leves**, d8 = 4, alvo com 20/40 PV. | Nível 3: 4 + min(5, 3) = **7** → 27. Nível 10: 4 + 5 = **9** (teto) → 29. | pendente | pendente | E0 |
| RV-MAG-T18 | ★ | **Espaços por atributo**: Mago nível 5 com Int 22 (+6), depois Int 28 (+9, nível 9). | +6: 1º **+2**, 2º **+2**, 3º **+1** (bateria confirma). +9: 1º floor(8/4)+1 = **3**, 2º floor(7/4)+1 = **2**, 3º floor(6/4)+1 = **2**, 4º floor(5/4)+1 = **2**… Int 9: botão avisa. | pendente | pendente | E0 |
| RV-MAG-T19 | ★ | **Duração**: Resistência (Div. 3, 4 rodadas) no aliado; avançar o relógio do mundo +18 s, +24 s. Repetir com Armadura Arcana, nível 7 («1 h/nível»), +7 h. | Resistência: +1 divino até 24 s e **sai aos 24 s** (4 × 6). Armadura Arcana: livro 7 h = 25 200 s; **esperado hoje:** nunca sai (ACH-811). | pendente | pendente | E0 |
| RV-MAG-T20 | ★ | **Dissipar Magia**: Mago 7 Int 18 (+4) contra alvo de nível 5 com Resistência ativa; d20 = 16. Depois especialista abjuração contra nível 10. | CD = 15 + 5 = **20**; 16 + 4 = 20 ≥ 20 passa: efeito suprimido 1 h. Especialista: CD = 10 + 10 = **20**. Alvo nível 10 comum: CD 25: 20 + 4 = 24 **falha**. | pendente | pendente | E0 |
| RV-MAG-T21 | ★ | **Mísseis Mágicos**, Mago nível 5, Int 18 (+4), d4 = 4, dois alvos. | Livro: nível 5 = **4 mísseis**, cada 1d4+1 = 5; **20**; mod +4 **uma vez** (universal) = **24** total. Esperado hoje: **1 dano de 5 + 4 = 9** (ACH-806). | pendente | pendente | E0 |
| RV-MAG-T22 |  | **Toque Chocante** (truque): Mago Int 18 (+4), BBA 2, Des 14 (+2), alvo com CA 14 sem metal e depois com armadura de metal; d20 = 7. | Ataque de toque = 7 + 2 + 2 = 11. CA 14: **erra**. Metal: livro +4 = 15 ≥ 14, **acerta**; dano = 1d8 (4) + 2 = 6 (+4 do atributo? ver ACH-803). Fort metade. | pendente | pendente | E0 |
| RV-MAG-T23 | ★ | **Jogador conjura, Mestre aplica**: o Jogador conjura Bola de Fogo (T01); o dano deve ficar **aguardando o Mestre**. | O Jogador **não** altera PV do alvo; o Mestre aplica uma vez. Segundo clique em «Aplicar»: **sem efeito** (idempotência). Recarregar: PV mantém. | pendente | pendente | E0 |
| RV-MAG-T24 | ★ | **Desfazer/idempotência**: usar espaço da Bola de Fogo, recarregar, ver espaços usados; remover efeitos de duração; descansar. | Espaços restantes = total − 1 antes e depois de F5; ao remover o efeito não sobra bônus; após descanso, volta ao total. | pendente | pendente | E0 |
| RV-MAG-T25 |  | **Círculo maior**: Bola de Fogo em espaço de 4º; T01. | Janela de confirmação; CD = 10 + 4 + 4 = **18** (+1 por círculo, ADR-065); dados continuam 8d6. | pendente | pendente | E0 |
| RV-MAG-T26 | ★ | **Rajada ligada**: Rajada Nociva + rajada mística; depois Rajada Necrótica. | Nociva: +1d4 (4) e **Enjoado** até o próximo turno. Necrótica: **+3d4 = 12** necrótico (esperado hoje: **sem efeito** — ACH-812). | pendente | pendente | E0 |

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| CD do cartão diferente de 10 + círculo + mod. (atributo-chave errado, multiclasse, espaço maior) | comparar o rótulo do diálogo, o cartão e a conta de T01/T25 | corrigir `castAbilityOf`/`slotCircle`; teste Node por classe | P1 |
| Dados por nível errados (nível abaixo do mínimo, acima do teto, `fromLevel` mal cadastrado) | T01/T02/T06/T07 com níveis 5, 7, 12, 20 | ajustar `perLevel/fromLevel/cap`; teste de tabela por magia | P1 |
| Dano soma o mod. duas vezes (por alvo) ou ignora mod. | T01 com 2 alvos: mod entra **uma vez** por alvo no total, não duas | conferir `fxSum.damageFlat` e `flat` | P1 |
| Dano de varinha/pergaminho soma mod. do atributo | T09 | tirar `mod` quando `via` (ACH-803) | P1 |
| «Metade» aplicada antes da RD/resistência ou arredonda errado | caso com dano ímpar (ex. 15) e com RD 3 | seguir `DAMAGE-SEQUENCE.md` (ADR-085); decidir o arredondamento (RV-MAG-21) | P2 |
| Token errado na área: oculto, morto, aliado, conjurador | T04 com tokens ocultos e aliados | filtro `hidden`/disposição em `placeArea`, ou aviso ao Mestre | P2 |
| Área em grade ≠ 1,5 m (cena com 5 pés ou 1 m) | cena com `grid.distance` 1 | já avisa («AreaGrid»); manter o teste | P3 |
| Espaço gasto duas vezes (clique duplo, conjurar de 2 abas) | clicar 2× rápido; Mestre e Jogador no mesmo ator | trava de idempotência por conjuração; flag atômica | P1 |
| Espaço não volta ao desfazer/descansar | T24 | corrigir `slot-ops.ts`; teste de recarga | P1 |
| Jogador altera o dano rolado antes do Mestre aplicar (S-01) | tentar editar `flags.dnd-concept.strike.rolls` via console | plano S-01 de `ACHADOS.md` | P1 |
| Concentração falha mas a magia e os bônus ficam ativos | T11 | encerrar efeito/área/invocação da magia ao falhar (ACH-805) | P1 |
| Duração não expira, expira cedo ou some ao recarregar | T19; F5 no meio da duração | `durationPerLevel`, relógio do mundo; teste de persistência | P1 |
| RM ignorada (campo vazio) ou aplicada em magia de área | T14 | ler `traits.rm` e só pedir em alvo único (ACH-804) | P1 |
| Magia manual parece automática («só texto» sem aviso) | abrir 20 magias `M(...)` como Jogador e ver se o botão avisa | etiqueta «manual» visível e aviso do que falta no cartão | P2 |
| Botão de salvaguarda em magia «Teste: não» | abrir A Fúria, O Luto, Forma Aterrorizante | ajustar `extract.ts:26-34` e limpar `save` no mundo (ACH-809) | P2 |
| Efeito secundário aplicado mesmo com teste passado, ou duplicado | Estilhaçar, Pisada no Solo: B passa → sem Surdo/Atordoado | conferir `secondNeedsFail` | P2 |
| Dois efeitos «não acumulam» do mesmo tipo somando | duas Armaduras Arcanas na mesma ficha | tipo de bônus (armadura não soma consigo) | P1 |
| Magia conjurada sem alvo/token (toque sem alvo) | conjurar Toque Chocante sem alvo | aviso e não gastar o espaço antes da confirmação (ou devolver) | P3 |
| Preparo do Mago some ao trocar nível/classe ou duplica ao importar grimório | T24 com troca de nível 5→8→3 | `prepared.ts`: limpar excedente com aviso | P2 |
| Nat 1/20 na salvaguarda ignorados | T05 (C e D) | `saveSucceeds` (já tem) | P2 |

## 5. Melhorias sugeridas
**Lucas decide antes de eu tratar como definitivas** (você pediu ver as propostas antes de fechar a documentação). Em ordem de prioridade:
1. **Preencher o dado principal das magias de dano sem dados** (Raio Polar, Relâmpago, Atrair Relâmpago, Sopro Congelante, Raio da Bruxa, Meteoro; ACH-801/802) e linha de 24 m do Relâmpago, **com o mesmo patch** (`content/patches/magias-area-dano.json`).
2. **Dano de item sem o mod. do atributo** (ACH-803): uma linha na conjuração via item.
3. **RM**: decidir (a) quais magias têm RM (o livro não traz por magia), (b) ler `traits.rm` do alvo (ACH-804).
4. **Concentração completa**: teste automático ao sofrer dano (mensagem do alvo no chat), fim da magia e dos efeitos ao falhar, limite de tempo das magias «concentração, N» (ACH-805).
5. **Surdo 40%, Submerso 30%** como `castFailPct` (uma linha cada) + aviso de componentes: Agarrado, Montado, silêncio, mãos presas (ACH-808).
6. **Duração «N/nível»** automática e lista de magias «especial» com botão «encerrar» do Mestre (ACH-811).
7. **Mísseis Mágicos**: nº de mísseis por nível e mod. uma vez (ACH-806); mesmo modelo para outras magias de projéteis.
8. **Rajadas místicas ligadas**: completar as faltantes (ACH-812).
9. **Efeitos secundários simples do teste falho** (−3 Von, −5 CA, ½ deslocamento, cego): usar o mecanismo de 2º efeito que já existe (ACH-813).
10. **Teste de atributo no lugar de salvaguarda** (ACH-810), **especialista com dado maior** (ACH-814), **validação de alcance** (ACH-815).
11. **Cartão com selo «automática / parcial / manual»** em cada magia (já existe `automation-level.ts`; mostrar ao jogador) e **relatório de divergências livro × mundo** no menu do Mestre (usar a minha comparação como base).
12. **Teste de tabela**: um teste Node que, para as magias de dano cadastradas, recalcula dados no nível 1, mín., 10 e 20 contra uma tabela do livro (números, sem texto), evitando regressão silenciosa.

**Perguntas de regra para Lucas** (cada uma é «[?]» na seção 2): (Q1) crítico de magia: confirmar com 2º d20 ou dobrar direto? (RV-MAG-14); (Q2) manter concentração ao sofrer dano: CD 15 **ou** metade do dano; usar o maior ou o menor? (RV-MAG-29); (Q3) arredondamento da «metade» do dano (RV-MAG-21); (Q4) varinha/pergaminho: CD de salvaguarda e se o mod. entra no dano (livro p.386: não entra) (RV-MAG-12); (Q5) quais magias admitem RM (RV-MAG-25); (Q6) especialista: +1 na CD geral do Mago ou só o valor de cada magia (RV-MAG-03); (Q7) `trance` do Cap. 1: automatizar? (RV-MAG-46).

## 6. Status e achados
**Status:** análise de leitura concluída para as regras gerais, a amostra de 60 magias e a varredura dos 938 textos; **nenhum caso de teste executado no Foundry** (todos E0, aguardam a bateria com Mestre e Jogador ao mesmo tempo, RR-0). Provas anteriores de outras sessões (`docs/bateria/PROGRESSO.md`): 945/946 magias conjuradas pelo botão sem erro (Mestre) e 946/946 (Jogador); 87 áreas posicionadas (87/87); PV perdido dentro da faixa dos dados em 23/23 e exato nas de dano fixo (ex.: Palma do Trovão 31 + 4 = 35). Esses números ainda **não compararam CD e dano com a conta do livro** nas demais magias.

**Contagem de vereditos:** regras gerais 25 CONFERE · 2 DIVERGE · 12 NÃO AUTOMATIZADO · 7 AMBÍGUO; amostra de 60 magias 39 · 10 · 8 · 3.

| ID | Gravidade | Achado | Evidência |
|---|---|---|---|
| ACH-801 | P1 | **Dano principal ausente**: Raio Polar, Relâmpago, Atrair Relâmpago, Sopro Congelante, Raio da Bruxa, Meteoro, Sifão de Almas (por turno) e Cone Sombrio entram no patch/extração **sem dados** (`count 0`). Conjurar causaria só o extra (1d8 metal) ou nada. Raio Polar também sem ½ deslocamento. Conferir no mundo real (pode ter ajuste manual). | E1 (patch + simulação Node) |
| ACH-802 | P1 | Relâmpago e Caminho de Gelo têm **linha** no livro (24 m e 9 m) e `areaShape: none` no sistema. | E1 |
| ACH-803 | P1 | **Dano de magia soma o mod. do atributo também em varinha/pergaminho/item** (livro LJ 386 só soma sem item). `spell-runtime.ts:259-268`; o comentário do código cita p.383, o livro diz p.386. | E1 |
| ACH-804 | P1 | **RM nunca é pedida por padrão** (`spellResistance` falso, extração não preenche) e o diálogo pré-preenche com o campo manual `magicResistance`, ignorando `traits.rm` de raça/item (`spell-runtime.ts:388-390`). | E1 |
| ACH-805 | P1 | **Concentração**: falhar só posta mensagem; magia e efeitos ficam; nada dispara ao sofrer dano; «concentração, N» não expira (`spell-runtime.ts:529-544`, `durationSeconds`). | E1 |
| ACH-806 | P2 | **Mísseis Mágicos**: nº de mísseis por nível (1/2/4/5) não existe; gera 1 dano. | E1 |
| ACH-807 | P2 | **Explosão Elétrica**: +2d10 contra armadura de metal (livro) ausente do patch (`damageExtra` vazio); conferir as demais «metal». | E1 |
| ACH-808 | P2 | **Surdo 40%, Submerso 30%/+20%, Agarrado (só verbal CD 16), Montado (Cavalgar CD 18), componentes V/S/M** não aplicados (`condition-rules.ts:43`). | E1 |
| ACH-809 | P2 | **Falsos positivos de salvaguarda** (≈25 magias «Teste: não» recebem botão): A Fúria, A Maravilha, A Podridão, A Resistência, Canhão Arcano, Carvalhoforme, Dizer Seu Nome, Espantalho, Forma Aterrorizante, Golem de Pedra/Cadáveres/Prismático, Manto de Chamas/Eletricidade/Gelo, O Engano, O Luto, Reflexos, Jogo de Copos, Psicose Vampírica etc.; `extract.ts:26-34` lê «teste de X» do texto. | E1 |
| ACH-810 | P2 | **Teste de atributo no lugar de salvaguarda** (≈10 magias: Catapulta, Lufada, Palma do Trovão, Impulso Gravitacional, Rajada de Vento, Esfera Aquosa, Telecinese, Atração Chocante…) sem suporte. | E1 |
| ACH-811 | P2 | **Duração «N/nível» e «especial»** (≈107 magias) sem expiração (Armadura Arcana 1 h/nível etc.). | E1 |
| ACH-812 | P2 | **Rajadas ligadas sem fx**: Rajada Necrótica (+3d4), Rajada Cáustica (+1d8 ácido), Cone Sombrio (+1d8), Rajada da Meia-Noite (+1d10, +3d8 noite). | E1 |
| ACH-813 | P2 | **Efeitos secundários do teste falho ausentes**: −3 Von (Implosão Necrótica), −5 CA (Impacto de Ácido), ½ deslocamento (Nevasca, Raio Polar), Cego (Explosão Solar). | E1 |
| ACH-814 | P3 | **Especialista com dado maior** (Cone de Frio 20d6, Relâmpago 2d4/nível, Chuva de Pedras 3d8, Ressecar a Vida 10d8) não modelado (`specialistDamage` é fixo). | E1 |
| ACH-815 | P3 | Alcance, linha de efeito e cobertura não são conferidos. | E1 |
| ACH-816 | P3 | `trance`, voluntária inclui o conjurador, tags do Cap. 1: sem código. | E1 |
| ACH-817 | P3 | Luz do Dia: vampiros ×3 sem marcação; filtros de alvo (tamanho, DV, corruptor) à mão. | E1 |
| ACH-818 | P2 | Pulso Sinistro: livro diz «a partir do conjurador» (emanação) e cura 2 PV aos aliados; patch tem explosão e sem a cura. | E1 |

Esses ACH-801…818 também devem entrar em [ACHADOS.md](ACHADOS.md).

### Contagem final de vereditos
- Regras gerais (RV-MAG-01…46): CONFERE 25 · DIVERGE 2 · NÃO AUTOMATIZADO 12 · AMBÍGUO 7.
- Amostra (60 magias): CONFERE 39 · DIVERGE 10 · NÃO AUTOMATIZADO 8 · AMBÍGUO 3.
- Casos de teste: 26 (RV-MAG-T01…T26; 21 críticos ★), todos pendentes (E0). Erros possíveis: 20. Achados: ACH-801…818.
