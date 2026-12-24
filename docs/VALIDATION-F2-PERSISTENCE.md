# Laboratório piloto — roteiro, não executado

Autorização posterior: tickets/F2-RELEASE-LIVE.md. Restrito ao laboratório autorizado, GM supervisionado e Actor novo, nunca campanha. F2 sem aceite, F3 bloqueada.

1. Revisar código/limitações e passar suíte completa; aprovar candidata0.2.0 sem dependências novas.
2. Foundry fechado normalmente; confirmar IDs/caminhos de sistema e laboratório. Backup integral de ambos para pasta nova, inventários SHA-256 iguais entre origem/cópia, sem links/junctions ou banco aberto. Se divergirem, bloquear instalação.
3. Instalador validado, somente sistema autorizado. Conferir manifesto e hashes de cada arquivo instalado. Retorno: fechar Foundry, preservar alterações posteriores, restaurar sistema0.1.2 a partir da cópia verificada; nunca restaurar mundo automaticamente.
4. Abrir somente laboratório, autenticar GM sem compartilhar senha. Confirmar ID do mundo. Criar Actor character exclusivo do GM e registrar UUID/pilotId/revisões. Nenhum Item/ActiveEffect nativo nem segredo. Não converter Actor existente.
5. Ativação explícita nativa e restrita a mundo/Actor/piloto/GM/sessão. Testar Owner/Observer/sem acesso, sintético, flag clonada e outro mundo/Actor; todos bloqueados. Duas abas/GM: bloquear concorrência detectada, não realizar corrida real insegura.
6. Comparar FOR16 +4/+2:20/5, supressão do2; disable4:18/4; enable4:20/5. Refresh mesmoID/valor com nova revisão/âncora; stale bloqueado; expiração só manual planejada. Bases, PV17 e Estamina8 preservados.
7. Recurso8/10: cancelar mantém8; confirmar custo2 dá6, recuperar dá8 e overflow rejeita sem clamp. Recibo consistente. Replay mesmoID não debita; intenção diferente rejeitada; no-op sem custo/gravação/recibo.
8. Validar flags/F1 antes/depois do update, arrays sem resíduo, releitura do documento. Fechar/reabrir ficha, recarregar cliente, reiniciar Foundry normalmente e reler recibos/recursos sem reenvio. Registrar observado e esperado separadamente.
9. Revogar antes/durante/depois de espera: callbacks morrem; restauração não retoma. Edição externa bloqueia. Falha de resposta é needsReview; guardar ID, reconciliar por leitura autorizada sem retry/rollback. Não provocar corrupção/desligamento forçado. Falhas destrutivas só simuladas.
10. Inspetor somente leitura: fontes/supressões/inativos/revisão/proveniência, teclado/foco/zoom200%, invalidação externa/revogação. Não salvar rascunhos. Comparar regressões F1 e ausência de flags em Actors comuns.
11. Desabilitar porta experimental ao terminar; preservar piloto e recibos. Falha de autoridade bloqueia ampliação. Relatório distingue fixture/simulação/nativo/não executado; revisão independente e aceite de Lucas continuam necessários.

## Entrada do controlador após abertura/autenticação autorizadas

No laboratório e como GM, abrir o console de desenvolvimento do Foundry (F12), executar somente a chamada abaixo e usar o diálogo nativo. Não há autoridade em argumentos; o host confere usuário/mundo/Actor/ownership/sessão. Deixar ID Actor vazio cria fixture nova confirmada; para reabrir, informar ID real registrado. Nunca alterar world.systemVersion para evitar o aviso.

```js
const { openCorePilotLaboratory } = await import("/systems/dnd-concept/scripts/dnd-concept.js");
await openCorePilotLaboratory();
```

O controlador mostra UUID, pilotId, revisão e recurso. Registrar IDs de operações incertas; reconciliar por leitura, inclusive após reinício. Fechar pelo botão Desabilitar porta e fechar ao terminar. A ficha F1 comum não coleta efeitos piloto automaticamente; conferir FOR no controlador/inspetor dedicado, não declarar integração de rolagens F1 inexistente.
