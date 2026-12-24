# Validação F1-R — build 0.1.1

15/12/2026. Redesign implementado e instalado; **aceite no Foundry pendente**.
Código/UI: commit `b52025a`, branch `codex/fase-1`; documentação em commit próprio.

## Executado

- `npm test`: 99 testes Node, zero falhas/skips. Os 92 anteriores preservados; sete novos
  cobrem apresentação/rascunhos, permissão, FilePicker, contratos e conflito de fichas.
- `npm run typecheck`, `npm run build` e `npm run check`: aprovados; oito arquivos públicos
  permitidos, JS válido, sem PDFs, mundos, fontes, recursos remotos ou dependências novas.
- Instalador existente: 12 cenários aprovados no PowerShell 5.1, somente fixtures.
- `npm run test:ui`: Edge headless em perfil isolado, sem abrir Foundry ou mundos.
  64 verificações DOM/CSS, todas aprovadas. Personagem em 600/940/1200 px e Item em
  600 px, dentro de viewport de 1600 px. Todas as abas em edição sem overflow horizontal.
- Inspeção visual das quatro prévias e da edição de combate em 600 px; fontes locais,
  atributos em seis colunas ou 3×2, barras, escudos e rótulos largos conforme contêiner.
- Campos persistidos continuam presentes uma única vez nos templates; arrays conservam
  IDs e snapshot original. Nenhuma alteração em `src/engine`, `src/models` ou contratos.
- Preflight privado de backup/instalação aprovado com `-WhatIf`: build e destino 0.1.0
  conferidos, sem cópia, substituição ou alteração do laboratório nessa simulação.
- Após autorização específica e confirmação de Foundry fechado: backup integral do
  laboratório verificado por SHA256, sistema 0.1.0 preservado e conferido, origem do
  mundo idêntica antes/depois. Instalação pelo script existente, sem migração.
- Validação independente do destino 0.1.1: oito arquivos iguais à build e versão 0.1.0
  do backup confirmada. Metadados imediatos das pastas vizinhas preservados; nenhuma
  auditoria recursiva de outras campanhas. Recibo privado `.local/installation-f1r.json`.

As verificações de navegador exercitam jogo/edição, rascunho sem submit, indicador,
PV negativo e barra, oito abas, setas/Home/End, Observer e fonte dos controles simulados.
O estado do documento e os adaptadores de base são simulados nesse harness. Os modelos
e Handlebars usam as bibliotecas locais reais nos testes Node já existentes.

## Reprodução

Configure `FOUNDRY_APP_PATH` ou `.local/test-environment.json` conforme o README e execute
`npm run check`. Para prévias, use `npm run test:ui`; requer Edge local, com `BROWSER_PATH`
opcional para outro caminho compatível. Não instala pacotes, não usa a sessão de navegador
do usuário e fecha o navegador de teste ao concluir. Gera HTML, capturas e relatório
`f1r-browser-report.json` apenas em `.local/`, fora do Git/pacote público.

## Limites e aceite pendente

Não foram executados nesta revisão: nova ficha na janela real ApplicationV2, upload/
navegação efetivos do FilePicker, persistência no banco, drag-and-drop no mundo, token
sintético, sessões GM/Observer reais ou privacidade de chat entre contas. A prévia usa
fontes/ícones instalados e frame simulado; a correção dos quadrados precisa de confirmação
na janela nativa. O sistema instalado agora é 0.1.1, mas não foi reaberto nesta execução.

Painéis podem exigir rolagem em alturas pequenas ou com muitos recursos. Rascunhos são
temporários: salvar antes de fechar. Regras pendentes e recursos não implementados
continuam conforme STATUS. Roteiro real em `docs/VALIDATION-F1-MANUAL.md`.
