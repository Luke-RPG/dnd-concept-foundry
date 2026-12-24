# Fluxo de combate — contrato proposto

## Máquina de estados

```text
requested -> validating -> awaitingChoices -> rolling -> resolvingDefense
          -> awaitingReaction -> resolvingDamage -> reviewing -> committing
          -> committed / canceled / failed / needsReconciliation
```

Nem toda operação passa por todos os estados. Estados de espera persistem quando necessário; decisões de alvos/reação/rolagem só por usuário autorizado. O fluxo pode ser retomado sem repetir rolagem ou custo. Se mudança relevante em snapshot, pedir recálculo/revisão; não rolar novamente silenciosamente. Chat e token refletem estado, não são fonte de verdade.

## Ataque de referência

1. Resolver Actor/token real da origem, alvos e atividade. Validar posse, regras, alcance/proficiência, ações e recursos. Distinguir token vinculado de sintético e múltiplos alvos.
2. Reservar custos de forma lógica (não gastar duas vezes); registrar `operationId` e revisão. Se não houver alvo, permitir rolagem independente sem dano aplicado.
3. Abrir opções previstas por regras (ex.: gasto de Estamina, postura, vantagem/desvantagem quando pertinente), validar pelo motor. Definir visibilidade de rolagem e dos resultados.
4. Calcular ataque contextual; rolar pela API Foundry, capturar dados naturais e bônus com origem. Resolver CA normal/toque ou defesa prevista; não tratar natural 1/20 universalmente sem fonte específica.
5. Determinar acerto, brutal, ameaça/confirmado crítico segundo livro, com reações/alterações condicionais em janelas apropriadas. Testes de confirmação devem ser separados quando aplicáveis.
6. Gerar componentes de dano base/adicional com tipo, tags, política de crítico/brutal, origem. Dado brutal puro e multiplicação crítica não são a mesma operação.
7. Resolver resistência, imunidade, redução, dano maciço, substituições, PV temporário, cura e condições. **Ordem final pendente de auditoria dos livros;** não codificar uma sequência definitiva por analogia com outros RPGs.
8. Prévia de alterações; em desenvolvimento, revisão GM nos casos ainda não validados. Após validação, execução automática das operações suportadas, mantendo decisões obrigatórias. Não introduzir três modos globais como requisito.
9. Commit autorizado revalida revisões e permissões. Registrar custo e alterações em cada documento; se parcial, recuperar ou compensar com segurança. Emitir mensagem pública filtrada e detalhe GM. Atualizar tokens, fichas e histórico.

## Casos especiais
- Ataque total: controlar ordem, custo e escolha de alvos; reações podem interromper. Uma sequência não equivale a multiplicar um dano.
- Área: templates e posições são candidatos; validar alcance, altura/cobertura/geometria quando regras confirmadas. Mestre pode corrigir alvos quando cenário não oferece dados suficientes. Um resultado de área pode ter testes individuais.
- Agarrar/derrubar: testes resistidos; estado vincula agressor e alvo, expira por eventos previstos. Auditar regras de tamanho, manutenção e libertação, não usar manobras de PF2e como equivalentes.
- Ataque de oportunidade: observar movimento/ação, identificar elegibilidade e pedir escolha quando aplicável; tratar caminhos não representados no mapa com decisão manual.
- Dano sem ataque, cura, efeito, uso de objeto e conjuração: reutilizam o workflow com atividades próprias. Dano tipado deve carregar componentes e origem até mitigação.
- Tempo fora de combate: encaminhado ao relógio; não converter automaticamente em rodadas se a relação não estiver estabelecida.

## Registro / desfazer
Guardar IDs, revisões, versões de regras, valores antes/depois, custos, efeitos, origem e lista de etapas concluídas. Undo é uma nova operação compensatória com permissão GM; só se o estado atual for compatível com a alteração original. Se outra ação mudou PV/carga/efeito, mostrar conflito; evitar restaurar snapshot inteiro sobre progresso posterior. Não apagar histórico. Retomada após desconexão deve checar etapas já aplicadas.

## Critérios de aceite do primeiro combate
Dois atores de teste; escolher alvo real; arma simples; bônus explicados; uma rolagem registrada; comparar CA; dano efetivo validado em caso conhecido; alteração de PV exatamente uma vez; custo consistente; rejeição de usuário sem permissão; sem alvo = nenhum PV alterado; falha ou cancelamento não altera estado indevidamente; GM consegue desfazer operação isolada. Antes de declarar brutal/crítico e mitigação completos, casos oficiais precisam passar.
