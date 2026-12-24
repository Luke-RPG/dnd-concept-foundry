# Proposta de automação — D&D Concept

**Status:** proposta para aprovação de Lucas (19/12/2026). Nada disto foi implementado.
**Base:** sistema 0.15.2, catálogo importado no mundo de laboratório (4.144 fichas) e o pedido de Lucas de 19/12/2026.
**Como ler:** cada afirmação traz a origem — *(código)* lido no repositório, *(catálogo)* contado no mundo de laboratório, *(livro)* texto/figura do Livro do Jogador R95, *(hipótese)* ainda não comprovada, *(decisão)* precisa de Lucas.

---

## 1. Resumo (o que proponho)

1. **Uma fundação só** para tudo: cada ficha (raça, classe, habilidade, talento, magia, item) passa a poder carregar **regras declaradas** — dados validados, sem código — e um **estado de automação** (`automática`, `parcial`, `interpretativa`, `pendente`). Nada é automatizado "em silêncio": o que não estiver marcado continua texto, como hoje.
2. **Tudo que a automação concede é derivado e rastreável pela origem** (de qual raça, magia ou item veio). Tirar a origem tira o efeito. É assim que "anão tem visão no escuro; humano com a magia Ver no Escuro também tem, mas por outro motivo" funciona sem ambiguidade.
3. **Entrega em fases pequenas, cada uma com revisão sua antes da seguinte:** (A) raça/classe: deslocamento, visão, idiomas, RM; (B) proficiências e equipamento; (C) perícias com limiar; (D) escolhas; (E) habilidades e talentos por lotes; (F) magias simples; (G) área de efeito; (H) criaturas invocadas; (I) magias complexas.
4. **Quatro pontos do pedido que eu mudaria ou que precisam de decisão sua** (detalhes na seção 9): renomear habilidade na ficha (risco real para pré-requisitos), bloquear × avisar equipamento sem proficiência (o livro já define uma penalidade), usar a pasta "Personagem dos Jogadores" como fonte de aliança, e quem tem permissão de criar token/ator/área no Foundry.

---

## 2. Ponto de partida

### 2.1 O que o sistema já tem *(código)*
| Peça | Onde | Serve para |
|---|---|---|
| Motor de modificadores (tipos de bônus, acúmulo, origem) | `src/engine/modifiers/*` | bônus de CA, resistências, BBA, iniciativa, estamina, PV, atributos |
| Bônus passivos de item (4 slots) | ADR-043, `from-items.ts` | talento/característica ligados sozinhos; equipamento ao vestir |
| Predicados e fórmulas declarativas | `src/engine/predicates`, `src/engine/formulas` | condições ("se tem 10 graduações") e valores ("8 + metade do nível") |
| Efeitos com duração (mundo, turno, descanso) e origem | `src/engine/effects/*` | magias que duram rodadas/minutos |
| Recursos e consumo | `src/engine/resources/*` | usos por dia, cargas |
| Magia como dados (círculo, alcance, CD, dano por nível, RM, concentração) e conjuração no chat | ADR-046, `src/engine/spells/*` | base das magias simples |
| Combate (alvos, ataque, dano, crítico, ledger idempotente) | `src/engine/combat/*` | dano das magias e das criaturas invocadas |
| Concessão de habilidades por raça/classe e nível (por chave) | ADR-054 | base das escolhas e das fontes de traços |
| Regras de item (4 slots) por tag do alvo | ADR-042 | armas |

Limites herdados que a automação **não pode ignorar**: sem sockets e sem elevar permissões (ADR-037/041); quem aplica PV é quem tem OWNER no alvo; sem sigilo por flags; sem CAS entre clientes.

### 2.2 O que o catálogo tem *(catálogo, contagem por texto — é estimativa, não triagem)*
| Conteúdo | Total | Citam bônus numérico | "Escolher" algo | Por dia | Dado de dano/cura | Texto interpretativo (mestre/narrativa) |
|---|---|---|---|---|---|---|
| Habilidades (raça + classe) | 663 | ~246 | ~121 | ~171 | ~28 | ~24 |
| Talentos | 1.196 | ~548 | ~94 | ~154 | ~140 | ~17 |
| Magias | 946 | ~384 | ~422* | ~8 | ~416 | ~11 |

\* o "escolher" nas magias inclui escolha de alvo/forma; é só um indício. **Nenhuma das 946 magias** tem hoje área, ataque ou dano estruturados (todas `nenhuma`): a estrutura existe no modelo, mas os dados nunca foram preenchidos. Isso é o maior volume de trabalho da fase de magias.

