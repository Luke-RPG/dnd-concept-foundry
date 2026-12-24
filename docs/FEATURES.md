# Seis melhorias aprovadas — especificações

| ID | Recurso | Entrega mínima | Critérios de aceite |
|---|---|---|---|
| UX-01 | Inspetor de cálculos | Clicar estatística e ver origem, categoria, expressão, aplicados, suprimidos e razão | soma reproduz resultado; contextualiza origem/alvo; não revela dado oculto |
| UX-02 | Histórico | Lista de operações de combate/recursos/efeitos, GM pode reverter alterações isoladas | dupla aplicação rejeitada; desfazer gera registro; conflitos posteriores bloqueiam undo cego |
| UX-03 | Relógio | Tempo de campanha e turnos, avanço autorizado, agenda de expiração e descanso | 1h de sintonia conforme regra; eventos não repetem em reabertura; pausas e salto com revisão |
| UX-04 | Enciclopédia | Busca, filtros, fonte, links em ficha e chat | regra encontrada por nome e tag; fonte/revisão visível; acesso conforme permissões |
| UX-05 | Informações ocultas | Item não identificado, descrição pública separada, segredos de criaturas, GM-only | verificar via sessão jogador e dados transmitidos, não apenas UI; revelar é ação autorizada e auditada |
| UX-06 | Simulador | Probabilidade de resultado e dano médio com entradas validadas, simulação isolada | mesma seed/config resulta no mesmo output; comparar caso analítico; não modifica ficha; registra hipóteses e regra/revisão |

## Inspetor e histórico são infraestrutura, não decoração
O motor retorna detalhes por construção. Se não registrar origem dos modificadores na Fase 2, o inspetor exigirá reescrever o motor. Histórico mínimo deve entrar na primeira mutação entre fichas. Rollback verifica revisão e conflitos, não é Ctrl+Z universal.

## Relógio
Usar fonte de tempo única do mundo, distinguir duração em turnos/rodadas de duração absoluta. Avanço por GM com preview de eventos, deduplicação e persistência. Recuar relógio não ressuscita automaticamente efeitos expirados; desfazer precisa de operação explícita. Sintonização, descansos, fome/sede e exaustão dependem das regras verificadas, não tempo real do computador. Manter uma fila de prazos, processar efeitos de forma determinística. Usar API pública Foundry após spike de versão.

## Enciclopédia
Indexar por ID, nome, alias, categoria, tags, revisão e fonte. Renderizar apenas texto/dados autorizados. Links devem abrir a revisão correta. A biblioteca não deve misturar homebrew com regra do livro sem sinalização. Não exige IA em tempo de jogo.

## Informações ocultas
Um item em ficha de jogador não pode conter a descrição secreta acessível pela API/documento do jogador. Separar representação pública de dados em documentos GM-only e buscar somente quando permitido. Validar ownership e retorno de sockets/chat. Sem GM, operações que dependem de informação secreta ficam pendentes. Testar com contas de player reais, não apenas GM em modo visual.

## Simulador
Reutilizar funções puras de check/dano sem commits. Para uma rolagem simples, enumerar 20 (ou 400 combinações de dois d20), quando possível; para combinações complexas usar Monte Carlo com gerador injetado, seed e número de amostras. Relatar médias, probabilidades, desvio/intervalo de incerteza amostral se estimativa, custos e premissas. Não confundir dano esperado por acerto com dano por ataque. Defesas, crítico/brutal e resistência precisam usar regras validadas; não simular o que ainda não é suportado. Não é auto-balanceador de regras, é ferramenta de análise.
