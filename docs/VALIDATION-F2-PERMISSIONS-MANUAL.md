# Permissões reais — roteiro e resultado

## Resultado vigente — 17/12/2026

A–I foram executados no Foundry real: login de Player2 por Lucas, configuração de propriedade pela automação. GM bloqueado com Owner adicional; mudança nativa revogou controlador/inspetor e pedido antigo; Player2 autenticado Owner3/Observer2/None0 bloqueado pela entrada pública. Retirada de Owner não reativou sessão GM antiga. [Evidências e classificação](F2-ACCEPTANCE-VALIDATION.md).

**Restauração vigente: default=None, GM Owner e Player2 Owner**, exatamente como encontrado e escolhido explicitamente por Lucas. Essa decisão substitui a sugestão histórica de restaurar somente GM abaixo. Não remover Player2 Owner ao encerrar. Para qualquer novo teste, registrar a configuração encontrada e restaurá-la exatamente; não presumir GM exclusivo como estado original.

Cliente separado não ofereceu Console utilizável; macro própria temporária e limitada à conta de teste chamou somente openCorePilotLaboratory e registrou o bloqueio. Nenhuma escrita no Actor. Macro removida, ausência revalidada após reinício; Player2 saiu, zero janelas. Agregado corePilot e system iguais à cópia validada anterior por SHA-256;10recibos/recurso8/revisão/efeitos preservados. API geral blocked/persistence-not-authorized. Não repetir esses testes ou operações confirmadas sem motivo novo.

## Roteiro histórico anterior à execução

As frases de pendência e restauração GM exclusiva abaixo registram o plano inicial; não descrevem o resultado/configuração final acima. A autenticação continua humana; mudanças de propriedade estão autorizadas para automação pela interface nativa no mesmo piloto, com restauração exata.

Somente laboratório autorizado, mesmo piloto e conta não-GM de teste existente. Sem outro mundo, Actor, conta nova, segredo ou escrita concorrente. Não enviar senhas. Esses casos não estão aprovados até haver observação real e resposta do responsável.

Condição inicial: build corrigida0.2.0, controlador fechado,10 recibos, recurso8/10, +4 expired/+2 active. ID/UUID/pilotId no recibo local .local/f2-live-final-identities.json. Guardar revisão/contagem atuais; não consumir recursos nesses testes.

## Revogação de uma sessão GM

1. Como GM, reabrir o controlador por openCorePilotLaboratory(), digitando ID do mundo e do piloto existente. Nenhuma criação nova. Abrir o inspetor de leitura.
2. No diretório Atores, abrir a configuração nativa de propriedade do piloto. O responsável concede **temporariamente Proprietário/Owner** à conta não-GM de teste e confirma a mudança. Não alterar o tipo da conta para GM nem editar dados mecânicos.
3. Esperado: controlador e inspetor fecham/inutilizam a sessão anterior. Uma nova abertura como GM deve ser bloqueada porque há outro Owner efetivo. Flags piloto, revisão e recibos não mudam por conceder ownership.
4. Remover o Owner adicional pela mesma interface nativa, restaurando exatamente default0 e somente GM Owner. A sessão antiga não volta a valer; exige nova autorização. Não repetir operações antigas para testar isso.

## Owner, Observer e sem acesso

Usar outro navegador ou perfil sob controle humano para entrar na conta de teste no **mesmo laboratório**. Autenticação feita pelo responsável. Manter somente um GM ativo; não executar operações em paralelo. Ausência de cena/token real não deve ser resolvida criando dados sem necessidade.

Para cada nível de ownership do piloto — Owner, Observer e nenhum — o GM ajusta a propriedade pela interface nativa e o responsável confirma a atualização do cliente não-GM. No console dessa conta, executar somente a abertura do controlador:

```js
await (await import("/systems/dnd-concept/scripts/dnd-concept.js")).openCorePilotLaboratory();
```

Esperado nos três níveis: operação bloqueada por exigir GM; nenhuma criação, diálogo de autoridade concedida, recibo ou alteração de recurso. O acesso nativo do Owner a flags não é sigilo de dados; a restrição do piloto é funcional. Observer/sem acesso não recebem autoridade por abrir a interface. Não modificar game.user nem falsificar permissões no console: isso seria simulação, não teste real.

Ao terminar, sair da conta de teste, restaurar propriedade exclusiva do GM e fechar qualquer controlador/inspetor aberto. Recontar recibos e recurso: devem continuar iguais ao início do grupo. Não usar restauração de backup para desfazer permissões.

Retornar somente: resultado de Owner, Observer, sem acesso, revogação, restauração, contagem de recibos/recurso antes/depois e qualquer mensagem de erro. Não enviar senha, dados completos ou capturas de outros mundos. A evidência será marcada como manual informada por Lucas, separada da automação observada.
