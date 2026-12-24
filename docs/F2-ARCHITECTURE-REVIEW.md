# D&D Concept — Revisão independente F2

Data: 16/12/2026. Estado: **revisão focal independente concluída; correções e aceite real pendentes**.

## Identificação e método

- Arquivo recebido: `dnd-concept-F2-review.zip`, SHA-256 `0b54b0820dfa637e54cd5fb6b4f6f1d48137c3dfb52956459ccd5520610977a9`.
- Comentário do arquivo Git archive: `fe8105adfcbbe440f04abcadffa6b20c3ed7b51a`. Confere com o prefixo informado; o ZIP não contém histórico Git, portanto não autentica sozinho os commits.
- Extração em diretório temporário isolado. Nenhuma mudança no repositório Windows, na instalação, nos mundos ou no ZIP original.
- Fontes: código e testes do ZIP, `docs/tickets/F2-*.md`, `docs/F2-05A-AUTHORITY.md`, `tests/F2-VALIDATION.md`, `docs/VALIDATION-F2-MANUAL.md`, e ZIP de revisão 0.1.2 para comparação. Decisões de regras já auditadas são preservadas; não foi realizada nova auditoria integral dos livros.
- Ambiente independente: Linux, Node 22.16.0, TypeScript 5.8.3; sem Foundry V14.371, Edge Windows, PowerShell/instalador Windows ou Vite do projeto. Não foram instaladas dependências.

## Resultados reproduzidos

| Verificação | Resultado |
|---|---|
| `python scripts/check-kit.py` | OK: 23 essenciais, 11 JSON, 24 regras, 13 vetores de protótipo, 10 futuros |
| `npm test` sem adaptação | Não completou: lib DOM.Iterable ausente na configuração para TS 5.8.3 |
| Compilação/typecheck adaptado com `--lib ES2022,DOM,DOM.Iterable` | Aprovado |
| Node sem flag na primeira tentativa | Protótipos não carregam .ts nessa versão do Node |
| Node adaptado com `--experimental-strip-types` | 427 entradas TAP: 424 aprovadas, 0 falhas, 3 grupos ignorados |
| Comparação de `deriveActor` sem F2 com 0.1.2 | 162/162 combinações equivalentes (6 tamanhos auditados + 3 entradas de tamanho desconhecido, 6 valores de nível incluindo null, 3 modos BBA) |
| `ConceptCore.createCoreDemo()` | FOR 20, mod 5, Fortitude 8, Estamina 21, PV 40, perícia 7 |
| Comparação byte a byte com 0.1.2 | `system.json`, contratos Actor/Item, modelos, base-rules, hit-points, rules, roll-adapter preservados |
| Build, Edge, instalador e contas Foundry | Não reproduzidos neste ambiente; resultados Windows são os reportados pelo Codex |

Comandos reproduzidos (na cópia temporária):

```sh
python scripts/check-kit.py
tsc --noEmit --lib ES2022,DOM,DOM.Iterable
tsc --noEmit false --outDir .local-tests/compiled --lib ES2022,DOM,DOM.Iterable
node --experimental-strip-types --test prototypes/rules.test.mjs tests/*.test.mjs
```

Grupos ignorados: TypeDataModels reais V14.371; regressões de fichas com helpers V14.371; fichas reais com Handlebars/helpers V14.371. A contagem TAP independente não equivale aos 463 testes Windows reportados (grupos reais indisponíveis). O check-kit é validação estrutural do kit, não prova de mecânicas nem cobertura completa dos livros. Não alterar tsconfig ou requisitos de versões só por causa das adaptações desta revisão.

## Achados confirmados por execução de sondas adicionais

O arquivo complementar `F2-AUDIT-PROBES.mjs` reproduz os comportamentos do checkpoint. É um diagnóstico, não uma suíte de aceite: seus resultados documentam o defeito atual e não devem ser transformados em expectativas de comportamento correto.

### AUD-F2-01 — Isolamento de sujeito na ponte de predicados (alta)

