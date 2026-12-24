# D&D Concept — Auditoria independente da fundação F1/F1-R

**Estado:** parecer arquitetural favorável com ressalvas; aceite final pendente.  
**Sistema:** 0.1.1 · Foundry alvo 14.371 · branch informada `codex/fase-1`.  
**Commit:** `9c5cf86873521e9649e7c73edbabc3b744b52ce0` (comentário do git archive).  
**ZIP:** `dnd-concept-0.1.1-review.zip` · SHA-256 `b7a2acf7bc722549af76cc732dc190a5e09113781e8808efc1e37236212959bf`.

## Escopo e evidência

Revisão de código, contratos, templates, motor, registro de modelos, adaptador de rolagens, scripts de empacotamento/instalação, testes e documentação do ZIP. Comparação das fórmulas com as decisões aprovadas em `docs/RULES-AUDIT-F1.md` e `docs/DECISIONS.md`; não constitui auditoria integral dos livros. Nenhuma alteração no repositório local do usuário, no sistema instalado ou no mundo.

- O arquivo é um snapshot sem histórico Git; o comentário do ZIP coincide com o commit informado.
- Ambiente independente: Linux, Node 22.16.0, npm 10.9.2, TypeScript 5.8.3. Diferente do ambiente fixado no projeto (Windows, Node 22.22.3, npm 10.9.8, TS 7.0.2, Vite 8.4.3).
- Compilação padrão com TS 5.8.3 falhou por ausência de `DOM.Iterable`. Compilação adaptada passou com `tsc --lib ES2022,DOM,DOM.Iterable --noEmit false --outDir .local-tests/compiled`. Node 22.16.0 sem flag não lê o TS importado pelo protótipo; com `--experimental-strip-types`, 89 casos listados: 87 aprovados, 0 falhas e 2 grupos ignorados por ausência de `FOUNDRY_APP_PATH`. Não houve edição de arquivos versionados.
- Comando adaptado: `node --experimental-strip-types --test prototypes/rules.test.mjs tests/package.test.mjs tests/models.test.mjs tests/stats.test.mjs tests/checks.test.mjs tests/roll-adapter.test.mjs tests/sheets.test.mjs`.
- `python scripts/check-kit.py`: aprovado (23 arquivos essenciais, 10 JSON, 24 regras catalogadas, 13 vetores de protótipo, 10 casos futuros).
- Não reproduzidos: suíte completa com bibliotecas reais do Foundry, Vite/build fixados, instalador PowerShell 5.1, DOM no Edge e testes reais multiplayer. Os 99 Node, 12 instalador, 64 DOM/CSS são evidências reportadas pelo Codex, não resultados independentes desta auditoria.

## Parecer

Preservar a arquitetura atual. `src/engine` opera sem APIs do Foundry ou DOM; `src/data/contracts.ts` define contratos; `src/models` integra TypeDataModel; `src/applications` e templates apresentam dados; `src/foundry/roll-adapter.ts` adapta rolagens. `Calculation` fornece a fundação do inspetor. `character` e `creature` compartilham modelo e ficha, enquanto `demo` segue registrado. Derivados não são gravados por preparação. Fórmulas básicas são coerentes com decisões F1-Q-01/02/03/04/05/07 e Estamina. CON especial de tamanho continua explicitamente pendente.

As três fórmulas de Roll são fixas e parametrizadas; há validação de inteiros, ownership e snapshots. Não há motor de scripts arbitrários para conteúdo, socket próprio ou mutação cross-actor nesta fase. A privacidade é delegada à API nativa; mocks não demonstram sigilo. Build usa allowlist de oito arquivos; instalador valida identidade, caminhos, hashes e backup, com guardas de processo. Falhas abruptas e condições de corrida de instalação não foram reproduzidas.

## Achados e recomendações

Prioridades propostas para aprovação: P1 antes do aceite final/F2; P2 melhoria de curto prazo; P3 documentação/backlog. Não há perda de dados ou acesso não autorizado demonstrado nesta revisão.

