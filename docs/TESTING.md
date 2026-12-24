## F2-LIVE-FINAL —573 Node e provas reais

569 anteriores +4 regressões LIVE01; check(test/typecheck/build/installer12), UI125 e inspetor12 aprovados, zero falhas/skips/cancelamentos. Fonte instalada278f2b6. Correção/fluxos/reconciliação/inspetor reais e persistência em disco após saída confirmados; casos humanos separados. Relatório ../tests/F2-LIVE-FINAL-VALIDATION.md; dados privados somente .local.

## Candidata0.2.0 — suíte569

569 Node/zero falhas/skips/cancelamentos, check(typecheck/build/installer12), UI125 e inspetor12 aprovados. Mais14 regressões da fronteira nativa/timeout/ledger/schema/âncora desde P-E555. Nenhuma prova de banco/multiplayer ainda. Detalhes em F2-RELEASE.md e ../tests/F2-LIVE-VALIDATION.md.

## Piloto P-A…E

555 Node, 37 novos em persistence-*.test.mjs e 518 anteriores preservados. UI125, inspetor12 e installer12 fixtures aprovados. tests/F2-PERSISTENCE-VALIDATION.md e F2-PERSISTENCE-PERFORMANCE.json distinguem evidências. Python indisponível; testes nativos pendentes.

# Estratégia de testes e qualidade — F1-R-FIX 0.1.2

## Concept Core — execução local 16/12/2026

[Relatório e matriz 224](../tests/F2-VALIDATION.md),
[roteiro manual preparado](VALIDATION-F2-MANUAL.md). Testes reais não executados.
463 Node (226 novos desde 4320f64, 237 preservados), typecheck/build aprovados;
125 DOM/CSS F1, 11 inspetor e 12 instalador em fixtures. Sem acesso a mundos/instalação.
Python/check-kit não iniciou por falta de intérprete; não foi substituído ou aprovado.

Comandos na raiz: npm test, npm run typecheck, npm run build, npm run test:ui,
npm run test:core-ui e npm run test:installer. Edge headless usa perfil separado;
mocks nativos usam instalação 14.371 já configurada. Testes anteriores preservados;
novos arquivos na lista explícita de npm test. Nenhuma dependência nova.

benchmark-core.mjs: 20 warmups/100 amostras, mediana/p95; performance.now somente no
harness. Sem API Foundry/write/Roll nos loops. Baseline 4320f64 compilado em .local
ignorado, comparado por deepEqual. Evidência: tests/F2-PERFORMANCE.json. Sem meta
temporal contratada; não ampliar limites ou ativar recomputação global sem orçamento.
Reproduzir baseline sem alterar checkout:

```powershell
New-Item -ItemType Directory -Path .local/f2-baseline -Force | Out-Null
git archive --format=tar --output=.local/f2-baseline.tar 4320f64 src tsconfig.json
tar -xf .local/f2-baseline.tar -C .local/f2-baseline
node node_modules/typescript/bin/tsc -p .local/f2-baseline/tsconfig.json --noEmit false --outDir .local/f2-baseline/compiled
node scripts/benchmark-core.mjs
```

report-f2.mjs gera relatório deste checkpoint a partir de tickets/hash/evidência
versionada. Não executa testes nem comprova contas reais; aceite continua manual.

Ferramentas efetivas: Node 22.22.3, npm 10.9.8, TypeScript 7.0.2, Vite 8.4.3,
PowerShell 5.1 e Edge local isolado para prévias. Sem Vitest/Playwright ou pacotes novos.
O ambiente independente da auditoria usou outras versões e adaptações; seus resultados
estão preservados no relatório e não substituem os comandos do ambiente fixado.

## Comandos atuais

| Comando | Escopo |
|---|---|
| `npm test` | compila TS para testes e executa 127 casos Node, incluindo as 99 regressões anteriores |
| `npm run typecheck` | tipos estritos, sem emitir produção |
| `npm run build` | build e validador do pacote de oito arquivos |
| `npm run check` | Node, tipos, build e 12 cenários do instalador em fixtures |
| `npm run test:ui` | prévias e 125 verificações DOM/CSS em Edge isolado, sem mundos |

