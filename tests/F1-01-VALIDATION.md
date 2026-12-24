# Relatório F1-01 — 15/12/2026

## Executado localmente

| Verificação | Resultado |
|---|---|
| Git | Sem commit na entrada; kit salvo em `a07ae29`; branch `codex/f1-01` |
| Protótipos originais | 15/15 aprovados; arquivos preservados |
| `npm test` | 20/20: originais e 5 testes de pacote com casos de rejeição |
| `npm run typecheck` | Sem erros; configuração estrita |
| `npm run build` | Vite 8.4.3 aprovado; três arquivos públicos; sintaxe JS válida |
| `npm run test:installer` | 11/11 cenários no Windows PowerShell 5.1 |
| Simulação no destino real | `-WhatIf` aprovado, sem escrita; pasta do sistema ausente |
| Dependências | TypeScript 7.0.2/Vite 8.4.3, lockfile; Node 22.22.3/npm 10.9.8 |
| Foundry alvo | Metadados `release.generation = 14`, `release.build = 371`, somente leitura |
| Instalação real | Autorizada explicitamente, Foundry fechado, destino novo `Data/systems/dnd-concept` |
| Arquivos instalados | `system.json` (588 bytes), JS (475 bytes), localização (300 bytes); SHA256 iguais à build |
| Validação do destino | `node scripts/validate-dist.mjs <destino>` aprovado |
| Outros sistemas/mundos | Metadados imediatos das pastas iguais antes/depois; sem auditoria recursiva de campanhas |

Cenários do instalador: simulação, build padrão, confirmação de Foundry fechado,
destino inválido, ID inválido, primeira instalação, substituição sem backup rejeitada,
backup inseguro rejeitado, backup preservando arquivo local, junction rejeitada e
sentinelas de outro sistema/mundo intactas. Fixtures em `.local-tests`, fora do Git.
Nenhuma instalação real foi usada nos testes do instalador.

Falhas corrigidas antes do aceite local: `$PSScriptRoot` no valor padrão de parâmetro
no PowerShell 5.1 e `Get-FileHash` sob `WhatIf`/carregamento de módulos. Agora a build
é resolvida no corpo do script e SHA256 usa .NET com streams fechados em `finally`.
Mensagens localizadas são emitidas em `ready`, após carregar traduções.

## Aceite manual confirmado pelo usuário

Na retomada da Fase 1, o usuário confirmou os dez testes: reconhecimento do sistema,
versão, compatibilidade inicial 14.371, criação e inicialização do mundo, criação de
Actor, diagnóstico correto, ausência de erros Concept no trecho inspecionado, abertura
de ficha e persistência após reiniciar. Mundo efetivo: `dandd-concept-laboratorio`.
Não houve execução desses testes de interface pelo assistente.

## Limites da validação

- Sem testes multiplayer, fichas próprias, migrações, regras ou campanhas.
- Não simulada queda de energia/processo durante troca nem falha física de disco.
- Validador legado `scripts/check-kit.py` não executado: Python não está disponível
  no ambiente. Nenhuma instalação adicional realizada; ele não integra o pipeline npm.

O validador aplica um contrato restrito ao pacote F1-01, conferido com a documentação
e o schema instalado. Não substitui o carregamento real pelo Foundry.

## Arquivos entregues

Criados nesta implementação (caminhos relativos):
- `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.mjs`, `system.json`.
- `src/dnd-concept.ts`, `src/foundry/api.d.ts`, `src/models/demo-actor.ts`, `lang/pt-BR.json`.
- `scripts/install-system.ps1`, `scripts/package-validation.mjs`, `scripts/validate-dist.mjs`.
- `tests/package.test.mjs`, `tests/install-system.test.ps1`, `tests/F1-01-VALIDATION.md`.
- `docs/INSTALLATION.md`, `docs/tickets/F1-01.md`.

Modificados: `.gitignore` na preparação; `README.md`, `STATUS.md`, `CHANGELOG.md` e
`docs/DECISIONS.md` na fundação. Protótipos, conteúdo e fontes não foram alterados.
Gerados localmente e ignorados: `dist`, `node_modules`, fixtures `.local-tests` e
`.npmrc` com `ignore-scripts=true`. Código e dados privados não acompanham a instalação.

Commits anteriores ao registro deste encerramento: `a07ae29` (kit/F0-02),
`222c199` (fundação F1-01). Sem push, publicação ou avanço a F1-02.
