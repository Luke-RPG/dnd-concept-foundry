import {readFileSync,writeFileSync,existsSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const specs=[['M','docs/tickets/F2-01.md','tests/modifiers-resolver.test.mjs'],['P','docs/tickets/F2-01C.md','tests/predicates.test.mjs'],['D','docs/tickets/F2-01D.md','tests/modifiers-integration.test.mjs'],['F02-','docs/tickets/F2-02.md','tests/formulas*.test.mjs; formula-selectors.test.mjs'],['E03-','docs/tickets/F2-03.md','tests/events/effects/resources.test.mjs'],['I04-','docs/tickets/F2-04.md','tests/explanations/projection/inspector.test.mjs'],['S05-','docs/tickets/F2-05.md','tests/core-security.test.mjs']];
const vectors=[];
for(const [prefix,file,evidence]of specs){for(const line of readFileSync(file,'utf8').split(/\r?\n/)){const match=/^\| ((?:M|P|D|F02-|E03-|I04-|S05-)\d{2}) \| (.*?) \|/.exec(line);if(!match||!match[1].startsWith(prefix))continue;const id=match[1],n=Number(id.slice(-2));let result='Aprovado — puro',real='Não requer Foundry neste vetor',proof=evidence;
 if(prefix==='F02-')proof=n<=26?'tests/formulas.test.mjs':n<=30?'tests/formula-selectors.test.mjs':'tests/formulas-integration.test.mjs';
 if(prefix==='E03-')proof=n<=12?'tests/events.test.mjs':n<=29?'tests/effects.test.mjs':'tests/resources.test.mjs';
 if(prefix==='I04-')proof=n<=18?'tests/explanations.test.mjs':n<=21?'tests/projection.test.mjs':'tests/inspector.test.mjs; verify-inspector-browser.mjs';
 if(prefix==='E03-'&&n>=36){result='Aprovado — simulado';real='Integração real não executada';}
 if(prefix==='I04-'&&n>=18){result=n>=22?'Aprovado — fixture DOM/Edge':'Aprovado — simulado';real='Janela/contas reais não executadas';}
 if(prefix==='I04-'&&n===23)proof='tests/verify-inspector-browser.mjs (11 checks)';
 if(prefix==='S05-'&&n>=12&&n!==31){result='Aprovado — simulado';real='Prova real dependente de autorização';}
 if(prefix==='S05-'&&n===28)proof='tests/roll-adapter.test.mjs (quatro modos em mocks)';
 if(prefix==='S05-'&&n===29)proof='tests/sheet-stabilization.test.mjs; UI F1';
 if(prefix==='S05-'&&n===31){result='Medido — Node';proof='tests/F2-PERFORMANCE.json';}
 if(prefix==='S05-'&&n===32)proof='tests/install-system.test.ps1 (12 fixtures; real pendente)';
 if(prefix==='E03-'&&n===5)proof+='; core-security.test.mjs S05-25';
 vectors.push({id,case:match[2],result,real,evidence:proof});}}
assert.equal(vectors.length,224);assert.equal(new Set(vectors.map(v=>v.id)).size,224);
const performance=JSON.parse(readFileSync('tests/F2-PERFORMANCE.json'));
const commits=execFileSync('git',['log','--reverse','--format=%h|%s','4320f64..HEAD'],{encoding:'utf8'}).trim().split('\n').map(line=>'| '+line.replace('|',' | ')+' |').join('\n');
const files=new Set(execFileSync('git',['diff','--name-only','4320f64'],{encoding:'utf8'}).trim().split('\n').filter(Boolean));for(const file of execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).trim().split('\n').filter(Boolean))files.add(file);
const codeCommit=execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim();
const bundle=readFileSync('dist/scripts/dnd-concept.js');const hash=createHash('sha256').update(bundle).digest('hex');
const report=`# Validação F2 — Concept Core (16/12/2026)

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

- \`npm test\`: **463 aprovados, zero falhas/cancelamentos/skips**. 226 novos desde
  4320f64; todos os 237 anteriores preservados (incluindo os 127 F1).
- \`npm run typecheck\`: aprovado.
- \`npm run build\`: aprovado; 8 arquivos públicos; manifesto/pacote continuam 0.1.2.
- \`npm run test:ui\`: 125 verificações DOM/CSS F1 aprovadas em fixtures Edge.
- \`npm run test:core-ui\`: 11 verificações DOM, Enter/Tab/foco, zoom 100/200% e
  larguras 600/940/1200 aprovadas em fixture Edge. Não é aplicação Foundry real.
- \`npm run test:installer\`: 12 cenários aprovados no Windows PowerShell 5.1,
  exclusivamente em diretórios de teste; nenhuma instalação no Foundry.
- \`node scripts/benchmark-core.mjs\`: executado; ambiente/método abaixo.
- \`python scripts/check-kit.py\`: **não iniciou**; intérprete Python indisponível
  (alias Windows sem instalação). Nenhum pacote instalado para contornar a limitação.
- API pública/instalação 14.371 somente leitura: [ADR-030](../docs/F2-05A-AUTHORITY.md).
- Testes GM/Owner/Observer/sem autorização, persistência/reinício e tokens no
  Foundry real: **não executados**, dependentes de escopo e autorização próprios.

Build local candidata (não instalada): JS ${bundle.length} bytes,
SHA-256 \`${hash}\`. Código validado em ${codeCommit}, com uniões discriminadas reforçadas após F2-05B;
fechamento documental não implica instalação.

## Componentes e decisões

Árvores allowlist de predicados/fórmulas, catálogo finito de fatos/referências,
grafo com dependências F1 explícitas, integração permanente/contextual por descritor,
eventos/intentos, efeitos/durações e planos de recursos/recibos em memória. A UI
consome resultados e projeções; não decide mecânicas. API experimental exportada
\`ConceptCore\` e janela \`openCoreDemoInspector\`, sem novos schemas ou coletores reais.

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

Ambiente: ${performance.environment.node}, Windows ${performance.environment.release},
${performance.environment.cpu.trim()}, TypeScript ${performance.environment.typescript},
Vite ${performance.environment.vite}. ${performance.method}

| Cenário | Mediana (ms) | p95 (ms) |
|---|---:|---:|
${performance.measurements.map(m=>`| ${m.name} | ${m.medianMs} | ${m.p95Ms} |`).join('\n')}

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
${vectors.map(v=>`| ${v.id} | ${v.result} | ${v.evidence} | ${v.real} |`).join('\n')}

## Commits específicos já registrados

| Commit | Entrega |
|---|---|
${commits}

F2-05B e fechamento F2-05C são commits específicos adicionais; conferir \`git log\`
e checkpoint STATUS. Sem push/publicação. Arquivos locais de evidência e cópia de
baseline ficam ignorados; nenhum PDF, caminho privado, banco, chave ou backup no Git.

## Arquivos desta execução

Lista por diferença desde 4320f64 (inclui este relatório e arquivos novos ainda em
preparação no momento de geração):

${[...files].sort().map(file=>'- `'+file+'`').join('\n')}

## Versão e próximo passo

Proposta técnica: **0.2.0** para a futura entrega aceita do Concept Core, por ampliar
o motor e sua API opt-in; não por alterar a versão instalada nesta execução. O
manifesto atual permanece 0.1.2. Instalação, representação persistida de efeitos/
recibos e testes reais exigem autorização específica, revisão independente e roteiro
de laboratório. Não iniciar F3.
`;
writeFileSync('tests/F2-VALIDATION.md',report);
if(existsSync('docs/VALIDATION-F2-MANUAL.md'))assert(readFileSync('docs/VALIDATION-F2-MANUAL.md','utf8').includes('não executados'));
console.info('Relatório: '+vectors.length+' vetores rastreados; nenhum teste real declarado.');
