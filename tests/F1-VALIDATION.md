# Validação da Fase 1 — 0.1.0 instalada, aceite manual pendente

## Executado localmente

- 92 testes Node, sem falhas ou skips no ambiente configurado. Incluem os 35 casos
  anteriores, revisados somente onde as decisões substituíram resultados provisórios.
- 12 cenários do instalador no Windows PowerShell 5.1, com processos simulados apenas
  no harness restrito a `.local-tests`. Checagem real do instalador de produção preservada.
- `npm test`, `npm run typecheck`, `npm run build`, `npm run check`: aprovados.
- Manifesto alvo 14.371, versão 0.1.0; oito arquivos públicos, referências existentes e JS válido.
- Schemas reais `TypeDataModel`/campos da instalação 14.371: defaults, entradas inválidas,
  serialização, compatibilidade manual e ausência de derivados em `toObject()` testados.
- Motor puro: 20 níveis de BBA, tamanho/atributos efetivos, modificadores altos, maior par,
  Estamina base distinta de resistência total, CON por nível com 5/10 DV, negativos de CON,
  concessões, fontes e preservação de resultados/recursos atuais.
- Rolagens: tipos, CD opcional, naturais, vantagem/desvantagem e entradas inválidas.
  Adaptador testado com **Roll/diálogo/chat simulados**, inclusive cancelamento, ownership,
  conflito, divergência de total e `messageMode` V14 sem fallback privado para público.
- Handlebars da instalação compilou fichas, concessões, diálogo e chat; texto hostil escapado.
  Somente o HTML produzido pelo Roll nativo é inserido sem escape no cartão.
- Prévia estática demo em 940 px e ficha de 600 px em viewport maior: inspecionadas.
  Isso verifica organização/CSS por largura da ficha; não é integração com Foundry.
- Preflight `-WhatIf` do procedimento local de backup/instalação: aprovado sem escrita.
  Laboratório confirmado pelo manifesto como `dandd-concept-laboratorio`, sistema 0.0.1,
  core 14.371. Nenhum mundo foi alterado nessa preparação.
- Checkout extraído de `git archive` do commit `a1a8fa8`: `npm run check` reproduzido
  com os arquivos versionados e dependências locais existentes; 92 testes, nenhum skip,
  tipos/build e 12 cenários do instalador aprovados. Contratos/parser não dependem de arquivos ignorados.

## Instalação e aceite

Instalação real **autorizada e executada** com Foundry fechado. Laboratório copiado
integralmente para backup privado; SHA256 do backup e origem conferidos antes da troca,
e origem novamente conferida depois: idêntica. Sistema 0.0.1 preservado integralmente
pelo instalador existente, também conferido por hash. Oito arquivos da 0.1.0 instalados,
iguais à build e aprovados pelo validador no destino. Sem migração de Actors ou mundos.

Metadados imediatos das pastas de outros sistemas/mundos permaneceram iguais; não foi
feita auditoria recursiva de campanhas. O procedimento não escreve nessas origens.
Recibo privado gerado em `.local/installation-phase1.json`, com os caminhos efetivos dos
dois backups e horário. Não versionado nem incluído na distribuição.

F1-01 possui aceite manual anterior, informado pelo usuário. Para a nova Fase 1, Setup,
fichas, persistência no banco, chat real e visibilidade entre contas continuam **pendentes**.
Roteiro: `docs/VALIDATION-F1-MANUAL.md`. Não afirmar integração aprovada com base nos mocks.

## Limitações registradas

CON especial de tamanho pendente; treinamento/Inepto e exceções permanecem manuais.
Sem Forçar, consumo, ataques/dano automatizados, efeitos, concessões de classe ou conjuração.
Sem teste de queda de energia, erro físico de disco ou recuperação abrupta durante troca.
O validador Python legado do kit não integra a verificação npm desta implementação.

## Principais arquivos desta retomada

- Motor: `src/engine/{stats,calculation,hit-points,rules,checks}.ts`.
- Contratos/parser: `src/data/{contracts,form-input}.ts`; schemas em `src/models`.
- Fichas/formulário: `src/applications`; Roll em `src/foundry/roll-adapter.ts` e tipos públicos em `api.d.ts`.
- Templates em `templates/ui`, tokens/CSS em `styles/dnd-concept.css`, textos em `lang/pt-BR.json`.
- Testes de regras/modelos/rolagens/adaptador e fixture em `tests`; manifesto, build e validador atualizados.
- Auditoria/decisões/schema/status/changelog, tickets e roteiro manual atualizados.

Correção de reprodutibilidade: exclusão `Data/` ancorada na raiz para não omitir
`src/data` no Git do Windows. Contratos e parser versionados em `2d660ec`.

Commits desta retomada antes do registro final: `91e5e04` (decisões F1-03), `2d660ec`
(contratos/parser), `a1a8fa8` (F1-04 e roteiro) e `351f9aa` (reprodução do checkout).
Branch `codex/fase-1`; sem push/publicação ou início de F2. Encerramento em F1-04.
