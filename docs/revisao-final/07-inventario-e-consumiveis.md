# 07 — Consumíveis, usos, cargas, durabilidade, contêineres, carga e boneco

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditoria só de leitura (livro × código × dados do mundo); nada foi conferido no Foundry real nesta área, então nenhuma linha passa de E1/E2. Livros: Livro do Jogador (LJ) p.270, 275, 285-290, 375-378; Livro dos Itens Mágicos (LIM) p.3, 101. A carga já tem prova própria no Foundry real (OK-01 em [ACHADOS.md](ACHADOS.md): 104/104 casos, E4, Mestre), mas só até Força 26.

## 1. Escopo
Entra: consumíveis (poções, bombas, itens alquímicos, proteções químicas, venenos, ervas), usos por dia/combate/hora/semana/carga, munição e quantidade, durabilidade (dureza, PV, metade dos PV, conserto), contêineres (mochilas, Mochila Extra-planar), carga e moedas, boneco de equipamentos e limites de espaços (ADR-085), vestir/tirar, itens de invocação/conjuração (varinha, pergaminho, saco de dormir). Fora: crafting (F), teleporte (F), ordem de iniciativa (F). Aprimoramentos, propriedades e minérios estão em [06](06-itens-e-aprimoramentos.md). Descanso longo e recursos de classe estão nas áreas de descanso/recursos.

Mundo de dados: 4.278 itens; 119 consumíveis; 958 itens de equipamento; 801 sem `quantity` (tratado como 1) e 157 com 1; nenhum com durabilidade preenchida; 29 venenos (pasta «Perigos/Venenos», todos com CD e duração); poções de cura I-V (20/60/180/250/500 PO), Estamina I-III, Mana I-III, 13 poções de erva, 13 bombas (45 PO cada), 19 itens alquímicos, 13 proteções químicas, munição de flecha/virote (24) e de bala (26).

## 2. Regras do livro e veredito

### 2.1 Carga e moedas (LJ p.375, 270)
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código | Veredito |
|---|---|---|---|---|---|
| RV-INV-01 | Tabela de carga para Força 1 a 26 (ex.: Força 10: média a partir de 33 kg, pesada a partir de 50 kg; 18: 100/150; 26: 306,5/460) | LJ 375 | A | `src/engine/inventory/load.ts` (`TABLE`) | **CONFERE** (26/26 linhas; E4 no Foundry, 104/104) |
| RV-INV-02 | Acima de Força 26 o livro manda somar «×10» por ponto, sem tabela; Lucas decidiu (ADR-087, 23/12/2026): Força 27 ou mais, média = Força × 13 kg e pesada = Força × 19 kg | LJ 375 + ADR-087 | A | `load.ts` (27+ ×13/×19) | **CONFERE** com o ADR (E2); ainda não instalado nem conferido no Foundry (ACH-701) |
| RV-INV-03 | «Chega ou ultrapassa» o limite já conta como carga: o peso igual ao limite entra | LJ 375 | A | `kg >= medium` em `load.ts` | **CONFERE** (leitura adotada; acima da pesada o livro não define [?]) |
| RV-INV-04 | Carga média: deslocamento pela metade, −4 de ataque, sem ação de rodada completa (sem total), perde Destreza na CA; −4 de iniciativa | LJ 375 | A | `condition-rules.ts:73-74` (`loseDex`, `speedMult 0.5`, `noFull`); `item-automation.ts:226-227` (ataque −4, iniciativa) | **CONFERE** (E1); a iniciativa só como número, ordem está fora do escopo |
| RV-INV-05 | Carga pesada: deslocamento 3 m, −6 de ataque, −8 de iniciativa, −6 em Reflexos, não corre, sem ação total, perde Destreza na CA | LJ 375 | A | `condition-rules.ts` (`speedCap 3`, `noRun`); `item-automation.ts:226-227` | **CONFERE** (E1) |
| RV-INV-06 | Carga pesada: +1 ponto de exaustão cumulativo por hora | LJ 375 | P | exaustão por hora é manual | **NÃO AUTOMATIZADO** (depende de relógio do mundo) |
| RV-INV-07 | A condição Carga Média/Pesada é aplicada e retirada sozinha ao mudar peso, Força ou itens | ADR-085 | A | `src/foundry/load-sync.ts` | **CONFERE** (E4 no Foundry, até Força 26) |
| RV-INV-08 | Moeda pesa 0,01 kg (100 moedas = 1 kg); lingote vale 400 moedas e pesa 1 kg | LJ 270 | A | peso das moedas em `load-sync.ts` (a conferir o campo exato) | **AMBÍGUO** (não localizei o peso das moedas no cálculo; E0) |
| RV-INV-09 | Itens guardados dentro de um recipiente não pesam para a carga do portador (mochila extra-planar) | LIM 101 | A | `loadOf` exclui itens com flag `container` (load-sync.ts:17) | **CONFERE** (E1) |
| RV-INV-10 | Item sem peso informado: o sistema não soma e conta como «desconhecido» | decisão do projeto | A | `unknownItems` em `loadOf` | **CONFERE** (E1) |

