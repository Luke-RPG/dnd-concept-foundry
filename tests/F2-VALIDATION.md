# Validação F2 — Concept Core (16/12/2026)

**Documento histórico por vetor.** Parecer vigente17/12/2026: [F2-CLOSURE-REPORT.md](../docs/F2-CLOSURE-REPORT.md). F2 — IMPLEMENTAÇÃO E VALIDAÇÃO TÉCNICA CONCLUÍDAS, COM RESSALVA DOCUMENTADA DE ZOOM, ADR-035. Instalação0.2.0,573 Node e provas reais posteriores preservados; A–I reais concluídos.150/200% reais NÃO VALIDADOS — EXCEÇÃO ACEITA PELO RESPONSÁVEL, backlog F8-02. Não interpretar os estados históricos abaixo como estado vigente nem promover vetores simulados a reais. Aceite formal sujeito à revisão independente final; F3 não iniciada.

Implementação autorizada sequencialmente de F2-01C até os lotes seguros de F2-05.
**Fase 2 não aceita integralmente:** ponte real, armazenamento, contas reais e
aceite do responsável continuam pendentes. F3 não iniciada. Nenhum mundo acessado
ou modificado; instalação 0.1.2 preservada. Este relatório não é autorização de instalação.

## Estado dos subtickets

| Subticket | Estado efetivo |
|---|---|
| F2-01A/B | Preservadas: 7761521 / 4320f64; baseline 237 testes |
| F2-01C | Implementada e testada: 75c8f41 |
| F2-01D | Implementada opt-in pura: d097fb4 |
| F2-02A/B/C | Implementadas e testadas: d705a05 / fcf275c / db941ae |
| F2-05A | Investigação estática 14.371: a2a7c74; prova multiplayer pendente |
| F2-03A/B/C | Implementadas puras/simuladas: bda1de6 / 1e1045a / bae28dc |
| F2-04A/B | Implementadas com projeção default deny: 3ed9ae5 / 9756ffb |
| F2-03D | Adaptador simulado: dc4694c; porta real bloqueada |
| F2-04C | Implementada restrita: 0c70294; aplicação nativa real não executada |
| F2-05B | Automatização, revisão focal e medições executadas; Python indisponível |
| F2-05C | Preparação de aceite; instalação/testes reais/aceite não executados |

## Comandos e evidências

- `npm test`: **463 aprovados, zero falhas/cancelamentos/skips**. 226 novos desde
  4320f64; todos os 237 anteriores preservados (incluindo os 127 F1).
- `npm run typecheck`: aprovado.
- `npm run build`: aprovado; 8 arquivos públicos; manifesto/pacote continuam 0.1.2.
- `npm run test:ui`: 125 verificações DOM/CSS F1 aprovadas em fixtures Edge.
- `npm run test:core-ui`: 11 verificações DOM, Enter/Tab/foco, zoom 100/200% e
  larguras 600/940/1200 aprovadas em fixture Edge. Não é aplicação Foundry real.
- `npm run test:installer`: 12 cenários aprovados no Windows PowerShell 5.1,
  exclusivamente em diretórios de teste; nenhuma instalação no Foundry.
- `node scripts/benchmark-core.mjs`: executado; ambiente/método abaixo.
- `python scripts/check-kit.py`: **não iniciou**; intérprete Python indisponível
  (alias Windows sem instalação). Nenhum pacote instalado para contornar a limitação.
- API pública/instalação 14.371 somente leitura: [ADR-030](../docs/F2-05A-AUTHORITY.md).
- Testes GM/Owner/Observer/sem autorização, persistência/reinício e tokens no
  Foundry real: **não executados**, dependentes de escopo e autorização próprios.

Build local candidata (não instalada): JS 203966 bytes,
SHA-256 `ddb7dc1c81f47845531e9dae1d5750d2d7ed4bbad48bec886615be6ea480d793`. Código validado em ce37912, com uniões discriminadas reforçadas após F2-05B;
fechamento documental não implica instalação.

## Componentes e decisões

Árvores allowlist de predicados/fórmulas, catálogo finito de fatos/referências,
grafo com dependências F1 explícitas, integração permanente/contextual por descritor,
eventos/intentos, efeitos/durações e planos de recursos/recibos em memória. A UI
consome resultados e projeções; não decide mecânicas. API experimental exportada
`ConceptCore` e janela `openCoreDemoInspector`, sem novos schemas ou coletores reais.