Magias com ficha de criatura no texto: **36 magias / 47 fichas de criatura** *(catálogo)*, todas no mesmo formato (Pontos de vida, Deslocamento, CA, toque, BBA, Ataque, Ataques/Qualidades Especiais, RD, Fort/Ref/Von, seis atributos, Talentos; às vezes Agarrar, CD, Defeitos). Formato regular o bastante para um *parser* estrito.

---

## 3. Princípios (valem para todas as fases)

1. **Declarativo e com lista fechada.** Regra = dados (`tipo`, `seletor`, `valor/fórmula`, `condição`). Nunca `eval`, nunca texto virando código. Tipos novos entram por ticket e teste (AGENTS.md).
2. **Derivado não é gravado.** Deslocamento, visão, idiomas, RM, proficiências e bônus são **calculados** a partir das fontes ativas a cada leitura. Gravamos só as fontes e as escolhas.
3. **Toda fonte tem origem.** `{raça|classe|habilidade|talento|magia|item, id/chave, nível}`. Remover a origem remove o efeito; a ficha mostra "de onde veio" (já existe o inspetor de cálculo).
4. **Automatizar só o que cabe.** Cada ficha recebe um estado: `automática` (toda a mecânica coberta), `parcial` (parte automática + texto), `interpretativa` (nada automático, de propósito), `pendente` (ainda não triada). Exemplo seu: *Arrogância Milenar* → `interpretativa`: não bloqueia tendência.
5. **Uma pessoa decide a triagem.** Eu proponho a classificação de cada lote; você aprova, em especial as `interpretativas` (ex.: *Intuir Direção*, *Sentido Bestial*). Nada é marcado `automática` sem teste que reproduza um exemplo do livro.
6. **Lotes pequenos, reversíveis e revisados.** Como nas importações: backup verificado, aplicar, **revisar o lote antes do próximo**, versão nova do sistema por fase.
7. **Falhar sem derrubar a ficha.** Regra inválida é ignorada e listada (como já fazem os passivos); nunca impede abrir ou salvar.
8. **Exceção não é regra.** Campo novo na ficha só se **2 ou mais** itens pedirem; senão, texto ou outra solução.
9. **Sem texto do livro em artefato público.** O que vai ao Git são estruturas e testes numéricos; o texto fica no mundo.

---

## 4. Fundação comum (AUT-0)

### 4.1 Modelo
- `system.automation` em toda ficha: `{ status, rules[], notes }`. `rules` é uma **lista** (hoje os passivos têm 4 slots fixos por limitação do rascunho da ficha — ADR-042/043; a lista exige reescrever o editor de rascunho, ver risco R-7). Alternativa de menor risco: manter slots fixos (8) e ampliar se ≥2 itens pedirem mais.
- **Fontes de traços** do personagem (o que raça/magia/item concedem e que não é bônus numérico): `speed`, `vision`, `language`, `resistance`, `proficiency`, `spellResistance`. Cada fonte = `{kind, valor, origem}`. O motor junta as fontes ativas e entrega o resultado (a melhor visão, a maior velocidade, a união de idiomas, a soma de RM conforme o livro).
- **Onde moram:** na ficha-origem (raça, habilidade, magia, item) como regra; no personagem só o que ele escolheu (flags da cópia concedida).

### 4.2 Triagem assistida
Um relatório local (fora do Git) lista, por ficha, o que o texto parece conceder (ex.: "recebe +2 de bônus racial em…"), com o trecho exato. Serve para você aprovar rápido; **não grava nada sozinho**.

### 4.3 Como provar que funciona
Testes puros por regra (exemplo do livro → valor esperado) + teste no Foundry real por fase (criar personagem, arrastar raça/classe/magia, conferir ficha, tirar a origem, conferir remoção).

---

## 5. Fase A — Raça e classe (deslocamento, visão, idiomas, RM)

> Observação: seu texto fala em "deslocamento de cada **classe**", mas pelo contexto ("mudar mediante a raça") entendi **raça** (no catálogo o deslocamento está na raça: 9 m para a maioria, 6 m para Anão/Gnomo/Halfling/Makuko/Nukuri, 12 m Centauro, voo 12 m Pixie, nado 12 m Nukuri). *(decisão: confirme)*

