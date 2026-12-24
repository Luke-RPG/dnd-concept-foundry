# 06 — Armas, armaduras, escudos, itens mágicos e aba Aprimoramentos

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditoria só de leitura (livro × código × dados do mundo). Nenhum número desta área foi conferido no Foundry real (nada passa de E1/E2). Livros usados: Livro do Jogador (LJ) p.272-279, 375-378; Livro dos Itens Mágicos (LIM) p.3-12.

## 1. Escopo
Entra: armas (92 no mundo), armaduras (45), escudos (43); refinação +1 a +5; as 22 propriedades de arma e as ~20 de armadura/escudo do LIM; minérios (20 de arma, 18 de armadura/escudo, LJ p.279); preço, raridade e nome composto (ADR-086); a aba Aprimoramentos (`src/foundry/upgrade-ui.ts`); durabilidade mágica (+4 dureza/+10 PV). Fora: crafting (F); teleporte (F); ordem de iniciativa (F). Consumíveis, contêineres, carga, boneco e munição estão em [07](07-inventario-e-consumiveis.md). Ataque/acerto em [04](04-ataque-e-acerto.md) e dano/crítico em [05](05-dano.md).

Como o código funciona (resumo para quem testa): o catálogo `src/data/upgrade-catalog.ts` só lista o que o sistema SABE automatizar; o resto cai em «manual» (`autoOf`, `src/engine/items/upgrades.ts:102-126`, `default: manual.push`). O resultado vira regras de arma (no máximo **4 espaços**, `fitRules`, upgrades.ts:142) e efeitos de item (`src/engine/effects/item-effects.ts`). O item só vale quando está **equipado** (`system.passive.active === "on"`).

## 2. Regras do livro e veredito

### 2.1 Armas, armaduras e escudos-base (LJ p.272-279)
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código | Veredito |
|---|---|---|---|---|---|
| RV-ITM-01 | As 54 armas-base da tabela (preço, dano Médio/Grande, margem e multiplicador de crítico, alcance, arremesso, peso, tipo de dano) | LJ 275 | A | itens do mundo (`gear.*`); comparação feita por script contra a tabela | **CONFERE** (54/54, E1) |
| RV-ITM-02 | Soqueiras: Cravos e Lâminas sem crítico; Extrema com crítico ×3 e dano que continua concussivo, +2 | LJ 275 | P | mundo: Cravos/Lâminas 20/x2, Extrema x3 sem tipo, `enabled:false`, dado `0d0`, dano fixo 1/1/2; `src/foundry/unarmed.ts` (`syncNow`) | **DIVERGE** (crítico ×2 nas duas primeiras; ver ACH-609) |
| RV-ITM-03 | Besta de Repetição: o dano é rolado quatro vezes quando acerta | LJ 275 | A | só o mapa de tamanho em `src/engine/combat/weapon-size.ts:13` | **NÃO AUTOMATIZADO** |
| RV-ITM-04 | Arma de tamanho Grande: preço e peso dobram, +4 dureza e +8 PV; reforçar arco | LJ 272-273 | P | tamanho de arma em `weapon-size.ts`; preço/peso/PV não | **NÃO AUTOMATIZADO** (preço e PV) |
| RV-ITM-05 | As 45 armaduras e 43 escudos-base: bônus de CA, Des máx., penalidade, peso, Força mínima, preço | LJ 278 | A | itens do mundo; `gearAcValue`/`dexCapOf` em `src/engine/modifiers/from-items.ts` | **CONFERE** (todos, E1) |
| RV-ITM-06 | Sem Força mínima: bônus da armadura pela metade (mín. 1), penalidades dobradas, +9 kg de peso | LJ 276-278 | P | metade com mínimo 1 em `from-items.ts` (`gearAcValue`); penalidade dobrada/+9 kg não achei | **CONFERE** (bônus) / **NÃO AUTOMATIZADO** (penalidade e peso) |
| RV-ITM-07 | Sem proficiência (talento de armadura): bônus pela metade e 2 pontos de exaustão enquanto vestir | LJ 276 | P | metade para armadura de peso baixo em `from-items.ts`; exaustão não | **CONFERE** (metade) / **NÃO AUTOMATIZADO** (exaustão) |
| RV-ITM-08 | Armadura média: deslocamento 9 m vira 6 m e 6 m vira 4,5 m; pesada com Des máx. e sem Des na CA se carga pesada | LJ 278 | A | `armorEffects`/`dexCapOf`; deslocamento por armadura não achado (só por carga) | **AMBÍGUO** (não localizei redução de deslocamento por armadura; E0) |
| RV-ITM-09 | Coluna «Redução» (−1/−2 de dano por tipo cortante/perfurante/concussivo, p.ex. Peitoral de Aço −1 em três tipos) | LJ 278 | A | `effects` vazio nas 45 armaduras do mundo; nenhum código procura | **NÃO AUTOMATIZADO** (ACH-604) |
| RV-ITM-10 | Dormir com armadura: 1 de exaustão e sem ações totais | LJ 276 | I | não automatizado | **NÃO AUTOMATIZADO** |
| RV-ITM-11 | Falha de magia automática se a armadura não está na lista da classe | LJ 276 | P | `src/engine/armor/penalties.ts` (penalidades de perícia/falha) | **CONFERE** (E1; conferir caso a caso em [10 Magias]) |
| RV-ITM-12 | Escudo Broquel: −1 de ataque (corpo a corpo e distância) | LJ 278 | A | grep sem resultado | **NÃO AUTOMATIZADO** (ACH-605) |
| RV-ITM-13 | Escudo Grande de Corpo: −2 de ataque; Defesa Total dá +5 em vez de +4; Des máx. +2 | LJ 278 | A | `dexCapOf` só olha `kind === "armor"` (from-items.ts:29) | **DIVERGE** (Des máx. do escudo ignorado; ACH-606) |
| RV-ITM-14 | Tempo de vestir/tirar: leve 1 min, média 2 min, pesada 4 min (metade com ajuda; rápido = metade do bônus); escudo comum 1 ação de movimento; de corpo 1 ação total | LJ 277 | I | não automatizado (tempo narrativo) | **NÃO AUTOMATIZADO** (classe I) |
| RV-ITM-15 | Carga pesada tira toda a Destreza da CA | LJ 276/375 | A | `condition-rules.ts:73-74` (`loseDex`), condição aplicada por `load-sync.ts` | **CONFERE** (E1; ver [07](07-inventario-e-consumiveis.md)) |

