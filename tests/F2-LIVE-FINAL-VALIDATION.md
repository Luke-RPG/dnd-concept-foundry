# F2-LIVE-FINAL — evidência da correção e dos fluxos reais

## Encerramento vigente — 17/12/2026

**F2 — IMPLEMENTAÇÃO E VALIDAÇÃO TÉCNICA CONCLUÍDAS, COM RESSALVA DOCUMENTADA DE ZOOM.** [Relatório único](../docs/F2-CLOSURE-REPORT.md), ADR-035. Última tentativa Edge bloqueada por ferramenta;150/200% reais **NÃO VALIDADOS — EXCEÇÃO ACEITA PELO RESPONSÁVEL** e transferidos a F8-02, sem aprovação fictícia nem bloqueio remanescente. Formalização sujeita à revisão independente do novo pacote pelo ChatGPT. Instalação8hashes e estado seguro conferidos, sem nova bateria/código. F3 não iniciada; transição para Claude planejada antes de sua implementação.

## Complemento histórico — checkpoint74feafd, antes da dispensa

[Casos A–I, visual e classificação de aceite](../docs/F2-ACCEPTANCE-VALIDATION.md). A–I aprovados reais: concessão/revogação nativa, GM com outro Owner bloqueado, Player2 autenticado Owner3/Observer2/None0 bloqueado, sessão anterior revogada após retirada do Owner, restauração exata e integridade. Login humano; permissões automatizadas. Macro temporária removida e cliente Player2 encerrado.

Após nova sessão, leitura GM confirmou mesmo piloto/revisão/10recibos/recurso8/+2active/+4expired/âncora7/prazo17. SHA-256 dos objetos completos corePilot e system iguais à cópia anterior validada. Restaurado default=None/GM Owner/Player2 Owner, escolha de Lucas. Zero janelas, API geral blocked/persistence-not-authorized e escala1,0. Visual100% real aprovado; **150/200% reais bloqueados por ferramenta**. Sem código ou nova execução das suítes573 Node/typecheck/build/UI125/inspetor12/installer12; evidências anteriores preservadas. Não houve repetição mecânica. F2 sem aceite técnico integral/definitivo; F3 não iniciada.

## Evidência histórica da correção — 16/12/2026

Pendências de login/permissões registradas abaixo correspondem ao checkpoint histórico e foram superadas no complemento acima. Provas anteriores de persistência e preservação F1 continuam preservadas; fixtures continuam separadas das provas reais.

Baseline9d76b71/569 Node. Correção278f2b6, implantaçãoff58a20, retomada segurac2d2388. Instalação0.2.0/Foundry14.371. Sem outro piloto, migração própria ou F3.

## Automatizado executado

`npm run check`: **573/573 Node**, zero falhas/skips/cancelamentos, typecheck, build e installer12 aprovados. `test:ui`:125; `test:core-ui`:12. Quatro regressões LIVE01 novas;569 anteriores preservados. Fixture da porta agora reproduz alteração de modifiedTime em cada update. Python real indisponível; check-kit não executado. Logs locais live-final-*.log. Não houve nova alteração de código após essa suíte.

## LIVE-ISSUE-01

Causa: comparação integral de toObject incluía _stats.modifiedTime, campo administrado pelo servidor. Corrigido somente após update próprio; comparação pré-commit permanece integral. Exceção exata e validada, sem ignorar _stats inteiro, flags, ownership, identidade ou sistema. Mesmo comparador compartilhado nas duas fronteiras pós-escrita. Negativos de mecânica, ownership, flags, demais stats e timestamp externo pré-commit continuam bloqueados. Nada mudou em schemas, persistência, matemática ou autorização.

**Revalidação real aprovada:** desativar+4 retornou committed, FOR18/mod4; reativar retornou committed, FOR20/mod5. Um recibo por operação, sem falso needsReview. Não houve retry. Operações incertas originais anteriores à correção foram reconciliadas novamente por leitura sem novo recibo/revisão.

