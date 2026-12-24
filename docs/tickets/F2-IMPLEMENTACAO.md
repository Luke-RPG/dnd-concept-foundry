# Concept Core — plano de execução consolidado F2

Estado de execução — 16/12/2026: Concept Core puro/simulado implementado em lotes sequenciais, A/B preservadas. F2-05C preparada; mutação/persistência/contas reais e aceite pendentes. 463 Node e verificações locais aprovados; Python/check-kit indisponível. Instalação 0.1.2 original intacta. Proposta 0.2.0 depende de aprovação. Ver STATUS.md, tests/F2-VALIDATION.md (224 vetores/commits) e docs/VALIDATION-F2-MANUAL.md.

A autorização consolidada de Lucas permite avançar tecnicamente entre subtickets; substitui as paradas históricas deste plano. Não autoriza armazenamento, instalação, acesso a campanhas ou F3. A sequência/gates abaixo foi executada somente dentro dessas portas.

## Ordem recomendada e portas

| Lote | Tickets e entregável | Gate |
|---|---|---|
| 1 | F2-01A/B: contratos/catálogo/resolvedor | validar 24 vetores B e contratos, determinismo e fontes |
| 2 | F2-01C/D: predicados/integração opt-in | 30+38 vetores, invariância F1, cálculo contextual |
| 3 | F2-02A/B/C: fórmulas/consultas/grafo | 36 vetores e dependências sem ciclos |
| 4 | F2-05A: spike autoridade e visibilidade | ADR baseada em 14.371, sem socket/segredo até prova |
| 5 | F2-03A/B/C: eventos, efeitos, recursos, planos | 40 vetores do ticket (parte real só em D), sem mutação em prepare |
| 6 | F2-04A/B: explicação/projeção | contratos seguros sem recalcular |
| 7 | F2-03D/F2-04C: ponte e interface | armazenamento aprovado; caso real demo e projeção; sem multi-Actor |
| 8 | F2-05B/C: regressão e aceite final | 32 vetores, 24 de F2-04, suíte anterior, teste real, aceite Lucas |

Lotes são agrupamentos de planejamento; executar sub-ticket pequeno com checkpoint, não encadear automaticamente. F2-05A pode ser antecipado em modo somente leitura para reduzir risco. Propostas de arquivos/IDs/limites devem ser reconciliadas com os contratos reais de A/B/C/D antes de avançar. 128 vetores F2-01/02 anteriores + 40 F2-03 + 24 F2-04 + 32 F2-05 = 224 numerados (não executados; não equivale a 224 testes Node). Validação de contratos e regressões são adicionais; alguns vetores são variantes ou testes de mundo. Sem prometer prazo ou cota.

## Histórico — instrução inicial anterior à autorização consolidada

Prompt inicial econômico para Codex, copiar apenas quando Lucas informar disponibilidade e autorizar código:

> Trabalhe somente em F2-01A, base 0.1.2 aceita. Leia AGENTS.md, STATUS.md, docs/tickets/F2-01.md (seção A), docs/RULES-AUDIT-F2.md e arquivos diretamente dependentes. Confira Git e divergências locais. Implemente os contratos/catálogo puros validados, fontes e limites propostos; não introduza resolver B, predicados C, integração D, F2-02 ou operações. Preserve schemas, fórmulas, fichas, mundo e F2-S-01 (sintonização temporal fora do código). Inclua os testes novos no script npm test (lista explícita), execute testes e typecheck; reporte build/check conforme escopo. Atualize ticket, STATUS e CHANGELOG, commit local pequeno, sem push, instalação, migração, publicação ou nova dependência. Pare ao terminar A ou encontrar bloqueador; informe arquivos, testes, pendências, commit e próximo passo. Não consuma cota com auditoria integral dos livros ou reescrita documental. Não declarar validação que não executou.

Após A, adaptar prompts por sub-ticket com critérios e arquivos; não enviar todos os livros novamente. Para tarefas posteriores, anexar somente especificação necessária ou usar arquivos do repo. Se precisar interromper por cota, pedir checkpoint com testes executados e estado Git, sem inventar finalização.

## Instalar os documentos (não o sistema)

O ZIP cumulativo possui caminhos relativos à raiz do repo. Conferir `git status --short` antes de substituir; se houver edições próprias, preservar e comparar antes. Extrair uma vez para `<pasta do usuário>\Documents\dnd-concept-foundry`, confirmar apenas os arquivos documentais listados; não copiar para Data/systems. Conferir `git diff --stat` e `git diff --check`, `git status --short`. Novos arquivos aparecem como untracked; não apagar. Revisar diferenças, então commit documental explícito sem misturar código. Nenhum npm/build ou reinstalação para esta sincronização. No ChatGPT, substituir versões antigas dos documentos incluídos e adicionar novos tickets; manter livros e demais referências. Nenhum arquivo original do computador foi modificado por esta preparação.

## Limites e questões abertas

- F2-S-01: sem contador/timestamp/bloqueio por tempo de sintonização; ativação manual genérica; relógio e outras durações seguem planejados.
- F2-Q-01 a 05 aprovadas com Q-002 parcial; penalidades, grupos cruzados, reaplicação com força/origem diferente e bônus sem tipo exigem política específica.
- F1-Q-03-T, treinamento/Inepto, AUD-F1-08, direitos e revisões dos livros continuam registrados. PV temporários e Estamina têm particularidades não convertidas em automação integral nesta fase.
- Authority spike e armazenamento ainda não definidos; sem promessa de CAS, transação distribuída, rollback global ou segredo em documento já entregue. Migração/instalação são ações separadas autorizadas.
- Critério final: F2 aceita somente após implementação, testes automatizados/Foundry real no escopo, relatório do responsável, revisão e autorização da F3. Planejamento pronto não é implementação pronta.