### 2.2 Refinação, preço, raridade, nome (ADR-086) e durabilidade mágica
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-UPG-01 | Refinação +1 a +5 em arma soma ao ataque e ao dano | LIM 10 | A | `gear.enhancement` lido em `automation.ts:59-81`; sem repetir em `auto` | **CONFERE** (E1/E2; 205 armas mágicas do mundo sem dupla contagem) |
| RV-UPG-02 | Refinação +1 a +5 em armadura/escudo soma à CA (bônus de melhoria) | LIM 9 | A | `gearAcValue` (from-items.ts) | **CONFERE** (E1) |
| RV-UPG-03 | Item mágico: +4 de dureza e +10 PV; Raro +5/+11; Muito Raro +11/+15; Lendário +14/+17; Artefato +20/+20 | LIM 3 | A | nenhum item do mundo tem `system.durability` preenchida; sem cálculo automático | **NÃO AUTOMATIZADO** (ACH-607) |
| RV-UPG-04 | LJ p.376 diz «+4 dureza e +10 PV **por propriedade** mágica»; LIM p.3 diz por **item** e por raridade | LJ 376 / LIM 3 | [?] | — | **AMBÍGUO** (dois livros, duas leituras; decisão de Lucas) |
| RV-UPG-05 | Preço = valor do item base + minério + refinação + propriedades; só o degrau mais alto da mesma família cobra | ADR-086 / LIM | P | `priceOf` upgrades.ts:83; `billable` upgrades.ts:69; `PROP_PRICE_PO` em `src/data/upgrade-prices.ts` | **CONFERE** com o ADR (E2: 7 testes em `tests/upgrades.test.mjs`); a regra «só o degrau mais alto» é decisão da casa [?] |
| RV-UPG-06 | Raridade pela soma: 101-5.000 incomum; até 20.000 raro; até 60.000 muito raro; acima lendário | ADR-086 | A | `rarityFor` upgrades.ts:20 | **CONFERE** com o ADR (E2) |
| RV-UPG-07 | Nome nunca reescrito; nome composto só na exibição (ex.: «Espada Longa Flamejante +2») | ADR-086 | A | `composeName` upgrades.ts:34; `itemDisplayName` | **CONFERE** (E2) |
| RV-UPG-08 | Máximo de 12 propriedades por item | decisão do projeto | A | `upgrade-ui.ts` | **CONFERE** (E1) |
| RV-UPG-09 | Espaços de regra de arma: no máximo 4 regras (r1..r4) | decisão técnica | A | `fitRules` upgrades.ts:142; `item-rules.ts` | **DIVERGE** do livro quando há mais de 4 efeitos (ACH-601) |

### 2.3 Propriedades de arma que JÁ têm motor
| ID | Regra do livro (resumo) | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-UPG-10 | Afiada: só cortante; reduz uma categoria a margem de crítico | LIM 10 | A | `case "afiada"` upgrades.ts:109 → `margem 1` | **CONFERE** (E1); não valida «só cortante» ao adicionar [?] |
| RV-UPG-11 | Comandante: +1d4 por ponto de refinação (Espada Longa Comandante +4 = 1d8+4+4d4) | LIM 10 | A | upgrades.ts:110 → `dados Nd4` | **CONFERE** na conta; dado sem tipo vira o tipo da arma (sheet-data.ts:105) mas a regra do projeto diz «dano sem tipo = concussivo» (ACH-610) |
| RV-UPG-12 | Congelante/Flamejante/Trovejante/Malévola: +1d6 de frio/fogo/elétrico/necrótico | LIM 10 | A | upgrades.ts:111 | **CONFERE** (E1) |
| RV-UPG-13 | Sagrada: +1d6 radiante; contra tendência maligna +2 moral em ataque e dano | LIM 11 | P | upgrades.ts:112 → `dados 1d6 radiante`, `ataque +2 alvo=mal`, `dano +2 alvo=mal` | **DIVERGE** (a tag «mal» não existe sozinha e o 4º espaço estoura; ACH-601/602) |
| RV-UPG-14 | Explosões: +1d6 do elemento e +1d10 **por multiplicador de crítico** (19-20/x2 → +2d10; x3 → +3d10; x4 → +4d10) | LIM 11 | A | upgrades.ts:113 fixa `dados 2d10 <tipo> critico` | **DIVERGE** (só vale x2; ACH-603) |
| RV-UPG-15 | Impactante Menor/Maior/Superior: +1 dado da arma cada; exigem o anterior | LIM 12 | A | upgrades.ts:114 (`extraDice`), consumido em `combat-runtime.ts:250-252` | **CONFERE** (E1); remover o degrau de baixo deixa o de cima (ACH-611) |
| RV-UPG-16 | Ruína: +2 de ataque e dano e +2d6 de dano contra um subtipo; o livro não diz o tipo do dano dos 2d6 | LIM 11 | P | upgrades.ts:115; slug do subtipo igual a `normalizeTag` nos 60 subtipos | **CONFERE** (E1); tipo do dano = tipo da arma (0.87.2) **[?]** |
| RV-UPG-17 | Os bônus «+2 moral» e «+2 circunstância» de Sagrada/Ruína somam com a refinação | LIM 11 | [?] | tipos de bônus: ataque/dano sem tipo = sorte (memória do projeto) | **AMBÍGUO** (acúmulo por tipo é pendência F3-R-15) |