`src/engine/predicates/evaluator.ts:123–137`. `resolveConditionalModifiers` verifica selector/phase, mas não identidade comum. Duas contribuições de sorte +2 e +4, contextos `demo.actor` e `other.actor`, mesma consulta CA, resultam em `resolved, 6`. Não há identidade de sujeito na saída que proteja o consumidor. Corrigir por consulta de sujeito explícita ou lote comprovadamente homogêneo; contextos divergentes não devem ser somados. Preservar consulta vazia legítima e compatibilidade deliberada de A/B, que são aritmética sem sujeito.

### AUD-F2-02 — Extração de efeitos cruza alvos (alta)

`src/engine/effects/lifecycle.ts:32–35`. `effectContributions` achata contribuições de toda a lista e descarta o alvo. Dois efeitos com alvos distintos retornam ambas as contribuições sem discriminação. Corrigir por alvo explícito/agrupamento identificado ou rejeição de lote heterogêneo; identidade sintética completa, nunca fallback ao Actor base. Não deduzir alvo pela origem do efeito.

### AUD-F2-03 — Eventos aceitam contexto desatualizado ou de outra operação (alta)

`src/engine/events/dispatcher.ts:30–43`. Evento com `contextRevision: new`, `operationId: op` recebe predicado de mesmo Actor, porém `snapshotRevision: old`, `operationId: other-op`. Resultado observado: `ready`, uma intenção. Conferir identidade, revisão e operação quando fornecidas para predicados e contextos numéricos. Ausência de prova necessária fica pendente, incompatibilidade explícita não produz intenção dependente. Preservar casos independentes e ausência legítima de contexto em regras constantes/sem contexto.

### AUD-F2-04 — Snapshot de predicado não correlacionado na ponte de fórmulas (alta)

`src/engine/formulas/integration.ts:40–59`; `src/engine/modifiers/integration.ts:24–39`. A ponte verifica revisão numérica fornecida, mas permite contexto de predicado `old` em consulta `new`. Sonda: fórmula literal +2 CA com `context.snapshotRevision: old`, consulta `new`, resulta `resolved`, CA 14. Uniformizar correlação de sujeito, fase, seletor, revisão, instância/operação onde aplicável; garantir que níveis e especializações antigos não ativem benefícios novos. Não exigir campos não definidos por regra sem adequar contrato e fixtures; falta relevante não vira valor conhecido.

### AUD-F2-05 — Refresh/expiração não invalidam necessariamente revisão anterior (alta)

`src/engine/effects/lifecycle.ts:22–29`; `src/engine/effects/duration.ts:22–24`. Efeito com prazo 5 e revisão `demo.rev` renovado para prazo 7 usando a mesma revisão retorna `ready/refresh`. Transição de remoção com revisão anterior continua `ready`. Expiração também muda state para expired mantendo a revisão, e a remoção antiga é aceita. Exigir precondição da revisão e nova revisão para mudança efetiva de estado/âncora; se a função for apenas planejadora, distinguir projeção de snapshot confirmado e não permitir que a projeção seja reutilizada como estado confirmado com a revisão antiga. Testar refresh válido, replay/stale, expiração, no-op e manutenção de ID/valor. Não inventar regra de duração; manter F2-Q-04.

### AUD-F2-06 — Fórmula de recurso não valida fronteira da intenção/contexto (alta)

`src/engine/resources/planner.ts:16–19`. `planResourceFormula` avalia contexto numérico sem comparar com sujeito do recurso. Com recurso do `demo.actor` (8 pontos) e nível 3 de `other.actor`, retorna plano ready para 5 pontos. Também espalha `...intent` antes da validação; um getter enumerável de `kind` executou uma vez e o plano ficou ready. Validar integralmente a intenção sem quantidade, usando os guardas de descritores próprios antes de leitura/spread; validar identidade e revisão aplicáveis do contexto, impedir fonte divergente salvo contrato explícito futuro. Testar getter sem invocação, campos extras, valor pendente/inválido, sujeito divergente e caso legítimo. Não habilitar débito real.

