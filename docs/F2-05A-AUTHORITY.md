# ADR-030 — Autoridade e fronteira de persistência do Concept Core

Data: 16/12/2026. Estado: corte conservador implementável; integração real pendente.
Autorização consolidada permite código, simulações e investigação somente leitura.
Não autoriza schema, flags, armazenamento real de recibos, instalação ou campanhas.

## Evidência conferida

- `FOUNDRY_APP_PATH/package.json`, release: generation 14, build 371, stable.
- Implementação local de APIs públicas em `common/abstract/document.mjs`:
  `testUserPermission` (415), `canUserModify` (443), `update` (769). A consulta nativa
  de permissões considera usuário/ownership; update delega à atualização de Documents
  e pode retornar undefined. Ausência de retorno não é confirmação de gravação.
- `client/documents/actor.mjs:138`: `isToken` distingue Actor sintético de documento
  completo. O alvo sintético não pode ser substituído silenciosamente pelo Actor base.
  Referência pública: [Actor V14](https://foundryvtt.com/api/v14/classes/foundry.documents.Actor.html#isToken).
- [canUserModify](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html#canUserModify)
  e [testUserPermission](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html#testUserPermission)
  são verificações nativas necessárias, mas não prova de custo mecânico fornecido pelo
  jogador, serialização de operações ou compare-and-swap entre clientes.
- [preUpdateDocument](https://foundryvtt.com/api/v14/functions/hookEvents.preUpdateDocument.html)
  é executado somente pelo cliente que inicia a requisição. Não usar esse hook como
  autenticação, árbitro universal ou validação de servidor do Concept Core.
- [Document.update](https://foundryvtt.com/api/v14/classes/foundry.abstract.Document.html#update)
  fornece promessa de documento/undefined; não foi identificada garantia pública de
  CAS, transação distribuída ou ledger idempotente para a operação proposta.
- [ApplicationV2](https://foundryvtt.com/api/v14/classes/foundry.applications.api.ApplicationV2.html)
  permite aplicação nativa de leitura. Hooks de render documentados não representam
  autorização de dados; projetar antes de renderizar.

Nenhum mundo foi aberto/lido/modificado nesta investigação. Não houve teste de
servidor, socket, contas múltiplas, revogação real ou persistência após reinício.
Leitura de código/documentação não equivale a teste multiplayer.

## Decisão do corte

1. O motor só recebe snapshots explícitos. Nunca aceita userId, custo, resultado ou
   permissões de conteúdo como autoridade. Intenção, plano, execução e recibo separados.
2. F2-03D será um adaptador **simulado**, sem Document.update, hooks mutantes ou socket.
   Porta real fechada até aprovação específica de persistência e prova de autoridade.
   GM não será proxy automático; ausência de GM não concede direitos.
3. Simulação recebe porta de confiança injetada por código do host (não conteúdo):
   identidade da sessão, permissão atual, revisão, recurso e confirmação. Revalidar
   depois de toda espera. Isso prova comportamento do cliente simulado, não segurança
   do servidor. Deduplicação somente na sessão; resultado incerto bloqueia retry.
4. Commit limitado a uma etapa em um sujeito demo; alvos sintéticos e múltiplos
   sujeitos ficam bloqueados. Sem flags, schema ou armazenamento real novo.
5. Explicação é interna. Projeção exige classificação explícita completa; ausência,
   segredo ou risco de inferência bloqueia todo o resultado dependente, sem contagem
   de fontes ocultas. Não transmitir snapshot bruto nem usar CSS para sigilo.
6. Interface nativa inicial somente leitura de fixtures demo classificadas. Uso de
   dados reais depende de validação de audiência; para o corte conservador, limitar
   eventual leitura F1 ao GM local explícito, sem rede e sem fontes GM-only novas.
   Owner/Observer serão verificados em simulação e terão aceite real pendente.
7. Hooks públicos podem invalidar janela/revisão; não executam mutação. Identidade
   autenticada em futura integração virá de `game.user` nativo, nunca do payload.
   Toda espera exige nova checagem; callback revogado não volta a valer.

## Autorizações e provas ainda necessárias

- Decidir representação persistida de efeitos/recibos e revisão; nenhuma proposta
  implanta mudança de schema automaticamente.
- Aprovar versão, backup/instalação e laboratório para testes reais com GM/Owner/
  Observer/sem autorização, Actor vinculado e sintético, conflitos e desconexão.
- Conferir distribuição real de documentos por conta. Ocultar HTML não remove
  dados já recebidos pelo cliente; segredo em documento de jogador não é seguro.
- Definir recuperação durável; reinício nunca reenvia operação automaticamente.

Enquanto isso, F2-03D/aceite real de F2-05C permanecem pendentes. O corte simulado e
o inspetor restrito podem ser implementados e testados sem acessar campanhas.