### 2.2 Contêineres e Mochila Extra-planar
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-INV-11 | Mochila Extra-planar I/II/III/IV guarda 125/250/500/750 kg | LIM 101 | A | `src/engine/inventory/container.ts` (capacidade 125/250/500/750 por tipo ou tag `recipiente:<kg>`) | **CONFERE** (E1) |
| RV-INV-12 | Peso da própria Mochila Extra-planar: 12,5 / 22,5 / 32,5 / 30 kg (o IV menor que o III parece erro do livro) | LIM 101 | A | mundo: as quatro pesam 12,5 kg | **DIVERGE** (ACH-702; o IV é [?]) |
| RV-INV-13 | Preços 2.500 / 5.000 / 7.400 / 10.000 PO | LIM 101 | A | mundo | **CONFERE** (E1) |
| RV-INV-14 | Não guarda seres vivos; sem recipiente dentro de recipiente | LIM 101 | A | `container.ts` (só `equipment`, sem aninhar) | **CONFERE** (E1) |
| RV-INV-15 | Conferir peso só no momento de guardar; aumentar a quantidade depois não revalida | decisão do projeto | A | `stowItem` (src/foundry/container.ts) | **AMBÍGUO** (pode passar da capacidade; ACH-703) |
| RV-INV-16 | Mochila comum «aguenta 45 kg»; baús: dureza/PV (pequeno 8/9, médio 9/10); aljava 30 flechas | LJ 270-272 | P | texto; tag `recipiente:<kg>` só se o item a tiver | **NÃO AUTOMATIZADO** (mochila comum sem capacidade; ACH-704) |

### 2.3 Boneco de equipamentos e limites de espaço (ADR-085)
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-INV-17 | Dedos: no máximo 2 anéis; bijuterias: até 3; demais espaços 1 item | LIM 3, 129 | A | `slotCapacity` (`equip-doll.ts:24`: dedos 2, bijuteria 3, resto 1) | **CONFERE** (E1) |
| RV-INV-18 | Ao exceder o limite, o boneco só decide qual item sai; nenhuma regra mecânica bloqueia (ADR-085) | ADR-085 | A | `crowdedBy` (`equip-doll.ts:40`) | **CONFERE** (E1) |
| RV-INV-19 | Armadura sempre no espaço «corpo»; escudo no «antebraço» | LJ 276-278 | A | `slotOf` (`equip-doll.ts:26`) | **DIVERGE** (escudos-base sem `bodySlot` não entram no boneco; ACH-705 = ACH-615 de [06]) |
| RV-INV-20 | Boneco é só exibição e atalho; equipar = ligar/desligar (`passive.active`) | ADR-085 | A | `actor-sheet.ts:217,229,483` | **CONFERE** (E1) |
| RV-INV-21 | Equipamento «auto» (sem ligar) fica desligado: não soma bônus | decisão do projeto | A | `passive.active === "on"` | **CONFERE** (E1) |
| RV-INV-22 | Sintonização: 1 hora vestindo | LIM 3 | I | não automatizado (hora narrativa) | **NÃO AUTOMATIZADO** (classe I) |
| RV-INV-23 | Vestir/tirar: tempos por tipo de armadura e escudo, auxílio = metade, rápido = metade do bônus | LJ 277 | I | não automatizado | **NÃO AUTOMATIZADO** (classe I) |

