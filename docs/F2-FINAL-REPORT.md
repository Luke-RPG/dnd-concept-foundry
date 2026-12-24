# Evidências históricas — F2-LIVE-FINAL

**Relatório único vigente: [F2-CLOSURE-REPORT.md](F2-CLOSURE-REPORT.md). F2 — IMPLEMENTAÇÃO E VALIDAÇÃO TÉCNICA CONCLUÍDAS, COM RESSALVA DOCUMENTADA DE ZOOM.**150/200% reais: NÃO VALIDADOS — EXCEÇÃO ACEITA PELO RESPONSÁVEL, ADR-035/F8-02; não são bloqueadores remanescentes. Aceite formal sujeito à revisão independente do pacote final pelo ChatGPT. F3 não iniciada; transição planejada para Claude antes de sua implementação.

Todo o conteúdo abaixo preserva o checkpoint74feafd e anteriores, **antes da autorização expressa de encerramento/dispensa**. As frases de pendência ou proibição de conclusão técnica abaixo são históricas e foram superadas pela ADR-035, sem transformar testes não executados em aprovados.

## Estado do checkpoint74feafd — 17/12/2026

**Permissões A–I aprovadas no Foundry real; piloto preservado, propriedade original restaurada, portas fechadas. Zoom real150/200% bloqueado por ferramenta; não declarar aceite técnico integral ou definitivo da F2. F3 não iniciada.** [Relatório complementar com cada requisito aprovado, pendente, bloqueado ou fora do escopo](F2-ACCEPTANCE-VALIDATION.md).

- GM com outro Owner foi bloqueado. Concessão nativa de Owner fechou controlador/inspetor; pedido anterior retornou pilot-revoked, inclusive após retirada do Owner. Cliente autenticado Player2 foi bloqueado como Owner3/Observer2/None0. Login humano; automação operou permissões, sem simular usuário ou promover conta.
- Restaurado exatamente default=None/GM Owner/Player2 Owner, escolha explícita de Lucas. Mesmo piloto/revisão,10recibos/recurso8/10/+2active/+4expired/âncora7/prazo17. SHA-256 integrais de corePilot/system iguais à cópia anterior validada, base16/PV17/Estamina8. Não afirmar igualdade do Actor completo: ownership/_stats mudaram legitimamente.
- Macro própria temporária de diagnóstico removida; Player2 saiu, ausência da macro confirmada após reinício. Zero janelas experimentais; API geral novamente blocked/persistence-not-authorized com authorized:true; escala restaurada a1,0. Owner adicional restaurado impede nova autorização experimental por projeto. Nenhuma operação mecânica repetida.
- Visual100% real aprovado: controlador/inspetor, Tab/Enter/foco/legibilidade/fechamento. Atalhos Electron não ampliaram janelas; escala nativa1,5 ampliou somente painéis laterais. Opera abriu, mas sua acessibilidade não pôde ser controlada; navegador conectado não oferece zoom documentado. **150/200% reais seguem bloqueados por ferramenta**, sem substituir por fixtures ou CSS artificial.
- Nenhum código novo ou defeito de código reproduzido nesta entrega. Preservadas as execuções anteriores573 Node/typecheck/build/UI125/inspetor12/installer12, revalidação LIVE01 e comparação integral dos3registros F1; não reexecutadas sem mudança de código. Python/check-kit indisponível localmente. Revisão favorável de60e2368 é relato externo de Lucas, não auditoria do novo pacote.
- Limites: sem CAS/transação distribuída/exclusão global/sigilo por flags; sintético/clonagem/outro mundo/corrupção/corridas reais não fabricados. Negativos em fixtures não se tornam provas reais por associação. Sem código, versão0.2.0, schemas, instalação, dependências, migração, push/publicação ou F3 alterados.

Checkpoint intermediário3d57801 preservado; fechamento documental em commit específico e Git archive somente versionados, SHA-256 em .local/f2-acceptance-archive.json. Dados privados só .local, pasta visual não rastreada preservada. **Próximo gate: zoom real150/200% em navegador controlável, revisão independente do novo archive e aceite de Lucas.**

## Relatório histórico — 16/12/2026

O restante deste documento preserva as evidências e pendências daquela data. Releitura cliente e permissões foram posteriormente concluídas conforme estado vigente acima; dados de build e da correção continuam válidos.

