# Auditoria de regras — F3 Combate (F3-00)

**Fonte:** Livro do Jogador R95 (`Livros/`), numeração = página do PDF = página impressa (conferido em 17/12/2026).
**Lido:** capítulo de combate (pp. 342–375) em texto e imagens, pp. 4, 10–19, 28, 156, 270–273, 363–367; buscas por texto no livro inteiro (Revisão 2).
Resumos próprios; sem reprodução do texto. Estados: `confirmada` (texto claro) · `parcial` (falta detalhe) · `pendente` (ambígua/ausente; exige decisão de Lucas antes de automatizar).
Nada aqui autoriza automação: a F3 só implementa o que estiver `confirmada` ou decidido; o resto usa fixtures `demo`.

## A. Ataque, acerto e CA

| ID | Pág. | Regra (resumo) | Estado |
|---|---|---|---|
| F3-R-01 | 342 | Ataque = d20 + bônus de ataque; acerta se total ≥ CA. | confirmada |
| F3-R-02 | 342 | 1 natural: falha sempre. 20 natural: acerto automático, **confirmado** com nova rolagem única; também é *ameaça* de crítico. | parcial — a confirmação rola contra o quê (CA? mesmo bônus?) não está dito |
| F3-R-03 | 14 | Atacar: FOR+BBA ou DES+BBA; toque à distância: DES+BBA; toque corpo a corpo: FOR ou DES+BBA. | confirmada (escolha FOR/DES por arma: pendente, ver weapons) |
| F3-R-04 | 11 | CA = 10 + armadura + escudo + mod DES + mod tamanho + deflexão + armadura natural + sorte. Bônus de tipos iguais não acumulam (vale o maior), **exceto sorte, que acumula**. | confirmada |
| F3-R-05 | 14 | CA de toque = 10 + DES + tamanho + deflexão + sorte. | confirmada |
| F3-R-06 | 11 | Mod. de tamanho na CA: pequeno +1, grande −1, enorme −3, imenso −8, colossal −11. Minúsculo/diminuto: tabela p.14 (imagem). | parcial |
| F3-R-07 | 4 | Vantagem = 2 d20 usa o maior; desvantagem = usa o menor. Combinação/anulação não encontrada. | parcial — regra de cancelamento pendente |
| F3-R-08 | 342 | Arma à distância além do alcance: −4 e desvantagem. Alcances por arma: capítulo de armas (não lido). | parcial |
| F3-R-09 | 344 | Ranged/arremesso a 1,5 m de oponente: −4 e provoca AoO. Haste a 1,5 m: desvantagem e provoca AoO. | confirmada |
| F3-R-10 | 355 | Cobertura leve +2 CA, média +6, total = impossível acertar. Como classificar a cobertura: não definido. Camuflagem: não encontrada no capítulo. | parcial |
| F3-R-11 | 355 | 3º oponente adjacente ou mais: −1 CA para cada além de dois. | confirmada |
| F3-R-12 | 346, 354 | Ataque total: −3 CA até o próximo turno. Investida: −2 CA. | confirmada |
| F3-R-13 | 347 | Indefeso: corpo a corpo acerta sempre; à distância +10 sorte; perde DES na CA, sem ação rápida, −9 Reflexo, −4 Vontade, d20 com desvantagem. Surpreso **não** é indefeso. | confirmada |
| F3-R-14 | 360 | Caído: −4 CA, −8 Reflexo; corpo a corpo contra ele +4 moral e vantagem; à distância −4. Atacante caído: −6 e desvantagem. | confirmada (+4 moral e vantagem são ambos citados; acúmulo intencional?) |
| F3-R-15 | 355 | Flanquear: +2 moral para os dois lados opostos. Talento/benefício de equipe soma +1 moral (p.351) — acúmulo de morais não definido. | parcial |

## B. Ações, turno e reações

