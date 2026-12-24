# Criação e progressão de personagem

## Assistente
Criar um rascunho sem efeitos irreversíveis: identidade, raça/subtipo, atributos, classe, antecedentes, perícias, talentos, especializações e magia, equipamentos iniciais. Ordem exata depende de regras e dependências: validar escolhas de atributo, limites de tamanho e pré-requisitos. Cada etapa indica origem de escolhas e campos pendentes. O GM pode revisar um rascunho, mas não converter alteração excepcional em regra universal.

## Classe baseada em dados
Campos: `classId`, fonte, lista de perícias/proficiências, regra de pontos de perícia, tabela de cada nível (DV/PV, BBA, resistências base, recursos, magias, escolhas, concessões e escalas). A tabela é dado, não fórmula inferida a partir de outros RPGs. Definir se números são totais ou incrementos por fonte antes de importá-los. Classes podem conceder recursos e atividades sem código específico se componentes existirem.

`advancement` conceitual: `atLevel`, `grantId`, `kind` (`grant`, `choice`, `increase`, `scale`, `resource`), `options`, `prerequisites`, `source`, `repeatable`. Identificador de concessão por ator/nível/entrada permite idempotência. Registrar escolhas e valores de PV rolados, não refazer em toda atualização. Pré-requisitos podem depender de nível, atributos, BBA, perícias, talentos, classe, tags e condições. Exceções de pré-requisito devem ser explícitas e referenciadas.

## Fluxo de level up
1. Solicitar avanço; identificar regra geral e tabela da classe (multiclasse somente se verificada).
2. Gerar plano/diff em memória; validar elegibilidade e pré-requisitos no momento previsto pela regra.
3. Coletar escolhas/rolagens de ganho; validar pontos gastos e proficiências.
4. Mostrar diferenças entre estado anterior e proposto, inclusive novas habilidades e recursos.
5. Commit autorizado e idempotente; recalcular derivados; registrar histórico.
6. Reversão por plano compensatório em vez de apagar nível e perder escolhas; dependências posteriores exigem revisão GM.

## Exemplos de auditoria
- R95, p.156: Guerreiro 4 + mod INT pontos de perícia; quatro perícias de classe e proficiências em armas/armaduras. Ainda precisamos verificar mínimos, ganho inicial e tabela completa.
- R95, p.21: níveis de treinamento adicional 2,5,7,10,11,13,14,17,19. Não confundir treinamento com graduação.
- Magias: cada classe possui critérios e progressão; Professor, por exemplo, possui regras específicas de preparação. Não construir uma única tabela universal de magias.

## Testes
Criação incompleta, escolha inválida, nível duplicado, talentos que concedem pré-requisito, exceções explícitas, nível com várias escolhas, aumento de atributo que altera valores derivados, restauração, revisão do livro sem mutação automática, multiclass se suportado, permissão GM e reprocessamento após desconexão.
