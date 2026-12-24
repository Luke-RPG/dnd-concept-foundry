# 10 — Talentos, habilidades, classes e raças

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> **Esta área: classificação A/P (mista) · evidência dos achados: E0/E1** (livro lido como imagem/texto e comparado com dado/código; nada foi aberto no Foundry real). Autor: auditor somente-leitura.

## 1. Escopo

Cobre: (a) tabelas de classe do livro × dados do mundo (BBA, Fortitude, Reflexos, Vontade, espaços de magia, perícias, características por nível); (b) 12 raças × dados (atributos, dado de vida, tamanho, deslocamento, sentidos, RM) e a tabela de subtipos da p.16; (c) amostra de talentos e habilidades (de classe e de raça) por tipo de automação; (d) regras de progressão (talentos por nível, graduações, pré-requisitos, descer de nível, concessões, escolhas); (e) itens marcados `[i]` em `docs/PENDENCIAS.md` que na verdade têm número no livro.

Fora: teleporte, ordem de iniciativa e crafting (F). Cálculo de dano/ataque/CA em si ficam em [04](04-ataque-e-acerto.md), [05](05-dano.md) e [09](09-efeitos-e-condicoes.md); espaços de magia e conjuração em área própria de magias.

**Método e limites (honestidade):**
- Oráculo independente = o livro. As tabelas de classe e a tabela de subtipos (p.16) são **imagens** no PDF: renderizei cada página (página do PDF = página do livro) e li à vista. Texto de talentos/habilidades: texto extraído do livro.
- **Dados do mundo**: usei o export `.local/bateria/pool4.json` (21/12/2026, tirado do mundo real: 42 classes, 43 raças). O arquivo `scratchpad/res/world-items.json` (23/12) **não contém** `classData`/`raceData`, só `category`, `profile`, `grants`, `choices`, `effects`, `auto`... Ou seja: posso ter perdido alteração feita no mundo depois de 21/12. Antes de fechar os achados de classe, **reexportar** e rodar de novo (item 5 das Melhorias).
- Conferência visual completa (BBA, Fo, Re, Vo, espaços, perícias, características, nos 20 níveis): **20 classes** (Guerreiro, Mago, Bárbaro, Clérigo, Feiticeiro, Paladino, Patrulheiro, Bruxo, Ladino, Alquimista, Arqueiro, Artífice, Autocrata, Bardo, Cavaleiro, Cozinheiro, Druída, Espiritualista, Geomante, Monge) + **Senhor da Guerra e Xamã** (só saves/espaços, onde achei os erros). As outras ~20 foram conferidas **somente pela assinatura dos modelos A/B** dos saves contra o arquivo de OCR do projeto (`.local/catalogo/cls.json`), **não** visualmente: ficam como «parcialmente conferidas» (ver RV-CLS-21).
- A bateria de 21/12 (`docs/bateria/RELATORIO-FINAL.md`) só provou «abre/usa sem erro» e comparou classes com a própria tabela (circular). Nada aqui é E4.
- Ordem de grandeza da amostra de talentos/habilidades: **49 talentos** e **55 habilidades** (34 de classe + 21 de raça), abaixo de 50/40 só no caso dos talentos (49): disse isso em vez de inflar.

## 2. Regras do livro e veredito

Legenda de veredito: CONFERE · DIVERGE · NÃO AUTOMATIZADO (NA) · AMBÍGUO. «Linha» = linha da tabela de itens `src/data/item-table.ts` (nome `::` usos `::` efeitos `::` uso JSON `::` nota `::` regras). Números de linha do arquivo mudam; procure pelo nome.

### 2.1 Tabelas de classe (livro × dado `classData` do pool4)

| ID | Regra | Livro (p.) | Classe | Onde está no código | Veredito |
|---|---|---|---|---|---|
| RV-CLS-01 | Guerreiro: BBA/Fo/Re/Vo = A/A/B/B (BBA 1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,8,8; B = 0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,6,6); 4+mod Int perícias | 156 | A | `classData.levels` (item de classe); `src/engine/progression/class-table.ts` | CONFERE (20 níveis) |
| RV-CLS-02 | Mago: A/B/B/A; 5+Int; espaços 0º..9º (começa 3/1, chega a 4 por círculo) | 179 | A | idem | CONFERE |
| RV-CLS-03 | Bárbaro A/A/B/B; Fúria 2+mod Con → 10+mod Con por dia | 104 | A | idem + `src/engine/items/class-uses.ts` (`[Fúria: N+mod cons.]`) | CONFERE |
| RV-CLS-04 | Clérigo A/A/B/A; conjura com Sab; espaços | 119 | A | idem | CONFERE |
| RV-CLS-05 | Feiticeiro A/B/B/A; espaços 4/3, 4/4, 5/5, 6/6/3 … 6 por círculo | 146 | A | idem | CONFERE (espaços); **«Magias Conhecidas» do livro não existe no dado** (RV-CLS-17) |
| RV-CLS-06 | Paladino A/A/B/A; espaços 1º a 4º | 223 | A | idem | CONFERE |
| RV-CLS-07 | Patrulheiro A/A/A/B; espaços 1º a 4º | 239 | A | idem | CONFERE |
| RV-CLS-08 | Bruxo A/A/B/A; espaços | 111 | A | idem | CONFERE |
| RV-CLS-09 | Ladino A/B/A/B; 10+Int; Ataque Furtivo 1d6 → 10d6 | 169 | A | idem + `classDiceAt` | CONFERE |
| RV-CLS-10 | Alquimista A/A/B/A · Arqueiro A/B/A/B · Artífice A/A/B/B · Cozinheiro A/A/B/B | 84, 91, 95, 129 | A | idem | CONFERE |
| RV-CLS-11 | Autocrata A/A/B/A; espaços só a partir do 3º nível; Inspirar Dano 1–5/dia | 100 | A | idem | CONFERE nos saves e espaços; **dígitos soltos** nas características (RV-CLS-18) |
| RV-CLS-12 | Bardo A/B/A/A, **sem espaços** (Repertório 2+mod Car → 11+mod Car) · Cavaleiro A/A/B/A (Desafio 1–5/dia) · Druída A/A/B/A · Geomante A/B/B/A · Espiritualista A/A/A/A | 107, 116, 136, 148, 141 | A | idem | CONFERE |
| RV-CLS-13 | Monge A/A/A/A; coluna «quant. Chi» do livro: nível 1 «–», nível 2 = 2, nível 3 = 3 … nível 20 = 20 | 194 | A | `classUsesAt` (regex `[Chi: N]`) em `class-uses.ts` | **DIVERGE**: no dado o pool de chi só existe de `[Chi: 10]` ao 20. Níveis 2 a 9 **sem pool** (ACH-10-03) |
| RV-CLS-14 | **Senhor da Guerra**: Reflexos «B» (0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,**7,7**) | 261 | A | `classData.levels.lN.reflex` | **DIVERGE**: dado tem 1,1,1,2,…,6,6,6,**7,7** (+1 acima do livro nos níveis 1–18; 19–20 iguais). Origem: transcrição do projeto em `.local/catalogo/apply.json` (ACH-10-01) |
| RV-CLS-15 | **Xamã**: Reflexos «B» (+0 nos 3 primeiros … +5 no 18, +6 nos 19–20); Fo A, Vo A, espaços ok | 265 | A | idem | **DIVERGE**: dado usa «A» (1…8): +1 a +2 acima do livro em **todos** os 20 níveis (ACH-10-02) |
| RV-CLS-16 | Artífice: coluna «Infusões Conhecidas» (–,2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,7,7,7,8) | 95 | I/P | não existe no `ClassData` | NA (número fechado, sem campo) (ACH-10-08) |
| RV-CLS-17 | Feiticeiro: coluna «Magias Conhecidas» (nível 1: 4/2; 2: 5/2; 3: 5/3; 4: 6/3/1 … 20: 9/5/5/4/4/4/3/3/3/3) | 146 | P | `classData` só guarda espaços; `src/engine/spells/prepared.ts` não limita magias conhecidas | NA (limite de magias conhecidas não é verificado) (ACH-10-08) |
| RV-CLS-18 | Texto de característica por nível deve ser limpo (o parser lê `N/dia` e dígito final como valor) | 100 | A | `class-uses.ts` regex `classValueAt` (`...\s+\+?(\d{1,3})(?:\/...)?\s*$`) | **DIVERGE (P3)**: no Autocrata, nível 8 «Inspirar Dano 3/dia **4**» e nível 20 «Benção Plena do Oculto **4**» (dígito de espaço de magia vazou do OCR). O segundo cria um valor falso 4 em `classValueAt` |
| RV-CLS-19 | Místico: conjura e prepara; Bardo: sem espaços | 187, 107 | P | Místico tem `castAbility` vazio com `prepares=true` e espaços | AMBÍGUO: sem atributo de conjuração a CD/espaços de Místico ficam sem base. Conferir o livro p.187 qual atributo (não li) (ACH-10-10) |
| RV-CLS-20 | Dado de vida **não** é da classe, vem da raça (livro p.10: «dados de vida … as raças já possuem seus devidos dados de vida») | 10 | A | `profile.hitDie` da raça; `src/engine/progression/hit-dice.ts` | CONFERE |
| RV-CLS-21 | As demais ~20 classes (Guardião, Inquisidor, Invocador, Lâmina Maldita, Magimodelador, Magus, Mediador, Natiespírito, Ninja, Odalisca, Oráculo, Pistoleiro, Psiônico, Pirata, Professor, Ritualista, Rompante, Sacerdote, Samurai, Místico) | 116–265 | A | idem | **NÃO conferidas visualmente** (só assinatura A/B). Em aberto |