Testes com bibliotecas Foundry exigem `FOUNDRY_APP_PATH` ou
`.local/test-environment.json` com `foundryApp` apontando a `resources/app` da **14.371**.
Sem configuração, grupos dependentes ficam explicitamente ignorados; não declarar
validação completa. Nenhum livro ou banco de mundo é necessário aos testes.

## O que cada evidência comprova

- Motor/contratos: dados demonstrativos e vetores determinísticos, fórmulas aprovadas,
  ausência de mutação e validação de números. `tests/rule-vectors.json` distingue casos
  executáveis de especificações futuras, que não são promessas de automação atual.
- Bibliotecas reais locais: TypeDataModel/DataFields e Handlebars da 14.371; helpers
  públicos de objetos para diffs e regressões. Não abre aplicativo, banco ou mundo.
- Adaptadores simulados: Roll, ChatMessage, diálogos, Documents e base de ApplicationV2.
  Registra chamadas e nega operações inválidas. Não comprova sigilo multiplayer nem
  autorização/atomicidade reais no servidor.
- DOM/CSS: navegador real em perfil exclusivo, templates gerados e aplicações Concept
  com base simulada. Fechamento usa diálogo HTML de fixture com as opções reais do
  adaptador; não é a janela nativa DialogV2. Testa entradas, estados, teclado e larguras
  600/940/1200 px. Relatórios/capturas em `.local`, fora do Git/pacote público.
- Instalador: 12 cenários em diretórios descartáveis, com processos simulados somente
  nas fixtures. Instalação efetiva usa processos reais e requer autorização separada.
- Aplicativo real: apenas etapas confirmadas expressamente pelo responsável. F1-01
  tem aceite anterior; F1-R-FIX ainda aguarda confirmação. Prévias não aprovam persistência,
  FilePicker real, tokens sintéticos, chat entre contas ou fluxos reais de ownership.

## Regressões de estabilização

`tests/sheet-stabilization.test.mjs` e `tests/helpers/sheet-fixture.mjs` exercitam
Actor/Item, fechamento continuar/cancelar/salvar/descartar, validação/conflito, leitura
atual, base de edição, revogação/retorno, imagens, duas sessões e arrays com IDs estáveis.
O novo caso de Roll impede publicação de uma sessão de ficha invalidada sem substituir
ownership/snapshot. Testes anteriores foram mantidos; a expectativa que validava o
nome antigo foi corrigida para leitura atual e reforçada com a base original separada.

Limites de concorrência: comparação local antes do update não é transação distribuída.
Arrays em conflito são rejeitados conservadoramente, sem merge silencioso. O servidor
autoriza a operação; uma requisição já enviada não tem cancelamento/undo garantidos.

## Validador legado do kit

`python scripts/check-kit.py` é teste estrutural, não teste do sistema Foundry. Executar
numa exportação/cópia limpa dos arquivos destinados ao Git, sem `node_modules`, `dist`,
`.local`, PDFs, backups ou mundos. Em checkout com fontes privadas, seu scan recursivo
não é apropriado. Em F1-R-FIX foi executado nessa cópia, com 23 arquivos essenciais,
10 JSON, 24 regras catalogadas, 13 vetores e 10 casos futuros aprovados. Normalização
de chaves por `as_posix()` corrige Windows, mantendo as mesmas verificações.

## Futuro, sem implementação nesta fase

Modificadores/predicados, importação declarativa, ciclos/limites, autoridade, operações
cross-actor, falhas parciais e segurança de segredos exigirão suas próprias regressões
e testes reais. Não tratar os vetores de protótipo de Forçar/brutal/conjuração como
funcionalidades entregues. Sem sockets próprios, ledger, dano ou progressão completos.

Critério de entrega: testes aplicáveis passam, STATUS e relatório atualizados, código
commitado, build revisável e limitações explícitas. Aceite manual só após confirmação.
Auditoria: `tests/F1-ARCHITECTURE-REVIEW.md`. Evidências locais:
`tests/F1-R-FIX-VALIDATION.md`. Roteiro: `docs/VALIDATION-F1-MANUAL.md`.
