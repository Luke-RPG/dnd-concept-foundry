# Remodelação visual — inventário, análise das referências e 3 conceitos (22/12/2026)

> Etapa visual, entrega 1. Nada do sistema foi alterado (só este documento e `prototypes/visual/conceitos.html`). Fotografado no Foundry 14.371 real, sistema 0.67.0, como Mestre, com o ator de teste `ZZ-Visual` (Humano Paladino 5, equipado, condições ativas) — apagado ao fim, atores/tokens «Tet» e «hum» intactos. A pasta de referências já está no `.gitignore`.

## 1. Inventário da ficha atual (o que NÃO pode se perder)

Estrutura: cabeçalho (retrato, nome, raça · classe · tendência, subtipo · tamanho, chips de estado, selo de Nível editável, «Editar ficha», «Rolar d20», «Vincular token») + **painel lateral** + 8 abas com ícone (rótulo só na ativa) + barra inferior «Salvar alterações».

**Painel lateral (sempre visível, rola):** PV atual/máx (+ barra, «Rolar dado de vida (nível N)», PV temporário + «Conceder»), Estamina atual/máx + «Gastar estamina», CA e CA de toque (com inspetor de cálculo), Fort/Ref/Von (rolam), BBA, Iniciativa (rola), Deslocamento, Dados de Vida, Visão (janela Sentidos), Agarrar, Carga, «Descanso longo», «Descanso completo», «Painel de combate (Mestre)», estado de combate (Morto, Imune a crítico, RD, RD não vale contra, Imunidades, Vulnerabilidades, Resistências tipo:valor), RM, recursos personalizados (atual/máx).
**Geral:** 6 atributos (valor, mod, «Detalhes»), Classe, Raça, Subtipos (+talento), Antecedente, Tendência, Divindade, Posição Social, Tamanho, Altura, Peso, Idiomas, concessões de DV, recursos.
**Combate:** ameaça de oportunidade, Manobras de postura (Defesa Parcial/Total, Lutar na Ofensiva + texto e lista de ações que provocam), Ataques (Atacar/Envenenar/editar por arma, Ataque Extra), cartões CA/Toque/BBA/Fort…, manobras (Derrubar, Encontrão, Desarmar, Agarrar, Estourada, Levantar-se, Golpe de misericórdia, Usar veneno, Conjurar, Montar, Esconder-se).
**Perícias:** 39 linhas em 2 colunas (★ treinada, graduações, ajustes, total, atributo, Inepta, «Rolar», editar), pontos gastos/restantes, graduação máx., «Adicionar perícia / do livro».
**Inventário:** Moedas (4 tipos), Carga (leve/média/pesada + aviso), busca, filtros por categoria, grupos (Armas, Armaduras e escudos, Consumíveis…), por item: quantidade −/+, peso, Atacar/Envenenar, Equipado, usos por dia + ↺ + Ativar, Usar, editar, excluir.
**Habilidades e talentos:** seções Raça / Classe / Talentos (espaços por nível, «escolher») / incomuns, «Navegar» da biblioteca, Usar/Ativar/usos/↺, Editar, excluir, selo de escolha pendente.
**Magias:** atributo-chave, espaços por círculo (0º–9º, usados/total), busca, «Navegar», «Teste de Concentração…», lista por círculo com Conjurar/editar/excluir; Preparação (grimório), espaços adicionais do atributo.
**Efeitos:** Dono (companheiro/invocação), Situações (bônus condicionais), efeitos de magia/condição ativos (cores verde/laranja/vermelho, «Encerrar»), «Aplicar condição», efeitos de equipe.
**Biografia:** editor de texto rico.
**Janelas associadas (também precisam do tema):** janela de rolagem (atributo, tabela de modificadores com tipo, adicionar modificador, vantagem/normal/desvantagem, visibilidade, CD opcional, «Rolar (+N)»), diálogo de ataque (Ataque / Ataque total / Investida), diálogo de conjuração (círculo, nível de conjurador, varinha/pergaminho, na defensiva, especialista, falha, sem espaço), ficha de item, ficha de criatura, Ficha do Grupo, HUD inferior (retrato, PV/Estamina, atributos, atalhos, posturas), Ferramentas do Mestre, relógio/calendário, bibliotecas.

**Chat (cartões atuais, fotografados):** ataque (retrato+arma, «Golpe com X · Ataque», Alvo (CA), Resultado, chips de modificadores, fórmula, total, botão de próximo passo), erro crítico («Rolar erro crítico»), ameaça/confirmação de crítico, dano («Dano de crítico», PV 23 → 0, «Desfazer»), perícia (retrato, nome, fórmula, total, «Detalhes», «Forçar (+1d6)»), magia, avisos sussurrados («agora está Ferido Gravemente»), mensagens de uso de habilidade (texto cru).

