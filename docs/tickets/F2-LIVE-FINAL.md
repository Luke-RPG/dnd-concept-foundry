# D&D Concept — F2-LIVE-FINAL

Retomar o desenvolvimento a partir do checkpoint 9d76b71 e da versão 0.2.0 instalada.

Lucas autoriza a continuidade da validação real, correções necessárias e finalização técnica da Fase 2, respeitando as restrições anteriores.

A cota disponível do Codex é limitada. Priorizar execução objetiva, reutilização de testes e leitura apenas dos arquivos pertinentes. Não repetir tarefas já concluídas.

## 1. Evidências manuais já obtidas

Ambiente confirmado:

- Foundry 14.371.
- Sistema dnd-concept 0.2.0.
- Mundo dandd-concept-laboratorio.
- GM autorizado, uma sessão ativa.
- Migração nativa já realizada.
- Dois Actors F1 preservados quanto à presença e funcionalidade básica.
- Dez verificações manuais de compatibilidade F1 aprovadas.
- Ausência de flags corePilot automáticas nos Actors anteriores.

Piloto existente:

- Actor ID: <Actor piloto existente; ID no recibo local>
- UUID: Actor.<Actor piloto existente; ID no recibo local>
- Pilot ID: <pilotId no recibo local>

Não criar outro piloto sem necessidade técnica comprovada e autorização.

Estado mais recente observado:

- Revisão: <revisão informada no recibo local>
- FOR base 16.
- FOR efetiva 20.
- Modificador +5.
- PV atuais 17.
- Estamina atual 8.
- Recurso demo 8/10.
- Efeitos +2 e +4 ativos, com +2 suprimido.
- Dois recibos committed.
- Última operação reconciled.

Confirmar estado real antes de prosseguir.

Testes manuais aprovados:

- Criação e reabertura do piloto.
- Supressão do aprimoramento +2 pelo +4.
- Proveniência e referências no inspetor.
- Desativação do +4: FOR18/mod+4.
- Reativação do +4: FOR20/mod+5.
- Invalidação e atualização explícita do inspetor.
- Reconciliação sem novo recibo ou revisão.

A preservação integral dos documentos F1 anteriores à migração ainda precisa ser comparada com evidências disponíveis.

## 2. Corrigir LIVE-ISSUE-01

Defeito reproduzido em duas operações reais:

needsReview — Campos externos ao piloto mudaram; revisar sem retry.

A comparação recursiva de actor.toObject() imediatamente antes e depois da reativação demonstrou exatamente cinco alterações:

1. flags.dnd-concept.corePilot.revision
2. flags.dnd-concept.corePilot.effects.1.state
3. flags.dnd-concept.corePilot.effects.1.revision
4. flags.dnd-concept.corePilot.receipts.1
5. _stats.modifiedTime

A única alteração externa foi:

- Campo: _stats.modifiedTime
- Antes: 1797462534223
- Depois: 1797462703780

Nenhum campo mecânico externo mudou.

A operação persistiu corretamente, com recibo committed, e foi reconciliada sem repetição.

Investigar o comparador de integridade do adaptador Foundry e confirmar a causa raiz.

Corrigir de maneira estritamente localizada o tratamento de metadados administrativos alterados pelo próprio Foundry.

Não ignorar indiscriminadamente _stats, flags ou campos externos.

Preservar a detecção de alterações mecânicas, permissões, propriedade, identidade e demais alterações externas relevantes.

Criar testes de regressão que comprovem:

- Atualização esperada de modifiedTime não gera needsReview indevido.
- Alteração mecânica externa continua detectada.
- Alteração de propriedade continua detectada.
- Alteração de flags externas continua detectada.
- Reconciliação e proteção contra repetição permanecem funcionais.

Registrar também a ocorrência inicial de bloqueio na abertura do laboratório, cuja causa ainda não foi identificada. Investigar somente se houver evidências reproduzíveis.

## 3. Concluir a validação real

Retomar docs/VALIDATION-F2-PERSISTENCE.md e os tickets pertinentes.

Executar todos os cenários restantes:

A. Renovação de âncora, identidade, revisões e expiração planejada.

B. Consumo e recuperação do recurso demonstrativo, limites, recibos, no-op e prevenção de replay.

C. Persistência após fechamento, recarga e reinício completo do Foundry.

D. Inspetor: proveniência, estados, invalidação, atualização, acessibilidade e regressões visuais.

E. Autoridade: GM, proprietário, observador, usuário sem permissão, revogação, Actors não autorizados, tokens sintéticos, identidade incompatível e outros mundos.

F. Reconciliação de operações incertas, conflitos e ausência de repetição cega.

G. Compatibilidade F1 e preservação de documentos.

Não substituir testes reais por fixtures sem declarar explicitamente a diferença.

Não realizar concorrência real insegura. Preservar as limitações documentadas de CAS e autoridade distribuída.

Solicitar intervenção de Lucas somente quando tecnicamente necessária, agrupando testes manuais sempre que seguro.

## 4. Correções e instalação

Corrigir defeitos confirmados dentro do escopo F2.

Preservar os 569 testes Node anteriores e as suítes de interface e instalação.

Executar typecheck, build, testes Node, UI, inspector, installer e validações disponíveis.

Se for necessária nova instalação:

- Registrar checkpoint.
- Criar e verificar backups atualizados do sistema e laboratório.
- Preservar o piloto existente e seus recibos.
- Solicitar fechamento normal do Foundry quando necessário.
- Não modificar outros mundos.
- Não executar migração geral ou restauração automática.
- Registrar versão e hashes.
- Revalidar o defeito no Foundry real.

A API geral de operações reais permanece bloqueada.

## 5. Encerramento técnico

Desabilitar a porta experimental ao final.

Atualizar STATUS.md, CHANGELOG.md, DECISIONS.md e relatórios de validação.

Preparar F2-FINAL-REPORT.md com:

- Evidências manuais e automatizadas.
- Correções implementadas.
- Testes reais executados.
- Testes pendentes ou bloqueados.
- Limitações arquiteturais remanescentes.
- Resultado da validação de LIVE-ISSUE-01.
- Estado final do piloto.
- Commits e hashes.

Criar Git archive final para auditoria independente pelo ChatGPT.

Não iniciar F3, não realizar push e não declarar aceite definitivo sem aprovação de Lucas e revisão independente.

Caso a cota se aproxime do limite, concluir a tarefa corrente, registrar checkpoint seguro e indicar exatamente de onde retomar.

Prossiga.
## Resultado registrado da execução

LIVE-ISSUE-01 corrigida278f2b6, implantadaff58a20 e revalidada realmente em disable/enable committed.573 Node/suites preservados, F1 byte a byte confirmado antes e depois dos testes. Retomadac2d2388 não repetiu confirmados; oito recibos relidos, novo refresh7/expiração17 produziram dez. Portas fechadas, callbacks bloqueados, persistência em disco após encerramento completo validada. Fonte de resultados: tests/F2-LIVE-FINAL-VALIDATION.md, matriz de segurança e docs/F2-FINAL-REPORT.md. Login humano para última releitura e casos de outras contas/condições indisponíveis permanecem pendentes explícitos. F2 sem aceite definitivo, sem F3.
