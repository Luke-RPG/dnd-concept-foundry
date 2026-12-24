# F2-PERSISTENCE — evidência de código/fixtures

16/12/2026. Baseline773feef/518 Node. Não é aceite real de persistência.

| Lote | Código e critérios exercitados | Testes novos |
|---|---|---:|
| P-A | Round-trip imutável, ausência/versões/catálogo, sujeito/origem/alvo, duplicatas, limites/bytes, getters/ciclos, intenções | 8 |
| P-B | GM/identidade completa, Owner/Observer/sem acesso, concorrência detectada, revogação, payload único/porta geral bloqueada | 6 |
| P-C | Confirmação/cancelamento, replay/reabertura, colisão, edição externa, revogação antes/durante/depois, ack incerto, duas portas locais, refresh/stale/expiração, no-op, recuperação/ledger/tokens | 16 |
| P-D | FOR20/5, supressão, disable18/4, reativação, refresh/expiração, check/explicação, F1 intacta, projeção default deny | 5 |
| P-E | DataModel público14.371 em memória: payload pontuado, flags/F1, arrays/removal, ausência/inicialização/refresh | 2 |

Executados: npm test **555/555**, zero falhas/skips/cancelamentos; npm run typecheck e build aprovados (0.1.2, oito arquivos). npm run test:ui **125**, test:core-ui **12**, test:installer **12** fixtures aprovados. Nenhum teste anterior removido/enfraquecido. Logs completos locais ignorados em .local/persistence-*.log.

Ambiente: Node22.22.3, npm10.9.8, TypeScript7.0.2, Vite8.4.3, Windows, Edge headless e PowerShell5.1. Python real indisponível; check-kit não executado, sem adaptar ferramentas ou instalar dependências.

APIs locais somente leitura: Document.update (common/abstract/document.mjs:769) delega ao banco e pode retornar undefined; canUserModify:443; Actor.isToken:138. DatabaseUpdateOperation recursive/diff (abstract/_types.mjs:145–148). A fixture usa DataModel.updateSource **somente para semântica local**, jamais como confirmação de banco. Opções são copiadas porque o Foundry as modifica. Caminho único com forma fechada completa e recursive:true substitui arrays sem apagar outras flags; prova de transporte/merge no servidor é futura. Sem CAS presumido.

Medição reproduzível: `node tests/benchmark-persistence.mjs`, cinco warmups/20 amostras. [JSON](F2-PERSISTENCE-PERFORMANCE.json): 256 efeitos=213379 bytes; 256 recibos=116004 bytes; limite262144. Medianas validação76.903/18.714ms, planejamento256efeitos151.438ms. Limites simultâneos também sujeitos a bytes/nós; sem meta de latência ou recomputação global aprovada.

Limitações: locks/deduplicação locais não são exclusão global; nenhuma escrita nativa, reinício real, distribuição de flags, contas multiplayer ou CAS comprovados. Dados de flag são distribuíveis, portanto nenhum segredo. Ledger limitado bloqueia sem evicção. Sem diário externo, ID de operação incerta precisa ser retido pelo operador; não há retry/rollback automático. No-op não grava nem produz recibo durável. Roteiro em docs/VALIDATION-F2-PERSISTENCE.md. Instalação0.1.2 neste checkpoint; candidata/backup/deploy seguem autorização posterior.
