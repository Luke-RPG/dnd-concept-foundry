# Validação do kit — 14/12/2026

Executado no ambiente de criação (Python 3.13.5, Node v22.16.0). Não executado no computador do usuário nem em Foundry.

| Comando | Resultado observado |
|---|---|
| `python scripts/check-kit.py` | OK: 23 arquivos essenciais, 5 JSON válidos, 24 regras catalogadas, 13 vetores de protótipo e 10 casos futuros. |
| `node --test prototypes/rules.test.mjs` | 15 testes, 15 passaram, 0 falharam (13 vetores + 2 validações de entrada). |
| `node --check prototypes/diagnostico-foundry.js` | Verificação de sintaxe sem erro. |

Os resultados não comprovam instalação, compatibilidade com Foundry, regras integrais ou segurança multiplayer. A macro de diagnóstico não foi executada em um mundo. Os dez casos futuros são especificações, não testes aprovados. Nenhum conteúdo foi instalado ou publicado. O catálogo JSON contém 24 entradas preliminares; o índice Markdown inclui também questões de auditoria adicionais.