## 2. Problemas visuais encontrados na ficha/chat atuais (valem para qualquer conceito)

1. Cartão de **magia** sem estilo: retrato gigante, título colado ao nome do conjurador, lista sem moldura.
2. Cartão de **dano** quase mudo: não mostra tipo de dano, dado rolado nem partes (principal/adicional/crítico).
3. Cartões com **hierarquias diferentes** (ataque escuro, magia/avisos em papel claro, perícia em outro estilo).
4. **Painel lateral** corta no 1024×768: CA, Resistências e o restante exigem rolar; Estamina e PV ocupam muito espaço vertical.
5. Aba **Efeitos** com títulos `h2` enormes fora do padrão; aba **Biografia** vazia sem moldura.
6. Ícone-padrão de item (silhueta) em toda lista — falta biblioteca de ícones.
7. Rótulos de aba aparecem só na ativa, o que desloca os ícones a cada clique.
8. «Rolar dado de vida (nível 1)» aparece em personagem de nível 5 (texto confuso; verificar na etapa de mecânica — não é visual).

## 3. Referências × sistema

**Mapeia direto:** painel esquerdo (retrato, PV, PV temp., Estamina, CA, CA toque, Fort/Ref/Von, BBA, Iniciativa, Desloc., DV, condições, favoritos), cabeçalho com selo de Nível, 6 atributos em escudos, navegação vertical à direita (mesmos 8 nomes), cartão de chat (alvo, d20, total, dano principal/adicional/total, «Aplicar dano»).
**Existe no sistema e falta nas referências (criar modelo):** Divindade, Posição Social, Idiomas editáveis, recursos personalizados e concessões de DV; Moedas/Carga; ferimentos e limiares de PV; modo Explorando e necessidades (fome/sede/sono/veneno/doença); Trauma e Morrendo; Descanso longo/completo; RM; Dono/Situações/efeitos de equipe; Ficha do Grupo, HUD, ferramentas do Mestre; ficha de item/criatura; janelas de rolagem/ataque/conjuração (as referências só mostram versões de «configuração»).
**Existe nas referências, o sistema trata diferente ou não tem (marcar «sem suporte» até Lucas decidir):** «Régua de ações» (Padrão/Movimento/Total/Livre/Rápida/Oportunidade), «Ataque Brutal», faixas Brutal/Acerto/Erro, painel «Manobras» com ícones, 4 «Caminhos» de magia (Arcana/Divina/Silvestre/Sombria), componente V/S/M com ✓, prévia em grade da área de efeito, «Estamina reduzida» como selo. Nenhum será implementado como regra: só se já existir no motor/livro.
**Ressalvas das referências respeitadas:** sem números/brasões copiados, retrato do jogador sem filtro, nível uma vez só, sem coroa de louros nem escudo central, mockups não viram assets.

## 4. Melhorias sugeridas pelas referências (para Lucas decidir)

- Estados ativos do painel como **chips coloridos** (postura, condição, sangramento) — já nos protótipos.
- **Ficha em «modo jogo»** escondendo controles de edição (VIS-005).
- **Favoritos clicáveis** no painel (atalho de ataque/magia/poção direto).
- **Régua de ações do turno** no topo do Combate (só se o motor controlar ações).
- **Barra de PV com limiares** (10/30/50%) marcados.
- **Cartões de chat únicos** (resultado → detalhes recolhíveis → ações) para ataque, dano, magia, perícia, crítico, necessidade.
- **Ícones SVG próprios** (atributos, tipos de dano, navegação, itens por categoria).
- Painel lateral **recolhível por seções** e prioridade por contexto.

## 5. Os 3 conceitos (protótipo navegável: `prototypes/visual/conceitos.html`)

Mesma tela nos três (Personagem + Combate clicáveis, painel lateral, atributos, navegação, 3 cartões de chat: ataque crítico, dano, magia), com dados reais do personagem de teste.

| | A · Códice de Obsidiana | B · Relicário de Pergaminho | C · Catedral Noturna |
|---|---|---|---|
| Ideia | Referência mais fiel | Miolo claro de papel + vitral vinho | Vitral frio, minimalista, arcos |
| Paleta | obsidiana, bronze, ouro | pergaminho, vinho, ouro velho | ardósia, azul-gelo, violeta |
| Tipografia | Cinzel + Source Sans 3 | Spectral/Cormorant + Source Sans 3 | Cormorant + Source Sans 3 |
| Vitral/moldura | faixa no cabeçalho, filetes de bronze | faixa no cabeçalho, moldura dupla de seção | faixa fina, só linhas e arcos |
| Painel esquerdo | escudos CA/Toque, caixas escuras | vinho, selos circulares | chapa escura, arcos |
| Atributos | 6 escudos | 6 janelas em arco claras | 6 janelas em arco azuis |
| Navegação | vertical à direita (ícone+nome) | marcadores de livro na borda direita | abas no alto (mais largura) |
| Chat | moldura dourada, d20 poliedro | cabeçalho vinho em papel claro | limpo, hierarquia por tamanho |
| Prós | fiel ao que Lucas aprovou; atmosfera | leitura longa fácil; continuidade com a ficha atual | melhor em janela pequena; menos assets |
| Contras | contraste de texto pequeno; mais trabalho de arte | menos «sombrio» que a referência | afasta-se das cores quentes aprovadas |