### 2.4 Durabilidade
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-INV-24 | Dano a objeto: a dureza abate de cada golpe (dano − dureza, mín. 0); magia que mira o PV do objeto entra inteira | LJ 376 | A | `damage` em `src/engine/items/durability.ts`; botões em `item-sheet.ts:220-235` | **CONFERE** (E1) |
| RV-INV-25 | Objeto com 0 PV ou menos: destruído; o sistema só avisa e não apaga o item | LJ 376 | A | `destroyed` em `durability.ts` | **CONFERE** (E1; por segurança não apaga) |
| RV-INV-26 | Item com metade dos PV totais ou menos fornece metade de tudo (ou nada) | LJ 376 | A | não existe | **NÃO AUTOMATIZADO** (ACH-706) |
| RV-INV-27 | Conserto: gastar 1/3 do valor total do item, 1 hora no mínimo, com ferreiro | LJ 376 | P | `repair` recebe o número de PV digitado; a conta de 1/3 do valor e o tempo não existem | **NÃO AUTOMATIZADO** (ACH-707); crafting/ofício fora de escopo |
| RV-INV-28 | Item mágico: +4 de dureza e +10 PV (por propriedade, LJ 376) ou por item e raridade (LIM 3: Raro +5/+11, Muito Raro +11/+15, Lendário +14/+17, Artefato +20/+20) | LJ 376 / LIM 3 | A | existem `boost`/`unboost` (Ajustes Mecânicos, durability.ts), mas nada liga a propriedade ao bônus; nenhum item do mundo tem PV/dureza | **AMBÍGUO** (leituras diferentes; ACH-708 = ACH-607) |
| RV-INV-29 | Material com tamanho Grande: +4 dureza e +8 PV | LJ 272-273 | P | só texto | **NÃO AUTOMATIZADO** |
| RV-INV-30 | Varinha 40 cargas, 0,5 kg, dureza 4, PV 4; pergaminho 0,25 kg; CD de Usar Instrumentos Mágicos 22 + círculo (varinha) e 21 + círculo (pergaminho) | LIM 3 | P | `uses` com período «carga» em `src/engine/items/uses.ts`; CD por perícia não | **CONFERE** (cargas) / **NÃO AUTOMATIZADO** (CD) |

