# 03 — Perícias

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Capítulo de perícias do Livro do Jogador (p.21-37): total da perícia, atributo de cada perícia, treinada e Inepto, graduação máxima, pontos de perícia por nível, perícias de classe, penalidade de armadura, Forçar, antecedentes e os efeitos "ESPECIAL" por graduação (limiares). Fica de fora: a mecânica do d20, vantagem e janela de modificadores ([01](01-rolagens-e-testes.md)), PV/CA/estamina ([02](02-calculos-da-ficha.md)). Ofícios e Profissão têm só o cálculo; a venda/renda é texto (I).

Personagem de referência A (mesmo de [02](02-calculos-da-ficha.md)): Humano Guerreiro nível 5, For 16, Des 14, Con 14, Int 10, Sab 12, Car 8 (modificadores +3/+2/+2/0/+1/−1). Perícias de classe do Guerreiro: Adestrar Animais, Atletismo, Cavalgar, Intimidar. Pontos por nível: 4 + mod Int.

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-PER-01 | Total da perícia = graduações + modificador do atributo da perícia + bônus aplicáveis | 21-36 | A | `src/engine/checks.ts:27-30` (`skillCalculation`); `src/applications/actor-sheet.ts:244-256` | CONFERE |
| RV-PER-02 | Cada perícia tem seu atributo (Acrobacia Des, Atletismo For ou Des, Concentração Con, Artes Mágicas Int, Blefar Car, Percepção Sab…) e grupo físico/mental/social | 22-35 | A | `src/engine/progression/skills.ts:7-47` (`SKILL_CATALOG`, 39 perícias; cada Conhecimento é uma perícia) | CONFERE (amostra de 20; não varrida inteira) |
| RV-PER-03 | Atletismo (For ou Des), Linguística (Int ou Car, o maior) e Profissão (maior atributo do personagem) usam atributo variável | 22, 33, 34 | A | `skills.ts` (atributo fixo Atletismo For, Linguística Int, Profissão Sab na ficha); só a janela de rolagem deixa trocar (`src/foundry/roll-adapter.ts:41-162`) | DIVERGE (ficha mostra total com atributo fixo; ver ACH-302) |
| RV-PER-04 | Perícia de classe = treinada. Teste de perícia **não treinada** aumenta a CD em +1 a +4 conforme a situação (decide o Mestre, sem número fixo) | 21 | I | `skills.ts` (marca `isClassSkill`/`isTrained` na ficha; nenhuma CD é alterada) | NÃO AUTOMATIZADO |
| RV-PER-05 | Perícia **sem nenhuma graduação** sofre a penalidade "Inepto" lida "junto à ficha" (o livro não dá número). Padrão do sistema: físicas −1, mentais −3, sociais −1 (decisão de Lucas, 19/12/2026, ficha de exemplo) | 21 | [?] | `skills.ts:78-87` (`INEPT_DEFAULTS`, `isInept`, `ineptPenaltyFor`; valor editável por personagem) | AMBÍGUO |
| RV-PER-06 | 1 natural em perícia **nunca** é falha automática; 20 natural **nunca** é sucesso automático | 21 | A | `src/engine/checks.ts:80-83` (automático só quando `kind === "save"`) | CONFERE |
| RV-PER-07 | Graduação máxima = nível + 3 (nível 1 → 4; nível 5 → 8; nível 20 → 23) | 21 | A | `skills.ts:52` (`maxRank`); `auditSkills` `skills.ts:64-77` | CONFERE |
| RV-PER-08 | Novas perícias treinadas nos níveis 2, 5, 7, 9, 10, 13, 14, 17 e 19 (o texto da p.21 cita 11 no lugar de 9; as tabelas de classe dizem 9) | 15, 21 | [?] | `skills.ts:54` (`TRAINING_LEVELS`), `class-table.ts` (`GENERAL_LEVEL_TABLE`) — vale a tabela | AMBÍGUO |
| RV-PER-09 | Pontos de perícia por nível = pontos da classe + mod Int (Guerreiro 4+Int, Ladino 10+Int, Mago 5+Int); distribuídos livremente | 21, 156 | A | `skills.ts:64-77` (`auditSkills`: orçamento = (base + mod) × nível) | CONFERE |
| RV-PER-10 | Humano "Natureza Eclética": +1 ponto de perícia no 1º nível e +1 a cada nível novo | raça Humano | A | a característica existe, com efeitos vazios; o orçamento de `auditSkills` ignora | NÃO AUTOMATIZADO (ver ACH-303) |
| RV-PER-11 | Perícias de classe: lista por classe (Guerreiro: Adestrar Animais, Atletismo, Cavalgar, Intimidar) | 156 em diante | A | `src/engine/progression/class-table.ts` (`classSkillKeys`) | CONFERE (Guerreiro, Ladino, Mago; outras não varridas) |
| RV-PER-12 | Armadura e escudo dão penalidade em **qualquer teste de perícia** que use Destreza ou Força | 276 | A | `roll-adapter.ts:59-60` (linha "penalidade de armadura" só na janela de rolagem); `src/engine/armor/penalties.ts` | CONFERE na rolagem; DIVERGE na ficha (não aparece no total; ACH-301) |
| RV-PER-13 | Sem a Força mínima da armadura/escudo, a penalidade dobra (e o bônus de CA cai pela metade, mínimo 1) | 276 | A | `src/engine/armor/penalties.ts` (penalidade em dobro) | CONFERE |
| RV-PER-14 | Forçar: ação livre, uma vez por teste, depois de uma falha: rola de novo com +1d6 | 36 | A | `src/foundry/progression.ts:104-116` (`1d20 + 1d6 + base + situational`) | CONFERE |
| RV-PER-15 | Forçar com falha: −2 acumulativo em todas as perícias do grupo e no teste de resistência ligado (físicas → Fortitude "exaurido", mentais → Reflexo "estressado", sociais → Vontade "frustrado") até descanso completo | 36 | A | `skills.ts:88-98` (`FORCE_PENALTY=2`, `forcePenaltyForSkill`, `forcePenaltyForSave`, `addForceFailure`) | CONFERE |
| RV-PER-16 | Antecedente dá +1 de sorte em duas perícias | 37 | A | `src/data` / `src/engine/progression` (antecedentes); somado como sorte | CONFERE (E1; não aprofundado) |
| RV-PER-17 | Tamanho: Pequeno +1 Furtividade; Enorme −1, Imenso −2, Colossal −3 em perícias físicas | 14 | A | só `SIZE_RULES` (CA/BBA/Fort/Ref); sem efeito em perícias | NÃO AUTOMATIZADO (ACH-304) |
| RV-PER-18 | Estados de exaustão: I desvantagem em atributo e perícia; IV −5 em perícias; V −6 Fort/Ref | 370 | A | `src/engine/conditions/condition-rules.ts:48-53`; `src/data/item-automation.ts:205-210` | CONFERE |
| RV-PER-19 | Acrobacia é impossível se o deslocamento está reduzido por armadura, excesso de equipamento ou carga | 22 | A | não existe (nenhum bloqueio de rolagem) | NÃO AUTOMATIZADO (ACH-308) |
| RV-PER-20 | Acrobacia com 5 graduações: +1 de sorte na CA lutando na defensiva; com 10 graduações: +6 de sorte na Defesa Total (+4 base e +2 da perícia) | 22 | A | `src/engine/situations/catalog.ts:37-39` (`base.defesa-total` +4, `acrobacia.5` +1, `acrobacia.10` +2; todos sorte) | CONFERE |
| RV-PER-21 | Atletismo 10 graduações: +4 de competência dentro d'água de armadura; Furtividade 10 graduações: +4 de competência na penumbra | 22, 25 | A | `catalog.ts:42-43` | CONFERE |
| RV-PER-22 | Artes Mágicas 5 graduações: +1 de competência em Avaliação de objeto mágico; Avaliação 10 graduações: +1 de competência em Obter Informação | 29, 31 | A | `catalog.ts:46-47` | CONFERE |
| RV-PER-23 | Investigação 10 graduações: +4 de competência em armadilhas; Sobrevivência 10 graduações: +4 moral em Navegação; Sentir Motivação 10 graduações: +4 de competência com vínculo | 31, 34, 35 | A | `catalog.ts:48,51,58` | CONFERE |
| RV-PER-24 | Concentração com 10 graduações: +3 de estamina | 23 | A | `src/engine/stats.ts:102-109` | CONFERE |
| RV-PER-25 | Vantagem por graduação + talento (Arte da Fuga 5 + Furtivo; Atletismo 5 + Atlético; Furto 5 + Mãos Hábeis; Percepção 5 + Prontidão; Blefar 5 + Enganador; Diplomacia 5 + Persuasivo; Intimidar 5 + Comportamento Ameaçador; Medicina 5 + Autossuficiente; Usar Instrumentos Mágicos 5 + Aptidão Mágica; Operar Mecanismos 10 + ferramentas de Ladino; Disfarces 10 + kit; Manipulação 10 + Car 20) | 22-35 | A | `catalog.ts:33,56` (`adv(...)`, 22 efeitos no `BOOK_EFFECTS`) | CONFERE |
| RV-PER-26 | Obter Informação com 10 graduações e Carisma 19 ou mais: +4 moral | 33-34 | A | **não existe** no catálogo; `docs/AUT-3-LIMIARES-DE-PERICIA.md` linha 24 marca como "descartada" | DIVERGE (ACH-305) |
| RV-PER-27 | Operar Mecanismos sem ferramentas: −2 de circunstância | 25 | A | `catalog.ts` (efeito com situação "ferramentas-ladino"); sem o kit: o item não existe | AMBÍGUO (ACH-309) |
| RV-PER-28 | Falsificador: o texto da perícia diz +2 de competência; o texto do talento diz +1 em Linguística e Falsificação | 31, talentos | [?] | `src/data/item-table.ts` (+1) | AMBÍGUO (ACH-306) |
| RV-PER-29 | Linguística: a cada 10 graduações, 1 idioma novo; Adestrar Animais: 1 truque a cada 5 graduações; Cavalgar 5 graduações: 4 manobras | 33, 22, 25 | I | só texto | NÃO AUTOMATIZADO (I) |
| RV-PER-30 | Profissão: 1d20 + total × dias trabalhados = ouro recebido (mínimo 2 dias); treinado soma +1d6 ao d20 | 34 | I | só texto | NÃO AUTOMATIZADO (I) |
| RV-PER-31 | Percepção e Sentir Motivação: o Mestre pode rolar em segredo | 31, 35 | P | modos de mensagem "gm" e "blind" em `roll-adapter.ts:17,124` (o Mestre escolhe; nada obriga) | CONFERE (a regra é do Mestre) |
| RV-PER-32 | Ficha, botão de rolar e chat mostram o mesmo total de perícia | AGENTS.md | A | `actor-sheet.ts:244-256` e `src/foundry/skill-total.ts` (sem armadura nem Forçar) ≠ `roll-adapter.ts:59-99` (com armadura e Forçar) | DIVERGE (ACH-301) |

