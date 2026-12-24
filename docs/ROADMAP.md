# Roadmap — estado vigente17/12/2026


> **Atualização 17/12/2026:** ordem prática e marco "Jogável" em [PATH-TO-PLAYABLE.md](PATH-TO-PLAYABLE.md); implementação visual final foi movida para depois da ficha funcional (ADR-038).
**F2 — IMPLEMENTAÇÃO E VALIDAÇÃO TÉCNICA CONCLUÍDAS, COM RESSALVA DOCUMENTADA DE ZOOM.** Relatório único [F2-CLOSURE-REPORT](F2-CLOSURE-REPORT.md); aceite formal sujeito à revisão independente do pacote final pelo ChatGPT. Última tentativa Edge bloqueada por ferramenta;150/200% reais NÃO VALIDADOS — EXCEÇÃO ACEITA PELO RESPONSÁVEL, ADR-035.

| Marco | Estado e próximo gate |
|---|---|
| F1 | Aceita; preservação documental/dados comprovada |
| F2 Concept Core | Concluída tecnicamente no escopo experimental controlado; evidências573 Node e reais preservadas, instalação0.2.0, portas fechadas; revisão independente final pendente |
| Transição para Claude | Planejada antes da implementação de F3; não executada neste fechamento |
| F3 Combate | **Concluída tecnicamente (0.5.1)**; aceite de Lucas pendente. Evidência real (GM + jogador, inclusive sem Mestre). Adiados: efeitos de crítico/erro crítico, tabela de armas, reações → F4/F6/F7 ([fechamento](tickets/F3-FECHAMENTO.md)) |
| F4 Creator | [Plano](tickets/F4.md): F4-01 (regras de arma pela tela) implementado e comprovado no Foundry real na 0.6.0; F4 (Creator) concluída tecnicamente na 0.8.1, comprovada no Foundry real; aceite de Lucas pendente |
| F8-02 UX/a11y | [Backlog](tickets/F8-02.md): zoom real150/200% do controlador/inspetor, dispensado como bloqueio da F2; não reabrir F2 automaticamente |

CAS, transação distribuída, exclusão global e sigilo por flags não foram entregues pelo piloto. A dispensa visual não amplia esse escopo nem autoriza ignorar defeitos reais de segurança/integridade/persistência.

## Histórico anterior ao encerramento — não usar como estado vigente

## F2-LIVE-FINAL — correção revalidada

0.2.0 corrigida278f2b6 instalada,573 Node e suites preservados, LIVE-ISSUE-01 aprovada em Foundry real. Persistência/F1 comprovadas; perfis adicionais e última releitura por cliente pendentes de intervenção humana. Porta desativada, auditoria/aceite definitivo pendentes. F3 não iniciada.

## Instalação0.2.0 / validação real bloqueada

P-A…E/revisão/release/backup/deploy concluídos. 569 Node e bateria UI/instalador aprovados. Laboratório parado no diálogo nativo de migração por conflito com restrição; nenhum piloto/porta ativado. Próximo resolver autorização focal, autenticação e provas reais. F2 não aceita, F3 bloqueada. Relatório F2-FINAL-REPORT.md.

## Candidata0.2.0 preparada

P-A…E e revisão integrada concluídos em código/fixtures; 569 Node. Lucas autorizou backup/deploy/laboratório com gates. Instalação0.1.2 neste checkpoint. F2 sem aceite, F3 bloqueada.

## Atualização P-A…E — 16/12/2026

Código/fixtures do piloto preparados e 555 Node aprovados. Lucas ampliou autorização para revisão integrada, candidata0.2.0, backups, instalação e validação no laboratório com gates. Nada instalado neste checkpoint; F2 sem aceite, F3 bloqueada.

# Roadmap — entregas e backlog

## Checkpoint atual — 16/12/2026

F1 aceita (40/40), instalação 0.1.2 preservada. Concept Core implementado no checkout:
A/B preservadas, C/D, F2-02A/B/C, F2-03A/B/C, F2-04A/B, adaptador F2-03D simulado e
inspetor F2-04C restrito. F2-05A investigada estaticamente, B validada localmente,
C preparada; sem aceite real. 463 Node, typecheck/build,125 UI F1 +11 inspetor e12
instalador em fixtures aprovados ; 224 vetores rastreados. Python/check-kit indisponível.
Próximo: revisão independente e decisões de persistência, versão candidata (proposta
0.2.0), backups/instalação/laboratório. Fase 2 não aceita integralmente; F3 bloqueada.

## Histórico — planejamento consolidado F2 anterior à implementação

F2-01 a F2-05 especificadas, não implementadas. Ordem e gates em `docs/tickets/F2-IMPLEMENTACAO.md`: F2-01A/B/C/D, F2-02A/B/C, F2-05A spike antes de qualquer mutação/projeção real, F2-03A/B/C, F2-04A/B, F2-03D/F2-04C e F2-05B/C fechamento. Executar sub-ticket pequeno após autorização, não lote integral automático. F3 permanece bloqueada até aceite F2 e auditoria dependente. F2-S-01 permanece vigente.

Sem estimativas de prazo fixas: depende de acesso ao ambiente, auditoria dos livros, decisões de regra e ciclos de teste. Cada fase tem uma porta de aceite, não um prazo prometido. IDs estáveis para retomar em outro chat.

