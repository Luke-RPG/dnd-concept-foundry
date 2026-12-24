# Revisão focal independente — F2-R-FIX

Checkpoint indicado pelo comentário Git archive: `5167b05a5b0f6e172491f6dcdadbf5732d9dfaed`. SHA-256 do ZIP recebido: `b9cf30dd5d42ca9e5082f573f38cab7ede726e0f9d04ff6441c40243df08c09c`. ZIP íntegro; não autentica histórico Git. Nenhuma instalação, alteração do repositório do usuário ou mundo.

## Evidências

Linux, Node 22.16.0, TypeScript 5.8.3. Na cópia temporária:

- `python scripts/check-kit.py`: OK, 23 essenciais, 11 JSON, 24 regras, 13 vetores de protótipo, 10 casos futuros.
- `tsc --noEmit --lib ES2022,DOM,DOM.Iterable`: aprovado.
- `tsc --noEmit false --outDir .local-tests/compiled --lib ES2022,DOM,DOM.Iterable` e `node --experimental-strip-types --test prototypes/rules.test.mjs tests/*.test.mjs`: 460 entradas TAP, 457 aprovadas, 0 falhas, 3 grupos Foundry ignorados. Todos os 33 testes AUD-F2-01 a 08 passaram. Não alterar versões/configuração do projeto por causa dessas adaptações.
- Demo: FOR20/mod5/Fort8/Estamina21/PV40/perícia7.
- Comparação do ZIP com fe8105a: manifesto, modelos/schemas, A/B, lockfile, adaptador real permanecem iguais. Relatório histórico idêntico após normalizar CRLF/LF; hash bruto difere. Porta real segue `blocked/persistence-not-authorized`.
- 496 Node, 137 verificações UI e 12 fixtures instalador são resultados reportados pelo Codex, não reproduzidos integralmente aqui. Não houve teste real de Foundry, autoridade, armazenamento, build Vite original ou multiplayer.

## Parecer sobre achados originais

AUD-F2-01/02: mistura de sujeitos/alvos no cenário original bloqueada. AUD-F2-03/04: incompatibilidades de revisão/operação explícitas dos cenários originais bloqueadas. AUD-F2-05: precondições e novas revisões para mudanças efetivas; tokens de revisão continuam responsabilidade do host. AUD-F2-06: getters de intenção rejeitados antes de execução e contexto correlacionado. AUD-F2-07: agregado e componentes coerentes nos vetores novos. AUD-F2-08: trilhas permanentes/contextuais preservadas nos testes de checks e classificação recursiva. Aceite focal desses vetores, não garantia exaustiva.

## Lacunas residuais confirmadas por sondas adicionais

### AUD-F2-09 — ponte condicional não correlaciona revisão, operação e instância (alta)

`src/engine/predicates/evaluator.ts`, `resolveConditionalModifiers`: valida homogeneidade do sujeito, fase e seletor da contribuição, mas não correlaciona os demais metadados da consulta. Duas contribuições de sorte +2/+4 para CA, mesmo sujeito, predicado nível >=5 conhecido em ambas, contextos `old/op1` e `new/op2`: retorna `resolved`, +6. Também aceita `item.equipped=true` com `context.instanceId=other.instance` para contribuição de `demo.instance`: resolved +2. Corrigir ponte com identidade de consulta explícita, rejeitar incompatibilidades, informação necessária sem prova pendente. Não exigir contexto artificial para operação aritmética A/B nem quebrar vazio válido. Verificar consumidores e compatibilidade da API; ausência de revisão não prova atualidade.

### AUD-F2-10 — fato sem prova de revisão pode desativar contribuição (alta)

`src/engine/modifiers/integration.ts` e `src/engine/formulas/integration.ts`: `combineActivation` avalia primeiro fato sem prova; se falso, retorna inactive; verificação posterior `activation.state !== "inactive"` deixa a inativação indevida passar. Fixture `coreData`, sorte CA +2, predicado nível >=5, fato nível3 sem snapshotRevision, consulta snapshot=new, operação op: CA12, contribuição inactive; ponte de fórmulas também declara resolved. Deve ser pendente quando o resultado depende de fato sem prova, não inativo. Controle: contribuição externamente inativa continua inativa. Constantes decisivas e lógica trivalente precisam ser preservadas; tratar fatos não comprovados como desconhecidos antes de decidir, sem esconder estrutura inválida ou incompatibilidade explícita.

### AUD-F2-11 — evento aceita fato de equipamento de instância alheia (alta)

`src/engine/events/dispatcher.ts`: `expected` correlaciona sujeito/operação/revisão, não instância. Evento `effect.requested` com payload.instanceId demo.instance, regra notify com predicado item.equipped=true, contexto atual do mesmo sujeito/operação/revisão mas instanceId other.instance: ready, 1 intenção, sem diagnóstico. Sem instanceId também ready, 1 intenção. Definir vínculo explícito da instância de origem pertinente (não presumir que qualquer ID de efeito seja sempre ID do equipamento); sem prova, pendente; incompatibilidade, sem intenção dependente. Preservar ações independentes, predicados que não leem item e fronteira sintética. Não inventar equivalência entre ID de Item e efeito.

## Critérios para lote corretivo curto

Reproduzir os casos acima em testes que exigem comportamento corrigido. Incluir casos positivos, fatos ausentes, revisão/operação/instância divergentes, combinação lógica decisiva sem fato confiável, contribuição externamente inativa, eventos independentes. Reaproveitar `contextIdentityIssues`; não criar um segundo motor. Preservar 496 testes anteriores, UI e instalador. Executar testes/typecheck/build e registrar limitações, STATUS, CHANGELOG e commit. Não abrir porta real, alterar schema, instalar, migrar, publicar ou avançar F3. Não alterar F2-S-01.

A revisão é focal. A persistência/autoridade real e o aceite final permanecem pendentes. Recomenda-se resolver essas lacunas antes de autorizar a ligação de coletores a documentos persistidos.