### 2.4 Propriedades de arma que ainda são MANUAIS (plano de automação)
Legenda de esforço: **P** pequeno (até meio dia), **M** médio (1-2 dias), **G** grande (mais de 2 dias e/ou decisão de Lucas). Ponto de extensão = onde mexer.

| ID | Propriedade e o que o livro manda (números) | Classe | Como automatizar (ponto de extensão) | Esforço | Veredito |
|---|---|---|---|---|---|
| RV-UPG-20 | **Agravante**: no crítico rola 3 dados na tabela de crítico em vez de 1 (o jogador escolhe) | P | `rollCriticalTable` em `src/data/critical-tables.ts:100` aceitar `rolls: 3`; `upgrades.ts:autoOf` marca flag; UI de escolha no cartão de crítico | M | NÃO AUTOMATIZADO |
| RV-UPG-21 | **Armazenar Magia**: guardar magia de até 3º círculo (ação padrão); ao acertar e causar dano libera como ação rápida; nova substitui a antiga | P/I | `item-use.ts` (`use.cast`) + flag no item com a magia guardada; liberar chama a conjuração. Quem é o conjurador e qual CD valem? **[?]** | G | NÃO AUTOMATIZADO |
| RV-UPG-22 | **Dançarina**: arma flutua 1 min; 1 ataque extra depois dos do dono, sem ataque de oportunidade; CD Força 31 para tirar | I/P | efeito `extraAttack` do ator já existe, mas sem duração de 1 min nem «dono»; `spellFx` com `endsAt` | G | NÃO AUTOMATIZADO |
| RV-UPG-23 | **Defensora**: no início do turno, ação rápida, doa parte da refinação à CA (deflexão) até o início do próximo turno; a arma perde esse bônus | A | botão «doar N» na aba: `spellFx` (`ca +N deflexao`) + regra temporária em `armed.ts` (`ataque -N ; dano -N`, `endsAt` = início do próximo turno via `combatTurnChange`) | M | NÃO AUTOMATIZADO |
| RV-UPG-24 | **Disruptora**: morto-vivo faz Vontade (CD 15 + mod Sabedoria + ½ nível) ou sofre +4d6 radiante | P | condicional `dano +4d6 radiante \| falhou na Vontade` no diálogo de ataque (`weaponFx`); mostrar a CD calculada; o teste do alvo não existe para armas | M | NÃO AUTOMATIZADO |
| RV-UPG-25 | **Energia Brilhante**: ignora CA de armadura, armadura natural e escudo; nunca fere morto-vivo nem constructo | P | hoje `ignoreArmor` é efeito do **ator** (`combat-runtime.ts:194,254`); criar regra de arma `ignora-armadura` (escopo arma) e somar escudo ao `armorAc` (`combat-port.ts:78` só soma armadura+natural); zerar dano contra tags `morto-vivo`/`constructo` | M | NÃO AUTOMATIZADO |
| RV-UPG-26 | **Espectral**: acerta e causa dano normal em incorpóreos, sem a chance de 50% de falhar | P | `damage.ts:159` aplica o percentual global; criar flag por arma | M | NÃO AUTOMATIZADO |
| RV-UPG-27 | **Estrondosa**: criaturas a 1,5 m do alvo principal (exceto o portador) sofrem metade do dano final | P | lista de alvos adjacentes no cartão de dano (há aplicação por token); `damage-split` | M | NÃO AUTOMATIZADO |
| RV-UPG-28 | **Velocidade**: no ataque total ganha 1 ataque a mais no fim (só um) | A | `planAttacks` (`sheet-data.ts:97`) aceitar `extraAttacks` por arma; o bônus do ataque extra não está claro no livro **[?]** | M | NÃO AUTOMATIZADO |
| RV-UPG-29 | **Vorpal**: só cortante; 20 natural: Fortitude CD 20 + mod Força do atacante ou morre | P | rolar Fort do alvo (`crit-effects.ts` já tem efeitos de crítico com salvaguarda); «morte» exige aplicação pelo Mestre | M | NÃO AUTOMATIZADO |
| RV-UPG-30 | **Ruína de outro tipo** (qualquer subtipo da lista) | A | já funciona escolhendo o subtipo; só falta a tag de alvo ser reconhecida (ver RV-UPG-40) | P | **CONFERE** (E1) |