## Matriz observada no Foundry real

| Caso | Resultado observado |
|---|---|
| Identidade/retomada | Mesmo Actor/pilotId;8 recibos anteriores conferidos individualmente após interrupção, recurso8, ambas fontes ativas, âncora ainda0; nenhum reenvio |
| Callback interrompido | Nova janela não continha diálogo/controlador antigo; descartado e criado plano novo após releitura, sem confirmar callback antigo |
| No-op | enable já ativo→noop, sem débito/gravação/recibo |
| Cancelamento | Consumo planejado6 cancelado→saldo8/cancelled |
| Consumo/recuperação | 8→6→8→10, committed; excedente rejeitado resource-bounds sem clamp; consumo10→8 |
| Refresh equivalente | start0→7/deadline17, mesmo effectId/valor4/contribuição, revisões novas, committed, FOR20/5 e recurso8 |
| Expiração planejada | Ocorrência demo17 explícita, somente +4 expired, committed; FOR18/4, +2 aplicado; nenhum relógio/turno real |
| Inspetor | Fontes+4 aplicado/+2 suprimido e referência/IDs conferidos; detalhe alternou por Enter com foco visível |
| Invalidação | Update de expiração removeu resultado antigo e exibiu aviso de leitura invalidada; atualização explícita→18/4, +2 aplicado/+4 inativo |
| Replay | Serviço nativo retornou replayed para ID/intenção confirmados, sem callback de escrita e sem alteração do agregado |
| Colisão/stale | Intenção diferente para mesmoID e revisão antiga de efeito→blocked antes de confirmação, sem escrita |
| Reconciliação | Recibo recente e recibo incerto original→reconciled, agregado inteiro idêntico antes/depois |
| Porta geral | executeRealCoreOperation continua blocked, inclusive authorized:true |
| Desativação | Fechamento público do controlador bloqueou callback antigo; todos os inspetores/controle fechados após animação; agregado inalterado |
| F1 atual do piloto | Base16, PV17 e Estamina8 preservados; recurso demo8/10; nenhum Item/ActiveEffect nativo duplicado |

Replay/colisão/stale/reconciliação foram diagnósticos do próprio serviço no runtime Foundry com snapshot persistido e callback que lança erro se houver pedido de confirmar escrita. São fronteiras reais do cliente, **não** teste de corrida no servidor/CAS. Não provocar falha destrutiva nem gravação concorrente.

## Preservação integral F1

Cópias descartáveis dos bancos dos backups pré-migração0.1.2 e atualizado0.2.0, abertas por ClassicLevel3 já empacotado com Foundry. **Três registros existentes: dois Actors F1 e um Item incorporado, valores idênticos byte a byte, sem excluir _stats ou qualquer outro campo.** Backups originais não foram abertos para escrita; nenhuma dependência instalada. Evidência com hashes das chaves e resultado em .local/f2-f1-preservation-proof.json, dados somente fora do Git. Dez verificações F1 manuais anteriores foram informadas por Lucas no ticket; distinguir esse relato da comparação executada nesta entrega.

## Estado e limites deste checkpoint

Dez recibos, recurso8/10, +2 active e +4 expired (valor4, âncora7/deadline17); FOR18/mod4 é resultado esperado da expiração, não regressão. Identidades, tokens e provas brutas locais em f2-live-final-resume-state/native-checks/gate-closed.json; não publicar dados de mundo no Git. Porta experimental desativada. Após novo encerramento controlado e ausência de processos, a cópia em disco confirmou10recibos, mesma revisão, recurso8 e contrato válido; três registros F1 permaneceram idênticos byte a byte. Foundry reiniciado no laboratório está no login, aguardando responsável para releitura pelo cliente. Testes com conta não-GM/ownership, sintético real, outro mundo e zoom nativo200% ainda dependem do roteiro/condições disponíveis; não marcar fixtures como prova nativa. CAS/autoridade distribuída continuam limitações.