### 2.2 Raças (12) — atributos, dado de vida, tamanho, deslocamento, sentidos, RM

| ID | Regra (livro) | Livro | Classe | Onde está no código | Veredito |
|---|---|---|---|---|---|
| RV-RAC-01 | Alto Elfo: +2 Int/−2 Con, d8, médio, 9 m, penumbra, RM 8 + ½ nível, Descanso Mágico (1/dia, recupera 1 espaço até 4º com ação rápida) | cap. Raças | A | `raceData`/`profile` (`rmBase=8, rmHalfLevel`); `Descanso Mágico :: 1/dia ... {"slot":4,"slotUpTo":true}`; `src/engine/traits/traits.ts` `spellResistance` | CONFERE |
| RV-RAC-02 | Anão: +2 Con/−2 Car, d10, 6 m, visão no escuro | idem | A | idem | CONFERE |
| RV-RAC-03 | Autômato: +3 Con/+1 Int/−4 Car, d10 | idem | A | idem | CONFERE |
| RV-RAC-04 | Celeste: +2 Sab/+1 Car, d8 | idem | A | idem | CONFERE |
| RV-RAC-05 | Draconato: +2 For/+1 Car, d10; tabela de subtipos dá Fort +1 | idem, p.16 | A | `SUBTYPE_TABLE` em `src/engine/progression/subtypes.ts` | CONFERE |
| RV-RAC-06 | Drow: +1 Des/+2 Car, d8, visão no escuro | idem | A | idem | CONFERE |
| RV-RAC-07 | Gnomo: +2 Int/−2 For, d6, pequeno, 6 m, penumbra | idem | A | idem | CONFERE |
| RV-RAC-08 | Halfling: +2 Des/−2 For, d6, pequeno, 6 m | idem | A | idem | CONFERE |
| RV-RAC-09 | Humano: **+1 em qualquer atributo (escolha)**, d8, 9 m; subtipo Humanoide (humano) = +1 talento; Natureza Eclética (+1 ponto de perícia no 1º nível e a cada nível); Natureza Progressiva (+1 talento) | idem, p.16 | P | `raceData` do humano está **zerado**; subtipo ok; sem linha para as duas Naturezas | **PARCIAL**: +1 talento CONFERE; escolha de +1 atributo e +1 ponto de perícia por nível **NA** (ACH-10-09) |
| RV-RAC-10 | Meio-Orc: +2 For/−2 Int, d10, penumbra; Ameaçador +2 racial Intimidar | idem | A | `Ameaçador :: pericia:intimidar +2 racial` | CONFERE |
| RV-RAC-11 | Pixie: +3 Des/+5 Car/−5 For/−3 Con, **d3**, pequeno, 6 m + voo 12 m, penumbra, RM 15 + mod Car, +4 sorte na CA, +5 racial contra compulsão/paralisia/sono/ilusão; dano de prata trata como Fada | idem | A/P | `Sangue Faérico :: rm 15 ; rm +1xmod-car ; resistencia +5 racial ...`; `Pequeninos além do normal :: ca +4 sorte` | CONFERE (prata é nota à mão) |
| RV-RAC-12 | Tauren: +2 For/+4 Con/−2 Int/−4 Car, d12, penumbra + faro, Olfato Perceptivo +1 moral (só olfato), Cabeça de Touro (chifres 1d6 perfurante 20/x2; investida com chifres +2 sorte ataque e +2 dano; grande para agarrar) | idem | A/P | `Cabeça de Touro :: natural 1d6 perfurante 20/2`; `Olfato Perceptivo` | **PARCIAL**: arma natural CONFERE; bônus de investida (+2/+2) e «grande para agarrar» **NA** |
| RV-RAC-13 | **Tabela de subtipos p.16** (60 linhas: Aberração … Celestial, Humanoide Monstruoso, Inseto, Limo, Planta e Humanoide por raça) | 16 | A | `SUBTYPE_TABLE` | CONFERE célula a célula |
| RV-RAC-14 | Camazotz sem tamanho no dado (pendência já conhecida); Rinokh: capítulo diz «+2 Car», tabela/resumo diz «−2 Car» (código usa −2) | cap. Raças | [?] | `raceData` | AMBÍGUO: **erro do livro**; precisa decisão de Lucas (ACH-10-11) |
| RV-RAC-15 | Regra de compatibilidade (ADR-076): número do subtipo não soma duas vezes enquanto a raça ainda guarda números próprios; `raceData` ainda não zerado na maioria das raças (só Humano) | — | A | `src/engine/progression/subtypes.ts`, `derive.ts` | NÃO TESTADO no real (caso RV-RAC-T01) |

### 2.3 Talentos (49 amostrados)

Tipos de automação: **N** passivo numérico · **C** condicional · **U** uso/dia · **E** escolha/menu · **H** habilidade ativa · **D** dano extra. «Tabela» = o que a linha do item faz.