### 2.5 Propriedades de armadura/escudo (LIM p.7-9)
| ID | Regra do livro (números) | Classe | Código / como automatizar | Esforço | Veredito |
|---|---|---|---|---|---|
| RV-UPG-31 | **Célere**: +3 sorte em Reflexos e +1 sorte na CA | A | upgrades.ts:116 | — | **CONFERE** (E1) |
| RV-UPG-32 | **Translúcida**: +6 circunstância em Furtividade, +1 sorte na CA | A | upgrades.ts:117 | — | **CONFERE** (E1) |
| RV-UPG-33 | **Brisas**: +4 moral na CA só contra ataques de oportunidade; queda suave 3×/dia | P | upgrades.ts:118 só gera a CA condicional; queda suave (`use.cast` 3/dia) falta | P | **CONFERE** (CA) / NÃO AUTOMATIZADO (queda suave) |
| RV-UPG-34 | **Resistência a Energia**: 10/20/30 em fogo, frio, elétrico, ácido, veneno, radiante, necrótico, sônico ou energia | A | upgrades.ts:119 → `resistencia-dano <el> <n>` | — | **CONFERE** (E1); várias RD não somam (ADR-085) |
| RV-UPG-35 | **Resistência a Magia**: RM 15/19/23 | A | upgrades.ts:120 → `rm +N` | — | **CONFERE** (E1) |
| RV-UPG-36 | **Alpha**: companheiros animais a até 18 m: +1 sorte ataque/dano e +1 em todas as resistências | A | `companheiros18: ataque +1 sorte ; dano +1 sorte ; resistencia +1 sorte` (exige flag `owner` no companheiro, `aura-runtime.ts`) | P | NÃO AUTOMATIZADO |
| RV-UPG-37 | **Boa Confiança**: aliados a 1,5 m recebem bônus de ataque = metade do mod Carisma do portador | A | `aliados1.5: ataque +1xmeio-mod-car sorte` (escala já existe em `item-effects.ts`) | P | NÃO AUTOMATIZADO |
| RV-UPG-38 | **Cura Canalizada**: +1d8 + mod Sabedoria ao receber cura de magia divina | P | efeito `cura-recebida +1d8` com tag da magia; mod Sab do portador | M | NÃO AUTOMATIZADO |
| RV-UPG-39 | **Selvagem**: +1 uso de Forma Selvagem; +1 circunstância em todas as resistências na forma | P | `usos:forma-selvagem +1`; o bônus condicional à forma | P | NÃO AUTOMATIZADO |
| RV-UPG-40 | **Fortificação**: 25/75/90% de ignorar dano crítico, brutal e furtivo | A | rolar d100 ao receber; `crit-effects.ts`/`critImmune` | M | NÃO AUTOMATIZADO (cai em `default` manual) |
| RV-UPG-41 | **Absorção Cinética**: dano maciço: 50% vira PV | P | `massive` em `damage.ts` | M | NÃO AUTOMATIZADO |
| RV-UPG-42 | **Cegante** (escudo): 2×/dia, ação rápida, criaturas Grandes ou menores a 9 m: Fort CD 21 ou cegas 1d3 rodadas | P | `item-use.ts` com `uses` 2/dia + teste em área | M | NÃO AUTOMATIZADO |
| RV-UPG-43 | **Deflexão de Flechas**: ação rápida, Reflexos CD 24 para ignorar projétil do tamanho de uma flecha | P | reação com teste do portador; sem hook de reação hoje | M | NÃO AUTOMATIZADO |
| RV-UPG-44 | **Devolução** (escudo): ataque corpo a corpo com 20 ou mais de dano: 20% de devolver | P | gancho no aplicar dano + d100 | G | NÃO AUTOMATIZADO |
| RV-UPG-45 | **Reflexão** (escudo): 30% de refletir magia até 8º círculo que só atinja o portador | P/I | gancho em conjuração contra o alvo + d100 | G | NÃO AUTOMATIZADO |
| RV-UPG-46 | **Empurrão**: encontrão empurra 4,5 m em vez de 1,5 m e +2 moral | P | só valeria com manobra de combate automatizada (fora de [04]) | M | NÃO AUTOMATIZADO |
| RV-UPG-47 | **Toque Espectral**: o bônus de armadura vale contra incorpóreos | P | flag na CA contra incorpóreo | M | NÃO AUTOMATIZADO |
| RV-UPG-48 | **Animado** (escudo flutua 1 min, CD Força 31) e **Camuflagem** (vira roupa) | I | só texto | — | NÃO AUTOMATIZADO (classe I, fica em texto) |