O resolvedor A/B permanece sem refatoração. Sem F2, o resultado F1 continua
estruturalmente equivalente. Null, zero, inválido, inativo e pendente permanecem
distintos. BBA total, CA/toque, tamanho e ajustes agregados conservam as fronteiras D.
Níveis de classe somente em contexto explícito; não inferidos do nível total.

Revisão focal F2-05B encontrou e cobriu: descanso de outro sujeito não pode expirar
este efeito; identidade do relógio precede diagnóstico de reversão; gatilhos não
avaliam duas vezes o mesmo predicado; contexto sintético sem prova fica pendente;
operações distintas do mesmo sujeito são serializadas na sessão; ledger tem teto
256; metadados aninhados de explicação são validados por campos fechados. Foram
completados planos explícitos de habilitar/desabilitar/remover efeito, respeitando
revisão, sem reativar expirado automaticamente. Nenhuma regra de RPG foi inventada.

## Divergências e limites explícitos

- F2-03D entrega simulação; execução real bloqueada conforme autorização/ADR-030.
- Inspetor real inicial restrito ao GM local, leitura F1 de Actor não sintético;
  Owner/Observer e F2 usam fixtures/projeção simulada. Sem garantia de segredo em
  documentos previamente enviados aos clientes.
- IDs de contribuição que colidam com chaves numéricas do grafo (ex.: source.ac)
  são rejeitados explicitamente pela ponte de fórmulas. IDs A/B não são alterados.
  O limite 256 do grafo inclui 28 nós F1; não equivale a 256 fórmulas adicionais.
- Dados de explicação: 256 nós de cálculo agregados, 1024 classificações/arestas,
  32768 itens de metadados, profundidade 32, strings 512; excesso rejeitado sem truncar.
- Catálogos fechados têm menos de 256 fatos/referências distintos; o teto não abre
  chaves arbitrárias. Não há importador externo de JSON com limite de bytes nesta entrega.
- Dedupe/serialização de operações são locais à sessão: não são CAS de servidor,
  ledger durável, transação distribuída ou garantia entre clientes. Reenvio de sessão
  anterior exige revisão; nunca retry/rollback automático.
- Eventos geram intenções e planos puros. Não há listeners mecânicos em rolagens F1,
  autocoleta de Items/ActiveEffects ou carregamento de conteúdo oficial.
- Nenhum relógio, contador ou timestamp de sintonização; F2-S-01 preservada.
- Q-002 parcial, F1-Q-03-T, treinamento/Inepto, AUD-F1-08, direitos/revisões e demais
  pendências de regra anteriores não são resolvidas por estes fixtures.
- Python/check-kit e todos os testes reais permanecem pendentes; isso impede
  declarar aceite final. Critérios de aceite manual em
  [VALIDATION-F2-MANUAL.md](../docs/VALIDATION-F2-MANUAL.md).

## Desempenho local

Ambiente: v22.22.3, Windows 10.0.26300,
AMD Ryzen 5 7600 6-Core Processor, TypeScript 7.0.2,
Vite 8.4.3. 20 warmups + 100 amostras independentes por cenário; mediana/p95 locais, sem meta temporal contratada. Valores incluem validação e assert; nenhuma escrita/rolagem/API Foundry no loop.

| Cenário | Mediana (ms) | p95 (ms) |
|---|---:|---:|
| F1 0.1.2 / commit4320f64 | 0.0358 | 0.0661 |
| F1 atual sem opt-in | 0.0384 | 0.065 |
| Resolver 1 | 0.0285 | 0.0468 |
| Integração D 1 | 0.0882 | 0.2057 |
| Resolver 10 | 0.1917 | 0.3667 |
| Integração D 10 | 0.4978 | 0.8116 |
| Resolver 100 | 1.491 | 2.448 |
| Integração D 100 | 3.7432 | 5.6002 |
| Resolver 256 | 5.3087 | 6.6312 |
| Integração D 256 | 9.7163 | 12.1473 |
| Predicados 256 x 128 nós | 106.1189 | 119.3948 |
| Fórmula 128 nós | 0.4453 | 0.815 |
| Grafo 256 nós / 1024 arestas | 1.7875 | 2.6981 |
| Grafo + D / 20 fórmulas | 8.0562 | 11.3394 |