### 5.1 Deslocamento
- Campo estruturado na raça: `speed.land` (m), e opcionais `fly`, `swim`, `climb`, `burrow`. Hoje o texto da raça é livre; o sidebar já mostra "Deslocamento (m)" *(código)* — passa a ser **derivado**: melhor entre fontes ativas, menos penalidade de armadura (as armaduras já guardam "9m→6m" como texto → estruturar: ≥2 armaduras usam, vale).
- Sai a raça → sai a velocidade (fica o valor base manual, se houver).
- **Integração com o Foundry:** o token precisa do deslocamento para a régua de movimento. *(hipótese)* O Foundry 14 tem ações de movimento configuráveis por sistema; **verificar na 14.371** antes de prometer. Fallback: só a ficha e o cartão.

### 5.2 Visão (sua distinção "inerente × temporária" é exatamente o modelo de fontes)
- Tipos: `normal`, `penumbra` (visão na penumbra), `escuro` (no escuro), com alcance quando o livro der (ex.: "18 m"). *(decisão: lista de tipos de visão do livro — hoje só vi "na penumbra" e "no escuro"; confirmar se há outras, p.ex. "ver o invisível", "visão às cegas")*
- Fontes possíveis: raça (permanente enquanto a raça estiver), magia/item/efeito (com duração). Resultado = a melhor visão entre as fontes ativas. Humano + *Ver no Escuro* → "escuro (magia, 1 h)". Anão → "escuro (raça)". Tira a raça → some; a magia continua.
- **Local na ficha:** lateral esquerda, junto ao campo "Visão" que criei na 0.15.2. Aquele campo é **texto livre**; proponho ele virar a **anotação manual** e a linha derivada aparecer acima dele (ex.: "Escuro 18 m — Anão"). *(decisão: aceita?)*
- **Opcional, depois (melhoria):** espelhar a visão derivada no token (modos de detecção do Foundry) para o mapa respeitar escuro/penumbra. Ganho grande de jogo; exige permissão de atualizar token e regra de quem pode — fica como fase opcional A+.

### 5.3 Idiomas
- Raça concede idiomas (lista); personagem ganha mais por Inteligência/Linguística (já no livro). Fonte por idioma `{nome, origem}`.
- **Risco real:** tirar a raça **não pode apagar** idioma que o jogador aprendeu por outra via. Por isso cada idioma carrega a origem; só os de origem "raça" saem com ela; se o mesmo idioma veio de duas origens, fica.
- O campo atual `languages` é texto livre (300 caracteres) *(código)*: vira derivado + campo manual de acréscimos.

### 5.4 Resistência à Magia e demais números da raça
- Exemplo seu: Alto Elfo *Resistência Mágica* = RM `8 + metade do nível` → regra com fórmula (`floor(nível/2)`) *(arredondamento: confirmar "para baixo", como em Forçar)*. O campo RM da ficha *(código, ADR-047)* hoje é manual → passa a mostrar a soma das fontes (o livro diz que RMs "sempre são somadas", p.386).
- Os bônus da tabela de subtipos (p.16) — dados de vida extras, +talento, bônus de BBA/resistência — entram aqui; **antes** reconciliar as divergências já listadas (Kor, Pandarem, Meio-Gigante, Thrall, Draconato, Humano). Você já respondeu Kor/Pandarem: valem as páginas das raças.

### 5.5 Classes
Concessão de habilidades já existe. Falta: proficiências (fase B), escolhas (fase D) e recursos "usos por dia" (motor de recursos existe).

---

## 6. Fase B — Proficiências e equipamento

### 6.1 Dados
- Classe: proficiência **estruturada** (hoje é texto livre de até 600 caracteres): armas `simples|marciais|exóticas` + lista nominal de exceções ("Adagas, bordões, bestas leves"); armaduras `leve|média|pesada` + escudos por tipo (broquel, leve, pesado, corpo — p.ex. "todos exceto escudo de corpo").
- Talentos que concedem: *Usar Armadura Leve/Média/Pesada*, *Usar Escudo*, *Usar Armas Exóticas* etc. entram como fonte `proficiency` (origem = talento) — o mesmo mecanismo da visão.
- Equipamento já guarda categoria (`armorClass`, `weaponClass`, tipo de escudo em `group`) *(código/catálogo)*; falta só cruzar.