### 2.6 Minérios (LJ p.279) e etiquetas de alvo
| ID | Regra do livro (resumo) | Classe | Código / dados | Veredito |
|---|---|---|---|---|
| RV-UPG-50 | Preços e nomes dos 20 minérios de arma e 18 de armadura/escudo | A | pastas do mundo «Minérios para armas / armaduras e escudos» | **CONFERE** (E1) |
| RV-UPG-51 | Obra-prima arma: +1 ataque (250 PO); armadura: penalidade −1 ponto | A | tabela `item-table.ts` (linha `Obra-prima (armas)`); `armorEffects` não lê o material | **CONFERE** (arma) / **NÃO AUTOMATIZADO** (armadura) |
| RV-UPG-52 | Prata (900): +3 contra vampiros, fadas e lobisomens | P | `alvo=vampiro`, `alvo=lobisomem` não existem no sistema; «fada» existe | **DIVERGE** (2 de 3 alvos; ACH-608) |
| RV-UPG-53 | Obsidiana (arma, 1.000): armas perfurantes +1 de dano | A | `item-table.ts:1137` `dano +1 acao=attack arma=perfurante`; `acao=attack` exclui ataque total e investida | **DIVERGE** provável (ACH-612) |
| RV-UPG-54 | Amolada: +5 dano em crítico; Rocha Bruta: +4 em brutal; Aço Imperial: +7 sorte para confirmar crítico | A | regras `critico`/`brutal`/`confirma` | **CONFERE** (E1) |
| RV-UPG-55 | Ferro Enrijecido/Estelar/Frio/Infernal/Corrompido: +3 elétrico/radiante/frio/fogo/necrótico | A | `dados 3 <tipo>` ou `dano +3` | **CONFERE** (E1) |
| RV-UPG-56 | Aço Rúnico: +1 sorte ataque/dano contra criaturas com resistência elemental | P | `alvo=resistencia-elemental` não existe | **DIVERGE** (só com tag digitada) |
| RV-UPG-57 | Aço Rubi: +6 se o oponente tem RD; Pirita Dupla: +2 sorte contra flanqueado | P | `alvo=rd`, `alvo=flanqueado` não existem (não há condição Flanqueado) | **DIVERGE** |
| RV-UPG-58 | Quartzo de Pressão: +5 contra paralisado ou atordoado; Adamante arma: +3 contra constructos | P | paralisado/atordoado: condição existe; **constructo** escrito `alvo=construto` (sem o «s») em `item-table.ts:1066,1076,1108,1608` | **DIVERGE** (grafia errada, nunca vale; ACH-613) |
| RV-UPG-59 | Aço Celeste: sempre acerta incorpóreos; Sílex Descomunal: primeiro ataque corpo a corpo da rodada +7 dano; Rocha Magnética (+5 desarmar) | P | sem controle de «primeiro ataque da rodada» nem incorpóreo | **NÃO AUTOMATIZADO** |
| RV-UPG-60 | Mithril (arma): metade do peso; (armadura): penalidade −1 e metade do peso | P | peso: texto; Des máx. de Tecido-folha +1 e penalidades não lidos do material | **NÃO AUTOMATIZADO** (peso/penalidade) |
| RV-UPG-61 | Minérios de armadura: Adamante (65% menos em crítico), Aço Rúnico, Minério Escuro (−3 de magia), Minério Robusto, Obsidiana (1d8 perfurante a quem agarra), Rocha Bruta (−4 de brutal), Rocha Magnética, Mica Cinzenta | P | só Mica Cinzenta parcial; os demais sem automação (alguns caberiam em `reducao-magia`, `absorb`, `resistencia-dano`) | **NÃO AUTOMATIZADO** |
| RV-UPG-62 | Obsidiana/minério não torna a arma mágica; só uma propriedade mineral por item além de Obra-prima | A | `upgrade-ui.ts` (um material por item) | **CONFERE** (E1) |
| RV-UPG-63 | Tags de alvo: `identity.tags` + nomes de condições + subtipos (nome completo, 1ª palavra, «morto-vivo») + `armadura-metal`/`escudo-metal` | P | `combat-port.ts:77`, `derivedTargetTags` | **CONFERE**; **não existem** tags derivadas de tendência, RD, flanqueado, vampiro ou lobisomem |