As medições são descritivas e variam com JIT/carga/GC. Não há meta de tempo aprovada
nem promessa de tempo real. O pior lote de predicados medido pode ocupar o thread;
não habilitar recomputação automática global nem ampliar limites sem orçamento
acordado. Contagem lógica máxima de AST 32768 por lote; grafo 256/1024. Nenhum
write/Roll/Foundry é chamado nos loops. Resultado F1 atual e baseline foi comparado
por deepEqual antes da medição. Evidência bruta versionada: [F2-PERFORMANCE.json](F2-PERFORMANCE.json).

## Matriz dos 224 vetores

Aprovado puro não significa integração Foundry aprovada. Simulado comprova somente
a fixture/porta injetada. As provas reais indicadas continuam não executadas.

| ID | Situação | Evidência | Porta real |
|---|---|---|---|
| M01 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M02 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M03 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M04 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M05 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M06 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M07 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M08 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M09 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M10 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M11 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M12 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M13 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M14 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M15 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M16 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M17 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M18 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M19 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M20 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M21 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M22 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M23 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| M24 | Aprovado — puro | tests/modifiers-resolver.test.mjs | Não requer Foundry neste vetor |
| P01 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P02 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P03 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P04 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P05 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P06 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P07 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P08 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P09 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P10 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P11 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P12 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P13 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P14 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P15 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P16 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P17 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P18 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P19 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P20 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P21 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P22 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P23 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P24 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P25 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P26 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P27 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P28 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P29 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| P30 | Aprovado — puro | tests/predicates.test.mjs | Não requer Foundry neste vetor |
| D01 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D02 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D03 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D04 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D05 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D06 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D07 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D08 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D09 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D10 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D11 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D12 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D13 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D14 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D15 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D16 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D17 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D18 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D19 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D20 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D21 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D22 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D23 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D24 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D25 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D26 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D27 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D28 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D29 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D30 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D31 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D32 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D33 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D34 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D35 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D36 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D37 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| D38 | Aprovado — puro | tests/modifiers-integration.test.mjs | Não requer Foundry neste vetor |
| F02-01 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-02 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-03 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-04 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-05 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-06 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-07 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-08 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-09 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-10 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-11 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-12 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-13 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-14 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-15 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-16 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-17 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-18 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-19 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-20 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-21 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-22 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-23 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-24 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-25 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-26 | Aprovado — puro | tests/formulas.test.mjs | Não requer Foundry neste vetor |
| F02-27 | Aprovado — puro | tests/formula-selectors.test.mjs | Não requer Foundry neste vetor |
| F02-28 | Aprovado — puro | tests/formula-selectors.test.mjs | Não requer Foundry neste vetor |
| F02-29 | Aprovado — puro | tests/formula-selectors.test.mjs | Não requer Foundry neste vetor |
| F02-30 | Aprovado — puro | tests/formula-selectors.test.mjs | Não requer Foundry neste vetor |
| F02-31 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| F02-32 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| F02-33 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| F02-34 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| F02-35 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| F02-36 | Aprovado — puro | tests/formulas-integration.test.mjs | Não requer Foundry neste vetor |
| E03-01 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-02 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-03 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-04 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-05 | Aprovado — puro | tests/events.test.mjs; core-security.test.mjs S05-25 | Não requer Foundry neste vetor |
| E03-06 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-07 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-08 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-09 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-10 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-11 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-12 | Aprovado — puro | tests/events.test.mjs | Não requer Foundry neste vetor |
| E03-13 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-14 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-15 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-16 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-17 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-18 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-19 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-20 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-21 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-22 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-23 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-24 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-25 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-26 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-27 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-28 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-29 | Aprovado — puro | tests/effects.test.mjs | Não requer Foundry neste vetor |
| E03-30 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-31 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-32 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-33 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-34 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-35 | Aprovado — puro | tests/resources.test.mjs | Não requer Foundry neste vetor |
| E03-36 | Aprovado — simulado | tests/resources.test.mjs | Integração real não executada |
| E03-37 | Aprovado — simulado | tests/resources.test.mjs | Integração real não executada |
| E03-38 | Aprovado — simulado | tests/resources.test.mjs | Integração real não executada |
| E03-39 | Aprovado — simulado | tests/resources.test.mjs | Integração real não executada |
| E03-40 | Aprovado — simulado | tests/resources.test.mjs | Integração real não executada |
| I04-01 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-02 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-03 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-04 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-05 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-06 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-07 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-08 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-09 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-10 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-11 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-12 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-13 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-14 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-15 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-16 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-17 | Aprovado — puro | tests/explanations.test.mjs | Não requer Foundry neste vetor |
| I04-18 | Aprovado — simulado | tests/explanations.test.mjs | Janela/contas reais não executadas |
| I04-19 | Aprovado — simulado | tests/projection.test.mjs | Janela/contas reais não executadas |
| I04-20 | Aprovado — simulado | tests/projection.test.mjs | Janela/contas reais não executadas |
| I04-21 | Aprovado — simulado | tests/projection.test.mjs | Janela/contas reais não executadas |
| I04-22 | Aprovado — fixture DOM/Edge | tests/inspector.test.mjs; verify-inspector-browser.mjs | Janela/contas reais não executadas |
| I04-23 | Aprovado — fixture DOM/Edge | tests/verify-inspector-browser.mjs (11 checks) | Janela/contas reais não executadas |
| I04-24 | Aprovado — fixture DOM/Edge | tests/inspector.test.mjs; verify-inspector-browser.mjs | Janela/contas reais não executadas |
| S05-01 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-02 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-03 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-04 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-05 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-06 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-07 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-08 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-09 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-10 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-11 | Aprovado — puro | tests/core-security.test.mjs | Não requer Foundry neste vetor |
| S05-12 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-13 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-14 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-15 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-16 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-17 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-18 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-19 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-20 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-21 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-22 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-23 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-24 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-25 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-26 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-27 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-28 | Aprovado — simulado | tests/roll-adapter.test.mjs (quatro modos em mocks) | Prova real dependente de autorização |
| S05-29 | Aprovado — simulado | tests/sheet-stabilization.test.mjs; UI F1 | Prova real dependente de autorização |
| S05-30 | Aprovado — simulado | tests/core-security.test.mjs | Prova real dependente de autorização |
| S05-31 | Medido — Node | tests/F2-PERFORMANCE.json | Não requer Foundry neste vetor |
| S05-32 | Aprovado — simulado | tests/install-system.test.ps1 (12 fixtures; real pendente) | Prova real dependente de autorização |

