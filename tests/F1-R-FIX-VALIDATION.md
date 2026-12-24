# Validação F1-R-FIX — 0.1.2

Estado: 0.1.2 instalada com autorização; aceite final F1 pendente.
Sem teste manual novo declarado aprovado. Branch `codex/fase-1`, base `9c5cf86`.
Código corretivo: `4e835cd`; documentação e auditoria em commit próprio.

## Reprodução antes de modificar código funcional

| Achado | Comportamento reproduzido em 0.1.1 | Correção/regressão |
|---|---|---|
| AUD-F1-01 | base exibida 16 com efetivo novo 20; close herdado fechava com rascunho sem pergunta | leitura atual separada, base original por campo/array; três opções, falha/conflito não fecha |
| AUD-F1-02 | após rebind Observer, dirty true e input draft.svg em vez de current.svg | descarte na revogação, leitura atual e geração antiga invalidada |
| AUD-F1-03 | botão criava base null; FOR +3/ranks 2/null bloqueado pelo motor | base 0 só na criação; totais +5/+6/situacional +8; pendências antigas preservadas |
| AUD-F1-04 | input draft.svg e prévia old.svg após rebind | sincronização campo/imagem, cancelamento, rerender, descarte e permissão testados |
| AUD-F1-05 | proteção local/arrays identificada na auditoria, sem garantia distribuída | cenários de campos iguais/distintos, inserção/remoção, IDs e espera de diálogo |

Reprodução local em `.local/f1fix-reproduction.json`, fora do Git. Parecer independente
incorporado integralmente em `tests/F1-ARCHITECTURE-REVIEW.md`; SHA256 do arquivo igual
ao anexo: `44af56db2d22049d5febd873ff8457baf6d5f6a2da6a7751d891fec3052b4866`.

## Executado

- 127 testes Node, zero falhas/skips: 99 anteriores e 28 novos. Bibliotecas reais
  Foundry/Handlebars/helpers usadas onde configuradas; Documents/servidor e diálogos simulados.
- Tipos, build e `npm run check` aprovados; oito arquivos públicos, sem novos assets,
  dependências, PDFs, mundos, fontes remotas ou migração no pacote.
- 12 cenários do instalador existentes aprovados somente em fixtures.
- `npm run test:ui`: 125 verificações DOM/CSS (64 anteriores + 61 novas), todas aprovadas.
  Personagem 600/940/1200 px, Item 600 px, viewport 1600 px; sem overflow horizontal em
  edição. Inspecionados confirmação de fechamento, total/pendências de perícias e mensagens.
- Validador legado em cópia limpa: 23 arquivos, 10 JSON, 24 regras, 13 vetores, 10 futuros.
  Na primeira execução Windows detectou chaves com separador incompatível; correção
  `as_posix()` passou sem retirar verificações de integridade/referência/PDF.
- Preflight de instalação aprovado com `-WhatIf`, conferindo manifesto do laboratório,
  versão instalada 0.1.1 e build 0.1.2; sem escrita nessa simulação.
- Após autorização e confirmação de Foundry fechado: backups integrais do sistema 0.1.1
  e laboratório verificados por SHA256, origem do mundo idêntica antes/depois e instalação
  pelo script existente. Verificação independente: oito arquivos iguais à build, pacote
  do destino válido, versão anterior no backup correta. Sem migração/restauração.
- Metadados imediatos das pastas vizinhas preservados; sem auditoria recursiva de outras
  campanhas. Recibo e caminhos em `.local/installation-f1rfix.json`, fora do Git.
- Sem alteração em modelos, contratos persistidos, fórmulas aprovadas ou paleta. A
  pequena extração `skillCalculation` compartilha a soma anterior entre UI e rolagem.

## Achados documentais e limites

AUD-F1-06: necessidades de F2 registradas na arquitetura, sem implementá-las.
AUD-F1-07: arquitetura/testes/contratos/decisões/status/roteiro atualizados, histórico
preservado. AUD-F1-08: ausência do demo informada pelo responsável, tipo ainda registrado;
nenhuma consulta de banco/restauração/alteração do laboratório para investigar esse achado.

Proposta não executada para AUD-F1-08, dependente de autorização: confirmar eventual
renomeação/exclusão voluntária; selecionar backup por data e conferir hashes; copiar
para ambiente 14.371 isolado, fora do mundo ativo; consultar a listagem de Actors nessa
cópia e registrar evidências. Não restaurar, renomear banco ou criar demo substituto no ativo.

Arrays são unidades locais de conflito, não merge por registro entre clientes. Campos
intactos rebaseiam com o persistido; campos alterados mantêm a base original para detectar
conflito. Operação já enviada depende da autorização do servidor e não recebe garantia
nova de cancelamento ou atomicidade. Revogação descarta o rascunho por política explícita.

Prévias usam base ApplicationV2 e diálogo HTML simulados, sem comprovar janela nativa,
persistência, FilePicker real, tokens sintéticos ou privacidade entre contas. Esses testes
estão pendentes no aplicativo. CON especial de tamanho, treinamento e Inepto continuam
pendentes/manuais. Sem F2, push, publicação ou serviço novo durante jogo.