### 2.7 Comportamento da aba Aprimoramentos (bugs lógicos)
| ID | Situação | Código | Veredito |
|---|---|---|---|
| RV-UPG-70 | Salvar duas vezes dá o mesmo preço e as mesmas regras (idempotência; parte do `basePrice` guardado) | `upgrade-ui.ts:96-106` | **CONFERE** (E1) |
| RV-UPG-71 | Item antigo sem `system.upgrades` abre com valores padrão e não perde nada | `stateOf` | **CONFERE** (E1; nenhum item do mundo tem `upgrades`) |
| RV-UPG-72 | Remover Impactante Menor com Maior ainda instalado deixa Maior sem pré-requisito; o aviso é só visual | `runUpgradeAction`, `tierOk` | **DIVERGE** (ACH-611) |
| RV-UPG-73 | Adicionar propriedade de arma a uma armadura (ou o contrário): as opções são filtradas na tela, a ação não revalida o alvo | `upgrade-ui.ts` (`upgradeAdd`) | **AMBÍGUO** (E1; só por chamada direta) |
| RV-UPG-74 | Trocar refinação (+3 para +1): preço e regras recalculadas do zero; sem resíduo | `commit` | **CONFERE** (E1) |
| RV-UPG-75 | Arma com dois tipos de dano («Cortante/Perfurante»): `weaponType` usa só o 1º tipo antes da barra | upgrades.ts:115 | **DIVERGE** pequeno (Ruína usa só o 1º; ACH-614) |
| RV-UPG-76 | Arma dupla e armas naturais (`natural-weapons.ts`): itens `weapon` sem tratamento próprio de aprimoramentos | — | **AMBÍGUO** (sem teste) |
| RV-UPG-77 | Excesso de 4 regras: o motor descarta as que não cabem e só acrescenta nota «N regra não coube» | upgrades.ts:142, automation.ts:71-73 | **DIVERGE** (ACH-601) |
| RV-UPG-78 | Escudos-base (Broquel, Leve, Pesado, Grande) sem `bodySlot` | itens do mundo; `equip-doll.ts:26` | **DIVERGE** (ACH-615) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Preparação comum: o testador cria itens com prefixo `ZZ-` no mundo de teste, entrega ao jogador, o jogador equipa e ataca com dados fixos (substituir o resultado de cada dado) e o Mestre confere o cartão. Valores com Força +2, CA do alvo 10.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-ITM-T01 | ★ | ZZ-Espada Longa (1d8, 19-20/x2) +3 com Flamejante; aba Aprimoramentos; ler valor e raridade | Preço = 15 (espada) + 9.000 (refinação +3) + 3.000 (Flamejante) = **12.015 PO**, raridade **rara** (≤ 20.000). Nome exibido «Espada Longa Flamejante +3» | pendente | pendente | E0 |
| RV-ITM-T02 | ★ | Mesma espada, jogador ataca: d20 12, d8 5, d6 4 | Ataque = 12 + BBA + 3 (refinação). Dano = 5 + 3 (refinação) + 2 (Força) = **10 de dano cortante** + **4 de fogo** = **14**; cartão mostra as duas parcelas | pendente | pendente | E0 |
| RV-ITM-T03 | ★ | ZZ-Espada Longa +4 Comandante; atacar com d8 5 e 4d4 = 3 cada | Dano = 5 + 4 (refinação) + 12 (4d4) + 2 (Força) = **23** (conferir o tipo da parcela de 4d4; ACH-610) | pendente | pendente | E0 |
| RV-ITM-T04 | ★ | ZZ-Machado Grande (x3) com Explosão Flamejante; crítico confirmado, d6 4, d10 6 | Livro: extra = 4 (1d6) + 3d10 = 18 → **22** de fogo extra. Código atual dá 2d10 = 12 → 16 (**diferença 6**; ACH-603). Repetir com Espada Longa (19-20/x2): esperado 4 + 12 = 16 nos dois | pendente | pendente | E0 |
| RV-ITM-T05 | ★ | ZZ-Espada Longa +1 Sagrada; alvo com a tag «mal» (digitar em `identity.tags`); ataque com d8 5, d6 4 | Livro: ataque +1 + 2 = +3; dano = 5 + 1 + 2 + 4 (radiante) + 2 (Força) = **14**. Código: o `dano +2` é descartado → **12** (ACH-601). Sem a tag «mal»: 5 + 1 + 4 + 2 = 12 | pendente | pendente | E0 |
| RV-ITM-T06 | ★ | ZZ-Espada Longa +2 com Flamejante, Congelante e Afiada | Margem de crítico passa de 19-20 para **18-20** (Afiada); +1d6 fogo e +1d6 frio. Código (4 espaços): conferir se `margem 1` continua ativa (ACH-601); lista de regras visível na aba | pendente | pendente | E0 |
| RV-ITM-T07 | ★ | ZZ-Espada Longa com Impactante Menor e Maior; d8 5, 5, 5 | Dados da arma 1d8 → **3d8** = 15 + 2 (Força) = **17** (e +2 dados no crítico, sem os dados extras de regra multiplicarem) | pendente | pendente | E0 |
| RV-ITM-T08 | ★ | ZZ-Espada Longa +2 com Ruína (Morto-vivo); alvo com subtipo Morto-vivo; d8 5, 2d6 = 3 e 3 | Ataque +2 +2; dano = 5 + 2 (refinação) + 2 (Ruína) + 6 (2d6) + 2 (Força) = **17**. Alvo sem o subtipo: 5 + 2 + 2 = **9**. Tipo dos 2d6 = tipo da arma [?] | pendente | pendente | E0 |
| RV-ITM-T09 | ★ | ZZ-Brunea +2 com Célere; Destreza 4; ler CA e Reflexos | CA = 10 + 5 (Brunea) + 2 (refinação) + 3 (Des limitada pela armadura, Des máx. +3) + 1 (sorte) = **21**. Reflexos **+3** sorte | pendente | pendente | E0 |
| RV-ITM-T10 | ★ | ZZ-Cota de Malha (bônus +6, Força mínima 10) com Força 8; depois Força 10 | Força 8: bônus = 6 ÷ 2 = **3** (mínimo 1); Força 10: **6**. Penalidade dobrada (LJ 276) — conferir se aparece (ACH-604) | pendente | pendente | E0 |
| RV-ITM-T11 | ★ | ZZ-Armadura com Resistência a Energia (Fogo) Maior e outra com Resistência a Magia Maior; sofrer 25 de fogo; conjurar magia contra RM | RD 20 → dano **5**. RM **19** (a de Maior): magia com nível de conjurador menor falha conforme [Magias]. Duas Resistências a Energia não somam (ADR-085) | pendente | pendente | E0 |
| RV-ITM-T12 |  | Preços de limiar: itens ZZ com valor 5.000, 5.001, 20.000, 20.001, 60.000, 60.001 | incomum/raro/raro/muito raro/muito raro/lendário: 5.000 = incomum; 5.001 = raro; 20.000 = raro; 20.001 = muito raro; 60.000 = muito raro; 60.001 = **lendário** | pendente | pendente | E0 |
| RV-ITM-T13 | ★ | Mithril (4.000) + refinação +2 (4.000) + Flamejante (3.000) em item base 15 PO | 15 + 4.000 + 4.000 + 3.000 = **11.015 PO**, rara. Salvar duas vezes: continua 11.015 (idempotência); trocar +2 por +1 (1.000): **8.015** | pendente | pendente | E0 |
| RV-ITM-T14 | ★ | ZZ-Lança com Obsidiana (arma); ataque total com dois ataques; ZZ-Espada com a mesma Obsidiana | Lança (perfurante): **+1** de dano em **cada** ataque (incluindo ataque total/investida — livro não restringe). Código: `acao=attack` perde ataque total (ACH-612). Espada cortante: +0 | pendente | pendente | E0 |
| RV-ITM-T15 |  | Prata na ZZ-Espada; alvos: fada, vampiro, lobisomem | Dano **+3** contra os três. Código: fada +3; vampiro e lobisomem **sem tag** → +0 (ACH-608). Mesmo teste com Adamante contra constructo: +3 (código `alvo=construto` erra; ACH-613) | pendente | pendente | E0 |
| RV-ITM-T16 | ★ | Escudo Grande de Corpo (Des máx. +2) e Destreza 5, sem armadura; ler CA | CA = 10 + 4 (escudo) + 2 (Des limitada pelo escudo) = **16**. Código: Des inteira → 19 (ACH-606). Conferir também −2 de ataque | pendente | pendente | E0 |
| RV-ITM-T17 |  | Amostra de conferência: abrir 25 armas, 15 armaduras e 10 escudos escolhidos ao acaso e comparar com a tabela do LJ p.275/278 | 50/50 iguais (script já deu 54/54 armas e todas as armaduras) | pendente | pendente | E1 |
| RV-ITM-T18 |  | Remover Impactante Menor com Maior instalado | Livro: Maior exige Menor → o sistema deve bloquear ou remover Maior junto. Código: deixa Maior (ACH-611) | pendente | pendente | E0 |
| RV-ITM-T19 | ★ | Propriedades manuais (Vorpal, Disruptora, Defensora...): adicionar e ler a lista «manual» na aba e na descrição | Cada uma aparece como **manual** com o texto do livro; nenhuma altera dano/CA sozinha. CDs para o Mestre: Vorpal 20 + For +4 = **24**; Disruptora 15 + Sab +3 + ½ nível 8 (4) = **22** | pendente | pendente | E0 |
| RV-ITM-T20 | ★ | Jogador (sem permissão de Mestre) abre a aba Aprimoramentos do próprio item e muda refinação | O Foundry deixa o jogador editar o próprio item (OK-03); conferir que o Mestre vê o mesmo valor depois de recarregar e que o desfazer funciona | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Regras além de 4 espaços são descartadas em silêncio (Sagrada + outras) | T05, T06: comparar o dano do cartão com a conta; ler a nota «N regra não coube» | fundir regras condicionais em `coalesceRules`, ou ampliar para 6 espaços, ou avisar na aba | P1 |
| Explosão em arma x3/x4 dá +2d10 em vez de +3d10/+4d10 | T04 | gerar `dados Nd10` com N = multiplicador da arma (ler da arma na hora do ataque) | P1 |
| Sagrada: +2 contra «mal» nunca vale sem tag manual | T05 com e sem a tag | criar tag derivada de tendência em `derivedTargetTags` (combat-port.ts:77) | P1 |
| `alvo=construto` (5 itens) nunca vale | T15 | trocar para `constructo` em `item-table.ts:1066,1076,1108,1608` | P1 |
| Tags `vampiro`, `lobisomem`, `rd`, `resistencia-elemental`, `flanqueado`, `conjurador` inexistentes | T15 | criar as tags derivadas (RD e flanqueado exigem estado de combate) ou documentar «digitar tag» | P2 |
| Obsidiana só vale em ataque simples | T14 | tirar `acao=attack` ou usar `acao=attack\|full-attack\|charge` | P2 |
| Escudo Grande de Corpo não limita Destreza | T16 | `dexCapOf` olhar também `kind === "shield"` | P2 |
| Escudos-base não aparecem no boneco e dois escudos cabem | abrir o boneco com um Broquel equipado e tentar um 2º escudo (07, RV-INV-T14) | preencher `bodySlot` «forearm» nos 4 escudos-base ou cair em «forearm» no `slotOf` | P2 |
| Coluna «Redução» da armadura não existe no código | ler a ficha de um Peitoral de Aço | converter em `resistencia-dano` por tipo (valores −1/−2) com regra de que RD de armadura soma só uma vez | P2 |
| Remover degrau de Impactante/Resistência deixa o degrau seguinte inválido | T18 | validar na ação remover e remover os dependentes | P2 |
| Salvar a aba muda `basePrice` duas vezes (duplicar valor) | T13 (salvar 3×) | já protegido (E1); manter o teste | P2 |
| Item antigo sem `upgrades` mostra preço 0 | abrir item sem aprimoramentos | usar defaults (já faz) | P3 |
| Dados da Comandante sem tipo viram o tipo da arma (regra do projeto diz concussivo) | T03: olhar o tipo da parcela | decisão de Lucas e padronizar | P3 |
| Arma de dois tipos usa só o primeiro em Ruína | arma «Cortante/Perfurante» com Ruína | escolher o tipo ou criar uma parcela por tipo | P3 |
| Soqueira guardada na mochila melhora golpe desarmado | colocar Soqueira na mochila e dar soco | exigir `passive.active === "on"` em `isKnuckle` (unarmed.ts) | P2 |
| Preço de propriedade cobrando só o degrau mais alto pode desvalorizar combinações | T13 | decisão de Lucas (ADR-086) | P3 |

