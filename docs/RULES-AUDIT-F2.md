# Auditoria focal F2-01 — modificadores e acúmulo (Q-002)

Estado: auditoria focal de 15/12/2026; F2-Q-01 a 05 aprovadas por Lucas posteriormente no mesmo dia. Q-002 parcialmente resolvida. Fontes locais: Livro do Jogador R95 e Livro dos Itens Mágicos R09. Páginas indicadas são impressas, com PDF entre parênteses quando necessário. Consulta focal, não auditoria integral das seis obras. Magias R23 e demais casos especiais deverão ser auditados conforme uso.

## Regras verificadas

| ID proposto | Fonte | Comportamento | Limite |
|---|---|---|---|
| F2-MOD-01 | Itens R09 p.5 (PDF 4), Soma de Bônus na mesma Coisa!? | tipos diferentes acumulam; mesmo nome geralmente não | escopo da regra geral; precedência CA resolvida por F2-Q-02; exceções específicas pendentes |
| F2-MOD-02 | Itens R09 p.5 (PDF 4) | sorte com sorte e circunstância com circunstância acumulam; circunstância pode ser bônus ou penalidade | não generalizar a outras penalidades |
| F2-MOD-03 | Jogador R95 p.11, CA | exceto sorte, bônus na CA substituídos pelo maior; fórmula soma componentes distintos | interpretação por tipo é coerente com a fórmula; F2-Q-02 autoriza circunstância cumulativa na CA |
| F2-MOD-04 | Jogador R95 p.276, Bônus de Armadura/Escudo | armadura não acumula com outro bônus de armadura; escudo não acumula com outro de escudo | seleção do maior respaldada pela p.11 |
| F2-MOD-05 | Jogador R95 p.36, Forçar | falhas repetidas acumulam redutores específicos de -2; descanso completo remove todos | não implementar Forçar nesta tarefa |
| F2-MOD-06 | Jogador R95 p.209, Odalisca (desejar boa sorte) | moral +2 em ataques com armas e sorte +1 nas resistências; texto diz que os bônus não somam | exceção explícita que exige identidade da habilidade e política de reaplicação; não deduzir que toda sorte de fontes diferentes deixa de somar |
| F2-MOD-07 | Jogador R95 p.188–189, Místico | Ajudar Tendência e Fé Mística não acumulam até fim dos efeitos | renovação aprovada por F2-Q-04; aplicação concreta depende do ciclo de efeitos |
| F2-MOD-08 | Jogador R95 p.11, PV temporários | mesma fonte não soma; fontes distintas tratadas separadamente e atingidas do menor para maior | recurso separado, fora do resolvedor aditivo inicial |

## Tipos de bônus identificados (Itens R09 p.5)
Alquímico, armadura, armadura natural, circunstância, competência, deflexão, racial, escudo, sorte, inerente, intuição, aprimoramento, moral, tamanho, sagrado, profano. Catálogo inicial, não enumeração universal congelada; tipo desconhecido não deve ser convertido em bônus cumulativo.

## Decisões do responsável (vigentes)

- F2-Q-01: maior bônus positivo em grupo de mesmo tipo não cumulativo; exceções explícitas preservadas.
- F2-Q-02: circunstância acumula também na CA. A elegibilidade para CA de toque continua questão de cada fonte e fórmula.
- F2-Q-03: penalidades dependem de tipo, fonte ou efeito. Circunstância e Forçar têm evidência específica; não inferir política geral, nem interação de sinais em tipos não cumulativos.
- F2-Q-04: reaplicar mesmo efeito não cumulativo renova duração sem somar bônus. Não implementar relógio/efeitos em F2-01; potência diferente, escopo de identidade e detalhes de duração ainda dependem de regra.
- F2-Q-05: habilidade sem tipo declarado precisa explicitar política de acúmulo; não classificar ajuste agregado F1 como bônus sem tipo automaticamente.

Essas são decisões autorizadas para o desenvolvimento do sistema, não transcrição ou errata do livro. Ver DECISIONS.md. As políticas de exceções e penalidades sem regra explícita permanecem pendentes.

## Desenho técnico proposto (não regra oficial)
F2-01A: contrato puro em memória de contribuição individual: ID estável, origem/instância/regra, seletor allowlist, fase (estatística/check), tipo ou ausência explícita, valor inteiro validado, referência e estado de ativação. Distinguir identidade da definição e ocorrência. Não persistir novo schema nesta tarefa. Não modificar valores derivados F1 nem duplicar tamanho, bases ou contribuições manuais.
F2-01B: resolvedor determinístico com decisões aplicadas/suprimidas/inativas/pendentes, política de acúmulo explícita e diagnóstico. Não inventar desempate mecânico: empate de valores pode ter ordem de exibição estável sem decidir duração ou consumo. Entrada desconhecida ou ambígua bloqueia somente resolução dependente, não altera cálculo F1.
F2-01C: predicados declarativos allowlist e limites; contexto explícito; sem eval ou efeitos colaterais.
F2-01D: integrar incrementalmente com `Calculation`/`CalculationInput` e consultas, com regressões; preservar contratos persistidos e modos de BBA. A UI não calcula regras. Sem operações cross-actor ou novo socket.

