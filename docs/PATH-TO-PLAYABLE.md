# Caminho até a ficha jogável e depois a ficha final

**Marco "Jogável"** = ficha com todas as mecânicas e automações funcionando para jogador e mestre, pronta para uma sessão real. Visual final vem depois (ADR-038). Cada fase só avança com testes + confirmação no Foundry real + aceite de Lucas.

| # | Fase | Entrega | Porta de aceite |
|---|---|---|---|
| 0 | F3-00 | Auditoria de regras de combate (`RULES-AUDIT-F3.md`) + decisões de Lucas | Regras `confirmada` ou decididas |
| 1 | F3 Combate | Alvos, ataque, CA/toque, mitigação/PV, brutal/crítico, ledger/undo, multiplayer (ADR-037) | Combate ponta a ponta entre 2 Actors, GM + jogador reais |
| 2 | Ficha funcional de combate | Ataque/dano/recursos/condições acionáveis na ficha atual (UI simples) | Jogador ataca da ficha; GM aprova/corrige |
| 3 | F4 Creator | Editores de item, atividade, componente e predicado sem programação | Criar arma com regra condicional sem script |
| 4 | F5 Progressão | Raça/classe, perícias e Forçar, criação guiada, level up, talentos | Guerreiro, Mago e Ladino progridem conforme tabelas |
| 5 | F6 Magias e avançado | Magias (ataque/save, áreas), reações/manobras, relógio e expiração, inventário avançado, auras/invocações, segredos | Campanha piloto com casos complexos |
| 6 | F7 Library | Compêndios, enciclopédia, importação em lote, migrações que preservam homebrew | Conteúdo auditado pesquisável |
| ★ | **MARCO JOGÁVEL** | Sessão de teste real completa (GM + jogadores) | Aceite de Lucas |
| 7 | Decisão DESIGN-12 e DESIGN-13–16 | Efeitos, Biografia, edição/responsividade, design system | Lucas decide; assets próprios |
| 8 | Ficha visual | Componentes do Códice de Obsidiana, um por vez, sobre contratos estáveis | Composição fiel aos mockups aprovados |
| 9 | F8 Polimento | Zoom real 150/200% (F8-02), a11y, performance, segurança, migração, instalação | Candidato 1.0 sem falha crítica |

Notas: a F3 só automatiza regras auditadas; o resto usa fixtures `demo`. Expansões futuras entram como conteúdo, não como mudança de motor.