**Contagem desta área (32 regras):** CONFERE 18 · DIVERGE 4 · NÃO AUTOMATIZADO 6 · AMBÍGUO 4 (linhas com ressalva contam pelo primeiro termo do veredito).

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Fazer cada caso com o Mestre e com o Jogador (dono da ficha), ler o total na **ficha** e depois clicar em rolar e ler o total na **janela** e no **chat**. Recarregar (F5) e desfazer ao final.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-PER-T01 | ★ | Personagem A: pôr 5 graduações em Atletismo (perícia de classe) e ler o total | 5 (graduações) + 3 (For) = **8**. Rolando: d20 + 8 | pendente | pendente | E0 |
| RV-PER-T02 | ★ | Personagem A com **0 graduação**: ler Acrobacia (Des +2), Percepção (Sab +1) e Conhecimento (Arcano) (Int 0) com Inepto padrão | Acrobacia 0 + 2 − 1 (Inepto físico) = **+1**. Percepção 0 + 1 − 1 (Inepto social) = **0**. Conhecimento (Arcano) 0 + 0 − 3 (Inepto mental) = **−3**. Com 1 graduação o Inepto some: Acrobacia 1 + 2 = **3** | pendente | pendente | E0 |
| RV-PER-T03 | ★ | Personagem A (nível 5): tentar pôr 8 e depois 9 graduações em Atletismo | Máximo = 5 + 3 = **8**; 8 aceito; 9 **recusado ou marcado** como acima do máximo | pendente | pendente | E0 |
| RV-PER-T04 | ★ | Verificar o máximo em níveis 1, 10 e 20 | Nível 1 → **4**; nível 10 → **13**; nível 20 → **23** | pendente | pendente | E0 |
| RV-PER-T05 | ★ | Personagem A: gastar pontos de perícia e ler o orçamento | Orçamento = (4 + mod Int 0) × 5 níveis = **20** pontos. Gastar 21 → aviso de excesso. Para Humano, o livro dá **25** (+1 por nível; hoje o sistema mostra 20) | pendente | pendente | E0 |
| RV-PER-T06 | ★ | Vestir armadura com penalidade P (ler o valor na ficha do item, p.ex. −3). Comparar Atletismo na ficha e na janela de rolagem | Janela de rolagem: 5 + 3 − P = **8 − P** (−5 com P = 3). Ficha deveria mostrar o mesmo número; o sistema mostra **8** (ACH-301). Perícia sem For/Des (Percepção) não muda | pendente | pendente | E0 |
| RV-PER-T07 | ★ | Mesma armadura **sem a Força mínima**: ler penalidade na janela | Penalidade dobrada: 8 − 2P (−11 com P = 3) | pendente | pendente | E0 |
| RV-PER-T08 | ★ | Forçar: falhar Atletismo e usar Forçar; falhar de novo no Forçar; ler Atletismo e Fortitude depois | Rolagem: d20 + d6 + 8. Primeira falha de Forçar: físicas −2 → Atletismo **6**, Acrobacia (+3 com 1 grad) **1**, Fortitude 5 − 2 = **3**. Segunda falha: −4 → Atletismo **4**, Fortitude **1**. Perícias mentais e sociais **não mudam**. Some só no descanso completo | pendente | pendente | E0 |
| RV-PER-T09 | | Forçar perícia mental e social | Mental: −2 em perícias mentais e **Reflexo** (3 → **1**); social: −2 em sociais e **Vontade** (2 → **0**) | pendente | pendente | E0 |
| RV-PER-T10 | ★ | Natural 1 e natural 20 em teste de perícia contra CD (forçar o dado com macro de teste ou repetir) | 1 natural: **não** é falha automática (vale 1 + total contra a CD); 20 natural: **não** é sucesso automático. Em **salvaguarda** (não perícia): 1 falha, 20 sucesso | pendente | pendente | E0 |
| RV-PER-T11 | | Acrobacia 5 graduações em Personagem A: ativar "Lutando na defensiva". Depois 10 graduações e "Defesa total" | 5 graduações: CA 12 + 1 (sorte) = **13**. Com 10 graduações em Defesa total: 12 + 4 + 2 = **18** | pendente | pendente | E0 |
| RV-PER-T12 | | Concentração com 9 e com 10 graduações: ler estamina | 9: estamina **15**. 10: **18** (+3) | pendente | pendente | E0 |
| RV-PER-T13 | | Furtividade 10 graduações, Des +2, ativar "Na penumbra" | 10 + 2 + 4 (competência) = **16** (sem a situação: **12**) | pendente | pendente | E0 |
| RV-PER-T14 | | Obter Informação 10 graduações, Car 19 (mod +4), com e sem o bônus do livro | Livro: 10 + 4 + 4 (moral) = **18**; sistema atual: 10 + 4 = **14** (falta o bônus; ACH-305) | pendente | pendente | E0 |
| RV-PER-T15 | | Percepção 5 graduações + talento Prontidão, Sab +1 | Rolagem com **vantagem** (2d20, fica o maior): fórmula `2d20kh1 + 6` (5 + 1) | pendente | pendente | E0 |
| RV-PER-T16 | | Gnomo (Pequeno), Furtividade 3 graduações, Des 12 (+1) | Livro p.14: Pequeno +1 em Furtividade → 3 + 1 + 1 = **5**. Sistema atual: **4** (ACH-304) | pendente | pendente | E0 |
| RV-PER-T17 | | Personagem com Int 10 (0), Car 14 (+2), 4 graduações em Linguística: ler a ficha e abrir a janela | Livro: Int ou Car, o maior → 4 + 2 = **6**. Ficha mostra 4 (Int fixa); a janela deve oferecer Car | pendente | pendente | E0 |
| RV-PER-T18 | | Mestre faz teste de Percepção em segredo contra o personagem | Jogador **não** vê o resultado; Mestre vê o total e a CD (só Mestre e Jogador conectados juntos) | pendente | pendente | E0 |
| RV-PER-T19 | | Exausto I e depois Exausto IV | Exausto I: perícias e atributos com **desvantagem** (2d20 fica o menor). Exausto IV: **−5** em todas as perícias (Atletismo 8 → 3) | pendente | pendente | E0 |
| RV-PER-T20 | | Mudar uma perícia de "não classe" para treinada pela escolha de nível (2º) | A perícia passa a "treinada" **sem** número de bônus (o livro só muda a CD, decisão do Mestre) | pendente | pendente | E0 |

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| O total da perícia na ficha e no botão de rolar são diferentes (armadura e Forçar só na janela) | RV-PER-T06 e T08: comparar ficha, janela e chat | Incluir armadura e Forçar no total da ficha e do HUD (`preparedSkill`, `skill-total.ts`) | P2 |
| Linguística e Profissão ficam com atributo fixo na ficha, errado para quem tem Car > Int | RV-PER-T17 | Mostrar "maior atributo" calculado (como a janela) ou guardar o atributo escolhido por perícia | P2 |
| Falta o bônus de Obter Informação (Car 19 + 10 graduações) | RV-PER-T14 | Adicionar o efeito em `catalog.ts` e corrigir `AUT-3` | P2 |
| Bônus de tamanho em perícias não existe: Pequeno em Furtividade e −1/−2/−3 para Enorme/Imenso/Colossal | RV-PER-T16 | Efeito automático por tamanho em `deriveActor` | P2 |
| Natureza Eclética do Humano não conta no orçamento de pontos | RV-PER-T05 (Humano) | Efeito `skillPoints +1 por nível` na característica | P2 |
| Inepto aplicado a quem tem 0 graduação por "não preenchido" (campo vazio vs 0) | Ficha nova sem graduações: ler total e ver se o −1/−3 aparece só depois de o jogador confirmar a perícia | Tratar campo vazio como 0 e deixar o aviso claro | P3 |
| Inepto padrão (−1/−3/−1) é diferente do que Lucas quer ou muda por classe | RV-PER-T02 | Confirmar com Lucas; guardar o valor padrão em ADR | P3 |
| Graduação máxima só avisa mas deixa gravar valor absurdo (99) | RV-PER-T03 | Recusar ao gravar | P3 |
| Forçar usado duas vezes no mesmo teste, ou sem ter falhado | Clicar duas vezes em Forçar | Bloquear segunda tentativa no mesmo teste | P3 |
| Penalidade de Forçar não some no descanso completo | Descansar e ler perícias | Zerar `force` no descanso longo | P2 |
| Acrobacia pode ser rolada com deslocamento reduzido por armadura/carga (livro: impossível) | Carga pesada + rolar Acrobacia | Avisar na janela (não bloquear, o Mestre decide) | P3 |
| Falsificador: a perícia e o talento dizem números diferentes (+2 e +1) | Ler os dois textos e o efeito aplicado | Pedir decisão de Lucas e registrar | P3 |
| Vantagem de perícia (graduação + talento) liga sem o talento, ou não liga com ele | Personagem sem o talento com 5 graduações em Percepção | Conferir a condição `feat` em `catalog.ts:33` | P2 |
| Jogador consegue mudar Inepto/graduações de perícia de outro | Jogador tenta editar a ficha de outro | Ver [18](18-permissoes-seguranca.md) | P1 |

