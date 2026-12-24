# F6b — Remodelo das fichas e campos novos (0.11.0)

**Estado:** implementado e testado em Node/pré-visualização; falta teste de Lucas no Foundry real.
**Origem:** pedido de Lucas (18/12/2026): campo de RM, Agarrar/carga/idiomas/dinheiro e ficha mais simples, inspirada em prints de outro sistema.
**Arquivos:** `templates/ui/actor.hbs`, `templates/ui/item.hbs`, `styles/dnd-concept.css`, `src/applications/{actor,item}-sheet.ts`, `src/engine/inventory/load.ts`, modelos/contratos (`magicResistance`, `languages`, `coins`, `weight`), `src/foundry/spell-runtime.ts` (RM preenchida), `lang/pt-BR.json`.
**Critérios de aceite:** (1) todas as ações anteriores continuam funcionando; (2) carga: Força 12 → média 43 kg, pesada 65 kg; moeda 0,01 kg; Agarrar = BBA + Força; (3) excluir item pede confirmação; (4) observador navega pelas abas sem editar; (5) 600/940/1200 px sem rolagem horizontal; (6) item sem peso é avisado, não vira 0.
**Fora do escopo:** penalidades automáticas de carga, sistema de efeitos, Força acima de 26, modificador de tamanho no Agarrar, equipamento por posição do corpo.
**Riscos:** layout real; aba Regras do item é só reorganização.

## Rodada 2 (0.12.0) — pedidos de Lucas após testar a 0.11.0
Ver ADR-048. Critérios: (1) ficha nova com 39 perícias; (2) treino e edição de graduação sem abrir o modo edição; (3) Forçar só no chat; (4) aumentar o nível cria a concessão de Dado de Vida; (5) Ataque Extra 0/1/2/3 por nível; (6) item de talento/magia sem peso e quantidade; (7) 600/940/1200 px sem rolagem horizontal. Estado: pronto em Node/pré-visualização; instalada e testada no real.