## Vetores demonstrativos (não conteúdo oficial)
| Caso | Entradas | Resultado esperado |
|---|---|---|
| Tipos diferentes | moral +2, aprimoramento +3, mesmo seletor fora CA | +5 (regra geral) |
| Sorte | +1 e +2, fontes distintas, sem exceção | +3 |
| Circunstância | +2 e -1, mesmo teste fora CA | +1 |
| Armadura | +4 e +6 em CA | +6 |
| Armadura e escudo | +4 e +2 | +6 |
| Forçar | duas falhas físicas | -4 perícias físicas/Fortitude, como evidência para efeito futuro |
| Mesmo tipo fora CA | moral +2 e +4 | +4 (F2-Q-01) |
| Circunstância em CA | +2 e +3 | +5 de contribuição à CA (F2-Q-02) |
| Penalidades não tipadas | -2 e -3 | pendente F2-Q-03/05 |
| Repetição não cumulativa | habilidade da Odalisca reaplicada | bônus não somados; duração renovada se reaplicação do mesmo efeito (F2-Q-04); execução futura |

Porta de aceite: decisões de regra registradas, testes unitários puros, explicação de contribuições e invariância das regras F1; apenas depois integrar ao Foundry. Sem implementação iniciada.

## Complemento focal — condições de ativação F2-01C

- Itens R09, PDF 2, Mecânica Básica dos Itens Mágicos: itens mágicos fixados ao corpo requerem pelo menos 1 hora vestidos para conceder benefícios; exemplo de anel +1 de deflexão na CA. A regra do livro permanece; F2-S-01 exclui controle temporal de sintonização do código. Narrador e jogadores administram o requisito manualmente. Nenhum contador, timestamp, bloqueio por prazo ou integração com relógio para esse fim. A elegibilidade do benefício pode ser indicada por ativação manual genérica, quando disponível.
- Arcanas R23, PDF 8, Ataque Certeiro: bônus de sorte +1 no ataque à distância, passa para +2 se especialista em transmutação. Condições complementares, não soma +3. Referência R23 conferida para esse caso, sem substituir globalmente R22 ou automatizar magia.
- Ver `docs/tickets/F2-01C.md` para representação proposta e testes. F2-S-01 é decisão de escopo de automação, não alteração da regra publicada. Nenhuma implementação.

## Complemento F2-01D

Dependências de integração derivadas das decisões F1 e F2 vigentes e do código 0.1.2 (stats/checks/hit-points/calculation/rules). Ver `docs/tickets/F2-01D.md`. Não foi aprovada nova regra: restrições de interoperabilidade com agregados manuais são propostas técnicas. CA de toque exige elegibilidade explícita. Controle temporal de sintonia continua excluído.

## F2-02 — evidências focais de fórmulas

Jogador R95, impressa/PDF p. 4 (piso nas divisões); p. 110 (CD de Piada Infame e Canção da Morte: 10 + mod CAR + metade do nível do Bardo; duração de Canção da Interrupção: mod CAR rodadas); p. 139 (Forma Selvagem: regeneração 1 + metade do nível total nos estágios 8 e 11, constantes 2 e 3 nos estágios 15 e 19). Arcanas R23, impressa p. 3/PDF 8 (Ataque Certeiro: 1d4 + mod DES de energia). Páginas conferidas localmente. Sem automatizar as habilidades completas. Nível de classe não equivale a total. Dados aleatórios separados de avaliação pura. Ver F2-02.md; exceções e limites de uso continuam pendentes.

## F2-03 — evidências focais de eventos, efeitos e recursos

Jogador R95, páginas impressas/PDF 11–13, 36 e 110, conferidas em texto e render local. PV temporários: fontes iguais não somam, fontes distintas separadas, consumo antes de PV reais do menor para o maior (p.11); seleção em reaplicação variável e empate pendentes, consumo F3. Estamina: recuperação 1 após pelo menos 20 min de descanso, perdas e penalidades específicas (p.12), opções de gasto com limites próprios, iniciativa 1–3 pontos por bônus de sorte (p.13); limiares, repetição de exaustão, elegibilidade, recuperação/gasto completos pendentes. Forçar (p.36): falhas acumulam -2 nos grupos e resistências descritos, descanso completo remove; automação F5-02. Bardo (p.110): Piada Infame até fim dos próximos turnos dos alvos, Canção da Interrupção por mod CAR rodadas e manutenção; sem inferir mínimos/concentração/targeting. F2-Q-04 rege refresh de mesmo efeito não cumulativo; não inferir regra de fonte/valor diferente. F2-S-01 preservada. A especificação F2-03 usa fixtures e políticas explícitas, não automatiza integralmente estas mecânicas. F2-04/05 são arquitetura/testes, não novas regras.
