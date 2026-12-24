# Segurança — separar evidência real e fixture

Parecer vigente17/12/2026: [F2-CLOSURE-REPORT.md](F2-CLOSURE-REPORT.md). F2 concluída tecnicamente no escopo experimental controlado, com ressalva visual ADR-035. Aceite formal sujeito à revisão independente; sem ampliar autoridade, ocultação de flags ou garantias transacionais.

| Fronteira | Evidência desta entrega | Limite/pendência |
|---|---|---|
| GM autenticado, mundo/Actor/piloto exatos | Reabertura nativa do mesmo piloto, snapshot conferido e operações confirmadas | Somente laboratório e um GM supervisionado |
| API geral fechada | Chamada real com authorized:true retorna blocked | Não há habilitação geral |
| Replay/colisão/stale | Runtime Foundry, snapshot persistido; replayed/blocked/blocked e agregado inalterado | Não prova dedupe global ou CAS |
| Reconciliação | Recibo recente e incerto original reconciled por leitura; sem revisão/recibo novo | Sem diário externo; guardar ID em resposta incerta |
| Revogação do controlador | close público e mudança nativa de ownership fecharam controlador/inspetor; pedido antigo blocked/pilot-revoked, inclusive após retirar Owner | A/B/G aprovados reais; remover Owner não ressuscita sessão antiga |
| Owner/Observer/nenhum acesso | Cliente Player2 autenticado informou permission3/2/0; entrada pública bloqueada nos três níveis | D/E/F aprovados reais, sem simular usuário; login humano e UI automatizada |
| Outro Owner/restauração | GM bloqueado com Owner adicional; restauração exata default=None/GM Owner/Player2 Owner por escolha de Lucas | C/H/I aprovados; agregado/system SHA-256 iguais à cópia anterior,10recibos/recurso8. Nova autorização GM permanece corretamente impedida nessa configuração |
| Edição mecânica/ownership/flags/stats | Regressões pós-update e pré-commit aprovadas; exceção exata só modifiedTime próprio | Não provocar corrida real insegura |
| Retorno incerto/timeout/escrita tardia | Fixtures e regressões aprovadas; dois casos reais antigos reconciliados | Não provocar desligamento/corrupção para simular falha |
| Sintético/flag clonada | Contratos/porta em fixtures bloqueiam sujeito completo e dados estrangeiros | Sem cena/token piloto autorizado neste mundo; não criar outro Actor ou dados só para obter aprovação |
| Outro mundo | ID fixo e controles negativos em fixtures | Nenhum outro mundo aberto para testar; fora do acesso autorizado |
| F1 | Três registros originais idênticos byte a byte, inclusive após operações/saída final | Dados brutos ficam locais, sem publicação |
| Informações ocultas | Piloto demo sem segredos; projeção completa por negação padrão | Flags distribuídas não são mecanismo de sigilo |
| Concorrência | Lock local/negação detectável e janela sem CAS demonstrados em fixtures | Duas sessões independentes não têm exclusão global comprovada; não fazer corrida real |
| Visual nativo |100% real: legibilidade/foco/Tab/Enter/fechamento; fixtures anteriores preservadas |150/200%: NÃO VALIDADO — EXCEÇÃO ACEITA PELO RESPONSÁVEL, ADR-035/F8-02; última tentativa Edge indisponível na ferramenta. Não declarar aprovação ou manter como bloqueio F2 |

Não substituir testes faltantes por mudança de game.user, monkeypatch de permissões ou outro dado falsificado no cliente. A restrição GM-only do piloto não é segurança contra um editor nativo autorizado. Qualquer expansão depende de revisão independente/aceite e novas provas. Porta experimental deve permanecer fechada ao encerrar; F3 bloqueada.

Complemento17/12/2026: [resultado A–I e limites](F2-ACCEPTANCE-VALIDATION.md). Sonda própria temporária removida, cliente Player2 encerrado e zero janelas experimentais. Alterações autorizadas de ownership afetam _stats do piloto; igualdade integral comprovada para corePilot/system, sem afirmar igualdade do Actor completo.