Checkpoint atual (15/12/2026): F1-01 aceita, F1-02/03/04, F1-R e F1-R-FIX implementadas;
0.1.2 instalada com autorização/backups verificados. Aceite final F1 no escopo concluído (40/40 testes manuais, revisão focal anterior favorável).
**F2-01 autorizada para preparação e especificação; implementação ainda não iniciada.** Ver `tests/F1-ACCEPTANCE.md` e `docs/RULES-AUDIT-F2.md`. F2-Q-01 a 05 aprovadas; subdivisão técnica proposta: F2-01A contratos, B resolvedor, C predicados, D integração. Ver `docs/tickets/F2-01.md`. Nenhuma implementação iniciada.

| Fase | Tickets iniciais | Dependências | Porta de aceite |
|---|---|---|---|
| F0 Preparação | F0-01 diagnóstico; F0-02 ambiente isolado/backup/Git; F0-03 inventário completo e direitos; F0-04 auditoria lote A/C e ADRs | nenhuma | Foundry alvo e ferramentas definidos; fontes e prioridades documentadas |
| F1 Fundação | F1-01 manifesto/build instalável; F1-02 Actor/Item DataModels e fichas mínimas; F1-03 atributos, CA toque, PV e recursos básicos após auditoria; F1-04 Roll adapter e i18n | F0-01/02, regras pertinentes F0-04 | sistema aparece no Setup, mundo teste abre, ficha persiste e cálculo é reproduzível |
| F1-R Revisão | redesign híbrido de personagem/criatura/Item, modos de jogo/edição, acessibilidade e refinamento da fundação; versão 0.1.1 | F1-02 a F1-04 | testes preservados, instalação autorizada com backup e aceite visual, funcional e arquitetural do responsável e ChatGPT |
| F1-R-FIX Estabilização | AUD-F1-01 a 05: rascunhos, permissões, perícias, retratos e concorrência; AUD-06/07/08 documentados; 0.1.2 | F1-R e auditoria independente | regressões, instalação autorizada e aceite final F1; demo investigado somente mediante escopo/autorização própria |
| F2 Motor | F2-01 modificadores e predicados; F2-02 fórmulas/seletores; F2-03 eventos/efeitos/recursos; F2-04 inspetor; F2-05 teste de segurança | F1 e regras auditadas | caso passivo e contextual explicados, validação de dados, sem duplicação |
| F3 Combate | F3-01 targeting/token; F3-02 ataque simples; F3-03 mitigação e PV; F3-04 brutal/crítico; F3-05 autoridade/ledger/undo; F3-06 teste multiplayer | F2, lote C | combate ponta a ponta com registro, autorização e recuperação |
| F4 Creator | F4-01 editor item; F4-02 editor de atividades; F4-03 editor de componentes e predicados; F4-04 validação e conteúdo local | F2/F3 | criar arma com regra condicional e item passivo sem script |
| F5 Progressão | F5-01 raça/classe; F5-02 perícias e Forçar; F5-03 assistente criação; F5-04 level up/concessões; F5-05 talentos e classes novas | F2/F4, lotes B/D | Guerreiro, Mago e Ladino de amostra progridem conforme tabelas validadas |
| F6 Magias e avançado | F6-01 magias ataque/save; F6-02 áreas e especializações; F6-03 reações/manobras; F6-04 relógio/expiração; F6-05 ~~inventário avançado~~ (fora: sintonização é manual, decisão de Lucas 18/12/2026); F6-06 auras/invocações; F6-07 segredos em toda operação | F3/F5, lotes E/F/G | campanha piloto com casos complexos, efeitos e segredos testados |
| F7 Library | F7-01 pipeline/compêndios; F7-02 enciclopédia; F7-03 importação por lotes; F7-04 revisões/migrações; F7-05 cobertura | schemas estáveis, autorização e fontes | dados auditados, busca, compêndios e atualização preservam homebrew |
| F8 Polimento | F8-01 simulador; F8-02 UX/a11y; F8-03 performance; F8-04 segurança e migração; F8-05 documentação/instalação; F8-06 candidato 1.0 | fases anteriores | critérios 1.0 de PROJECT.md, sem falha crítica |

Segurança, testes, histórico mínimo, estrutura de origem de modificadores e proteção de segredos são transversais e começam antes das entregas finais. Não implementar todas as classes antes de validar o motor. Cada ticket terá tarefas menores e testes na sua abertura.

## Corte vertical inicial
Uma raça (Humano ou Leonino), uma classe (Guerreiro), uma arma (espada longa), armadura/escudo, criatura de teste e uma condição; depois anel de proteção, Forçar, Mago com Ataque Certeiro e Brilho, Absorção Cinética. Ladino e Bola de Fogo entram assim que as respectivas regras estiverem auditadas. Não criar estatísticas oficiais fictícias: fixtures `demo` explícitas, dados reais só após verificação.

## Primeiros três checkpoints — planejamento inicial histórico
**F0-01 (agora):** ambiente. **F0-02:** backup e pasta isolada, Git local e definição de ferramentas. **F1-01:** mínimo instalável, sem cálculos complexos, criação de mundo e Actor de teste. Antes de F1-03, auditar as páginas exatas das fórmulas. Se F0-03/04 exigirem livros faltantes, trabalhar apenas com partes verificadas, sem bloquear desnecessariamente instalação mínima.

## Checkpoint de preparação F2-01
A/B/C/D especificadas (D: `docs/tickets/F2-01D.md`); implementação começa por A isolada mediante autorização. Nenhuma subetapa implementada.

## Checkpoint de preparação F2-02

F2-02A contrato/aritmética, B catálogo e consultas, C dependências e integração opt-in: especificação proposta em `docs/tickets/F2-02.md`. Execução somente após aceite F2-01, começando ainda por F2-01A. Não iniciar F2-03 automaticamente.