### 6.2 Comportamento — o livro já define a consequência *(livro, p.276, "Penalidade de Armaduras e Escudos")*
"Usar armaduras ou escudos sem o talento adequado causa automaticamente **2 pontos de exaustão** enquanto estiver vestindo e **todos os bônus são cortados pela metade**." Também: armadura/escudo fora da lista da classe conjuradora → **falha automática de magia**; dormir de armadura → 1 exaustão.
- **Proposta:** ao equipar sem proficiência, **avisar** (cartão/aviso na tela) **e aplicar a penalidade do livro como efeito rastreável** (exaustão 2 + bônus pela metade), removida ao tirar o item ou adquirir o talento. Não bloquear o ato de equipar (um bloqueio duro impede Mestre e jogador de corrigir erro, testar ou aplicar exceção de campanha).
- **Alternativa (sua redação):** bloquear com mensagem. Posso fazer como opção por mundo, mas recomendo "avisar + penalidade". *(decisão)*
- Armas: o livro (a conferir na etapa) deve ter penalidade própria; **não vou assumir** — vou localizar a regra antes de implementar; se não houver, só aviso.
- Exceções por item/raça (ex.: Centauro não usa slot de pés): fonte `proficiency`/`restriction` por regra, caso a caso.

---

## 7. Fase C — Perícias com limiar

Já achei no livro, só nas descrições de perícia *(livro, p.22–29)*: Acrobacia (5 e 10 graduações → CA), Atletismo (10), **Concentração (10 → +3 estamina)**, Furtividade (10), Artes Mágicas (5), Avaliação (10), Investigação (10), Sobrevivência (10), Sentir Motivação (10), Usar Instrumentos Mágicos (5 + talento *Aptidão Mágica* → vantagem), mais alguns em talentos/classes.
- Regra declarada: `quando graduações(perícia) ≥ N [e possui(talento X)] → modificador (seletor, tipo, valor) | vantagem em teste de perícia Y`. Reusa predicados e fórmulas da F2.
- Alguns são "bônus em situação" (furtividade **na penumbra**, atletismo **sob a água**): ficam como **bônus condicional** exibido no teste com a condição escrita, aplicado só quando o jogador/Mestre marca a condição — não tento adivinhar o cenário.
- **Vantagem/desvantagem:** conferir se o adaptador de rolagem atual suporta *(hipótese)*; se não, vira pré-requisito da fase.
- Escopo: levantar *todos* os limiares (busca no livro) e te devolver a lista para aprovação antes de codificar.

---

## 8. Fase D — Escolhas (Feiticeiro/Linhagem etc.)

### 8.1 Tamanho do problema *(catálogo, estimativa)*
~121 de 663 habilidades e ~94 de 1.196 talentos têm alguma escolha; exemplos: Poder de Linhagem, Pacto/Dádiva (Bruxo), Domínio (Clérigo), Maestria em Terreno, Cocção, as formas do Espiritualista, etc.

### 8.2 Modelo
- Ficha-origem declara `choices`: `{id, pergunta, opções[{id, rótulo, regras/concessões}], quando: "ao ganhar" | "nível N", quantas}`.
- Ao a classe/raça/talento entrar (ou o nível chegar), abre **uma janela de escolha** (tabela, como você descreveu) para quem for dono da ficha. A resposta fica na **cópia concedida** (`flags.dnd-concept.choice = {id, opção}`), nunca na ficha original.
- As regras/concessões da opção escolhida entram como fontes (com origem = a habilidade + a opção), seguindo a progressão por nível.
- Escolha repetida em níveis diferentes (ex.: Talento Nato várias vezes) = uma cópia por escolha, cada uma com a sua opção.
- Sem dono online? Escolha fica `pendente` na ficha (aviso), nunca bloqueia o resto.

### 8.3 O nome com a escolha entre parênteses — **atenção, é o ponto mais delicado**
Você pediu "Poder de Linhagem (Ancestral Preto)". Verifiquei: **89 talentos** do catálogo citam outra habilidade/talento **pelo nome** no pré-requisito *(catálogo)* (p.ex. "Acuidade Ninja Maior ← acuidade ninja aprimorada"). Se o pré-requisito comparar nomes, renomear quebra a verificação. Como mantém-se a regra "IDs/chaves, não nomes, como chaves" (AGENTS.md):
- **Proposta (recomendada):** a identidade da habilidade é a **chave** (já criada na 0.15.1: `classe.feiticeiro.poder-de-linhagem`); o pré-requisito passa a ser avaliado por chave. Aí o **nome real da cópia** na ficha **pode** ser "Poder de Linhagem (Ancestral Preto)" sem quebrar nada, e aparece assim no chat, nas listas e ao arrastar.
- Isso exige **estruturar os pré-requisitos** (hoje são texto): converter os ~89 que citam fichas e os de atributo/graduação/nível/raça/classe em condições. Também serve para a validação automática de requisitos ao pegar um talento. Entra como parte desta fase, com triagem por lote.
- **Alternativa mais barata:** não renomear; mostrar a escolha como **sufixo de exibição** só na ficha do personagem (nome do documento fica igual). Menor risco, mas some no chat/arrastar. Eu faria a recomendada, e só caio na alternativa se a estruturação dos requisitos atrasar.
- Regra que vale para qualquer habilidade, talento ou item que peça escolha (como você pediu).