16/12/2026. **LIVE-ISSUE-01 corrigida e revalidada no Foundry real. Candidata0.2.0 corrigida instalada. Porta experimental desativada; API geral bloqueada. F2 sem aceite definitivo, F3 não iniciada.** Provas que exigem outra conta/autenticação e condições adicionais permanecem explicitamente pendentes.

## Entregas e commits

| Entrega | Estado/commit |
|---|---|
| F2-PERSISTENCE A–E | Implementado/testado:57365dc,bbdf127,b3b090b,237d4ea,122d850; sincronizaçãoadadf44 |
| Revisão integrada | def7183, catálogo fechado/continuidade/tokens/timeout/porta nativa supervisionada |
| Release/backup/deploy inicial | 0309019/31cf48e/547afa2; checkpoint9d76b71 preservado historicamente |
| Correção LIVE-ISSUE-01 | **278f2b6**, código instalado0.2.0, quatro regressões novas |
| Backup/reinstalação corrigida | ff58a20; sistema/laboratório integrais verificados, oito hashes |
| Retomada sem repetição | c2d2388 conferiu Git/diálogo descartado;7657af8 registrou fluxos reais/porta fechada |
| Persistência/segurança | f073725; dez recibos em disco após encerramento completo e matriz de pendências |
| Pacote de revisão | Commit deste fechamento, identificado pelo comentário do Git archive e recibo local com SHA-256 |

Branch codex/fase-1. Arquivos rastreados em commits específicos; pasta visual não rastreada preservada e excluída do archive. Nenhum push/publicação ou dependência nova.

## Correção focal e arquivos

O documento retornado por Actor.toObject inclui _stats.modifiedTime administrado pelo servidor14.371. Sua alteração normal após Actor.update fazia as duas fronteiras de preservação retornarem needsReview apesar do recibo gravado. **A comparação pré-commit continua integral. Somente após a escrita própria a porta nativa aceita diferença em modifiedTime válido/presente; outros stats, ownership, identidade, flags e mecânica continuam protegidos.** Serviço usa a política da porta; portas sem política continuam estritas. Erro/undefined/timeout/revogação/confirmação divergente continuam needsReview.

Fontes modificadas nesta correção: src/foundry/pilot-port.ts, src/services/pilot-authority.ts e pilot-operations.ts. Testes: persistence-native-port.test.mjs, fixture atualizada para timestamp realista e quatro regressões LIVE01. Documentação: STATUS/CHANGELOG/DECISIONS(ADR-034), ticket F2-LIVE-FINAL, relatórios, inventários e roteiros. Contratos/agregado v1, planners, resolvedores A/B, fórmulas/modelos F1, manifesto/versão e dependências preservados. Nenhuma migração própria ou reparo automático.

A ocorrência inicial de bloqueio de abertura relatada por Lucas não foi reproduzida nas reaberturas desta entrega; sem causa confirmada e sem correção especulativa.

## Testes e evidências

- **573/573 Node**, zero falhas/skips/cancelamentos:569 anteriores +4 regressões. npm run check executou npm test/typecheck/build/installer12. npm run test:ui125 e test:core-ui12 aprovados. Código não mudou após essa bateria; somente documentação.
- Ambiente Node22.22.3/npm10.9.8/TypeScript7.0.2/Vite8.4.3, Foundry14.371, Windows/Edge/PowerShell5.1. Python real indisponível; check-kit não executado, sem instalação/adaptação.
- **Foundry real:** disable4→committed/FOR18+4; enable4→committed/20+5, sem falso needsReview. No-op, cancelamento, consumo8→6, recuperação6→8→10, overflow bloqueado sem clamp, consumo10→8. Uma gravação/recibo por mudança efetiva.
- Interrupção: relidos individualmente8recibos confirmados, nenhum reenviado; diálogo antigo ausente na nova janela foi descartado. Novo refresh start7/deadline17 conservou effectId/intensidade4/contribuição; expiração explícita17 retornou committed e FOR18+4, sem relógio real.
- Inspetor nativo: +4 aplicado/+2 suprimido, IDs/motivo/referências, Enter/foco visível; update de expiração invalidou o resultado antigo. Atualização explícita mostrou18+4, +2 aplicado/+4 inativo. Zoom200% está provado em fixture Edge; teste nativo200% não executado.
- Diagnósticos no serviço dentro do Foundry: replayed, colisão/stale blocked, reconciliação recente e do recibo incerto original reconciled, agregado inteiro idêntico antes/depois. Callback diagnóstico lança erro se for solicitada confirmação de escrita; não houve novo débito/recibo. Não é teste de CAS/concorrência de servidor.
- Fechamento público bloqueou callback antigo e fechou controlador/inspetores; zero janelas após animação. Porta não reativada após novo processo. API geral com authorized:true continua blocked.