## 5. Melhorias sugeridas
Antes de implementar, Lucas aprova cada uma.
1. **Quase pronto (esforço P, valor alto):** Alpha, Boa Confiança, Selvagem e Brisas (queda suave) usam a linguagem de efeitos que já existe; corrigir `construto`; tirar `acao=attack` da Obsidiana; Escudo Grande limitar Destreza; preencher `bodySlot` dos escudos-base.
2. **Esforço M, valor alto:** Defensora, Energia Brilhante, Espectral, Velocidade, Agravante, Disruptora, Vorpal, Estrondosa, Fortificação, Cura Canalizada.
3. **Deixar em texto (classe I):** Animado, Camuflagem, Dançarina, Armazenar Magia, Reflexão, Devolução, Empurrão.
4. Regra de alvo derivada de tendência (para Sagrada) e mais tags de alvo (vampiro, lobisomem, RD, flanqueado).
5. Explosão: usar o multiplicador real da arma.
6. Aviso visível na aba quando regras estourarem os 4 espaços.
7. Durabilidade: decidir a leitura (RV-UPG-04) e calcular dureza/PV pela propriedade ou raridade; metade dos PV → metade dos bônus; botão de conserto 1/3 do valor (ver [07](07-inventario-e-consumiveis.md)).
8. Coluna «Redução» das armaduras em `resistencia-dano` por tipo.
9. Besta de Repetição: rolar o dano 4 vezes.
10. Mochilas Extra-planar II-IV pesam 22,5/32,5/30 kg no livro; o mundo tem 12,5 kg em todas (ver 07).