---

## 9. Riscos e contrapontos às ideias (relatório pedido)

| # | Tema | Risco / observação | Recomendação |
|---|---|---|---|
| R-1 | Renomear por escolha | quebra pré-requisitos por nome (89 casos) | identidade por chave + pré-requisitos estruturados (seção 8.3) |
| R-2 | Bloquear equipamento | impede correção/exceção; o livro já tem penalidade (2 exaustão, bônus pela metade, falha de magia) | avisar + aplicar penalidade do livro; bloqueio opcional por mundo |
| R-3 | Pasta "Personagem dos Jogadores" = aliados | pasta é organização, não regra: mover/duplicar personagem muda o combate sem aviso; NPCs importados de compêndio caem fora | campo **aliança** explícito na ficha (`jogador|aliado|neutro|inimigo`), com valor inicial definido pela pasta/tipo no cadastro; **ou** usar a *disposição* nativa do token (amistoso/neutro/hostil), que o Foundry já entende e que já aparece no mapa. Recomendo a nativa + padrão de jogador. Seu "sistema de alianças futuro" vira só uma tela que edita esse campo |
| R-4 | Permissões do Foundry | jogador comum **não cria ator, token nem área** por padrão; sem sockets/elevação (ADR-037/041) o sistema não pode "dar" isso | no mundo, liberar para o papel Jogador: criar token, criar área (MeasuredTemplate) e criar ator **só para a pasta de invocações** *(hipótese: conferir granularidade na 14.371)*; sem isso, o Mestre confirma (operação pendente). Documentar na instalação |
| R-5 | Efeito de magia em alvo de outro jogador | quem lança não tem OWNER no alvo; PV/bônus só são aplicados por quem tem OWNER (ADR-041) | magia gera um **cartão de efeito** no chat; o dono do alvo (ou Mestre) clica **Aceitar/Aplicar**. Seguro e sem elevar permissão. Cura/dano seguem o fluxo existente |
| R-6 | Seleção automática de alvos na área | o livro diz que explosão afeta também quem o conjurador **não vê**; listar "quem está na área" ao jogador **vaza** tokens ocultos/invisíveis do Mestre | calcular no cliente de quem tem visão; mostrar ao jogador só os que ele enxerga + um contador "N alvos adicionais"; Mestre vê a lista completa. Sem isso, a automação revela informação oculta (AGENTS.md: informação oculta) |
| R-7 | Lista de regras dinâmica | o rascunho da ficha compara campos por caminho; lista dinâmica exige reescrever o editor | começar com **8 slots fixos** por item (ou o editor de linhas só no Creator); ampliar se ≥2 itens pedirem |
| R-8 | Visão no token | atualizar modos de detecção do token requer permissão e pode conflitar com configuração do Mestre | etapa opcional, desligável por mundo |
| R-9 | Campo "Visão" que acabei de criar | seria um dado digitado e um derivado ao mesmo tempo | virar anotação manual + linha derivada (5.2) |
| R-10 | Idiomas ao tirar a raça | pode apagar idioma aprendido | origem por idioma (5.3) |
| R-11 | Volume (946 magias, 663 habilidades, 1.196 talentos) | erro de interpretação em massa | triagem assistida, lotes pequenos, revisão sua, estado `automática` só com teste |
| R-12 | Interpretativo vs automático | risco de automatizar o que o livro quer narrado | estado `interpretativa` explícito e aprovado por você (princípio 4–5) |
| R-13 | Duração, concentração e tempo | efeitos de magia usam rodadas/minutos; fora de combate não há rodada | usar a duração do motor de efeitos (relógio do mundo ou fronteira de turno) — já existe; concentração: uma ativa por vez (livro p.386) |
| R-14 | Bônus "uma vez por magia" | regra universal p.386: bônus de dano extra não se repete na mesma magia (ex.: 2 mísseis, +3 só em um) | implementar como regra do motor de dano de magia, com teste do exemplo do livro |
| R-15 | Compatibilidade de mundos | fichas por chave, links por chave (feito); invocações/modelos de criatura também por chave | manter o padrão em tudo que criar |