| ID | Pág. | Regra (resumo) | Estado |
|---|---|---|---|
| F3-R-20 | 344 | Iniciativa d20+mod DES; desempate DES, depois INT, depois CON, depois Mestre. Rodada surpresa: surpresos ficam por último e pulam a 1ª rodada. | confirmada |
| F3-R-21 | 346 | Ações: padrão + movimento (ou vice-versa) + livres; rodada completa/total; rápida (1/rodada, nunca provoca AoO, surpreso não usa). Mesma ação livre não repete na rodada. | confirmada |
| F3-R-22 | 346 | Ataque total = vários ataques como ação total. **Quantos ataques e com que bônus**: tabela de BBA por classe (capítulo de classes, não lido). | pendente |
| F3-R-23 | 344–345 | Ataque de oportunidade: reação, 1 ataque corpo a corpo, 1 por rodada (+ mod DES com Reflexos em Combate, 1 por gatilho distinto). Desarmado não ameaça (exceto Monge). Provocam: sair de área ameaçada sem desengajar; conjurar, pegar item etc. na área. | parcial — lista completa de gatilhos pendente |
| F3-R-24 | 356 | Desengajar: ação padrão, não provoca. | confirmada |
| F3-R-25 | 361 | Defesa total: ação padrão, +4 sorte CA até o próximo turno, sem AoO. Não combina com Lutar na Defensiva. | confirmada |
| F3-R-26 | 361 | Lutar na defensiva: ação livre, +1 CA sorte, −1 ataque, +1 Reflexo, −1,5 m; limite diário em horas (fórmula com CON, FOR, Fort e Vont base). Lutar na ofensiva análogo. | confirmada (limites diários são estado de recurso) |

## C. Dano, crítico e brutal

| ID | Pág. | Regra (resumo) | Estado |
|---|---|---|---|
| F3-R-30 | 342 | Dano reduz PV. Não há dano mínimo: zerar o dano = nada acontece. | confirmada |
| F3-R-31 | 342 | Crítico multiplica **somente o dado de dano da arma**, nada mais; aplica status "trauma". | parcial — multiplicador/margem por arma no capítulo de armas |
| F3-R-32 | 353 | Margem brutal = os 2 números imediatamente abaixo do mínimo do crítico (ex.: crítico 19–20 → brutal 17–18). Dano: +1 dado **puro** da arma (arma com 2 dados: +1 dado, não 2); nunca recebe outros bônus. Se a margem de crítico melhora, a brutal desce junto. | confirmada |
| F3-R-33 | 354 | Investida: ação total, ≥3 m em linha reta; +2 moral no ataque; ataque é brutal automaticamente se não for crítico; multiplicador de crítico da arma sobe uma categoria. | confirmada |
| F3-R-34 | 353/342 | Relação entre 20 natural (auto-sucesso + confirmação) e margem de crítico da arma (19–20 etc.): a rolagem na margem é só *ameaça* e precisa confirmar? Brutal exige acertar a CA? | **pendente** |
| F3-R-35 | 364–367 | **Tabelas de efeitos de crítico** (rolar antes do dano; podem somar dados) e **erros críticos** (1 natural), por tipo de dano; talento "Nascido com a Sorte" imune ao erro crítico. | lida na Revisão 2 (estrutura); transcrição pendente |
| F3-R-36 | 13 | Estamina pode ser gasta: +dano em crítico/brutal (1–9), evitar efeito da tabela de crítico (3), +%evitar crítico/brutal, +acerto (1–5 sorte) etc. Momento da decisão e limites por jogada. | pendente (R-STA-004) |
| F3-R-37 | 347 | Golpe de misericórdia: ação total contra indefeso; acerto automático corpo a corpo, conta como crítico; Fort CD 10+dano ou morre; imune a crítico/2+ tamanhos maiores não pode. Tendência L/B exige Vontade CD 20. +1d10 com cortante/perfurante. | confirmada (texto longo; exceções por condição nas pp. 370–371) |

## D. Mitigação, PV e morte