| ID | Talento (livro, números) | Tipo | Tabela de itens (resumo) | Veredito |
|---|---|---|---|---|
| RV-TAL-01 | Ataque Poderoso: cede 1 a 5 de BBA, ganha dano igual (máx. +5) | E | menu 1–5 | CONFERE |
| RV-TAL-02 | Especialização em Combate: cede ataque por CA, máx. 4 | E | menu 1–4 | CONFERE |
| RV-TAL-03 | Defesa Arcana: CA deflexão = círculo sacrificado (1–9), 8 h | E | menu | CONFERE |
| RV-TAL-04 | Arma Natural Aprimorada / Garras Animalescas (livro: dado vira 1d8 em vez de 1d6) | N | `passo-dado +1` | CONFERE (aproximação: +1 passo de dado = 1d6→1d8) |
| RV-TAL-05 | Ajuste Perspicaz: +4/+6/+8/+10 conforme tamanho | C | por tamanho | CONFERE |
| RV-TAL-06 | Auréola (livro: −4 de ataque contra o corruptor) | C | modelado como `ca +4 sorte` | CONFERE (equivalente; tipo «sorte» é o padrão do projeto) |
| RV-TAL-07 | Conjurador Sortudo, Cura Assegurada | N | nota | CONFERE (só texto) |
| RV-TAL-08 | Dança de Guerra: +1d4, +1 em armas mágicas | N/D | numérico | CONFERE |
| RV-TAL-09 | Eclético: +1 inerente em 3 perícias à escolha | E | escolha ×3 | CONFERE |
| RV-TAL-10 | Fintar Aprimorado: +2 sorte em Blefar | N | numérico | CONFERE |
| RV-TAL-11 | Giro da Morte: 4d12 + 2×mod For, CD 13 + For + ½ nível | H/D | dano + CD | CONFERE |
| RV-TAL-12 | Mestre do Broquel, Travar Escudo | N/C | numérico | CONFERE |
| RV-TAL-13 | Passos Cautelosos: 6 por dia | U | contador | CONFERE |
| RV-TAL-14 | Pisotear: 1d8 + 3 concussivo | D | dano | CONFERE |
| RV-TAL-15 | Raciocínio Apurado: 5 mentais +1 inerente, 1 Conhecimento +1 moral | E | escolhas | CONFERE |
| RV-TAL-16 | Saúde de Um Urso: +4 PV por nível **após** adquirir (não retroativo) | N | escada de nível | CONFERE |
| RV-TAL-17 | Tiro Preparado: +2 competência, +1d10 | C/D | numérico | CONFERE |
| RV-TAL-18 | Tolerante ao Clima: +5 circunstância | C | numérico | CONFERE |
| RV-TAL-19 | Membros de Adamante: +2 moral contra agarrar | C | numérico | CONFERE |
| RV-TAL-20 | Despertar Heroico: 1d4 por dia | U | contador | CONFERE |
| RV-TAL-21 | Dom Celestial: RD +2 contra mal/bem | C | numérico | CONFERE |
| RV-TAL-22 | Potência Sanguínea: +3 inerente no dano de magia; **soma** com Poder de Linhagem (+5 circunstância) = +8 | N | `dano-magia +3 inerente` | CONFERE |
| RV-TAL-23 | Pontos de Vida Ofensivos, Ossos Velozes | N | numérico | CONFERE |
| RV-TAL-24 | Mente sobre Matéria (PV do 1º nível pelo atributo mental, ADR-071) | N | motor | CONFERE (conforme ADR; livro lido) |
| RV-TAL-25 | Super Concentração, Resistência Mágica Melhorada (+1d8, nota) | C | só nota | NA parcial: número 1d8 em nota, não aplicado |
| RV-TAL-26 | Na Mosca: CD 10 + ½ nível + mod Des; efeito por tabela | H | CD sim, efeito à mão | PARCIAL |
| RV-TAL-27 | Descanso de Urso / Hibernar: livro «dobro do seu **valor** de constituição» (Normal: «igual ao seu modificador») | N | ADR-072 lê como «dobro do **modificador**» | **AMBÍGUO** (ACH-10-07) |
| RV-TAL-28 | Determinação Humana: usos = metade do maior modificador; vantagem só em perícias/resistências | U | contador | PARCIAL (ataques/atributo à mão) |
| RV-TAL-29 | Vitalidade +3 PV; Vitalidade Aprimorada +6 (nível 4); Vitalidade Maior +12 (nível 8) | N | `pv-max +6`, `+12` | CONFERE (os três somam 21) |
| RV-TAL-30 | Ataque Incisivo (Ladino): Percepção CD = CA do alvo, alvo a 6 m+; ataques do próximo turno ignoram armadura | H | `ignora-armadura +1` 2 rodadas; nota manda testar à mão | PARCIAL |
| RV-TAL-31 | Ataque Brutal Poderoso: +2 dados em vez de 1 | D | motor lê o talento | CONFERE |
| RV-TAL-32 | Investida no Torso: Fort CD 10 + For + ½ nível; cai e sofre 1d8+1 concussivo | H | `save fortitude cd 10+mod:for+meio-nivel`, `dmg 1d8+1` | CONFERE |
| RV-TAL-33 | Tiro de Imobilização: Reflexos CD 10 + Des + ½ nível; dano −20%; preso = perde Des na CA, −2 CA, −4 Reflexos, −4 ataque; soltar: For/Arte da Fuga CD 19 + refinamento | H | só a CD; penalidades e dano −20% à mão | PARCIAL (números fechados não automatizados) |
| RV-TAL-34 | Sangue Astral Resistente: RD de energia = mod Sab (githyanki; livro base «resistência 5 + Sab») | N | `resistencia-dano fogo/frio/eletrico/acido/sonico 0+mod:wis` | CONFERE o talento; **conferir a parte «5 +» da raça** (item à parte) |
| RV-TAL-35 | Saltar e Golpear: cada 1 de BBA cedido no Ataque Poderoso dá +2 de dano extra (≥3 m de corrida) | E | menu 1–5 | CONFERE |
| RV-TAL-36 | Médico Terapeuta: usos/dia = graduações de Medicina; CD 20 + nível de exaustão remove 1 ponto | U | `grad:medicina/dia`; remoção à mão | PARCIAL |
| RV-TAL-37 | Glândulas Super Venenosas (orochi): Fort CD (dado: 17 + Con + ½ nível); falha: −2d6 For permanente e depois −1d8 For/Des | H | `save` com cd 17+; efeito à mão | PARCIAL (texto do livro li só em parte; número 17 **não** confirmado) |
| RV-TAL-38 | Magia Explosiva: +1d10 dano, empurra 3 m (For CD 22), «ocupa 3 níveis acima» | D | `src/engine/spells/metamagic.ts` linha `explosiva adj 3 extraDice 1d10`; empurrão à mão | CONFERE (números), empurrão NA |
| RV-TAL-39 | Magia Envenenada: Fort CD 22 ou 3 de ácido + veneno aleatório (3 níveis acima) | D | `adj 3`, `hit envenenada`; veneno à mão | PARCIAL |
| RV-TAL-40 | Potência Abjuradora: CA deflexão = círculo da magia de abjuração, 1 h | E | menu de círculo | CONFERE |
| RV-TAL-41 | Estrondo Potente (camazotz): cone vira 3d6 + 3 + mod Con | D | `over grito-camazotz dmg 3d6+3+mod:con sonico` | CONFERE |
| RV-TAL-42 | Treinamento com Arma Predileta: +1 moral ataque com a arma predileta | C | numérico | CONFERE (só valor da tabela, texto do livro não aberto) |
| RV-TAL-43 | Talento de Combate Adicional (Guerreiro) / Talento Metamágico Adicional (Mago) | — | sem linha (concede um espaço de talento) | NA: não há espaço extra de talento do tipo combate/metamágico (ACH-10-12) |
| RV-TAL-44 a 49 | Pré-requisitos de talentos (todos): informam, não bloqueiam (decisão de Lucas, ADR-060) | — | `src/engine/feats/prereq.ts` | CONFERE com a decisão; ver 2.5 |

