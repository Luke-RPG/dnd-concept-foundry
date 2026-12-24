# Motor declarativo e Concept Creator

## Objetivo
Mestre cria conteúdo automatizável via formulários sem editar código ou esperar atualização se a mecânica já existe. Novo tipo de mecânica ainda não suportado exige extensão do registro (ou descrição manual). A UI de Creator é um editor seguro de dados, não editor de scripts. Combina `rules` (efeitos) e `activities` (ações). Os exemplos em `content/examples` são rascunhos de contrato, não carregáveis nesta versão.

## Forma proposta de uma regra

```json
{
  "id": "r1",
  "kind": "Modifier",
  "phase": "check",
  "selector": "attack.ranged",
  "predicate": {"op":"hasTag","subject":"target","value":"undead"},
  "params": {"bonusType":"luck","value":{"op":"literal","value":2}}
}
```

O exemplo é hipotético. Chaves de `selector`, operações, fases, tipos e caminho de estatística serão allowlist. Um predicado não pode executar uma mutação. Expressões tipadas: números, referências permitidas a origem/alvo/item/roll/level, aritmética básica, min/max/floor, comparações e all/any/not. Dados/dados de dano somente em etapa explícita de rolagem; não avaliar aleatoriamente na preparação de ficha. Limitar profundidade, quantidade, magnitude de fórmulas e tamanho de texto. Sem acesso livre ao objeto `game`, eval ou funções de JS.

## Registro proposto de componentes

| Tipo | Efeito | Fase/cuidado |
|---|---|---|
| Modifier | bônus/penalidade e tipo | estático ou check contextual |
| DamageDice / DamageOverride | adicionar ou substituir dados | dano; não duplicar crítico |
| Resistance / Immunity / DamageReduction | proteção tipada | etapa de mitigação a auditar |
| ApplyCondition | aplicar efeito, duração, origem | commit autorizado |
| GrantItem / GrantProficiency | concessão de conteúdo/proficiência | avanço/compromisso, nunca derived |
| Resource / ConsumeResource | definir/consumir recurso | reservar e validar |
| AdjustCritical / AdjustBrutal | alterar margens e multiplicador | resolução de resultado |
| SavingThrow | solicitar Fort/Ref/Vont | estado de espera |
| Aura | efeito espacial vinculado | posição e expiração |
| ChoiceSet | escolha validada | UI antes de commit |
| RollOption | habilitar opção explícita | check contextual |
| ReplaceDamage | converter resultado/dano | prioridade e prevenção de ciclos |
| Summon | criar criatura vinculada | permissão e encerramento |
| Trigger | avaliar evento e ações | fila, limite de recursão |

## Gatilhos e predicados
Eventos internos (nomes provisórios): `action.requested`, `check.before`, `check.resolved`, `attack.hit`, `attack.criticalConfirmed`, `damage.classified`, `damage.beforeCommit`, `damage.applied`, `turn.start`, `turn.end`, `time.advanced`, `rest.completed`, `item.equipped`, `item.unequipped`, `level.changed`, `area.enter`, `area.leave`. Definir contrato e prioridade de cada evento antes de usá-lo. Eventos derivados só geram novas intenções; deduplicar por operação + regra + alvo + ocorrência. Proibir ciclos de substituição e expiração recursiva.

## Creator: fluxo do mestre
1. Selecionar tipo de conteúdo/duplicar entrada; indicar origem/revisão e nome.
2. Configurar campos de jogo e requisitos; escolher atividades, custo, alvo, rolagem, resultado e duração.
3. Adicionar regras em blocos: **quando** (evento), **se** (predicado), **então** (efeito), alvo, duração e política de acúmulo.
4. Validar: referências, IDs, fórmula, compatibilidade de fase, dependência, efeitos sem suporte, custos, condições e permissões. Erros bloqueiam gravação automatizada; avisos devem ser apresentados. Descrição manual pode existir se claramente marcada.
5. Mostrar prévia textual e resumo do que será automatizado; salvar em conteúdo local, não sobrescrever compêndio oficial. Drag-and-drop cria instância com referência de origem.

## Caso de referência: Ataque Certeiro
Arcanas R22, p.3: ataque à distância, +1 sorte, 1d4 + mod DES de energia; especialista transmutação substitui o bônus por +2, não soma +1 e +2. Exige atividade de ataque, regra condicional por escola, dano tipado e metadados de conjuração. Custo diário, seleção de especialização e uso de componentes serão validados nas regras gerais. Exemplo em JSON com `partial`.

## Caso de referência: Absorção Cinética
Itens R09, p.7: ao classificar dano maciço, chance 50% de convertê-lo em cura sem PV temporário excedente. Necessita evento classificado, rolagem percentual, substituição e aplicação de cura. Antes de ativar, auditar o momento exato em relação às reduções, teste de dano maciço e outras reações. Não resolver por uma simples alteração de PV no cliente.
