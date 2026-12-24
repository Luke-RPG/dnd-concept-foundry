# F2-R-FIX — validação das correções da auditoria independente

Data: 16/12/2026. Referência auditada: `fe8105a`. Branch: `codex/fase-1`.
Escopo autorizado: AUD-F2-01 a AUD-F2-08, somente motor puro/simulação e seus
consumidores. **Sem instalação, mutação real ou aceite definitivo da Fase 2.**

## Evidência inicial preservada

[F2-ARCHITECTURE-REVIEW.md](../docs/F2-ARCHITECTURE-REVIEW.md) incorporado sem
alteração do conteúdo original. SHA-256:
`4e29f05bfe75316a453e495dc81a8a5850cbbec39904bd8dfdffc2b01e76c0d5`.
O arquivo do checkout conferiu com o anexo. Nenhuma adaptação de versões/tsconfig
do ambiente independente foi incorporada ao projeto.

Baseline local executada: 463 Node aprovados, zero falhas/skips. Sondas inspecionadas
e executadas após compilação: reproduziram os oito achados, incluindo mistura de
sujeitos/alvos, contexto stale, revisão mantida em refresh/expiração, getter executado,
resolved com valor null e trilha permanente ausente. O arquivo temporário não foi
incorporado ao Git nem convertido em expectativas que aprovem esses defeitos.
Log de reprodução local ignorado: `.local/f2-audit-probes-before.log`.

## Matriz de correções

| Achado | Causa | Correção e arquivos principais | Evidência nova | Resultado |
|---|---|---|---|---|
| AUD-F2-01 | Ponte C não comparava sujeitos | `predicates/evaluator.ts`: lote homogêneo obrigatório e subjectId do resultado; A/B continuam aritmética sem sujeito | `f2-audit-identities.test.mjs`: sujeito misto, homogêneo, vazio, estrangeiro inativo | Aprovado |
| AUD-F2-02 | Extração descartava target antes da soma | `effects/lifecycle.ts`: rejeitar alvos heterogêneos pela SubjectRef completa; origem não define alvo | Mesmo arquivo de testes: Actor/sintético, sceneId/tokenId/actorId diferentes, origem distinta legítima | Aprovado |
| AUD-F2-03 | Dispatcher só comparava Actor | `events/dispatcher.ts` e `context-identity.ts`: sujeito/operação/revisão correlacionados, sem intenção dependente de contexto incompatível/ausente | Contextos de predicado e fórmula atuais/stale/outra operação/sujeito, constante sem contexto, independente preservado | Aprovado |
| AUD-F2-04 | Query e contextos usavam validações divergentes | `modifiers/integration.ts`, `formulas/integration.ts`, `predicates/{contracts,evaluator}.ts`: identidade comum, query operationId/revision, instância de item explícita | Mesmo arquivo: revisão/operação/instância divergentes; prova ausente pendente; classe sem revisão; casos legítimos | Aprovado |
| AUD-F2-05 | Mudança de âncora/estado reutilizava revisão | `effects/{lifecycle,duration}.ts`: precondições explícitas, nova revisão em mudança efetiva, etapas e projeção planned; no-op não muda revisão | `f2-audit-revisions.test.mjs`: refresh, expiração, stale/replay, no-op, prova parcial/getter, remoção antiga rejeitada | Aprovado |
| AUD-F2-06 | Spread/acesso à intenção antes de validar; contexto sem correlação | `resources/planner.ts`: intenção unknown validada por descritores antes de leitura; contexto vinculado a Actor/revisão/operação/fase do recurso | `f2-audit-identities.test.mjs`: getters sem execução, campo extra, contexto divergente, válido/pending/invalid, imutabilidade | Aprovado |
| AUD-F2-07 | Estado agregado só observava ASTs | `formulas/integration.ts`: componentes permanentes explícitos e agregado coerente; combinação com estado do check selecionado | `f2-audit-results.test.mjs`: null, política, partição, fórmula válida com integração pendente, inativo, zero, ciclo, independente e contextual | Aprovado |
| AUD-F2-08 | Contexto substituía trilha base; saves/skills não carregavam atributos como dependências | `modifiers/integration.ts`: base/atributos como etapas; `explanations/explain.ts`: classificação recursiva; `inspector-view.ts`: fontes/referências de etapas | Mesmo arquivo: atributo/save/skill, suprimido/inativo, pendência, projeção GM-only/missing; novo check DOM Edge | Aprovado |