### 2.4 Habilidades de classe e de raça (55 amostradas)

| ID | Habilidade (livro, números) | Tipo | Tabela de itens / código | Veredito |
|---|---|---|---|---|
| RV-HAB-01 | Fúria (Bárbaro): +4 competência For, −2 CA circunstância, −3 Vontade circunstância, RD 1 + mod Con, PV temporários 10 + mod Con, 4 + mod Con rodadas; usos da tabela | H | `Fúria ::` + `[Fúria: N+mod cons.]` | CONFERE, **mas existem 2 linhas `Fúria ::` duplicadas** (não sei qual vale) (ACH-10-09b) |
| RV-HAB-02 | Defesa sem Armadura: CA +1 × mod Con, armadura natural | N | `ca +1xmod-con armadura-natural` | CONFERE |
| RV-HAB-03 | Crítico Brutal +15/+20/+30 (valor vem da tabela de nível) | N | `classValueAt` | CONFERE |
| RV-HAB-04 | Redução de Dano (Bárbaro) 1/−, 2/−, 3/−, 4/− por nível | N | `classValueAt` | CONFERE |
| RV-HAB-05 | Mente Tranquila: +2 moral Vontade e Concentração | N | numérico | CONFERE |
| RV-HAB-06 | Mente e Corpo (Monge): CA deflexão = mod Sab | N | `ca +1xmod-sab deflexao` | CONFERE |
| RV-HAB-07 | Alma Fechada: RM 20 + mod Sab, 1 h (3600 s) | H | `rm +{f:20+mod:sab}` | CONFERE |
| RV-HAB-08 | Integridade Corporal: cura = mod Sab + nível | H | `heal mod:sab+nivel` | CONFERE |
| RV-HAB-09 | Punho Supremo de Azura: gasta 20 chi, +300 energia | H | `spendsN 20 dano +300 energia` | CONFERE |
| RV-HAB-10 | Acrobacia do Louva-deus: +7 moral Atletismo/Acrobacia/Arte da Fuga, 1 h, gasta chi | H | numérico | CONFERE |
| RV-HAB-11 | Brado de Guerra: +2 moral ataque, 4 + mod Car rodadas; aliados «a pelo menos 9 m» (texto literal) | H | numérico; também 2 linhas duplicadas | CONFERE no número; **AMBÍGUO** no raio («pelo menos» ≠ «até») (ACH-10-09b) |
| RV-HAB-12 | Cura Pelas Mãos (Paladino): 4 × nível | H | cura | CONFERE no cálculo; AMBÍGUO se o nível é o de Paladino ou o do personagem (multiclasse) |
| RV-HAB-13 | Aura de Proteção: Paladino soma mod Car em todos os testes de resistência; aliados a pelo menos 3 m: metade do mod Car (mínimo 1). O livro **não dá tipo** de bônus | N | linha usa tipo `inerente` | CONFERE no valor; **DIVERGE no tipo** (projeto manda «sem tipo = sorte») (ACH-10-06) |
| RV-HAB-14 | Inspirar Dano (Autocrata): +1d4, 1–5 por dia; livro sem tipo | D | `+1d4 inerente` | CONFERE o dado; **mesmo problema de tipo** (ACH-10-06) |
| RV-HAB-15 | Aparar: RD 3 contra corpo a corpo se usa armadura e escudo | N | numérico | CONFERE |
| RV-HAB-16 | Rajada Mística: CD 13 + mod Car + ½ nível, 1d6 a 10d6, 33 m, crítico 20/x2; −1 nos ataques | H/D | CD e dado; −1 à mão | PARCIAL |
| RV-HAB-17 | Escaramuça: +dado se moveu ≥ 3 m | C | numérico | CONFERE |
| RV-HAB-18 | Inimigo Predileto: +2 sorte ataque e dano; novos inimigos escolhidos pelo jogador | E | só os dois +2 | PARCIAL (aumento de inimigos à mão) |
| RV-HAB-19 | Destruir Mortos-Vivos: 4 + mod Sab/dia; CD 10 + Sab + ½ nível; dano em escada {nível 1 = 3d6, 4 = 4d6, 7 = 5d8, 11 = 6d8, 16 = 8d8} + mod Sab, radiante | H/D | escada no dado | **PARCIAL**: escada não conferida contra o livro (li só o início); precisa conferência E4 |
| RV-HAB-20 | Canção de Inspiração (Bardo): dado de competência, 4 + mod Car rodadas, até Car aliados, 21 m | H | numérico | CONFERE |
| RV-HAB-21 | Resistência Diabólica: valor vem da tabela de nível | E | numérico | CONFERE |
| RV-HAB-22 | Ataque Furtivo: dado da tabela de classe (1d6 … 10d6); condições à mão | C/D | `classDiceAt` | PARCIAL (condições: flanco etc. à mão) |
| RV-HAB-23 | Evasão: exige carga leve e armadura leve | C | dado existe, condição «confira à mão» | PARCIAL |
| RV-HAB-24 | Treinar com Sabedoria (Monge): + ½ mod Sab no BBA | N | **sem linha e sem código** | **NA** com número fechado (ACH-10-05) |
| RV-HAB-25 | Restaurar o Chi (Monge): descanso ≥ 1 h recupera ½ mod Sab de chi | U | **sem linha** | **NA** com número fechado (ACH-10-05) |
| RV-HAB-26 | Golpe Atordoante (Monge): CD 10 + mod For + ½ nível de Monge | H | nota diz «veja a CD no texto» | **NA** com número fechado (ACH-10-05) |
| RV-HAB-27 | Desviar Objetos, Rajada de Golpes (Monge) | H | só nota | NA: gastam chi (que não existe no 2–9, RV-CLS-13) |
| RV-HAB-28 | Surto de Ataque, Indomável, Contra-Atacar | U | só contador da tabela | AMBÍGUO: o livro não fecha número de efeito; contador ok |
| RV-HAB-29 | **Poder de Linhagem (Feiticeiro, p.147)**: garras 1d6 cortante 20/x3 · CA +2 armadura natural (nível 3) · sopro 1d6 por nível (nível 5), Reflexos CD 10 + Car + ½ nível · dano de magia +5 circunstância e CD +1 (nível 7) · **resistência 10/15/20 ao elemento (9/13/17)** · **sopro reforçado (13): +4 CD, +5 dano** · **voo 18 m (19)** · **Grande Fortitude (15), Ampliar Magia (11), Maximizar Magia (17)** · **magias extras (11/15/17) pela cor do ancestral** | H/N | cobre garras, CA, sopro, +5 dano, +1 CD | **DIVERGE/NA**: faltam resistência a elemento, sopro reforçado, voo, 3 talentos concedidos e magias extras (ACH-10-04) |
| RV-HAB-30 | Aura Ofensiva (Autocrata): raio 3 m/6 m/9 m por nível | N | `classRadiusAt` | CONFERE |
| RV-HAB-31 | Estilo de Luta (Guerreiro): Arquearia +1 competência; Defesa +1 CA sorte; Precisão 1 e 2 mãos +1; Mestre em Montaria +1 dano; Treinado para Matar +3 dano no crítico; Combatente Abissal (dado 1 vale 2); Mestre Protetor (−1 penalidade do escudo) | E | menu; **Abissal e Protetor à mão** | PARCIAL |
| RV-HAB-32 | Forma Selvagem (Druída): menu por nível | E | existe | **não conferido** nesta rodada |
| RV-HAB-33 | Sangue Mágico (Alto Elfo): conta 1 nível a mais de conjurador ao escolher classes conjuradoras | N | **sem linha** | NA (número +1; ver ACH-10-05) |
| RV-HAB-34 | Natureza Eclética (Humano): +1 ponto de perícia no 1º nível e a cada nível | N | **sem linha**; `auditSkills` usa só `base + mod` | **NA** (ACH-10-09) |
| RV-HAB-35 | Natureza Progressiva (Humano): +1 talento | N | subtipo humano dá +1 talento (`talentBonus`) | CONFERE |
| RV-HAB-36 | Resiliência Anã: +2 racial em Fortitude contra veneno não mágico | C | `fortitude +2 racial | contra veneno nao magico` | CONFERE (o «1 ponto de estamina» do texto está fora desta linha: **conferir**) |
| RV-HAB-37 | Especialização em Rochas: +4 racial Conhecimento (Construção) | N | `pericia:conhecimento-construcao +4 racial` | CONFERE |
| RV-HAB-38 | Rancor Milenar: +4 racial no ataque contra subtipo gigante e humanoide monstruoso (só orcs) | C | `ataque +4 racial | contra gigante ou orc` | CONFERE |
| RV-HAB-39 | Descanso Mágico: 1/dia, 1 espaço até 4º círculo | U | `{"slot":4,"slotUpTo":true}` | CONFERE |
| RV-HAB-40 | Corpo Rochoso (Golias): RD 2/contusão sem armadura pesada | C | `rd 2 concussivo | sem armadura pesada` | CONFERE («contusão» = concussivo) |
| RV-HAB-41 | Nascidos das Montanhas: resistência a frio 3 e +6 contra exaustão por altitude | N | só `resistencia-dano frio 3` | PARCIAL (+6 altitude NA) |
| RV-HAB-42 | Pequeninos além do normal: +4 sorte na CA (Pixie) | N | `ca +4 sorte` | CONFERE |
| RV-HAB-43 | Sangue Faérico (Pixie): RM 15 + Car, +5 racial contra compulsão/paralisia/sono/ilusão | N | `rm 15 ; rm +1xmod-car ; resistencia +5 racial` | CONFERE |
| RV-HAB-44 | Anatomia de Crocodilo (Mokolé): CA +2 armadura natural; +2 Fort contra veneno/doença; prender respiração dobro | N | `ca +2 armadura-natural ; fortitude +2 racial` | CONFERE (respiração à mão) |
| RV-HAB-45 | Resistência Infernal (Tiefling): resistência a fogo 9; +3 racial Vontade contra medo | N | `resistencia-dano fogo 9 ; vontade +3 racial` | CONFERE |
| RV-HAB-46 | Bravura Incondicional (Halfling): +5 moral contra medo | C | `vontade +5 moral | contra medo` | CONFERE |
| RV-HAB-47 | Ameaçador (Meio-Orc): +2 racial Intimidar | N | numérico | CONFERE |
| RV-HAB-48 | Cabeça de Touro (Tauren): arma natural 1d6 perfurante 20/x2; investida +2/+2; grande p/ agarrar | N/C | só arma natural | PARCIAL (ver RV-RAC-12) |
| RV-HAB-49 | Olfato Perceptivo (Tauren): +1 moral Percepção só com olfato; faro | C | numérico | CONFERE |
| RV-HAB-50 | Esperteza Gnômica: +2 racial Artes Mágicas e Usar Instrumentos Mágicos | N | numérico | CONFERE |
| RV-HAB-51 | Percepção Aguçada (Elfo): +2 racial Percepção; existe também variante +1 racial em outra raça | N | duas linhas | CONFERE a de Elfo; a variante +1 **não conferi** o dono |
| RV-HAB-52 | Resistência Mágica do **Lâmina Maldita**: reduz dano de magia arcana/divina igual ao número da habilidade | N | sem linha | NA (número vem da tabela da classe; não li a coluna) |
| RV-HAB-53 | Visão no Escuro (várias raças) | N | sentido no `profile.senses` | CONFERE (sentido, não item) |
| RV-HAB-54 | Proficiência com Armas (raças) | N | `profile.profs` | CONFERE (informativo) |
| RV-HAB-55 | Hibernar (habilidade) | N | ADR-072 | AMBÍGUO (ver RV-TAL-27) |

