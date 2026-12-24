# Limitações do piloto Concept Core

- Piloto experimental, somente GM autenticado, mundo laboratório autorizado e Actor novo/exclusivo, sem segredos. Não é mecanismo geral de campanha nem autoridade mecânica de servidor.
- Permissões nativas limitam edição; GM/cliente autorizado ainda pode editar Documents diretamente. Projeção de UI não oculta flags já distribuídas. Não armazenar informação privada.
- Lock local e BroadcastChannel só bloqueiam concorrência detectável no runtime/origem. Não provam sessão única entre navegadores/dispositivos. Outro GM/Owner efetivo bloqueia; mesmo GM em duas sessões ainda exige supervisão humana. Não executar escrita concorrente real sem garantia suficiente.
- Actor.update é incremental; não oferece CAS, dedupe global, transação distribuída ou undo. Forma fechada e arrays completos evitam resíduos previstos; semântica de transporte/banco ainda requer prova real.
- Recibos confirmados só após ack +releitura. Error/undefined/timeout/divergência/revogação pós-tentativa exigem needsReview. Não retry/rollback. Conclusão tardia pode ter gravado; leitura autorizada do recibo é prova separada. Após reinício não há diário externo; operador retém ID e reconcilia sem recriar intenção.
- Ledger256/bytes262144/nós24000 bloqueiam sem evicção. No-op sem custo, mudança ou recibo durável; IDs emitidos não reutilizados. Revisões de agregado/instância distintas.
- Dados simples JSON com descritores inspecionados; não é sandbox para Proxy/código hostil no mesmo cliente. Sem eval/new Function ou AST importada. Catálogo demo v1 fechado.
- Porta geral executeRealCoreOperation sempre bloqueada. Porta de laboratório fica inativa até diálogo explícito e morre no fechamento/revogação. Nenhum listener mutante/GM proxy/socket/migração. F3 não autorizada.