Os caminhos de produção da tabela são relativos a `src/engine`, exceto
`src/applications/inspector-view.ts`. Os três arquivos de regressão ficam em `tests`
e constam da lista explícita de `npm test`: 15 + 6 + 12 = **33 testes novos**.

## Contratos e consumidores reconciliados

- `resolveConditionalModifiers` rejeita lote heterogêneo, inclusive contribuição
  inativa/de outro seletor. Vazio legítimo continua zero. A/B não ganharam identidade
  de personagem obrigatória. `effectContributions` exige lote de um único alvo;
  cliente deve particionar antes da chamada, sem substituir sintético pelo Actor base.
- `contextIdentityIssues` recebe identidades já validadas. `context-mismatch`
  identifica incompatibilidade explícita; `context-missing` identifica prova ausente.
  Dispatcher preserva intenções independentes e retorna plano pending quando uma
  dependente é bloqueada, com diagnóstico localizado por evento/regra. Nenhuma
  intenção dependente é emitida nesses casos. Constantes sem fatos dispensam contexto.
- Pontes D/fórmulas aceitam query `snapshotRevision`/`operationId`. Campos fornecidos
  incompatíveis são rejeitados, mesmo sem AST. Predicado que consulta fatos exige
  prova de revisão; operação, quando declarada, precisa corresponder; fato de item
  exige instância pertinente. Contexto C admite `instanceId` opcional. Contextos
  numéricos externos dependentes de fatos seguem as mesmas correlações. Falta de
  prova não cria default conhecido; contribuição/resultado dependente fica pendente.
- `planEffectApplication(effects, request, {expectedRevision})`: refresh efetivo
  exige revisão esperada atual e `request.revision` nova. ID, contribuições e valor
  anterior são preservados; muda somente âncora/revisão projetadas. Refresh sem
  alteração é no-op, sem avanço de revisão; precondição stale continua rejeitada.
- `planExpirations(effects, event, {revisions: [{effectId, expectedRevision, revision}]})`:
  mudança efetiva exige prova e nova revisão por efeito. Etapas registram ambas;
  revisão ausente/stale não expira a instância dependente. Expirado/no-op não ganha
  revisão nova por conveniência. Habilitar/desabilitar/remover mantêm precondições.
  Todos esses resultados identificam `projection: planned`: arrays `effects` são
  prévias, não confirmação de gravação. Encadeamentos em testes são hipotéticos.
- `planResourceFormula` aceita intenção unknown sem quantity; valida campos/IDs/kind
  antes de qualquer spread ou acesso ao argumento. Usa o snapshot do recurso como
  âncora de sujeito/revisão e a intenção como âncora da operação. Prova ausente retorna
  pending, divergência/estrutura inválida retorna invalid, cálculo legítimo planeja
  custo sem débito. Sintético sem contrato numérico de identidade completa é rejeitado.
- `deriveActorWithFormulas.status` agrega os 15 componentes permanentes e fórmulas.
  `components[selector]` expõe resolved/pending/invalid e valor utilizável ou null;
  independentes continuam consultáveis. Contexto de check só é concluído pelo check
  selecionado; `makeCheckWithFormulas` combina também seu estado. Não há declaração
  de que todos os descritores contextuais possíveis foram executados.
- Em checks, resolução contextual fica na raiz; cálculo permanente fica nas etapas,
  com dependências de atributos para saves, skills e iniciativa. A UI não soma nem
  recalcula. A projeção rederiva classificações para cada etapa/dependência/histórico,
  inclusive suas fontes. Classificar só o contexto ou a chave genérica steps não
  autoriza fonte permanente aninhada; negar uma fonte nega também o total dependente.

## Preservação dos testes anteriores

**496 Node aprovados: os 463 anteriores + 33 novos**, sem remoção de testes ou
enfraquecimento de assertions. Mudanças legítimas em entradas de fixtures:

- `effects.test.mjs`: E03-13 passa revisão nova/precondição; demais cenários de
  expiração usam `expirationProofs` da fixture para fornecer revisões esperada/nova.
- `core-security.test.mjs`: S05-24 fornece prova explícita na expiração inicial.
- `tests/fixtures/effects.mjs`: helper injeta tokens de revisão apenas no harness;
  não é gerador de versão de produção nem confirmação de persistência.
