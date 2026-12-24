# F1-R-FIX — estabilização da Fase 1 (0.1.2)

Estado: implementado, validado e instalado; aceite F1 pendente | Build: 0.1.2 | 15/12/2026

## Escopo autorizado e arquivos

AUD-F1-01/02/03/04/05: corrigir estado das fichas, fechamento, revogação de edição,
totais/pendências de perícias, retratos e regressões de concorrência. Arquivos:
`src/applications`, recorte público `src/foundry/api.d.ts`, templates, localização,
testes e versões. Reutilizar o cálculo de perícia do motor sem mudar fórmula.

AUD-F1-06/07/08: documentar fronteiras futuras, incorporar relatório independente
e registrar investigação pendente do demo. Sem consultar banco, alterar ou restaurar dados do mundo.

## Critérios

- [x] Reproduções registradas antes de modificar o código funcional.
- [x] Persistido/base/rascunho/externos/derivados separados; leitura atual coerente.
- [x] Salvar e fechar / descartar / continuar; falha conserva rascunho e janela nos testes.
- [x] Revogação descarta rascunho e invalida diálogos; retorno não o reaplica.
- [x] Nova perícia base 0/ranks null; total e pendências pelo motor existente.
- [x] Retrato sincronizado em rerender, descarte e permissão; cancelar não grava.
- [x] Regressões de conflitos, campos distintos e arrays com IDs estáveis.
- [x] 99 testes anteriores, 12 cenários instalador e 64 verificações UI preservados.
- [x] 127 Node, tipos/build/check, 125 UI e validador legado aprovados.
- [x] Documentação e build 0.1.2, código corretivo em `4e835cd` e documentação em commit próprio.
- [x] Autorização específica, backups verificados e instalação pelo instalador existente.
- [ ] Aceite final F1 no aplicativo real; AUD-F1-08 segue investigação pendente.

Preflight `-WhatIf` aprovado sem escrita no sistema/laboratório. Relatório independente
incorporado integralmente e conferido por hash. Evidências em `tests/F1-R-FIX-VALIDATION.md`;
roteiro curto em `docs/VALIDATION-F1-MANUAL.md`. Nenhuma prévia constitui teste de mundo.

Instalação executada após autorização e confirmação de Foundry fechado: backups do
laboratório e sistema 0.1.1 verificados, origem do mundo idêntica antes/depois, oito
arquivos de 0.1.2 iguais à build e destino validado. Recibo privado em
`.local/installation-f1rfix.json`. Sem migração, restauração ou investigação do demo.

Riscos: não há compare-and-swap/transação distribuída; operações já enviadas dependem
da autorização do servidor. Estado não observado entre dois eventos não é autoridade.
Aceite no aplicativo real continua pendente; não iniciar F2, alterar regras ou redesign.