### 2.5 Consumíveis, usos e munição
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-INV-31 | Usar um consumível gasta 1 da quantidade; poção/estamina/mana aplicam o efeito do campo `use`/`heal` | LJ 285+ | A | `useItem` em `src/foundry/item-use.ts:93+`; `quantity − 1` na linha 344 salvo `keep`/munição | **CONFERE** (E1) |
| RV-INV-32 | Quantidade em branco (`null`): tratada como 1; ao usar grava 0 e o item permanece (não é apagado) | decisão do projeto | A | `item-use.ts:175` (`qty` padrão 1) | **CONFERE** (E1); o item com quantidade 0 fica na ficha (ACH-709) |
| RV-INV-33 | Poções de cura I-V curam 1d6+1 até 5d6+5; Estamina I-III +1/+2/+3; Mana I-III recuperam espaço de magia de círculo 1/2/3 | mundo (p.285+) | A | campo `heal`/`use` dos itens; `spendUse`/`usesFor` (`item-use.ts:55-80`) | **CONFERE** (E1; não li as páginas das poções; conferir no texto do livro no teste) |
| RV-INV-34 | Usos por período: dia, combate, hora, semana, carga; descanso longo restaura dia/combate/hora (não semana, não carga) | LJ/LIM | A | `src/engine/items/uses.ts`; `restoreUses` item-use.ts:80 | **CONFERE** (E1) |
| RV-INV-35 | Saco de Dormir Encantado: 1×/dia, 1 hora; 1d8+1 PV, −1 exaustão, recupera 1 espaço até o 4º círculo, livra de veneno/doença de CD até 16 | LIM | P | `uses` dia; efeitos parciais | **AMBÍGUO** (não li o item do mundo; testar) |
| RV-INV-36 | Bombas: 45 PO cada; dano e efeito por tipo (ex.: 1d8 elemental, alcance 9 m) | LJ 285+ | P | item do mundo (13 bombas) | **CONFERE** (preço, E1); efeitos de área/Reflexos como texto [?] |
| RV-INV-37 | Fogo Alquímico: 500 ml, arremesso a 4,5 m, 1d6+1 fogo; Reflexos CD 15 ou gosma 5 rodadas (+1d4 de fogo); uso acaba o item | LJ 287 | P | item do mundo | **AMBÍGUO** (a gosma +1d4 por 5 rodadas é estado temporário; conferir o que o item faz) |
| RV-INV-38 | Óleo de Dureza: +5 dureza e +6 PV por 3 horas em item médio ou menor de metal; Cápsula do Vigor: 6 PV temporários por 1 hora; Cápsula para Batalha: +1 BBA por 1 hora; Óleo de Vistalonga: +1 Investigação por 1 hora | LJ 286-287 | P | efeito com duração via `spellFx`/`boost` | **AMBÍGUO** (a duração em horas existe; conferir se cada item tem efeito automático) |
| RV-INV-39 | Pólvora: 500 g, até 10 usos; explode em 1,5 m causando 2 de fogo | LJ 287 | P | usos como quantidade | **NÃO AUTOMATIZADO** (explosão) |
| RV-INV-40 | Venenos: 4 vias (contato, ingestão, inalação, ferimento); Fortitude a cada 1 hora com +2 de CD cumulativo; não se infecta duas vezes pelo mesmo | LJ 377-378 | A | `src/engine/hazards/hazards.ts` (`stageDc`, `totalTests`, `specOf`); 29 venenos com CD e duração no mundo | **CONFERE** (E1; teste E2 existe) |
| RV-INV-41 | Medicina antes do teste (2×/dia): CD = a do estágio atual (−4 em si mesmo); sucesso dá +3 no teste de Fortitude; só uma pessoa ajuda | LJ 378 | A | comentário e motor em `hazards.ts` | **CONFERE** (E1; limite 2×/dia a conferir) |
| RV-INV-42 | Veneno em arma: ação padrão com ataque de oportunidade; some ao acertar; até 7 flechas por aplicação; some em 12 horas | LJ 378 | P | não achei aplicação de veneno em arma | **NÃO AUTOMATIZADO** (ACH-710) |
| RV-INV-43 | Munição: cada ataque gasta 1 unidade; arma «armada» (flecha armada) usa a regra da munição e gasta 1 por ataque | LJ 272-275 | A | `src/foundry/armed.ts` (`weaponRulesWithArmed`, `spendArmed`); munição com quantidade 0 é ignorada | **CONFERE** (E1) |
| RV-INV-44 | «Desconto de quantidade» da munição | — | [?] | não localizei a regra no texto lido (tabela de munição é imagem) | **AMBÍGUO** (não localizado; pedir a Lucas a página) |
| RV-INV-45 | Flecha de prata: +3 contra vampiros, fadas e lobisomens (e vale contra RD/prata); flecha de adamante: +3 contra constructos; elementais +1 do tipo; curativa 1d6+1; atordoante Fort 16 | LJ 272-275 | P | `item-table.ts:1066,1076,1108` (`alvo=construto` com grafia errada) | **DIVERGE** (ACH-711 = ACH-613 de [06]) |
| RV-INV-46 | Besta de Repetição: «dano rolado quatro vezes» | LJ 275 | A | não automatizado | **NÃO AUTOMATIZADO** (ver [06]) |