### AUD-F2-07 — Estado global da ponte de fórmulas contradiz pendências (média, bloqueia aceite do contrato)

`src/engine/formulas/integration.ts:53,94–96`. Sem fórmula AST, uma contribuição ativa de CA com value null retorna `status: resolved`, enquanto `derived.ac.value === null`. O status de alto nível não distingue pendências da integração. Definir explicitamente estado de resolução por componente e/ou estado agregado coerente; manter independentes consultáveis e não transformar um problema isolado em bloqueio global indevido. Cobrir valor ausente, política indefinida, partição desconhecida, fórmula válida com integração pendente e contribuição inativa.

### AUD-F2-08 — Perda de proveniência na combinação permanente/contextual (média)

`src/engine/modifiers/integration.ts:42–64,94–98`. FOR base 16, +4 permanente e +2 contextual de teste de FOR: resultado numérico 7 correto, mas `spec.calculation.modifierResolution.decisions` contém somente o ID contextual; a contribuição permanente perde decisões/referências detalhadas (permanece apenas input agregado F2). Preservar cálculo-base como etapa/dependência classificada, ou outro contrato explícito de trilha permanente/contextual. Não recalcular na UI. Verificar explicação/projeção e não vazar fontes restritas. Testar também resistência e perícia com dependência permanente.

## Pontos positivos e limitações não confundidas com defeitos

- Separação motor puro/adaptadores, ASTs fechadas, cálculo inteiro com BigInt nas fórmulas/resolvedor, testes de ciclos, estado trivalente e ausência de `eval` na arquitetura examinada.
- A porta `executeRealCoreOperation` retorna `blocked/persistence-not-authorized`; nenhuma das sondas gravou documentos Foundry. Não há evidência de exploração em campanha ou perda de dados.
- ADR-030 conserva limites de autoridade. Deduplicação por sessão não comprova ledger durável, CAS, transação distribuída ou segurança entre clientes. Inspetor real F1 restrito a GM não sintético; fixtures não provam sigilo nativo, comportamento de hooks ou revogação real. Não abrir porta real para aprovar testes.
- Benchmark reportado: lote máximo de predicados p95 ~119 ms; evitar recomputação automática global. Não foi repetido nesta revisão; nenhuma meta de desempenho inventada.
- F2-S-01 preservada: busca no código `src` por termos de sintonização não identificou contador/cronômetro. Relógio de campanha e duração de outros efeitos continuam distintos.
- Revisão focal e sondas não são garantia de inexistência de outros defeitos; não foram auditadas integralmente todas as permutações da UI, autoridade ou semântica futura dos livros.

## Porta de correção proposta: F2-R-FIX

1. Corrigir AUD-F2-01 a 06 e 07/08 no escopo puro/simulado, sem inventar regras; atualizar contratos consumidores e fixtures quando necessário.
2. Criar regressões com as expectativas corrigidas (não incorporar as sondas como testes que aprovam defeitos). Preservar os 463 testes reportados no ambiente original; justificar qualquer alteração legítima de teste. Executar suites Node, typecheck, build, UI F1/core e instalador conforme disponibilidade.
3. Registrar o check-kit independente aprovado e, se Python local continuar indisponível, não declarar execução local nem instalar sem autorização.
4. Atualizar STATUS, CHANGELOG, DECISIONS e tickets/relatórios pertinentes, criar commit(s) de correção, produzir novo Git archive para conferência.
5. Não instalar, migrar, alterar schema/flags, habilitar mutação real, mudar versão, publicar ou iniciar F3 nesta correção.
6. Após nova revisão, aprovar separadamente representação persistida e autoridade, versão candidata, backups/instalação e validação real. Não prometer que o corte de integração completa seja seguro sem prova nativa.

**Veredito:** base arquitetural promissora e regressão F1 favorável nas verificações independentes. F2 ainda não aceita; manter a versão instalada 0.1.2. Não iniciar F3. A prioridade é corrigir identidades, revisão e contratos de resultado/trilha antes de persistência.