## Commits específicos já registrados

| Commit | Entrega |
|---|---|
| 75c8f41 | feat(F2-01C): avaliar predicados declarativos trivalentes |
| d097fb4 | feat(F2-01D): integrar modificadores ao calculo puro opt-in |
| d705a05 | feat(F2-02A): avaliar formulas inteiras declarativas |
| fcf275c | feat(F2-02B): catalogar referencias e consultas numericas |
| db941ae | feat(F2-02C): resolver dependencias de formulas e modificadores |
| a2a7c74 | docs(F2-05A): registrar autoridade V14 e limitar ponte a simulacao |
| bda1de6 | feat(F2-03A): planejar eventos e gatilhos declarativos |
| 1e1045a | feat(F2-03B): planejar ciclo de efeitos e duracoes explicitas |
| bae28dc | feat(F2-03C): planejar recursos e coordenar operacoes simuladas |
| 3ed9ae5 | feat(F2-04A): explicar resultados e dependencias sem recalculo |
| 9756ffb | feat(F2-04B): projetar explicacoes com negacao por padrao |
| dc4694c | feat(F2-03D): fornecer adaptador demo com porta real bloqueada |
| 0c70294 | feat(F2-04C): adicionar inspetor nativo de leitura restrita |
| c199f6c | test(F2-05B): validar seguranca limites regressao e desempenho |
| ce37912 | fix(F2): correlacionar eventos e resultados em unioes discriminadas |

F2-05B e fechamento F2-05C são commits específicos adicionais; conferir `git log`
e checkpoint STATUS. Sem push/publicação. Arquivos locais de evidência e cópia de
baseline ficam ignorados; nenhum PDF, caminho privado, banco, chave ou backup no Git.