---

## 10. Fase E — Habilidades e talentos (por lotes)

1. **Classificação** (nos 4 estados) feita por mim com o relatório assistido; **você aprova**.
2. **Tipos de regra suportados no começo (cobrem a maioria dos casos numéricos):** bônus tipado em estatística/teste; resistência/RD; RM; proficiência; deslocamento/visão/idioma (fontes); +estamina/PV; concessão de talento/habilidade (já existe); vantagem em teste; recurso com uso por dia/descanso.
3. **Fora no começo:** gatilhos complexos (reação a ataque), condições aplicadas a terceiros, escolhas encadeadas — vão para `parcial` (texto + o que for numérico).
4. **Ordem:** raças → classes por nível 1–5 → restante das classes → talentos mais citados como pré-requisito → demais.
5. Cada lote: lista do que fica automática/parcial/interpretativa, testes, instalação, revisão sua.

---

## 11. Fase F — Magias simples

### 11.1 Taxonomia
| Nível | O que é | Exemplo seu | Automação |
|---|---|---|---|
| 0 | Interpretativa (não muda ficha, nada a invocar) | Intuir Direção, **Sentido Bestial** | texto; estado `interpretativa` |
| 1 | Bônus/penalidade no alvo/conjurador com duração | **Resistência** (+1 em todos os testes de resistência) | efeito com duração + cartão de aplicação |
| 2 | Ataque + dano | **Raio de Gelo** (ataque, 1d4) | ataque de magia (toque/distância), dano, crítico |
| 3 | Resistência + dano total/metade/anula | muitas | CD (existe), dano, RM, metade (existe) |
| 4 | Área | **Bola de Fogo** | fase G |
| 5 | Invocação | **Convocar Aliado da Natureza** | fase H |
| 6 | Cadeia, múltiplos efeitos, escolhas em tempo de execução | — | fase I (por último) |

Critério seu aplicado: *se não modifica a ficha do usuário/alvo nem invoca algo → provavelmente interpretativa; checar caso a caso.* Concordo, e acrescento: **uma magia pode ser parcialmente automática** (o dano sim, o resto texto).

### 11.2 Dados
Hoje `spellData` tem estrutura (alcance, área, ataque, dano por nível, resistência, RM) mas **vazia** nas 946 *(catálogo)*. Plano: extrator local sugere os campos a partir do texto (dado de dano "1d4", teste "Vontade anula", alcance em metros, duração); você revisa por lote; só então grava. Nada é inventado: sem número claro no texto → fica `pendente`.

### 11.3 Primeiro lote proposto
~20 magias, 5 de cada nível 1–3, escolhidas por você e por mim, incluindo as duas que você citou. Serve de teste de ponta a ponta antes do volume.

---

## 12. Fase G — Área de efeito

### 12.1 Regras do livro *(livro, p.384–385, incluindo a figura)*
- Ponto de origem escolhido pelo conjurador (quadrado livre). Distância em quadrados, "do mesmo jeito que se desloca ou mede alcance".
- **Explosão/Emanação/Dispersão:** círculo em grade para 6, 9 e 12 m (a figura mostra a forma *escalonada*, não um círculo perfeito); dispersão contorna obstáculos, explosão não; considera altura (afeta voadores); cobertura total protege.
- **Cone:** 6, 9 e 12 m, formas escalonadas na figura; não contorna obstáculos; considera altura.
- **Linha de efeito:** caminho sem barreira sólida (fumaça/escuridão não bloqueiam).
- Resistência a Magia **não** vale para áreas (p.386).

### 12.2 Fluxo proposto (seu pedido)
1. Conjurou magia com área → pergunta "Posicionar a área agora?". Não → fica no cartão para depois.
2. Sim → a ficha **fecha**, aparece a área do tamanho certo para posicionar (e girar, no cone) no mapa.
3. Confirmou → o sistema calcula os **quadrados afetados pela regra do livro** e **seleciona como alvo** os tokens dentro, filtrando conforme a magia (só aliados / só inimigos / todos) e a aliança (R-3). Neutros só entram se a magia **não distingue** (Bola de Fogo).
4. Habilidades/talentos que permitem escolher alvos dentro da área **sobrepõem** o filtro, quando a regra do item disser (fonte `targetOverride`).
5. Antes de rolar, o cartão mostra os alvos; jogador pode **remover/adicionar** conforme o Mestre permitir; depois segue o fluxo existente de ataque/resistência/dano.