## 5. Melhorias sugeridas
- Uma coluna "de onde vem o número" ao lado do total da perícia (graduações + atributo + bônus + penalidades), com o mesmo texto na ficha e na janela, como já pedido em [02](02-calculos-da-ficha.md).
- Lista de perícias "não treinadas" com aviso "CD +1 a +4 (Mestre)", só texto, em vez de silêncio.
- Marcar na ficha qual perícia chega ao limiar de 5 e de 10 graduações e qual efeito do livro ela libera (hoje só aparece na janela).
- Comparar as 39 perícias do catálogo contra o livro inteiro com um script (atributo e grupo), em vez de amostra.
- Aviso quando um personagem treinado em Profissão rolar renda: lembrar o +1d6 e a multiplicação por dias (texto).

## 6. Status e achados
**Estado:** código lido e comparado com as páginas 21-37 (E1); nenhum caso rodado no Foundry real (todos "pendente", E0). As tabelas de perícia do livro são texto; os limiares conferidos foram os 22 efeitos de `BOOK_EFFECTS`.

| ID | Grav. | Achado | Evidência | Situação |
|---|---|---|---|---|
| ACH-301 | P2 | O total da perícia na ficha (e no HUD) não inclui penalidade de armadura nem Forçar acumulado; a janela de rolagem inclui. Ficha ≠ botão ≠ chat | E1 | aberto |
| ACH-302 | P2 | Linguística (Int ou Car, o maior) e Profissão (maior atributo) usam atributo fixo (Int, Sab) na ficha; Atletismo For fixo | E1 | aberto |
| ACH-303 | P2 | Humano "Natureza Eclética" (+1 ponto de perícia por nível) sem efeito; orçamento fica 1 por nível abaixo do livro | E1 | aberto |
| ACH-304 | P2 | Bônus e penalidades de tamanho em perícias (Pequeno +1 Furtividade; Enorme −1, Imenso −2, Colossal −3 físicas) não existem | E1 | aberto |
| ACH-305 | P2 | Obter Informação com 10 graduações e Car 19 (+4 moral) falta no catálogo; documento AUT-3 marca como "descartada" por engano | E1 | aberto |
| ACH-306 | P3 | Falsificador: perícia diz +2 de competência, talento diz +1 (contradição do livro; o item aplica +1) | E1 | decisão de Lucas |
| ACH-307 | P3 | Inepto padrão (−1/−3/−1) vem da ficha de exemplo; o livro manda "ler na ficha" | E1 | decisão registrada |
| ACH-308 | P3 | Acrobacia "impossível" com deslocamento reduzido por armadura/equipamento/carga: sem aviso | E1 | aberto |
| ACH-309 | P3 | Operar Mecanismos sem ferramentas (−2 de circunstância) sem efeito automático | E1 | aberto |
| ACH-310 | P3 | Dias de treino: texto p.21 lista o 11º nível, tabelas dizem 9º; código segue as tabelas | E1 | decisão registrada |