| ID | Pág. | Regra (resumo) | Estado |
|---|---|---|---|
| F3-R-40 | 342, 14 | **Dano maciço** — ver Revisão 2 (CD 13 + ¼ do dano; limiar = base do tamanho + valor de CON). | confirmada (exceto ordem de mitigação) |
| F3-R-41 | 19 | **RD x/tipo:** reduz x de dano **físico** exceto o tipo após a barra; sempre pelo menos 1 de dano; "x/−" vale para todo físico. Não vale para magia/habilidade. | confirmada |
| F3-R-42 | 19 | **Resistência a elemento:** reduz x de dano do elemento, vale para qualquer fonte; pode zerar o dano. | confirmada |
| F3-R-43 | 18 | Vulnerabilidade: dobra o dano do tipo. Imunidades: p.19/47 (não lidas por completo). | parcial |
| F3-R-44 | 19 | Incorpóreo: físico não mágico erra; físico mágico 50%; magia de acerto 50% de falha e −50% de dano; radiante ignora. Enxame: sem rolagens, −20% dano recebido, sem brutal/crítico. | confirmada |
| F3-R-45 | 11 | PV temporários: sofrem dano primeiro; máximo = PV máximo; mesma fonte não soma; fontes diferentes separadas e atingidas do menor para o maior. | confirmada |
| F3-R-46 | 10 | Machucado (50%), Ferido (30%), Ferido Gravemente (10%): penalidades cumulativas (ataque, CA, resistências, perícias, chance de falhar magia, deslocamento) e **o personagem recebe dado extra de dano de qualquer fonte** (+1d4 / +1d8 / +1d12, cumulativos) e causa menos dano (−1d3/1d4/1d6). Limite "≤ ou <" a 50/30/10%: não dito. | parcial |
| F3-R-47 | 10 | PV 0 = incapacitado: uma ação (não total) e cai a −1. −1 = morrendo, indefeso; teste de morte d20 no início do turno: 18–20 estanca, caso contrário perde 1 PV. Morte em −10 + estamina total. Cair negativo remove buffs. | parcial — "estamina total" é máximo ou atual? |
| F3-R-48 | 28 | Medicina CD 18 estabiliza o morrendo; sem isso perde 1 PV por rodada/hora/dia (ambíguo: escala?). | pendente |
| F3-R-49 | 12 | Estamina: metade → −3 em ataques/resistências/perícias/atributos, −1 CA, −3 m; zero → 4 pontos de exaustão. | confirmada |
| F3-R-50 | — | **Ordem da mitigação** (RD, resistência, vulnerabilidade, PV temporário, dado extra de ferido, dano maciço, crítico/brutal): **o livro não define**. | **pendente — decisão de Lucas** |

## E. Manobras (pp. 354–362)

| ID | Resumo | Estado |
|---|---|---|
| F3-R-60 | Derrubar: ação padrão, provoca AoO; FOR+BBA vs FOR ou DES+BBA; alvo de tamanho ≤. | confirmada |
| F3-R-61 | Encontrão: FOR+BBA resistido; empurra 1,5 m; vence por 3+ também derruba; 2 categorias menor: 4,5 m. | confirmada |
| F3-R-62 | Desarmar: CA 20 + Reflexo do alvo; item cai em casa adjacente (1d8). | confirmada |
| F3-R-63 | Fintar: Blefar+BBA vs Sentir Motivação+BBA; vence = alvo perde DES na CA contra você até o fim do próximo turno. | confirmada |
| F3-R-64 | Estourada: ação total, provoca AoO; FOR vs FOR; dano 1d6+FOR (atacante) ou 1d8 (cai); versão de levantar com +5 FOR. | confirmada |
| F3-R-65 | Atacar item específico: CA + Reflexo + modificador por parte do corpo (cabeça +9 … outros +11); dano reduzido pela dureza; item com ≤ metade PV funciona pela metade. | confirmada (o que é "Reflexo": total ou bônus?) |
| F3-R-66 | **Agarrar:** ~10 subregras (manutenção, dano 1d2+FOR, carregar, arremessar, vários agressores, 5+ = indefeso, magias agarrado, testes com −8/desvantagem). | parcial — ler caso a caso na F3 posterior; fora do primeiro corte |

## F. Condições (pp. 370–373, catálogo)

Efeitos numéricos claros para Medo I–IV, Exausto I–VI, Paralisado, Atordoado, Enjoado, Zonzo, Sangrando (−1 PV/turno), Petrificado, Agarrado, Cego, Surdo, Confuso (d100), Desajeitado, Surpreso, Exaurido/Estressado/Frustrado, Enfraquecido, Trauma I–III, Caído, Fatigado, Indefeso, Estupefato, Fascinado. Vários dependem de chance percentual ("20% de perder o turno") → exigem RNG injetado e registro no recibo. Condições entram na F3 apenas como **dados declarativos** e só as necessárias ao primeiro corte (Caído, Sangrando, Surpreso, Indefeso).

## Revisão 2 (17/12/2026) — livro inteiro + tabelas em imagem lidas

Renderizei as páginas com MuPDF (fora do projeto) e li p.14, 342, 343, 363–367, 156 e buscas por texto no livro inteiro. Correções e respostas:

| Item | Resultado | Fonte |
|---|---|---|
| **Dano maciço** | Corrigido: CD = 13 + **¼** do dano total (não ½). Limiar = base do tamanho + **valor** (pontuação) de CON; base: pequeno 30, médio 50, grande 60, enorme 90; imenso/colossal imunes. Só vale para um golpe físico único. | pp. 342, 14 |
| Arredondamento | Toda divisão arredonda **para baixo**. | p. 4 |
| **Confirmação de crítico** | É uma **nova jogada de ataque** contra a CA: há bônus "para confirmar crítico" (+5, +4 etc.), vantagem de Bárbaro e bônus de CA "contra a confirmação". Margem da arma (ex. 19–20) = ameaça. Magia de toque também pode ter sucesso decisivo com 20 natural. | pp. 97, 105, 177, 200–201, 447, 383, 342 |
| Teste de resistência | 1 natural falha sempre, 20 natural sucesso sempre (também em resistência). | p. 15 |
| Ataques múltiplos | Cada ataque além do primeiro: −5 acumulativo (+16/+11/+6…). "Ataque Extra (n)" dá n ataques **sem redução** além do primeiro. | p. 17 |
| Duas armas | −8 sem talento; −6 com "Combater com Duas Armas"; −5 com o talento "maior". Cada "Ataque Extra" soma mais mãos com a mesma penalidade. | p. 363 |
| BBA por nível | 1–3 +1 · 4–6 +2 · 7–9 +3 · 10–12 +4 · 13–15 +5 · 16–18 +6 · 19–20 **+8** (salto de +6 para +8; igual na tabela do Guerreiro p.156). | pp. 14, 156 |
| Tamanho (tabela p.14) | Lida: Força/DES/CON, CA, BBA, Fort/Ref, espaço, alcance, deslocamento, RD natural, bônus em manobras. | p. 14 |
| Dados por tamanho | Tabela lida (ex.: 1d8 → 2d6 grande → 3d6 enorme → 4d6 imenso → 6d6 colossal). | p. 343 |
| Morte | "−10 + estamina **total**" = estamina máxima (inferido). Teste de morte falho = perde 1 PV por turno (inferido do texto e de Sangrando). | p. 10 |
| **Tabelas de crítico/erro crítico** | Estrutura lida: d20 para cortante, perfurante, concussivo; d10 para fogo, frio, eletricidade, necrótico, ácido; d4 para sônico, energia, veneno, radiante; cada entrada com efeito e **duração**. Erros críticos por grupo de arma (clavas, bestas/arcos, correntes, arma natural cortante…). Rolados **antes** do dano. Transcrição = ticket de dados F3-04b. | pp. 364–367 |
| Armas | Margens/multiplicadores e alcances estão na tabela de armas (imagem, ~pp. 269–271). Transcrição pendente para F3-02. | p. 270 |

### Continuam sem resposta no livro (decisão de Lucas)

1. **Ordem de mitigação** (RD, resistência, vulnerabilidade, PV temporário, dado extra de "ferido", dano maciço): o livro não define; busquei em todo o texto.
2. **Vantagem + desvantagem juntas**: o livro não diz. Proposta padrão: se houver ambas, cancelam e rola-se um d20.
3. **Ataque total do personagem jogador**: a tabela de BBA e a do Guerreiro não listam ataques iterativos; só "Ataque Extra" (criaturas). Quantos ataques um personagem faz num ataque total, e com que penalidade? (p.17 é para criaturas.)
4. **Brutal exige acertar a CA?** (provável sim; não dito).
5. **Machucado/Ferido**: "≤" ou "<" a 50/30/10%? Dados extras de dano recebido são rolados por golpe?
6. **Atacar item**: "Reflexo" = bônus base de Reflexo ou total?
7. **Estamina**: momento da decisão (antes/depois da rolagem) e limite por jogada.
8. **Acúmulo de bônus de ataque/dano de tipos morais/sorte/competência**: só a CA tem a regra explícita (maior vale, sorte soma). Vale igual para ataque e dano?
9. **Dano maciço**: o "dano total" é depois ou antes de RD/resistência?

### Erros de texto aparentes (não corrigidos)
Trauma II cita "livrar de trauma I" (2 h); Trauma III com "−9 … recebem 9"; "gatinho do ataque" (p.356); referência a "Capítulo VII (Complicações de Combate)" a partir do cap. VIII.

## Lacunas restantes
- Transcrever como **dados** (tickets próprios, com revisão visual dupla): tabelas de crítico/erro crítico (pp. 364–367, possível continuação p.368), tabela de armas (~pp. 269–271), imunidades e tipos de dano (pp. 19, 47).
- Agarrar completo e demais manobras: ticket posterior.

## Corte vertical proposto para as primeiras fixtures `demo`
Atacante com espada longa 19–20/x2 (`demo`) contra alvo de CA conhecida, sem RD: ataque, CA normal e de toque, 1/20 natural, confirmação, brutal 17–18 (+1d8 puro), PV 0/−1/morte, PV temporário, dano maciço (base já confirmada).