### 2.5 Progressão

| ID | Regra | Livro (p.) | Classe | Onde está no código | Veredito |
|---|---|---|---|---|---|
| RV-PRG-01 | Tabela «O que recebe por nível de personagem» (p.15): 1º talento; 2º treino + talento racial; 3º talento; 4º atributo ou talento; 5º treino + racial + ataque extra I; 6º talento; 7º treino + talento de classe; 8º atributo ou talento; 9º talento + treino; 10º treino + racial; 11º talento de classe; 12º talento + atributo ou talento; 13º treino; 14º treino + ataque extra II; 15º talento; 16º atributo ou talento; 17º treino; 18º talento; 19º treino + de classe; 20º atributo ou talento + ataque extra III | 15 | A | `GENERAL_LEVEL_TABLE` em `src/engine/progression/class-table.ts:75-80` | **CONFERE** nos 20 níveis (comparei linha a linha com a imagem) |
| RV-PRG-02 | Texto da p.15 diz «a cada 3 níveis, 1 talento; a cada 4 níveis, 1 ponto de atributo», mas a tabela mostra talentos em 1,3,6,9,12,15,18 e atributo em 4,8,12,16,20 | 15 | [?] | usa a tabela | AMBÍGUO (texto × tabela; o código segue a tabela) |
| RV-PRG-03 | Graduação máxima = nível + 3 (4 no 1º … 23 no 20º) | 21 | A | `maxRank` em `skills.ts:52` | CONFERE |
| RV-PRG-04 | Níveis de novo treino em perícia: tabela marca 2,5,7,9,10,13,14,17,19; texto p.21 cita 11º | 15, 21 | [?] | `TRAINING_LEVELS` em `skills.ts:54` (comentário no código já registra a dúvida) | AMBÍGUO (código segue as duas tabelas) |
| RV-PRG-05 | Pontos de perícia por nível = base da classe + mod do atributo; o livro só diz «no primeiro nível e nos subsequentes» (não diz ×4 no 1º) | 21, classes | A | `auditSkills` `per * level` em `skills.ts:69` | CONFERE com a leitura mais simples; **Humano +1 por nível não entra** (RV-HAB-34) |
| RV-PRG-06 | Pré-requisitos de talento só **informam** (não bloqueiam) | decisão | A | `src/engine/feats/prereq.ts` `checkPrereq` → ok/fail/unknown | CONFERE com a decisão; estruturado só para parte dos pré-requisitos (status `unknown` quando o texto não é entendido) |
| RV-PRG-07 | Espaços de talento: geral, racial, de classe e «atributo ou talento»; Mestre sem restrição; jogador só no tipo com vaga | 15 | A | `talentSlotsUpTo`, `assignFeats` em `talent-slots.ts` | CONFERE (ADR-070 adendo) |
| RV-PRG-08 | Concessões por nível (`id@nível`): só valem até o nível atual; ficha repetida não duplica | — | A | `grants.ts` `grantsUpTo` | CONFERE (`tests/grants.test.mjs`) |
| RV-PRG-09 | Descer de nível: tira só o que deixou de valer | — | A | `grantsToRemove` | CONFERE em teste Node; bateria de 21/12 desceu 42 classes a 10/5/1 |
| RV-PRG-10 | Trocar/tirar raça ou classe: «tirar a raça tira só o que veio dela» (ADR-055) | — | A | `grants`, `traits` | NÃO TESTADO no real nesta área |
| RV-PRG-11 | Escolhas (menus): a cópia é renomeada «Nome (Opção)» (ADR-060); trocar a escolha | — | A | `src/engine/choices/choices.ts` | CONFERE em teste Node; trocar escolha **pendente** |
| RV-PRG-12 | Dados de vida por nível: 1 + Σ dvBonus dados; 1º nível dado máximo; depois rola, mínimo metade | 10 | A | `hit-dice.ts` | CONFERE |
| RV-PRG-13 | Idiomas permitidos = ⌊graduações de Linguística ÷ 10⌋ + idioma regional | — | A | ADR-076 | NÃO CONFERIDO contra o livro nesta rodada |
| RV-PRG-14 | Ataque extra I/II/III nos níveis 5/14/20, igual para todas as classes | 15 | A | `extraAttacksAt` | CONFERE |