## Arquivos desta execução

Lista por diferença desde 4320f64 (inclui este relatório e arquivos novos ainda em
preparação no momento de geração):

- `CHANGELOG.md`
- `STATUS.md`
- `docs/ARCHITECTURE.md`
- `docs/DATA-SCHEMA.md`
- `docs/DECISIONS.md`
- `docs/F2-05A-AUTHORITY.md`
- `docs/ROADMAP.md`
- `docs/TESTING.md`
- `docs/VALIDATION-F2-MANUAL.md`
- `docs/tickets/F2-01.md`
- `docs/tickets/F2-01C.md`
- `docs/tickets/F2-01D.md`
- `docs/tickets/F2-02.md`
- `docs/tickets/F2-03.md`
- `docs/tickets/F2-04.md`
- `docs/tickets/F2-05.md`
- `docs/tickets/F2-IMPLEMENTACAO.md`
- `lang/pt-BR.json`
- `package.json`
- `scripts/benchmark-core.mjs`
- `scripts/report-f2.mjs`
- `src/applications/actor-sheet.ts`
- `src/applications/calculation-inspector.ts`
- `src/applications/inspector-view.ts`
- `src/concept-core.ts`
- `src/dnd-concept.ts`
- `src/engine/calculation.ts`
- `src/engine/checks.ts`
- `src/engine/core-demo.ts`
- `src/engine/data-validation.ts`
- `src/engine/effects/contracts.ts`
- `src/engine/effects/duration.ts`
- `src/engine/effects/lifecycle.ts`
- `src/engine/events/contracts.ts`
- `src/engine/events/dispatcher.ts`
- `src/engine/explanations/contracts.ts`
- `src/engine/explanations/explain.ts`
- `src/engine/explanations/projection.ts`
- `src/engine/explanations/validate-results.ts`
- `src/engine/formulas/catalog.ts`
- `src/engine/formulas/contracts.ts`
- `src/engine/formulas/dependencies.ts`
- `src/engine/formulas/evaluator.ts`
- `src/engine/formulas/integration.ts`
- `src/engine/formulas/selectors.ts`
- `src/engine/modifiers/integration.ts`
- `src/engine/operations/contracts.ts`
- `src/engine/predicates/catalog.ts`
- `src/engine/predicates/contracts.ts`
- `src/engine/predicates/evaluator.ts`
- `src/engine/provenance.ts`
- `src/engine/resources/contracts.ts`
- `src/engine/resources/planner.ts`
- `src/engine/stats.ts`
- `src/foundry/api.d.ts`
- `src/foundry/core-adapter.ts`
- `src/foundry/demo-inspector.ts`
- `src/foundry/inspector-source.ts`
- `src/services/explanation-session.ts`
- `src/services/operations/coordinator.ts`
- `styles/dnd-concept.css`
- `templates/ui/actor.hbs`
- `tests/F2-PERFORMANCE.json`
- `tests/F2-VALIDATION.md`
- `tests/core-adapter.test.mjs`
- `tests/core-security.test.mjs`
- `tests/effects.test.mjs`
- `tests/events.test.mjs`
- `tests/explanations.test.mjs`
- `tests/fixtures/core.mjs`
- `tests/fixtures/effects.mjs`
- `tests/fixtures/resources.mjs`
- `tests/formula-selectors.test.mjs`
- `tests/formulas-integration.test.mjs`
- `tests/formulas.test.mjs`
- `tests/inspector.test.mjs`
- `tests/modifiers-integration.test.mjs`
- `tests/predicates.test.mjs`
- `tests/projection.test.mjs`
- `tests/resources.test.mjs`
- `tests/verify-inspector-browser.mjs`
- `vite.config.mjs`

## Versão e próximo passo

Proposta técnica: **0.2.0** para a futura entrega aceita do Concept Core, por ampliar
o motor e sua API opt-in; não por alterar a versão instalada nesta execução. O
manifesto atual permanece 0.1.2. Instalação, representação persistida de efeitos/
recibos e testes reais exigem autorização específica, revisão independente e roteiro
de laboratório. Não iniciar F3.