### 2.6 Itens de invocação/conjuração e golpe desarmado com soqueira
| ID | Regra | Livro (p.) | Classe | Código | Veredito |
|---|---|---|---|---|---|
| RV-INV-47 | Itens que conjuram magia (varinha, pergaminho, poção de magia): `use.cast` conjura a magia pelo catálogo, gastando carga/quantidade | LIM 3 | P | `item-use.ts` (`use.cast`) | **CONFERE** (E1; nível de conjurador e CD do item a conferir) |
| RV-INV-48 | Soqueira melhora o golpe desarmado só quando equipada | LJ 275 | A | `unarmed.ts` (`isKnuckle` por nome `^soqueira`, sem exigir equipada) | **DIVERGE** (ACH-712 = ACH-609 de [06]) |
| RV-INV-49 | Itens de companheiro/invocação: aura `companheiros<raio>` exige a flag `owner` do companheiro | decisão do projeto | A | `aura-runtime.ts` | **CONFERE** (E1) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Preparação comum: o testador cria itens `ZZ-` no mundo de teste e personagens `ZZ-Força N`, entrega os itens ao jogador (que usa/equipa a partir da própria ficha) e o Mestre confere o resultado. Dados fixos (resultado de cada dado definido). Quando o item de referência for do mundo (poções etc.), dar uma cópia ao jogador.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-INV-T01 | ★ | Personagem Força 10 com pesos 32,5 / 33 / 49,5 / 50 kg de itens | 32,5 kg: sem condição; **33 kg: Carga Média** (≥ 33); 49,5: média; **50 kg: Carga Pesada** (≥ 50). Média: −4 ataque, deslocamento ÷ 2; pesada: −6 ataque, deslocamento 3 m, −6 Reflexos | pendente | pendente | E4 (Mestre, Força ≤ 26) |
| RV-INV-T02 | ★ | Força 27 (decisão ADR-087): pesos 350,5 / 351 / 512,5 / 513 kg | média a partir de 27 × 13 = **351 kg**, pesada a partir de 27 × 19 = **513 kg**. Repetir com Força 30: 390 / 570 kg e Força 35: 455 / 665 kg | pendente | pendente | E2 |
| RV-INV-T03 | ★ | Carga: mover item para dentro da Mochila Extra-planar II; olhar a carga antes e depois | Item de 100 kg sai da carga do portador; a mochila pesa 22,5 kg pelo livro (o mundo tem 12,5; ACH-702). Carga cai 100 kg | pendente | pendente | E0 |
| RV-INV-T04 | ★ | Mochila Extra-planar II (capacidade 250): guardar 250 kg; tentar guardar mais 1 kg; depois aumentar a quantidade de um item já guardado | 250 kg cabe; **251 kg é recusado** (aviso). Aumentar a quantidade depois não revalida: passa de 250 (ACH-703) | pendente | pendente | E0 |
| RV-INV-T05 | ★ | Tentar guardar outra mochila dentro da mochila e guardar uma criatura/ator | Recusado nos dois casos (sem aninhar, sem ser vivo) | pendente | pendente | E0 |
| RV-INV-T06 | ★ | Dar Poção de Cura III (3d6+3), PV 10/40, dados 4, 4, 4; jogador usa | Cura = 4 + 4 + 4 + 3 = **15**; PV 25/40; quantidade 2 → **1** | pendente | pendente | E0 |
| RV-INV-T07 | ★ | Poção sem quantidade preenchida (campo vazio); usar | Efeito aplicado; quantidade vira **0** e o item **permanece** (não é apagado). Usar de novo: avisa «acabou» (ACH-709) | pendente | pendente | E0 |
| RV-INV-T08 | ★ | Poção de Estamina II e Poção de Mana III; usar | Estamina II: **+2** (ver campo do item); Mana III: recupera 1 espaço de **3º círculo**; a ficha mostra o espaço de volta | pendente | pendente | E0 |
| RV-INV-T09 | ★ | ZZ-Item «1 uso por dia»; usar; descansar longo | Usa uma vez; segunda vez recusa; depois do descanso longo volta a 1. Item «por semana» e «por carga» **não** voltam no descanso longo | pendente | pendente | E0 |
| RV-INV-T10 | ★ | Dar Bomba flamejante (45 PO) a um jogador; arremessar a 9 m, dado 5 (1d8) | Dano = **5** de fogo (+ efeito de texto); quantidade −1; preço do item 45 PO | pendente | pendente | E0 |
| RV-INV-T11 | ★ | Flecha de prata (20 unidades); atirar 3 vezes contra fada, vampiro, constructo | Quantidade **17**; contra fada **+3**; vampiro **+3** (código: sem tag, +0; ACH-608); constructo sem prata: +0. Flecha de adamante contra constructo: +3 (código `alvo=construto` errado; ACH-613) | pendente | pendente | E0 |
| RV-INV-T12 | ★ | Veneno «Bile de Dragão» (CD 28, 3 h, 1d10 de Força, ferimento): aplicar no alvo; testes de Fortitude a cada hora | CDs dos testes: **28, 30, 32** (+2 por teste; 3 testes para 3 h). Falha = 1d10 de dano de Força (dado 6 → Força −6). Segunda aplicação do mesmo veneno é recusada | pendente | pendente | E0 |
| RV-INV-T13 | ★ | Mesmo veneno; Medicina de outro personagem antes do teste: CD = 28 (estágio 1) e depois no próprio infectado | Em outro: CD **28**; em si mesmo: **24** (−4). Sucesso: +3 em Fortitude (só uma pessoa ajuda); terceiro uso no dia recusado | pendente | pendente | E0 |
| RV-INV-T14 | ★ | Boneco: equipar 3 anéis (dedos) e 4 bijuterias; um Broquel e um Escudo Leve | 3º anel: **sai o mais antigo** (limite 2); 4ª bijuteria sai a mais antiga (limite 3); Broquel/Escudo base: aparecem no antebraço (ACH-705 pode falhar: não aparecem e os dois ficam equipados) | pendente | pendente | E0 |
| RV-INV-T15 | ★ | Durabilidade: ZZ-Machete PV 10/10 dureza 4; golpe de 9, depois golpe de 3 | 9 − 4 = **5** de dano → PV 5/10; 3 − 4 = **0** → PV 5/10. Magia que mira o objeto: dano inteiro. PV ≤ 0: aviso «destruído», item permanece | pendente | pendente | E0 |
| RV-INV-T16 | ★ | Durabilidade: com PV 5/10 (metade ou menos), Espada +2 do jogador | Livro: o item dá **metade** de tudo. Código: nada muda (**+2 inteiro**; ACH-706) | pendente | pendente | E0 |
| RV-INV-T17 |  | Conserto: item de valor 12.015 PO; digitar custo | Custo do livro: 12.015 ÷ 3 = **4.005 PO**, ao menos 1 hora; o sistema só tem campo de PV a recuperar (ACH-707) | pendente | pendente | E0 |
| RV-INV-T18 |  | Moedas: dar 400 moedas e 1 lingote | 400 × 0,01 = **4 kg**; lingote 1 kg (vale 400 moedas) → total **5 kg** de carga | pendente | pendente | E0 |
| RV-INV-T19 | ★ | Soqueira: guardar na mochila e dar soco; depois equipar | Livro: sem equipar, **sem** bônus. Código: bônus mesmo guardada (ACH-712) | pendente | pendente | E0 |
| RV-INV-T20 | ★ | Munição armada (20 flechas); atirar 3 vezes; arma sem flecha | Quantidade **17**; sem munição (0): sem as regras da munição (e aviso) | pendente | pendente | E0 |
| RV-INV-T21 |  | Varinha de 40 cargas; usar 5 vezes; descansar longo | Cargas **35**; descansar longo não repõe carga | pendente | pendente | E0 |
| RV-INV-T22 | ★ | Jogador tenta mover item da Mochila de outro jogador/ator sem permissão | Foundry recusa (OK-03); conferir também com Mestre editando depois de recarregar | pendente | pendente | E5 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Item guardado numa mochila mágica continua pesando (ou deixa de pesar quando sai) | T03: olhar a carga antes e depois, desfazer | revisar a flag `container`; recalcular a carga ao desfazer | P1 |
| Aumentar a quantidade de item já guardado passa da capacidade | T04 | revalidar no `updateItem` do item guardado ou mostrar aviso | P2 |
| Quantidade vazia grava 0 e deixa item fantasma | T07 | tratar `null` como 1 e apagar/ocultar ao chegar a 0 (com opção) | P2 |
| Condição Carga Média/Pesada fica «grudada» depois de guardar ou descartar item | T01/T03 | `load-sync` recalcular em cada atualização | P1 |
| Força ≥ 27 fica sem Carga (antes da correção ADR-087) | T02 | já corrigido no código 0.87.3 (não instalado); instalar e conferir | P2 |
| Moedas e lingotes não entram no peso | T18 | incluir moedas no `loadOf` (0,01 kg) | P2 |
| Dois escudos equipados porque o escudo-base não tem lugar no boneco | T14 | `bodySlot` «forearm» nos 4 escudos-base | P2 |
| Quarto anel ou 5ª bijuteria fica equipado (limite 2 e 3 só decidem quem sai) | T14 | confirmar a decisão do ADR-085; avisar na tela | P3 |
| Veneno aplicado duas vezes ou CD sem o +2 cumulativo | T12 | teste do motor `hazards.ts` (E2) e conferir no cartão | P2 |
| Medicina usada mais de 2×/dia | T13 | contador diário por ator | P3 |
| Durabilidade não reduz bônus quando o item fica na metade dos PV | T16 | decisão de Lucas e implementar `halved(d)` com efeito nos bônus | P2 |
| Munição desconta 2× (arma armada + uso) ou não desconta | T20 | `spendArmed` 1 por ataque; teste com ataque total | P1 |
| Item usado por jogador sem permissão (Mestre fora da sessão) é aplicado em outro ator | T22 | ADR-037 (sem GM, não elevar) | P1 |
| Soqueira guardada na mochila melhora golpe desarmado | T19 | exigir equipada em `isKnuckle` | P2 |
| Mochila Extra-planar II-IV com peso errado altera a carga do jogador | T03 | corrigir o peso no mundo (22,5/32,5/30) | P3 |
| Veneno em arma não existe: Mestre aplica por texto | T12 + aplicação em arma | futuro: flag `poison` na arma com 7 flechas/12 h | P3 |

