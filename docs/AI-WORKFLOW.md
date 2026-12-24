# Fluxo de desenvolvimento com Claude Code

Fonte de verdade: repositório local (código, testes, ADRs), depois livros em `Livros/`.

## Ciclo por ticket
1. Ler `STATUS.md`, o ticket e só os arquivos afetados.
2. Escopo, arquivos, critérios de aceite e riscos (curto). Regra ambígua → `pendente` + pergunta a Lucas.
3. Implementar; teste do módulo (`node --test tests/x.test.mjs`) durante o trabalho.
4. `npm run check` no checkpoint; confirmar no Foundry quando pertinente (nunca declarar testado sem rodar).
5. Atualizar STATUS (curto), DECISIONS/CHANGELOG se preciso; commit local. Sem push sem pedido.

## Autonomia
Claude decide implementação dentro de tickets/ADRs aprovados. Pede a Lucas: regras ambíguas, escopo, preferência visual, risco relevante. Instalar no Foundry, migrar, restaurar ou tocar mundos exige backup verificado e Foundry fechado.

## Economia de tokens
- Uma sessão por ticket; `STATUS.md` ≤ ~3 KB; histórico em `docs/STATUS-HISTORY.md`.
- Livros: `pdftotext` para arquivo temporário, ler só as páginas necessárias; registrar resumo verificado em `docs/RULES-AUDIT-*.md`, sem reproduzir texto.
- Saídas de comando curtas (`tail`); erro completo só quando necessário.
- Esforço/modelo proporcional; subagentes só para revisão adversarial de segurança/concorrência.
- Macros: só diagnóstico em mundo descartável.