### 2.6 Itens `[i]` de «Talentos/Habilidades» que, lendo o livro, têm número automatizável

| Item | Número fechado no livro | Estado hoje |
|---|---|---|
| Treinar com Sabedoria (Monge) | + ½ mod Sab no BBA | sem linha |
| Restaurar o Chi (Monge) | recupera ½ mod Sab de chi após ≥ 1 h de descanso | sem linha |
| Golpe Atordoante (Monge) | CD 10 + For + ½ nível de Monge | nota «veja no texto» |
| Sangue Mágico (Alto Elfo) | +1 nível de conjurador | sem linha |
| Natureza Eclética (Humano) | +1 ponto de perícia por nível | sem linha |
| Médico Terapeuta | CD 20 + nível de exaustão; usos = graduações | usos sim, remoção à mão |
| Tiro de Imobilização | −2 CA, −4 Reflexos, −4 ataque, perde Des; soltar CD 19 + refinamento | só a CD do salvamento |
| Aura de Proteção | valor ok (mod Car; ½ mod Car mín. 1) | tipo inventado (ACH-10-06) |
| Nascidos das Montanhas | +6 contra exaustão por altitude | não incluído |
| Cabeça de Touro | investida +2/+2 | não incluído |
| Poder de Linhagem | tabela completa dos níveis 9/13/15/17/19 | incompleta (ACH-10-04) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)