Fontes: os protótipos carregam Cinzel/Cormorant/Spectral/Source Sans 3 do Google (só para visualizar). Na implementação: arquivos locais (licença OFL), pois o Foundry pode estar offline.

## 6. Fluxo proposto

1. **Tema Clássico/Novo** (configuração de cliente): a ficha atual continua intacta até o novo estar aprovado em todas as abas.
2. **Capturas antes/depois** por aba, em 2 larguras (880×800 e 680×640), num relatório fora do Git para Lucas aprovar rápido.
3. **Uma subversão 0.68.x por aba aprovada** (casca → Personagem → Combate → Perícias → Inventário → Habilidades → Magias → Efeitos → Biografia → item/criatura → chat → Grupo/HUD/Mestre), commit local a cada uma.
4. Protótipo curto da aba → aprovação → implementação → captura no Foundry real → ajuste.

## 7. Observações técnicas colhidas (não visuais, para a sessão de mecânicas)

- Ao criar o ator pela harness, as habilidades de raça/classe apareceram **duplicadas** (cada uma 2×) e a «Melhoria na Saúde» somou 2× no PV máx. Pode ser artefato da harness (`BAT.novo` + `nivel`) ou concessão dupla real: vale conferir.
- A harness `BAT.auto(true)` fecha todo diálogo na hora; não deixar ligada ao testar UI.

## 8. Decisão de Lucas (22/12/2026)

**Conceito A · Códice de Obsidiana escolhido.** Próxima etapa: casca (cabeçalho, painel esquerdo, navegação). Protótipo: `prototypes/visual/casca-A.html` (880×800 e 680×640), aguardando aprovação de Lucas antes de implementar no sistema (tema Clássico/Novo, subversão 0.68.0).

## 9. Molduras de ícone (decisão de Lucas, 22/12/2026)

- **Magias (0.68.6)**: painel de vitral quadrado, sem moldura de código, 947 desenhos (128 px). Cor de fundo pela tradição: arcana azul/ciano, divina dourado/âmbar, silvestre verde-esmeralda, sombria roxo escuro com carmesim. 
- **Talentos (0.69.0)**: 1.195 talentos / 1.138 desenhos de vitral (128 px); família evolutiva (Vitalidade / Aprimorada / Maior…) usa o mesmo desenho. Moldura de código em **medalhão redondo com anel duplo** na cor do tipo: classe azul-escuro, combate vermelho, racial verde-escuro, metamágico roxo-escuro, primeiro nível dourado, geral prata, perícia turquesa, cooperativo pérola. Degrau do nome vira plaquinha dourada embaixo (+, ++ em lista pequena).
- A moldura é feita por código (CSS) em volta de um ícone sem moldura, de fundo transparente; o desenho nunca é cortado (`object-fit: contain`, quadro quadrado). Protótipo: `prototypes/visual/icones-moldura.html`; implementação de teste na 0.68.0 (configuração «Moldura dos ícones de itens»).
- **Regra de cor por tipo de item** (uma regra para cada tipo, a automatizar pela categoria do item):
  - Armas simples: couro e bronze. Armas marciais: metal polido. Armas exóticas e **mágicas**: ouro.
  - Armaduras e escudos **sem metal**: couro e bronze. Armaduras e escudos **com metal**: metal polido.
  - **Habilidades (22/12/2026)**: classe = hexágono dourado; raça = losango ametista; plaquinha com o nível só nas de classe (raça sempre concede no nível 1). Ver `docs/ICONES-GUIA.md`.
  - **Consumíveis, ferramentas e outros (22/12/2026)**: mesma moldura das armas, pelo preço em PO (esses itens não têm raridade): até 50 PO couro/bronze, 51–999 PO metal, 1000 PO ou mais ouro; preço em PP/PC = couro. Poção de Cura/Estamina/Mana I–V: um desenho com plaquinha do numeral. Detalhes e fluxo completo em `docs/ICONES-GUIA.md`.
- Gerador de imagens escolhido: Flux 3 Klein (fal.ai), ícones sem moldura; chave só em variável de ambiente (`FAL_KEY`), nunca no Git.