### 12.3 Decisões técnicas e riscos
- **Não confiar no realce do Foundry para decidir quem é atingido.** O Foundry calcula a área por seu critério (centro do quadrado); o livro tem figuras próprias. Implemento no **motor puro** a lista de quadrados (por origem, tamanho e forma), testada contra as três figuras da p.385 *(teste de ouro)*, e uso o modelo de área do Foundry só como **visual e para posicionar**. Vale conferir na 14.371 se a grade é quadrada de 1,5 m e se o sistema trata 1 quadrado = 1,5 m.
- **Altura:** usar elevação do token; distância 3D simples pela regra do livro (quadrados + altura).
- **Linha de efeito:** usar a colisão de paredes do Foundry *(API a confirmar)*; falha segura = mostrar aviso e deixar o Mestre ajustar.
- **Informação oculta** (R-6) e **permissão** (R-4, R-5) tratadas como acima.
- **Sem alvo seguro** (ex.: nenhum token): não rola nada sozinho; avisa.

---

## 13. Fase H — Criaturas invocadas

### 13.1 O que apurei *(catálogo)*
36 magias, 47 fichas, mesmo layout. Famílias: *Convocar Aliado da Natureza I–IX*, *Invocar Mortos I–III*, *Convocar Morcegos*, *Invocar Celestial*, *Animar os Mortos (Maior)*, *Cão Fiel de Energia*, *Magma Opus*, *Estação da Toca*, *Errante Colossal*, *Chamado da Selva*, e uma série de magias de nome curto ("A Fúria", "O Luto", "O Vazio"…) que também trazem ficha. Casos com **quantidade variável** (1d4−1 zumbis) e **variantes** (zumbi arqueiro/arcano conforme o d4 ou especialista) — têm de ser dados, não texto. "Agem no **fim do turno do dono**" (Invocar Mortos) exige regra de iniciativa própria.

### 13.2 Campos da ficha "Criatura Invocada" (só o que o bloco usa)
- **Aba 1 — Combate:** nome/tipo/tamanho/tendência, nível, PV (dado + total), deslocamento, CA e toque, BBA, resistências (Fort/Ref/Von), seis atributos (valor e mod.), ataques (nome, bônus, dano, quantidade) com botões de rolar, RD (ex.: 3/mágica), estado atual (PV atuais).
- **Aba 2 — Detalhes:** ataques e qualidades especiais (texto + as numéricas estruturadas), talentos, agarrar, CD, defeitos, duração e regras da magia de origem (ligação por chave), observações.
- Modelo = **ator de outro tipo** (`summon`), bem mais simples que o `character`, reaproveitando o motor de ataque/dano/CA já pronto (por isso deve ser um ator, não um item).
- *(hipótese)* poucas dezenas de campos; **não** inclui perícias, inventário, progressão.

### 13.3 Do modelo ao jogo
- Pasta "Modelos de Criatura" (ocultos aos jogadores) com um ator por ficha do livro, criado por **parser estrito** a partir do bloco (você revisa cada lote). Ligação magia → criatura **por chave**.
- Ao conjurar: pergunta "posicionar a criatura?" → mesmo fluxo da área (seção 12.2) → cria a **instância**.
- **Controle (seu pedido): o conjurador controla a instância.** Cuidado importante: um *token não vinculado* usa as permissões do ator-modelo; para o jogador mover e atacar ele precisaria ser OWNER do modelo (e poderia editar o modelo, afetando invocações futuras). **Proposta:** cada invocação cria **um ator-cópia** (pasta "Invocações", dono = quem lançou), apagado ao fim da duração/morte. Exige permissão de criar ator/token (R-4).
- **Observador do modelo (seu pedido):** ao aprender a magia o personagem passa a ver o modelo como **Observador** — *com um aviso*: o sistema não pode conceder permissão a quem não é dono do ator do personagem (ADR-037); quem aplica é o Mestre ou o dono do personagem. Fica como etapa do cadastro de magias conhecidas, a combinar.
- **Em combate:** entra na iniciativa, age no turno do dono (ou, onde o texto da magia mandar, no fim dele), ataca/usa habilidades por botões na própria ficha; some ao acabar a duração; contador na ficha do conjurador.
- Limites a respeitar: "só pode invocar mais quando todos tiverem sumido" (Invocar Mortos), concentração, RD "mágica" para ataques das criaturas.