Convenção: criar personagem «ZZ …» (prefixo de teste), com os atributos dados (valores finais, sem bônus de raça salvo se dito). Ler os valores derivados na ficha; usar a habilidade/talento; conferir efeito. Mestre e Jogador devem ver o mesmo número. Todos começam «pendente» / E0.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-CLS-T01 | ★ | ZZ Guerreiro nível 10, atributos 10; ler BBA/Fo/Re/Vo | Guerreiro = A/A/B/B. Nível 10: A = 4 (tabela 1,1,1,2,2,2,3,3,3,**4**); B = 3 (0,0,0,1,1,1,2,2,2,**3**). Esperado: **BBA +4, Fort +4, Ref +3, Von +3** | pendente | pendente | E0 |
| RV-CLS-T02 | ★ | Mesmo ZZ no nível 20 | A nível 20 = 8; B nível 20 = 6. Esperado: **BBA +8, Fort +8, Ref +6, Von +6** | pendente | pendente | E0 |
| RV-CLS-T03 | ★ | ZZ Senhor da Guerra, níveis 1, 10 e 18; ler Reflexos | Livro (B): nível 1 = 0, 10 = 3, 18 = 5. Dado atual daria 1, 4 e 6. Esperado: **Ref +0 / +3 / +5** (erro previsto: +1, +4, +6) | pendente | pendente | E0 |
| RV-CLS-T04 | ★ | ZZ Xamã, níveis 1, 10 e 20; ler Reflexos | Livro (B): 0, 3, 6. Dado atual (A) daria 1, 4, 8. Esperado: **Ref +0 / +3 / +6** | pendente | pendente | E0 |
| RV-CLS-T05 | ★ | ZZ Monge nível 5; ler o contador de chi | Livro: «quant. Chi» do nível 5 = 5. Esperado: **chi máximo 5**. Previsto hoje: sem contador (erro) | pendente | pendente | E0 |
| RV-CLS-T06 | ★ | ZZ Mago nível 5; ler espaços de magia | Tabela p.179 nível 5: **0º 4 · 1º 3 · 2º 2 · 3º 1** (ler a linha do livro antes de testar e anotar) | pendente | pendente | E0 |
| RV-CLS-T07 |  | ZZ Feiticeiro nível 9; ler espaços | Tabela p.146 nível 9: 6 por círculo até 3º e 4 no 4º (ver linha 9 antes de testar): **6/6/6/6/4** | pendente | pendente | E0 |
| RV-CLS-T08 |  | ZZ Paladino nível 9; ler espaços | Tabela p.223 nível 9: **4/4/3/2/2/1** (ler a linha 9 do livro antes) | pendente | pendente | E0 |
| RV-HAB-T09 | ★ | ZZ Bárbaro nível 5, Con 14 (mod +2); ativar Fúria | Fúria: For **+4 competência**; CA **−2** circ.; Vontade **−3** circ.; RD **1+2 = 3**; PV temporários **10+2 = 12**; duração **4+2 = 6 rodadas**; usos por dia = valor da coluna «Fúria» do nível 5 no livro (p.104; no nível 1 é 2 + mod Con = **4**; ler o nível 5 antes de testar). Desativar: tudo some | pendente | pendente | E0 |
| RV-HAB-T10 |  | ZZ Bárbaro níveis 7, 9 e 13; ler Redução de Dano | Tabela: 7 → **1/−**, 9 → **2/−**, 13 → **4/−** (confirmar a coluna no livro antes) | pendente | pendente | E0 |
| RV-HAB-T11 |  | ZZ Ladino nível 5; ler Ataque Furtivo | Livro: 1d6 no nível 1, +1d6 a cada 2 níveis → **3d6** no nível 5; nível 20 = **10d6** | pendente | pendente | E0 |
| RV-HAB-T12 | ★ | ZZ Paladino nível 8; usar Cura Pelas Mãos em outro ZZ | 4 × nível = 4 × 8 = **32 PV** curados | pendente | pendente | E0 |
| RV-HAB-T13 | ★ | ZZ Paladino Car 18 (mod +4); ligar Aura de Proteção; ZZ aliado a ≥ 3 m | Paladino: **+4** em Fort/Ref/Von. Aliado: ½ × 4 = **+2** (mín. 1). Tipo do bônus: **sem tipo → sorte** (conferir o rótulo; hoje «inerente») | pendente | pendente | E0 |
| RV-HAB-T14 | ★ | ZZ Feiticeiro nível 7 com Poder de Linhagem + talento Potência Sanguínea; conjurar magia de dano do elemento | Dano de magia: +5 circunstância (Poder de Linhagem) +3 inerente (Potência) = **+8 por magia**; CD +1 | pendente | pendente | E0 |
| RV-TAL-T15 | ★ | ZZ com Giro da Morte, For 18 (mod +4), nível 10; usar | Dano **4d12 + 2×4 = 4d12 + 8**; CD **13 + 4 + ⌊10/2⌋ = 22** | pendente | pendente | E0 |
| RV-TAL-T16 |  | ZZ com Defesa Arcana; sacrificar espaço de 5º círculo | CA deflexão **+5** por **8 h** | pendente | pendente | E0 |
| RV-TAL-T17 |  | ZZ com Saúde de Um Urso adquirido no nível 4; subir até 8 | +4 PV por nível **após** adquirir: níveis 5,6,7,8 → **+16 PV**; no nível 4 nada retroativo | pendente | pendente | E0 |
| RV-TAL-T18 |  | ZZ Vitalidade + Aprimorada (nível 4) + Maior (nível 8) | +3 +6 +12 = **+21 PV** máximo | pendente | pendente | E0 |
| RV-RAC-T19 | ★ | ZZ Pixie nível 1, Car 10 base (+5 racial = 15, mod +2) | RM = 15 + mod Car = **17**; CA **+4 sorte**; dado de vida **d3** (1º nível: 3 + mod Con); voo **12 m** | pendente | pendente | E0 |
| RV-RAC-T20 | ★ | ZZ Alto Elfo nível 1 e depois nível 10 | RM = 8 + ⌊nível/2⌋: nível 1 = **8**, nível 10 = **13** | pendente | pendente | E0 |
| RV-RAC-T21 | ★ | ZZ Anão com todos os atributos base 10; conferir Con e Car | Anão +2 Con/−2 Car: Con **12**, Car **8** — **não** 14/6 (verificar que o número da raça e do subtipo não somam duas vezes, ADR-076) | pendente | pendente | E0 |
| RV-RAC-T22 | ★ | ZZ Humano; tentar escolher +1 atributo; criar nível 5 Ladino Int 14 (mod +2), ver orçamento de perícia | Atributo escolhido **+1**. Ladino 10 + mod Int 2 = 12 por nível × 5 = 60 + Natureza Eclética (+1 no 1º e +1 em cada novo nível = **+5**) = **65 pontos**. Previsto hoje: 60 (erro) | pendente | pendente | E0 |
| RV-HAB-T23 | ★ | ZZ Monge Sab 18 (mod +4) nível 10: ligar Mente e Corpo, Alma Fechada, usar Integridade Corporal | CA deflexão **+4**; RM **20 + 4 = 24** por 1 h; cura **4 + 10 = 14 PV** | pendente | pendente | E0 |
| RV-HAB-T24 |  | ZZ Monge Sab 18 nível 10 | Treinar com Sabedoria: BBA + ½ × 4 = **+2** a mais; Golpe Atordoante com For 16 (+3): CD 10 + 3 + 5 = **18** (hoje: não calculado) | pendente | pendente | E0 |
| RV-TAL-T25 |  | ZZ com Hibernar, Con 16 (mod +3), descanso longo | Se «dobro do modificador»: **+6**; se «dobro do valor»: **+32**. Mestre decide e registra (ACH-10-07) | pendente | pendente | E0 |
| RV-PRG-T26 | ★ | ZZ Humano nível 12: contar espaços de talento | Gerais: 1,3,6,9,12 = **5** (+1 do subtipo humano = **6**); raciais 2,5,10 = **3**; de classe 7 = **1**; «atributo ou talento» 4,8,12 = **3**; treinos 2,5,7,9,10 = **5**; ataque extra **I** | pendente | pendente | E0 |
| RV-PRG-T27 | ★ | ZZ nível 12 com tudo preenchido; descer para 6, depois subir de volta | Nível 6: gerais 1,3,6 (+humano), raciais 2,5, nenhum de classe, «atributo» 4. Descer tira só as concessões `@nível > 6`; subir devolve sem duplicar; talentos escolhidos ficam, excedentes marcados | pendente | pendente | E0 |
| RV-TAL-T28 |  | ZZ conjurador: marcar Magia Explosiva numa magia de 2º círculo, só com espaços de 4º | Exige espaço ≥ 2 + 3 = **5º círculo**; com 4º, deve recusar. Com 5º: **+1d10** de dano | pendente | pendente | E0 |
| RV-HAB-T29 | ★ | Jogador abre a própria ficha enquanto Mestre altera o nível dele; conferir que Jogador não eleva próprio nível sem ser dono/permitido | Jogador só altera o que as permissões dele permitem (ADR-037); o resultado do cálculo é igual nas duas telas | pendente | pendente | E0 |

## 4. Erros possíveis

| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Reflexos do Senhor da Guerra +1 acima do livro nos níveis 1–18 | RV-CLS-T03 (Ref +0/+3/+5) | trocar `levels.lN.reflex` pelo padrão B (0,0,0,1…5,5,5,7,7); decidir se o 7 do 19–20 é do livro | **P1** |
| Reflexos do Xamã usa padrão A em vez de B nos 20 níveis | RV-CLS-T04 | trocar pelo padrão B (…+5 no 18, +6 nos 19–20) | **P1** |
| Pool de chi do Monge inexistente nos níveis 2–9 | RV-CLS-T05 (chi máx 5) | colocar `[Chi: N]` com N = nível nos níveis 2–9 | **P1** (habilidades gastam chi) |
| Tipo de bônus «inerente» em Aura de Proteção/Inspirar Dano (livro sem tipo) | RV-HAB-T13 (rótulo do tipo) | trocar para sem tipo → sorte (regra do projeto) ou registrar decisão | **P2** |
| Humano: +1 atributo à escolha e +1 ponto de perícia por nível não aplicados | RV-RAC-T22 | campo de escolha para o atributo; +1/nível no orçamento (`auditSkills`) | **P2** |
| Poder de Linhagem faltando resistência, sopro reforçado, voo, 3 talentos, magias extras | comparar nível 9/13/15/17/19 | completar a linha ou marcar «à mão» na nota | **P2** |
| Treinar com Sabedoria, Restaurar o Chi, CD do Golpe Atordoante, Sangue Mágico sem linha | procurar o nome no `item-table.ts` | criar linhas (efeitos já têm linguagem para `bba +½mod-sab`?) | **P2** |
| Linhas duplicadas (`Fúria`, `Brado de Guerra`, `Inspirar Dano`; ao todo ~230 nomes repetidos no arquivo) | `Map` em `automation.ts:29` fica com a **última** linha | deduplicar, ou documentar qual vale; teste que falha em nome repetido | **P3** |
| Dígitos soltos do OCR (Autocrata: `Inspirar Dano 3/dia 4`, `Benção Plena do Oculto 4`) viram valor falso | procurar características que terminam com número sem `/dia` | limpar o texto do dado | **P3** |
| Hibernar/Descanso de Urso lido como dobro do **modificador** | RV-TAL-T25 | decisão de Lucas (livro diz «valor») | **P2 [?]** |
| `raceData` das raças ainda guarda números e o subtipo também (risco de somar 2×) | RV-RAC-T21 | zerar `raceData` raça a raça depois de testar a regra de compatibilidade | **P1** se somar em dobro |
| Magias conhecidas (Feiticeiro) e infusões conhecidas (Artífice) sem limite | tentar adicionar mais magias que a tabela | campo opcional na tabela + aviso (não bloqueio) | **P3** |
| Místico sem atributo de conjuração | abrir ficha de Místico, ver CD das magias | preencher `castAbility` conforme p.187 | **P2** |
| Pool4 (21/12) desatualizado em relação ao mundo | reexportar e comparar | rodar o script de comparação (item 5 das Melhorias) | **P2** (risco de achado falso) |