Matriz completa: [validação](../tests/F2-LIVE-FINAL-VALIDATION.md) e [segurança](F2-LIVE-FINAL-SECURITY-MATRIX.md). Relatos manuais anteriores de Lucas (migração nativa já feita, dez verificações F1, criação/reabertura/proveniência) estão separados dos testes executados aqui.

## Preservação e persistência

Backups atualizados antes de reinstalar: sistema0.2.0,8arquivos/335848bytes; laboratório108arquivos/252482bytes, Foundry fechado normalmente. Inventários SHA-256 comparados à origem antes/depois e às cópias. Hashes: sistema10ddc312a3ce5e5f3d7fa092a72a61236282c0a4b40d1954613f380d5b122761; laboratóriof1b3ba3e13f9ef0a953c312609141daa65d2942c191219b7e8488f78b9a07084. Caminhos/inventários completos: .local/f2-live-final-backup-proof.json. Instalador também preservou cópia anterior. Sem restaurar banco, outro mundo ou novo piloto.

Comparação executada em cópias descartáveis dos bancos, usando ClassicLevel3 já empacotado com Foundry, sem alterar originais ou instalar dependência: **dois Actors F1 e um Item incorporado, três registros idênticos BYTE A BYTE ao backup pré-migração0.1.2, inclusive após todos os testes e saída final; nenhum campo excluído.** Dados brutos e identidades apenas em .local, fora do Git.

Persistência: reabertura/nova sessão confirmou os8recibos anteriores. Depois de refresh/expiração, porta fechada e processo Foundry completamente encerrado (ausência de processos conferida), cópia do banco em disco confirmou **10recibos, mesma revisão da leitura nativa, recurso8, efeito+4expired/âncora7/prazo17 e contrato válido**. Prova: [JSON sem dados privados](../tests/F2-LIVE-FINAL-PERSISTENCE.json). Foundry foi reiniciado novamente e laboratório chegou ao login; última releitura pelo cliente aguarda login humano. Não confundir essa pendência com a prova em disco já executada.

## Estado final e limites

Mesmo piloto existente, IDs/UUID/pilotId e tokens somente em .local/f2-live-final-identities.json e provas locais. **BaseFOR16, PV17, Estamina8, recurso8/10, +2active, +4expired, FOR18/mod4 e10recibos.** Expiração é o resultado esperado do teste, não regressão; não ressuscitar o efeito nem criar outro piloto. Porta experimental fechada, API geral bloqueada; sem flags automáticas nos Actors F1.

Owner/Observer/sem acesso e revogação nativa por ownership exigem intervenção humana de login/configuração; roteiro [permissões](VALIDATION-F2-PERMISSIONS-MANUAL.md) preparado, sem declarar aprovação. Sintético real sem cena/token autorizado, identidade clonada persistida e outro mundo não foram criados/abertos para testar; negativos em fixtures preservados. Corridas reais inseguras não executadas. Locks/BroadcastChannel não são exclusão global, Actor.update não oferece CAS, transação distribuída ou ledger global. Flags não armazenam segredos; projeção não oculta dados já distribuídos. Sem diário externo/retry/rollback cego.

## Build e revisão independente

Instalação **0.2.0 / código278f2b6**: oito arquivos conferidos em [inventário](../tests/F2-LIVE-FINAL-BUILD.json); JS SHA-256 f2877ca83ab47943f1cdecf021714b56e1f9c25992c019206c45b218c7694bce. ZIP instalável85098bytes, SHA-25635f0242388b1c7331bd9df9961bbed294fc8394c3a3ccc54eba8df982a7844a3, distinto do archive Git. Evidência [deploy](../tests/F2-LIVE-FINAL-DEPLOY.json).

Git archive final somente versionados, gerado após commit documental, com SHA-256 em .local/f2-live-final-archive.json. Sem node_modules, bancos, backups, credenciais, PDFs, dados/identidades privados ou pasta visual. Próximos gates: concluir casos humanos pendentes/releitura, revisão independente do ChatGPT e aceite explícito de Lucas. Não declarar Fase2 definitivamente aceita nem iniciar F3.
