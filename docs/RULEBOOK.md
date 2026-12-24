# Catálogo inicial de regras — amostra, não transcrição integral

## Implementação F1

F1-04 acrescenta rolagens por atributo, resistência, perícia, iniciativa e d20. Regras de
naturais são específicas por tipo: somente resistências têm 1/20 automáticos; demais
comparam com CD, se informada. Vantagem/desvantagem considera o dado mantido. Treinamento,
Inepto, Forçar e gasto de Estamina não foram automatizados.

O registro vigente está em [RULES-AUDIT-F1.md](RULES-AUDIT-F1.md): separa texto/tabelas
originais de decisões aprovadas do responsável. F1-03 usa atributos efetivos por tamanho,
resistências pelo maior par, BBA publicado e PV com CON uma vez por nível. A CON especial
de tamanho permanece pendente. A fórmula de modificadores é contínua, com evidência adicional
conferida em Silvestres R23, p. 44 (PDF 45); nenhuma magia ou criatura foi importada.

## Como ler
`confirmada-amostra` = comportamento específico encontrado na fonte fornecida, não aprovação de todos os casos-limite. `pendente` = precisa de leitura integral, tabela ou decisão. Páginas aqui são as impressas nos livros quando identificadas; para arquivos com paginação deslocada, consultar título e o índice de fontes. A fonte original prevalece. Os IDs são internos e estáveis, não números oficiais.

| ID | Fonte | Regra / requisito observável | Estado |
|---|---|---|---|
| R-CORE-001 | Jogador R95, p.4 | Vantagem/desvantagem: dois d20, maior/menor; arredondamento geral para baixo nas divisões | confirmada-amostra |
| R-CORE-002 | Jogador R95, p.5 | Limites físicos ligados a tamanho; consequências de atributos muito baixos; exceções temporárias e itens | pendente de tabela e exceções |
| R-STA-001 | Jogador R95, p.12 | Estamina = base por tamanho + mod CON + Fort base + Vont base + BBA + maior mod de atributo; CON pode entrar duas vezes | confirmada-amostra |
| R-STA-002 | Jogador R95, p.12 | Base pequena 4, média 5, grande 7, enorme 14, imensa 29, colossal 66; outras categorias não inferir | confirmada-amostra |
| R-STA-003 | Jogador R95, pp.12–13 | Recuperar 1 Estamina exige pelo menos 20 min de descanso; perdas por esforços específicos; penalidades na metade e exaustão ao zerar | confirmação parcial; limites, acumulação e recuperação múltipla pendentes |
| R-STA-004 | Jogador R95, p.13 | Gastos contextuais de Estamina (p.ex. iniciativa, ataques, perícias e RD); validar os limites e momento de decisão de cada opção | pendente |
| R-AC-001 | Jogador R95, p.14 | CA toque = 10 + mod DES + mod tamanho + deflexão + sorte; armadura, escudo e armadura natural não entram | confirmada-amostra |
| R-ATK-001 | Jogador R95, p.14 | Ataque usa FOR ou DES + BBA conforme tipo; toque à distância DES, toque corpo a corpo FOR ou DES | confirmação parcial; seleção por arma e circunstâncias pendentes |
| R-SKL-001 | Jogador R95, p.21 | Perícias sem treinamento: CD +1 a +4 conforme situação; sem graduação há regra de Inepto. 1/20 natural não é falha/sucesso automático em perícia | confirmada-amostra; valores de Inepto e tabela pendentes |
| R-SKL-002 | Jogador R95, p.21 | Treinamento adicional nos níveis 2,5,7,10,11,13,14,17,19; pontos conforme classe | confirmada-amostra |
| R-SKL-003 | Jogador R95, p.36 | Forçar: ação livre, uma vez por teste falho, nova rolagem +1d6; vedado a sucesso automático | confirmada-amostra |
| R-SKL-004 | Jogador R95, p.36 | Falha no Forçar: exaurido/física (-2 físicas e Fort), estressado/mental (-2 mentais e Refl), frustrado/social (-2 sociais e Vont); acumulam e somem com descanso completo | confirmada-amostra |
| R-ADV-001 | Jogador R95, p.156 | Guerreiro: 4 + mod INT pontos de perícia; lista de 4 perícias e proficiências descritas; talento adicional respeita pré-requisitos | confirmada-amostra; tabela por nível pendente |
| R-COM-001 | Jogador R95, p.353 | Ataque brutal acrescenta um dado puro da arma, sem repetir modificadores; arma 2d6 recebe +1d6, não +2d6 | confirmada-amostra |
| R-COM-002 | Jogador R95, p.353 | Margem brutal muda quando margem crítica é alterada; espada longa 19–20/x2 tem exemplos de brutal; talentos alteram a regra | pendente de tabela completa |
| R-COM-003 | Jogador R95, p.354 e seção Agarrar | Investida, derrubar e agarrar: verificações de movimento/tamanho, testes resistidos e efeitos | pendente de todas as exceções |
| R-ITM-001 | Itens R09, p.3 | Item mágico fixado no corpo exige 1 hora vestido para benefícios | confirmada-amostra; remoção/ressintonização pendentes |
| R-ITM-002 | Itens R09, p.3 | Regra geral de dureza/PV de item mágico +4/+10, mais bônus por raridade; varinhas apresentam exceção (p.6) | confirmada-amostra; ordem/material pendentes |
| R-ITM-003 | Itens R09, p.4 | Espaços corporais: inclusive um anel por mão e até três bijuterias | confirmada-amostra; combinações e exceções pendentes |
| R-MOD-001 | Itens R09, p.5 | Bônus de tipos diferentes acumulam; mesmo tipo geralmente não; sorte e circunstância acumulam | confirmada-amostra; seleção do maior, penalidades e exceções explícitas devem ser auditadas |
| R-ITM-004 | Itens R09, p.6 | Varinhas: carga inicial 40 quando compradas, usos por conjuradores e testes de Usar Instrumentos Mágicos; CD 22 + nível da magia para caso previsto | confirmação parcial |
| R-ITM-005 | Itens R09, p.6 | Pergaminhos: restrições de conjurador, ação padrão, teste para magias de outra classe; CD 21 + nível da magia | confirmação parcial |
| R-ITM-006 | Itens R09, p.7 | Absorção Cinética: chance 50% ao receber dano maciço para convertê-lo em recuperação de PV; não gera PV temporários | confirmada-amostra; estágio de dano maciço e prioridade pendentes |
| R-MAG-001 | Arcanas R22, p.3 (PDF p.8) | Ataque Certeiro, 0º círculo, transmutação, ação padrão, 9m; ataque à distância com +1 sorte, dano energia 1d4+mod DES; especialista em transmutação +2 de sorte em vez de +1 | confirmada-amostra |
| R-MAG-002 | Arcanas R22, p.3 (PDF p.8) | Brilho: Fortitude anula, cegueira até fim do próximo turno; especialista em evocação: falha também causa 2 de energia | confirmada-amostra; geometria, imunidades e duração exata por alvo a testar |
| R-MAG-003 | Arcanas R22, p.4 (PDF p.9) | Infestação: alvo elegível, Fortitude metade, dano 1d4+2 cortante e perfurante; especialista altera efeito | confirmação parcial; classificação do dano combinado e texto restante pendentes |