## 5. Melhorias sugeridas

(Para Lucas aprovar antes de implementar.)
1. Corrigir os saves do Senhor da Guerra e do Xamã e o pool de chi do Monge (3 lotes pequenos, com teste Node que **trava** o valor contra uma tabela escrita à mão a partir do livro).
2. Conferir **visualmente** as ~20 classes restantes (só tinham a assinatura A/B conferida) e a coluna de perícias/espaços; reexportar o mundo atual antes.
3. Criar um teste Node «tabela do livro» com os saves de A/B (1,1,1,2,… e 0,0,0,1,…) e verificar **cada** classe por assinatura: pega erros como os dois acima automaticamente.
4. Automatizar os números fechados de 2.6: Treinar com Sabedoria, Restaurar o Chi, CD de Golpe Atordoante, Sangue Mágico, Natureza Eclética, Médico Terapeuta (remoção), Tiro de Imobilização (penalidades).
5. Completar Poder de Linhagem (ou deixar nota clara dos níveis à mão) e as tabelas de magias extras por cor de ancestral.
6. Adicionar campo de «magias conhecidas» e «infusões conhecidas» à classe (aviso informativo).
7. Humano: escolha de +1 atributo no assistente de criação; +1 ponto de perícia por nível.
8. Deduplicar o `item-table.ts` e adicionar teste que acusa nome repetido; documentar a regra «última linha vale».
9. Decidir tipo de bônus de Aura de Proteção e Inspirar Dano (sorte pela regra do projeto) e registrar em `docs/DECISIONS.md`.
10. Pedir decisão de Lucas: Hibernar/Descanso de Urso (valor × modificador), Rinokh (+2/−2 Car), texto × tabela de talentos por nível, nível de Cura Pelas Mãos em multiclasse, «pelo menos 9 m» do Brado de Guerra.
11. Teste Node que lê a imagem OCR → dado e acusa dígito solto no fim de característica.

## 6. Status e achados

**Estado: documentação preenchida, casos de teste todos «pendente» (E0). Nenhum teste no Foundry real foi feito aqui.**

Contagem de vereditos (linhas das tabelas da seção 2):
- Classes (RV-CLS-01–21): CONFERE 12 · DIVERGE 4 (CLS-13, 14, 15, 18) · NA 2 (CLS-16, 17) · AMBÍGUO 1 (CLS-19) · não conferidas 1 (CLS-21) · CONFERE parcial 1 (CLS-20 conferido).
- Raças (RV-RAC-01–15): CONFERE 10 · PARCIAL 3 (09, 12, 11 prata) · AMBÍGUO 1 (14) · não testado 1 (15).
- Talentos (RV-TAL-01–49): CONFERE ~33 · PARCIAL ~9 · NA 3 · AMBÍGUO 2 (27, 28 parcial) · decisão 1.
- Habilidades (RV-HAB-01–55): CONFERE ~35 · PARCIAL ~11 · NA 6 · AMBÍGUO 3 · DIVERGE 3 (13, 14 tipo; 29 Poder de Linhagem).
- Progressão (RV-PRG-01–14): CONFERE 10 · AMBÍGUO 2 (02, 04) · não testado/conferido 2 (10, 13).

| ID | Achado | Gravidade | Evidência | Estado |
|---|---|---|---|---|
| ACH-10-01 | Senhor da Guerra: Reflexos +1 acima do livro (níveis 1–18) | P1 | E0 (imagem p.261 × pool4) | aberto |
| ACH-10-02 | Xamã: Reflexos usa o padrão A; livro usa B (+1 a +2 a mais nos 20 níveis) | P1 | E0 (imagem p.265) | aberto |
| ACH-10-03 | Monge: pool de chi só do nível 10 ao 20; livro dá chi = nível de 2 a 20 | P1/P2 | E0 (imagem p.194) | aberto |
| ACH-10-04 | Poder de Linhagem (Feiticeiro) incompleto: resistência a elemento, sopro reforçado, voo, 3 talentos, magias extras | P2 | E0/E1 | aberto |
| ACH-10-05 | Números fechados sem automação: Treinar com Sabedoria, Restaurar o Chi, CD do Golpe Atordoante, Sangue Mágico | P2 | E0/E1 | aberto |
| ACH-10-06 | Tipo «inerente» em Aura de Proteção e Inspirar Dano; livro não dá tipo (regra do projeto: sorte) | P2 | E1 | aberto |
| ACH-10-07 | Hibernar/Descanso de Urso: ADR-072 lê «dobro do modificador», livro diz «dobro do valor de constituição» | P2 [?] | E0 | decisão de Lucas |
| ACH-10-08 | Magias Conhecidas (Feiticeiro) e Infusões Conhecidas (Artífice) ausentes do dado | P3 | E1 | aberto |
| ACH-10-09 | Humano: +1 atributo à escolha e Natureza Eclética (+1 perícia por nível) não automatizados | P2 | E1 | aberto |
| ACH-10-09b | Linhas duplicadas no `item-table.ts` (Fúria, Brado de Guerra, Inspirar Dano; ~230 nomes repetidos; a última vale) | P3 | E1 | aberto |
| ACH-10-10 | Místico com `castAbility` vazio mas conjura/prepara | P2 | E1 | aberto |
| ACH-10-11 | Rinokh: livro com +2 e −2 Car; código −2 (erro do livro) | [?] | E0 | decisão de Lucas |
| ACH-10-12 | Talento de Combate Adicional / Talento Metamágico Adicional: sem espaço extra de talento | P2 | E1 | aberto |
| ACH-10-13 | Dígitos soltos do OCR nas características do Autocrata (valor falso em `classValueAt`) | P3 | E1 | aberto |
| ACH-10-14 | Texto da p.15 (talento a cada 3, atributo a cada 4) × tabela (1,3,6,9…): código segue a tabela | [?] | E0 | decisão de Lucas |
| ACH-10-15 | Classes restantes (~20) e o pool4 de 21/12: conferência só por assinatura; reexportar o mundo | P2 | E0 | aberto |

Registrar estes IDs também em [ACHADOS.md](ACHADOS.md).