- `verify-inspector-browser.mjs`: preserva os 11 checks e acrescenta um de fontes
  permanente/contextual no DOM autorizado (12 no total).

As assertions mecânicas anteriores continuam iguais. Os novos testes cobrem também
as chamadas sem precondição e com revisão reutilizada, agora bloqueadas.

## Validação local executada

| Comando | Resultado |
|---|---|
| `npm test` | 496 aprovados; 0 falhas, cancelamentos e skips |
| `npm run typecheck` | Aprovado, configuração/versões originais |
| `npm run build` | Aprovado; 8 arquivos públicos; manifesto 0.1.2 |
| `npm run test:ui` | 125 verificações F1 aprovadas; nenhum overflow nas fixtures |
| `npm run test:core-ui` | 12 verificações DOM/teclado/zoom aprovadas em Edge isolado |
| `npm run test:installer` | 12 cenários aprovados, Windows PowerShell 5.1, somente fixtures |
| `check-kit.py` local | Não executado: nenhum intérprete real disponível; somente alias Windows |
| `check-kit.py` independente | Aprovação preservada para fe8105a: 23 essenciais, 11 JSON, 24 regras, 13 vetores protótipo, 10 futuros |

Ambiente local: Node 22.22.3, TypeScript 7.0.2, Vite 8.4.3; ferramentas existentes,
sem dependências novas. Logs completos ficam em `.local/f2-r-fix-*.log`, ignorados.
Comparação Git desde fe8105a confirmou intactos manifesto, lockfile, tsconfig,
schemas/modelos Actor/Item, regras/fórmulas F1, A/B e adaptador com porta real fechada.
Medições/162 comparações independentes anteriores são evidência histórica; não são
declaradas como medições ou execuções novas desta correção.

## Commits e revisão

- `b4fef6e`: AUD-F2-01/02/03/04/06 e regressões de identidade; relatório original preservado.
- `c8590ef`: AUD-F2-05, precondições/projeções e fixtures legítimas.
- `4d987a9`: AUD-F2-07/08, estado por componente, trilhas e projeção/DOM.
- Fechamento documental: commit específico F2-R-FIX desta entrega, identificável no Git.

Git archive preparado após o commit final, somente arquivos versionados; caminho
relativo `.local/dnd-concept-F2-R-FIX-review-<commit>.zip`. Hash e commit informados
no encerramento. As sondas temporárias são removidas apenas da raiz do checkout;
anexo original externo, relatório histórico e regressões definitivas preservados.

## Limitações e porta de aceite

São validações puras, simuladas e de navegador em fixture. Nenhum mundo foi aberto
ou alterado. Sem prova nova de autoridade/sigilo multiplayer, CAS ou recibos duráveis.
Tokens de revisão são injetados pelo host e devem ser novos/não reutilizados; o motor
não autentica snapshots externos nem mantém histórico global de revisões/replay.
Não tratar projeção como confirmação ou inferir persistência a partir de ready.
Limites de AST/grafo/metadados e negação por padrão permanecem; excesso não é truncado.

ADR-030/031, decisões de regras, F2-S-01 e questões abertas anteriores preservadas.
Nenhuma regra de duração/sintonização inventada. Instalação original **0.1.2**,
manifesto, campanhas e bloqueio executeRealCoreOperation preservados. Sem instalação,
migração, flags/storage, push/publicação ou F3. Revisão independente e aceite real F2
continuam pendentes; não declarar aceite definitivo com base neste relatório.

Build local não instalada: scripts/dnd-concept.js, 216107 bytes, SHA-256 `7d50614efe26f862b54771e77cb515418b12f811f528de316a2722006ddbdfa4`. Código das correções em 4d987a9 (mais commits anteriores listados); manifesto 0.1.2.

## Estado Git e teste de conferência

Pasta não rastreada DND-Concept-Referencias-Visuais-DESIGN-01-02/ apareceu durante a execução. Conteúdo não inspecionado/alterado, preservado fora dos commits e do Git archive. Não declarar Git limpo por causa desse material alheio ao ticket.

Teste simples na raiz: npm test. Esperado: 496 aprovados, zero falhas/skips. As regressões dos oito achados são as 33 dos três arquivos f2-audit-*.test.mjs; executadas no comando padrão, sem executar novamente as sondas antigas.
