# F2-R-FIX-02 — AUD-F2-09 a AUD-F2-11

Referência: `5167b05`. Baseline local: **496 Node aprovados**, zero falhas/skips.
Escopo autorizado: correção focal no motor puro/simulado, sem integração persistida.
Revisão recebida preservada em
[F2-R-FIX-REVIEW-5167b05.md](../docs/F2-R-FIX-REVIEW-5167b05.md).

## Matriz das correções

| Achado | Causa | Correção | Regressões |
|---|---|---|---|
| AUD-F2-09 | Ponte condicional só verificava sujeito homogêneo, seletor/fase | Query com identidade explícita, correlação compartilhada e avaliação com prova; falta de âncora não usa fatos conhecidos | Contextos old/op1 e new/op2, divergência de sujeito/revisão/operação/instância, prova ausente, equipamento, vazio, constantes, getter e estrutura inválida |
| AUD-F2-10 | Verdadeiro/falso era decidido antes de verificar prova; false escapava da correção posterior como inactive | Fatos sem prova viram unknown antes da lógica; todas as pontes combinam ativação somente depois dessa avaliação | Níveis 3/5 sem revisão, falso legítimo atual, ausência de fato, lógica decisiva/not, inativo externo, fato não utilizado e incompatibilidade explícita |
| AUD-F2-11 | Evento não tinha vínculo explícito entre equipamento e instância de origem; ID do efeito poderia ser confundido com Item | Metadado efêmero de consulta sourceItemInstanceId declarado pelo host; correlacionado ao contexto de item e à origem, sem inferir do payload | Origem sem prova, instância ausente/divergente, Item distinto do efeito, independentes, predicado sem item, constantes, alvo diferente, sintético, getter e imutabilidade |

Arquivo novo: `tests/f2-audit-context-proof.test.mjs`, **22 testes**, incluído
explicitamente em `npm test`. Os 496 testes anteriores continuam passando.

## Implementação e contratos diretamente afetados

- `src/engine/context-identity.ts`: validação dos metadados de identidade reutilizando
  guardas existentes; `contextIdentityIssues` continua a comparação comum.
- `src/engine/predicates/evaluator.ts`: avaliação com identidade de consulta, simples
  ou em lote, reutiliza a mesma validação de AST, limites e lógica trivalente. A árvore
  e todo contexto são validados antes da decisão, inclusive ramos dispensáveis.
- `src/engine/modifiers/integration.ts` e `src/engine/formulas/integration.ts`: usam
  essa avaliação comum; removida a política duplicada que tentava corrigir o estado
  depois de combinar a ativação. Não se recalcula a decisão na UI.
- `src/engine/events/dispatcher.ts`: usa o mesmo avaliador para predicados e mantém
  a correlação numérica existente. Preserva intenções independentes quando uma
  dependente é bloqueada por contexto incompatível ou informação desconhecida.

### Query da ponte condicional

`resolveConditionalModifiers` recebe seletor/fase e pode receber subjectId,
snapshotRevision, operationId e instanceId. Fatos lidos exigem âncoras de sujeito e
revisão nos dois lados. Operação declarada deve corresponder; fatos de check/alvo
exigem operação mesmo quando ambos os lados a omitem. Fatos de item exigem a
instância pertinente da contribuição e do contexto. InstanceId explícito de query
incompatível com contribuição não é silenciosamente substituído.

Ausência de prova retorna predicado pending e mantém a contribuição dependente
pendente; divergência explícita é invalid. Homogeneidade de sujeito continua
obrigatória. Vazio e condições sem fatos não exigem identidade artificial. A/B
continuam aritmética pura e não receberam identidade de personagem obrigatória.

### Prova antes da verdade

Cada fato referenciado sem prova suficiente é substituído por unknown em uma cópia
efêmera, antes de all/any/not/comparações. O dado original não é alterado. Não basta
mudar active para pending depois: um false não comprovado também não pode desativar.
Diagnósticos de prova ausente não anulam resultados logicamente decisivos, como
all(false,unknown) e any(true,unknown). Metadado explicitamente incompatível ou árvore
inválida continua rejeitado, mesmo sob constante decisiva ou inativação externa.

Ativação externa inactive permanece inactive com predicado desconhecido. Apenas os
fatos efetivamente referenciados recebem requisitos de prova; um item não utilizado
no contexto não impõe instância ao teste de nível. Fatos provados e não provados
podem coexistir na mesma árvore, preservando lógica trivalente por ramo.