## Tipos de bônus identificados (Itens R09, p.5)
Alquímico, armadura, armadura natural, circunstância, competência, deflexão, racial, escudo, sorte, inerente, intuição, aprimoramento, moral, tamanho, sagrado, profano. Não fechar enumeração universal sem consultar demais livros; rótulos podem aparecer em novos textos. Não presumir que penalidades obedecem à mesma política que bônus positivos.

## Auditoria pendente (prioridade)

| Lote | O que extrair | Bloqueia |
|---|---|---|
| A | Tabelas de atributos, tamanho, PV/DV, CA normal, BBA, resistências, nível; regras de dano/morte e recuperação | ficha e combate |
| B | Perícias completas, limites de graduação, Inepto, antecedentes, Forçar e exceções | progressão |
| C | Ações, manobras, cobertura, crítico/confirmação, margens, tabelas de efeitos, dano maciço, redução/resistência/imunidade | combate |
| D | Classes, raças, subtipos, talentos, pré-requisitos, progressões por nível, multiclasses se previstas | criação de personagens |
| E | Magias por tradição, CDs, usos/preparação, concentração, descritores, escalas, itens conjuradores | magia |
| F | Inventário, materiais, carga, durabilidade, sintonização, identificação, comércio, crafting | inventário |
| G | Biologia, fome, sede, exaustão, condições, doença/veneno, relógio | efeitos e tempo |
| H | Outros livros e erratas, monstros, invocações e interações especiais | cobertura completa |

Leia a tabela original quando o texto extraído estiver incompleto (por exemplo, classes e progressões podem estar em imagem). Preencher `templates/RULE.md` para cada regra de alto risco. Questões sem resposta vão para DECISIONS/pendências, sem assumir padrão de outros RPGs.