---

## 14. Fase I — Magias complexas
Cadeia, efeitos encadeados, múltiplas escolhas em tempo de execução, mudança de forma, ilusões etc.: classificar depois das anteriores, com o que aprendermos. Muitas ficarão `parcial`.

---

## 15. Ordem, tickets e portões

| Ticket | Conteúdo | Depende de | Portão (você) |
|---|---|---|---|
| AUT-0 | Fundação: estado de automação, fontes de traços com origem, relatório assistido, testes de ouro | — | aprovar esta proposta e decisões da seção 16 |
| AUT-1 | Raça: deslocamento, visão, idiomas, RM, bônus de subtipo (reconciliar dados da p.16) | AUT-0 | revisar as 43 raças na ficha |
| AUT-2 | Proficiências e equipamento (avisar + penalidade do livro) | AUT-1 | testar com ninja/guerreiro e talentos *Usar …* |
| AUT-3 | Perícias com limiar | AUT-0 | aprovar lista de limiares |
| AUT-4 | Escolhas + pré-requisitos estruturados + nome com a escolha | AUT-0 | testar Feiticeiro, Bruxo, Clérigo |
| AUT-5 | Habilidades e talentos em lotes (iniciando por raças, depois classes nível 1–5…) | AUT-1..4 | cada lote |
| AUT-6 | Magias: dados estruturados + primeiro lote (níveis 0–3) | AUT-0 | aprovar a triagem dos primeiros ~20 |
| AUT-7 | Área de efeito (+ aliança/alvos) | AUT-6 | testar Bola de Fogo, cone, explosão |
| AUT-8 | Criatura Invocada (modelo, parser, instância, controle) | AUT-7 | testar Convocar Aliado II e Invocar Mortos I |
| AUT-9 | Magias complexas | todas | caso a caso |
| AUT-10 | **Itens** (armas, armaduras/escudos, acessórios, consumíveis, itens mágicos: efeitos, cargas, usos, uso do consumível a partir da ficha; reaproveita o motor de bônus e o parser de efeitos) — pedido de Lucas em 19/12/2026, vem **depois das magias complexas** | AUT-9 | testar poção, varinha, arma/armadura mágica |
| AUT-A+ | Opcionais: visão no token, movimento nativo, efeitos como ícones de status | AUT-1 | quando quiser |

Cada ticket termina com: critérios de aceite, o que foi comprovado em teste × no Foundry real × só informado, riscos, STATUS atualizado e a **versão nova instalada com backup**.

---

## 16. Decisões (respondidas por Lucas em 19/12/2026: todas aceitas, com os ajustes da ADR-055)

> Ajustes: magia em alvo-personagem aplica o efeito automaticamente (inclusive em área); permissões de jogador para criar token/área/criatura são configuráveis no mundo; a Visão é uma tabela de sentidos preenchida pelas fontes.


1. Deslocamento é da **raça** (e não da classe)? (5)
2. A anotação "Visão" que criei vira **texto manual** com linha derivada acima? (5.2)
3. Tipos de visão existentes no livro além de "na penumbra" e "no escuro"? (5.2)
4. Sem proficiência: **avisar + penalidade do livro** (recomendado) ou **bloquear**? (6.2)
5. Aliança: campo na ficha com a **disposição nativa do token** como base (recomendado) ou **só a pasta** "Personagem dos Jogadores"? (R-3)
6. Permissões: aceita configurar no mundo que **jogadores possam criar token/área/ator de invocação**, ou prefere que o Mestre sempre confirme? (R-4, R-5)
7. Nome com a escolha: renomear de verdade e **estruturar pré-requisitos** (recomendado) ou só sufixo de exibição? (8.3)
8. Lista de regras: **8 slots fixos** no começo (recomendado) ou lista dinâmica desde já? (R-7)
9. ~~Magia que afeta alvo de outro jogador: cartão com "Aceitar"~~ — **dispensado por Lucas (19/12/2026):** o efeito aplica sozinho; sem permissão de escrita no alvo fica pendente para o Mestre (ADR-063).
10. Posso começar pela AUT-0/AUT-1 assim que aprovar?

## 17. Fora de escopo agora
Sistema de alianças em tela própria (só o campo); automação de itens mágicos específicos (fase posterior, mesmo motor); "preparar/aprender magias" por classe (decisão ADR-046: manual).