| ID | Prioridade | Evidência | Recomendação |
|---|---|---|---|
| AUD-F1-01 | P1 | `src/applications/actor-sheet.ts:74–92`, `item-sheet.ts:23–31`, `sheet-state.ts:1–17`: snapshot integral fica antigo enquanto houver rascunho; dados derivados do Actor vêm da versão atual. Não existe fluxo explícito de descarte/limpeza ao fechar nas duas subclasses. | Distinguir base de edição, rascunho e documento atual; permitir salvar/descartar/cancelar fechamento e recuperar conflitos, sem perder rascunho na alternância de modos. Testar atualização externa com ficha suja, fechar/reabrir e conflito no mesmo campo/diferente campo. |
| AUD-F1-02 | P1 | `sheet-state.ts:8–17`: ao revogar edição, desliga modo edit mas ainda reaplica o rascunho. Reproduzido com DOM simulado: `dirty=true`, valor de input antigo em vez do atual. | Ao perder ownership, não aplicar rascunhos à superfície de leitura; definir descarte/quarentena e usar documento atual para Observer. Testar revogação e retorno de permissão, inclusive durante seletor/salvamento. Não implica que Observer conseguiu gravar. |
| AUD-F1-03 | P2 | `actor-sheet.ts:202–205` cria perícia com `base:null`; `checks.ts:47–60` exige ajuste informado; `actor.hbs:128–133` não exibe total. Reproduzido: FOR +3, 2 graduações, ajuste null → ErrorPendingRoll; ajuste 0 → +5. | Propor `base:0` somente para novas perícias, manter null antigo como pendência explícita, deixar graduação não informada como pendente. Exibir bônus preparado e motivo específico do bloqueio pelo motor; não automatizar treinamento/Inepto. |
| AUD-F1-04 | P2 | `sheet-state.ts:14–17,82–86`: seleção altera `img.src` diretamente; rebind restaura o input do rascunho, não a prévia visual. | Sincronizar prévia e caminho em rerender; teste de seleção, cancelamento, render externo e persistência. Risco por inspeção, não testado no Foundry. |
| AUD-F1-05 | P2 / pré-automação | `form.ts:2–10`, `actor-sheet.ts:157–171,202–230`: comparação local de snapshot antes de update; arrays enviados integralmente. `docs/DATA-SCHEMA.md` já declara limitação de concorrência distribuída. | Testar adição/remoção simultânea de linhas; não reutilizar proteção local como autoridade de operações automáticas. F2-03/F3-05 exigirão contrato de revisão, deduplicação, autoridade, tratamento de falhas e estratégia de commits. Não implementar socket na correção F1. |
| AUD-F1-06 | P2 / F2 | `checks.ts` deriva Actor completo mesmo para d20; `calculation.ts` valida números seguros mas não tem limites operacionais de expressões; `stats.ts` mantém contribuições manuais agregadas. | Introduzir interfaces para consultas/contextos, limites técnicos e contribuições individuais tipadas; preservar regras e campos atuais e evitar recomputações desnecessárias conforme medição. |
| AUD-F1-07 | P3 | `docs/ARCHITECTURE.md` ainda inicia em 0.1.0; `docs/TESTING.md` contém escolhas de ferramenta e instruções antigas; referências históricas em RULES-AUDIT-F1 explicitamente marcadas. | Atualizar estado efetivo, comandos, distinguir simulado/real, e registrar auditoria e aceite em STATUS/CHANGELOG/ticket. Não reescrever histórico. |
| AUD-F1-08 | P2 / investigação | Manifesto e init registram `demo` corretamente; mundo informado anteriormente não listava o Actor original. ZIP não contém mundo ou backups. | Confirmar se o registro foi excluído/renomeado voluntariamente; se necessário, verificar backup em cópia isolada, sem restaurar o mundo ativo. |

Observação adicional: falta de opção de abertura em leitura de Item incorporado por Observer (`actor-sheet.ts:178–191`, controles desabilitados em `_onRender`). Pode ser melhoria futura, condicionada à política de visibilidade; nunca liberar mutação nem mostrar segredos.

## Porta de aceite recomendada

Ticket proposto `F1-R-FIX` (versão 0.1.2 somente se autorizada): corrigir AUD-F1-01/02, melhorar AUD-F1-03 e 04 se possível na mesma rodada. Preservar motor, schema, conteúdo e fluxo de instalação; não incluir novo redesign ou iniciar F2. Executar regressões e testar no Foundry real. Consolidar evidências manuais por ID (não presumir aprovação a partir de checklist não submetido). Registrar situação do demo. Manter F1-Q-03-T, treinamento/Inepto e auditoria/direitos fora do aceite de funcionalidades ainda não implementadas, com bloqueio para automações que dependam deles.

## Preparação da F2 (não autorizada)

- F2-01: modificadores e predicados — primeiro auditar política de acúmulo Q-002, depois tipos, proveniência, seletores, fases, resolução, regras condicionais e testes. Não assumir regra de PF2e/5e. Preservar modos auto/base/total e evitar duplicar contribuições de tamanho.
- F2-02: expressões declarativas e seletores allowlist; validação, limites, detecção de ciclos e dependências. Sem `eval` ou fórmulas executáveis arbitrárias.
- F2-03: eventos/efeitos/recursos, separar intenção e commit, revisar segurança antes de mutar documentos e dados ocultos; garantir ausência de mutação em prepareDerivedData.
- F2-04: inspetor com contribuições aplicadas/suprimidas, fontes, dependências e pendências; estender `Calculation`, não calcular na UI.
- F2-05: segurança e validação no Foundry, conforme escopo. F3 continua não autorizada.

**Conclusão:** arquitetura adequada para evoluir de forma incremental; aprovação arquitetural com ressalvas, não aceite final de F1 nem autorização de F2. Recomendações não implementadas nesta auditoria.