## 6. Status e achados
Auditoria só de leitura (E1/E2); nenhum teste foi rodado no Foundry real. Seção 2 tem 84 linhas; veredito (linhas mistas contam em mais de um): **CONFERE 32**, **DIVERGE 14**, **NÃO AUTOMATIZADO 37**, **AMBÍGUO 5**. Propriedades manuais: das 10 de arma, **9 são automatizáveis** (Defensora, Energia Brilhante, Espectral, Estrondosa, Velocidade, Agravante, Disruptora, Vorpal em esforço M; Armazenar Magia e Dançarina em esforço G ou só texto); das 14 de armadura/escudo manuais, **8 são P ou M** (Alpha, Boa Confiança, Selvagem, Brisas-queda em P; Fortificação, Cura Canalizada, Absorção Cinética, Cegante, Toque Espectral, Empurrão, Deflexão em M) e 3 ficam em G ou texto.

Achados (também precisam ser copiados para [ACHADOS.md](ACHADOS.md)):
- **ACH-601 (P1)** Limite de 4 regras por arma: Sagrada +1 perde o `dano +2` contra o mal; Flamejante+Congelante+Afiada perde a margem; Ruína + Flamejante +2 perde 2 regras (`upgrades.ts:142`).
- **ACH-602 (P1)** Sagrada depende da tag «mal», que não é derivada de tendência (`combat-port.ts:77`).
- **ACH-603 (P1)** Explosões fixam `2d10` de crítico; armas x3 e x4 deveriam dar 3d10 e 4d10 (`upgrades.ts:113`).
- **ACH-604 (P2)** Coluna «Redução» (−1/−2 por tipo) das armaduras não está automatizada; penalidade dobrada sem Força mínima e +9 kg também não.
- **ACH-605 (P2)** Penalidades de ataque do Broquel (−1) e do Escudo Grande de Corpo (−2) e Defesa Total +5 não existem.
- **ACH-606 (P2)** `dexCapOf` ignora escudos: o Escudo Grande de Corpo (Des máx. +2) não limita a Destreza (`from-items.ts:29`).
- **ACH-607 (P2)** Durabilidade: +4 dureza/+10 PV por propriedade ou por item e por raridade (LJ 376 × LIM 3) não é calculada; metade dos PV → metade dos bônus não existe; nenhum item do mundo tem PV/dureza.
- **ACH-608 (P2)** Tags `vampiro`, `lobisomem`, `rd`, `resistencia-elemental`, `flanqueado`, `conjurador` não existem: Prata, Aço Rúnico, Aço Rubi, Pirita Dupla só valem com tag digitada.
- **ACH-609 (P3)** Soqueiras: Cravos e Lâminas têm crítico x2 no mundo (livro: sem crítico); a soqueira conta sem estar equipada e só a maior vale.
- **ACH-610 (P3)** Dado extra sem tipo (Comandante) vira o tipo da arma; regra do projeto diz concussivo [?].
- **ACH-611 (P2)** Remover Impactante Menor/Resistência menor deixa o degrau maior instalado.
- **ACH-612 (P2)** Obsidiana (armas) com `acao=attack` perde ataque total e investida.
- **ACH-613 (P1)** `alvo=construto` (5 itens) com grafia errada; a tag real é «constructo».
- **ACH-614 (P3)** Arma com dois tipos de dano: Ruína usa só o primeiro.
- **ACH-615 (P2)** Os 4 escudos-base não têm `bodySlot`; não entram no boneco e não são limitados.
- **ACH-616 (P3)** Mochila Extra-planar: todas as quatro pesam 12,5 kg no mundo (livro: 12,5/22,5/32,5/30 kg; o IV mais leve que o III parece erro do livro [?]).