## 5. Melhorias sugeridas
Cada uma precisa de aprovação de Lucas antes de implementar.
1. **Mochilas (esforço P):** corrigir o peso da Mochila Extra-planar II/III/IV no mundo (22,5/32,5/30, o IV é [?]); dar capacidade de 45 kg à mochila comum; revalidar capacidade quando a quantidade de item guardado sobe.
2. **Moedas (esforço P):** incluir moedas e lingotes no peso (0,01 kg e 1 kg/lingote) e mostrar na tela de carga.
3. **Quantidade (P):** campo vazio vira 1 na criação do item; botão «apagar item vazio» opcional (nunca apagar sozinho).
4. **Durabilidade (M):** decidir a leitura (por propriedade ou por item e raridade); calcular dureza/PV mágicos pelos Aprimoramentos; botão «Consertar» com custo 1/3 do valor; metade dos PV reduz bônus (decisão de Lucas).
5. **Escudos (P):** `bodySlot` «forearm» nos escudos-base; Des máx. e penalidades de ataque (ver [06]).
6. **Venenos em arma (M):** botão «aplicar veneno» (ação padrão, 7 flechas, 12 h).
7. **Descanso:** botão rápido «restaurar usos por semana» (hoje só manual) no início da semana.
8. **Relatório de carga para Força ≥ 27:** mostrar «regra da casa ADR-087» na tela.
9. **Medicina 2×/dia:** contador por ator.
10. **Teste de consistência no GitHub (depois da bateria):** script que lista itens com peso/quantidade/uso inconsistentes.