`evaluatePredicate`/`evaluatePredicateBatch` continuam avaliadores lógicos puros de
um contexto explícito, sem alegar prova de atualidade. Todos os consumidores de
ativação desta entrega usam as variantes com identidade. A validação estrutural de
definições do dispatcher usa o avaliador puro, sem conceder ativação.

### Vínculo de equipamento em eventos

O terceiro argumento de `dispatchEvents` admite metadado de consulta, por evento:

```javascript
{
  eventId: "demo.event",
  sourceItemInstanceId: "demo.item",
  predicateContext: {
    subjectId: "demo.actor", phase: "stat", selector: "ac",
    snapshotRevision: "demo.current", operationId: "demo.operation",
    instanceId: "demo.item",
    facts: { "item.equipped": { state: "known", value: true } }
  }
}
```

O host deve fornecer o vínculo da identidade do equipamento autorizado da origem.
Não se extrai esse vínculo de facts, predicateContext.instanceId ou do ID de efeito
em payload.instanceId, mesmo quando strings coincidem. O EventEnvelope, seus
payloads e os modelos/schemas persistidos não mudaram.

Sem vínculo/prova, item.equipped é unknown; instância declarada incompatível bloqueia
a intenção dependente. Constantes decisivas ou predicados que não leem item continuam
válidos sem esse vínculo. Um vínculo da origem não autoriza emprestar equipamento
a outro Actor alvo. A fronteira sintética anterior continua bloqueada, sem fallback
ao Actor base. Não há busca por documento, nome, relógio ou dados de campanha.

## Teste antigo adaptado legitimamente

P18, em `tests/predicates.test.mjs`, agora fornece subjectId/revisão/operação de
consulta e revisão/operação dos contextos da fixture. Preservadas as mesmas
assertions: especialista +2, não especialista +1 e desconhecido pending, nunca +3.
Nenhum teste removido ou expectativa enfraquecida. A ausência de prova tem cobertura
nova explícita, em vez de ser tratada como exemplo positivo.

## Validação executada no ambiente local

| Comando | Resultado |
|---|---|
| `npm test` | **518 aprovados**, zero falhas/cancelamentos/skips: 496 anteriores +22 novos |
| `npm run typecheck` | Aprovado, sem adaptação de configuração/versões |
| `npm run build` | Aprovado; 8 arquivos públicos; manifesto 0.1.2 |
| `npm run test:ui` | 125 verificações F1 aprovadas em fixtures Edge |
| `npm run test:core-ui` | 12 verificações do inspetor aprovadas em fixture Edge |
| `npm run test:installer` | 12 cenários aprovados em fixtures Windows PowerShell 5.1 |
| check-kit local | Não executado; nenhum intérprete Python real disponível |
| Revisão independente do checkpoint anterior | 457 Node aprovados, 33 regressões anteriores incluídas, 3 grupos Foundry ignorados; typecheck adaptado, check-kit e 162 comparações F1 aprovados, conforme relatório recebido |

Node 22.22.3, TypeScript 7.0.2 e Vite 8.4.3 existentes; nenhuma dependência instalada.
Logs completos: `.local/f2-r-fix-02-*.log`, ignorados. A comparação Git confirmou
manifesto, lockfile, tsconfig, modelos/schemas, fórmulas F1, A/B e adaptador real
intactos. Os resultados independentes anteriores não são apresentados como nova
execução local, nem como aceite do novo código.

## Limitações e encerramento

Identidades e vínculos vêm do host autorizado; o motor não autentica snapshots
enviados por clientes nem resolve/autoriza Items reais. Persistência, autoridade,
multiplayer e testes de campanha continuam pendentes. Nenhuma execução real de
Foundry é declarada a partir das fixtures. F2-S-01 e as regras anteriores permanecem.

Arquivos visuais não rastreados do responsável preservados fora do commit/archive.
Novo Git archive contém somente arquivos versionados, preparado após o commit
específico; caminho/hash informados no encerramento. Aprovação independente e aceite
definitivo da Fase 2 continuam pendentes. Sem instalação, migração, acesso a mundos,
flags/persistência, publicação/push, dependências novas ou F3. A porta
executeRealCoreOperation continua blocked/persistence-not-authorized.

Teste simples na raiz: `npm test`; esperado 518 aprovados, zero falhas/skips.

Build local não instalada: scripts/dnd-concept.js, 218578 bytes, SHA-256 `3efd17433e6c1c663a7ffae9296f1ea2292f10599d2192d28e34ce8f48967312`.

SHA-256 do relatório de revisão recebido no checkout: `7b030b515c4f048fab72c38c1250f61022794e1d0731168298887373dd51b3d9` (conteúdo preservado; Git pode normalizar quebras de linha no archive).