## 6. Status e achados
Auditoria só de leitura (E1/E2); nenhuma verificação no Foundry real além da prova existente de Carga até Força 26 (OK-01). Seção 2 tem 49 linhas; veredito (linhas mistas contam em mais de um): **CONFERE 28**, **DIVERGE 4**, **NÃO AUTOMATIZADO 11**, **AMBÍGUO 7**. Achados (copiar para [ACHADOS.md](ACHADOS.md)):
- **ACH-701 (P2)** Carga para Força 27 ou mais (×13 e ×19, ADR-087) está só no código e testes (E2); falta instalar e conferir no Foundry (C-01).
- **ACH-702 (P3)** Mochila Extra-planar II/III/IV com 12,5 kg no mundo; livro 22,5/32,5/30 kg (IV < III parece erro do livro [?]).
- **ACH-703 (P2)** Contêiner confere o peso só ao guardar; aumentar quantidade depois ultrapassa a capacidade.
- **ACH-704 (P3)** Mochila comum («aguenta 45 kg») e aljava (30 flechas) sem capacidade automática.
- **ACH-705 (P2)** Escudos-base sem `bodySlot` (igual a ACH-615).
- **ACH-706 (P2)** Item na metade dos PV deveria dar metade do bônus (LJ 376): não existe.
- **ACH-707 (P3)** Conserto = 1/3 do valor e 1 hora: só há campo manual de PV; custo não calculado.
- **ACH-708 (P2)** Dureza/PV mágicos: dois textos do livro dizem coisas diferentes e nada calcula (igual a ACH-607).
- **ACH-709 (P2)** Consumível sem quantidade vira 0 ao usar e o item fica na ficha.
- **ACH-710 (P3)** Veneno em arma (ação padrão, 7 flechas, some em 12 h) não existe.
- **ACH-711 (P1)** Flecha/Bala de adamante e Recobrir com Adamante usam `alvo=construto` (grafia errada).
- **ACH-712 (P2)** Soqueira conta sem estar equipada.
- **ACH-713 (P2)** Pergunta aberta: a regra de «desconto de quantidade» de munição não foi localizada no texto lido; pedir a página a Lucas.
- **ACH-714 (P3)** Peso das moedas e lingotes no cálculo de carga não foi localizado no código lido [?].

Não verifiquei (marcado E0): efeitos exatos de cada poção/bomba/item alquímico do mundo, tabela de munição em imagem, tempo de vestir/tirar, moedas no `loadOf`, limite 2×/dia de Medicina.
