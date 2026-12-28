## 1.7.3 — CA de toque, Draconato, atributos pelo valor total, empunhadura e tamanho da arma

- Novo (pedido de Lucas, 28/12): a tabela **Sentidos** da ficha (e, por ela, a visão do token) agora é preenchida sozinha pelo que o personagem tem: **raça** (ex.: Draconato → Visão no Escuro, Elfo → Visão na Penumbra, Feral → Penumbra + Faro, Loxodonte → Sísmico 12 m, Camazotz → Penumbra + Ecolocalização 18 m…), **habilidades raciais**, **talentos** (Faro Sutil, Olhos e Faro de Troll, Sensores Aprimorados, Ecolocalização Aprimorada 24 m, Sentido de Elefante Aprimorado 21 m, Sentido Sísmico Golias = 9 m + 1,5 m por mod. natural de Sabedoria), **itens ligados** (Óculos da Visão Dracônica, Robe dos 100 Olhos) e **magias ativas** (Visão no Escuro, Ver no Escuro, Forma da Noite, Faro, Ver o Invisível, Visão Verdadeira). Saem junto com a origem. Tabela de dados em `src/data/sense-table.ts`, só com o que o Livro do Jogador diz (sem distância escrita = sem limite informado; a visão do token usa 12 m). Raças sem sentido especial no livro (Humano, Autômato etc.) ficam sem nenhum. Orochi (Língua Térmica 15 m, só detecta calor) não entra por não ser um dos sentidos da tabela. Testes SENSE-01..05.
- Menu Concept, linha do tempo: o título dos eventos desceu para não ficar por cima dos números dos anos (eixo ficou mais alto).
- Novo: HUD — passar o mouse numa magia de emanação ou habilidade com aura (ex.: Coral de Anjos) desenha o raio no mapa em volta do token, só para quem está com a HUD. Um botão de alvo (à esquerda da habilidade) liga/desliga a marca fixa para todos verem (guardada na flag do token, sem sockets).
- Novo: **janela de ataque** no estilo da janela de perícias (tabela BBA/Força com o tipo de cada bônus, condicionais, modificador manual, Desvantagem/Normal/Vantagem). Só aparecem 2 janelas: o aviso de «sem alvo» (se for o caso) e esta. A janela de dano segue o mesmo modelo.
- Corrigido (bug de Lucas, 28/12): **Sacrifício do Mártir** (e qualquer habilidade/talento sem «N/dia» no livro) travava depois do 1º uso — o botão Usar gastava a «quantidade» como se fosse poção. Agora só **itens** gastam quantidade; habilidade sem limite no livro é ilimitada, e o Sacrifício só é barrado se o dano em você (metade do extra) o matasse.
- Corrigido: auditoria de usos inventados — «Leal Além da Morte», «Astúcia Diabólica» e «Ritual Macabro» tinham «1/dia» que o livro não diz (Ritual Macabro e Astúcia gastam PV/PO/1 hora, não usos); agora são ilimitados. Conferidos no livro e mantidos: Destruir Mortos-Vivos (4+Sab), Invocar Elemental (2/dia).
- Cartão de dano: «Dano causado X → aplicado Y» agora mostra a soma antes das defesas (RD, resistências), para a conta das parcelas fechar.
- Corrigido (bug de Lucas, 28/12): a prévia da aura **não aparecia** — o desenho usava a API do PIXI 8 e o Foundry 14.371 traz PIXI 7 (dava erro calado). Agora funciona nas duas. Além de emanação, **cone e linha** (que saem de quem lança) também mostram o alcance; explosões e dispersões, que são postas num ponto escolhido, não.
- Corrigido: a área de aura/magia usa a **figura do livro** (a mesma da ficha): emanação de 6 m = o «círculo» de 69 casas, cone e linha saem na direção do alvo marcado (sem alvo, para cima), token grande soma as casas que ocupa. Antes era um quadrado.
- Corrigido: a área da aura agora **acompanha as casas da grade** — pinta as casas cujo centro está dentro do alcance, com a mesma conta das auras (centro a centro, regra de diagonal da cena), em vez de um círculo solto. Em grade não quadrada continua o círculo.
- Novo: botão **«enviar para a HUD»** (liga/desliga) em cada habilidade/talento (à direita de Usar/Ativar), magia (à direita de Conjurar) e item do inventário (à esquerda de «enviar ao chat»). Só o que está ligado aparece na HUD; sem escolha vale o padrão de antes (usável/atacável/conjurável aparece). Habilidades **passivas** (ex.: Aura de Proteção) agora podem ir para a HUD e mostram a área ao passar o mouse. Perícias seguem todas na HUD.
- Cartão de ataque: a penalidade de arma grande (−8) agora aparece como «Arma grande −8», separada de «Arma».
- Novo: ao rolar dano abre uma janela (como a do ataque) com **de onde vem cada parcela** do dano previsto, os **efeitos condicionais de dano** (ex.: Sacrifício de Marte) para marcar na hora e um **ajuste manual** (+/−) para bônus ou penalidades. O cartão de dano agora lista cada parcela (dado da arma com o resultado, Força, cada habilidade pelo nome, ajuste manual, resto) e mostra o dano causado × o aplicado depois das defesas. Vale para todos os personagens.
- Novo: cada arma do inventário ganhou, ao lado de «Envenenar», dois botões: **1 mão / 2 mãos** (a 2 mãos soma Força ×1,5 ao dano; em «auto» vale o que o livro diz da arma) e **Média / Grande** (arma grande rola o dado «Dano (G)» da tabela ou, se a arma não está na tabela, o «Dano (G)» da ficha; quem não é Grande e não tem Empunhadura Primata sofre −8 no ataque e rola com desvantagem — Livro do Jogador, Equipamento). Motor em `engine/combat/weapon-grip.ts`. Ainda NÃO feito: dobrar preço/peso/dureza da arma grande automaticamente (o livro diz dobro de preço e peso, +4 dureza, +8 PV) — ajuste à mão por enquanto.
- Corrigido (decisão de Lucas, 28/12): PV máximo, estamina, PV do 1º nível, espaços de magia adicionais, «não consegue conjurar» e pré-requisitos de talento voltaram a usar o valor **total** do atributo (base + itens/habilidades), como o livro manda («valor integral», p.7). O valor **base** fica só para os pontos de graduação por nível. Talentos que dizem «valor natural/base» no livro continuam pedindo o base.
- Corrigido: a CA de toque não somava bônus de **sorte** (nem de **deflexão**) vindos de itens e habilidades; só a CA normal somava. Agora os dois valem nas duas (livro p.13: 10 + Des + tamanho + deflexão + sorte). Armadura, escudo e armadura natural continuam só na CA normal.
- Corrigido: Paladino nível 11 + Draconato mostrava «base» de Fortitude 5 em vez de 4. O +1 de Fortitude vinha **duas vezes**: da tabela de subtipos (Humanoide draconato) e do Parentesco Dracônico (+1 racial). Agora só o racial, listado como bônus tipado; a base volta a ser a da classe. Vale também para fichas antigas.

## 1.7.2 — importar pacote com todos os NPCs

- Corrigido: importar o pacote de Alexandria deixava a maioria dos NPCs em «Neutros». Agora todos vão para a aba da sua casa de uma vez (ADR-098).

## 1.7.1 — clique na linha da árvore, halo, nome inteiro na linha do tempo

- Corrigido: as condições não apareciam no token (efeito criado sem «mostrar ícone»), por isso o halo não aparecia. Agora aparecem, e o halo as arranja em volta do token.
- Linha do tempo: nome do evento inteiro, sem «…».
- Visão na Penumbra com as cores normais (sem o verde); Visão no Escuro continua em preto e branco, exceto anões, que enxergam cores (ADR-097).
- Corrigido: clicar numa linha da árvore (modo edição) agora abre a janelinha de cor no Foundry de verdade. O painel capturava o clique para poder arrastar; agora só captura quando você arrasta (ADR-096).

## 1.7.0 — halo de efeitos em volta do token

- Condições e efeitos aparecem em círculo em volta do token (como o módulo PF2e Effects Halo, mas nativo). Opções nas Configurações do sistema; ajuste por ator no botão «Halo de efeitos» da ficha (Mestre).
- Menu → Grupo: clicar no retrato abre a ficha sem fechar o menu (já no 1.6.0 instalado).
- Não testado no Foundry real (ADR-095).

## 1.6.0 — cor linha a linha na árvore, pastas no Dramatis, atitude dos NPCs

- **Árvore:** clique numa linha (modo edição) para escolher a cor só dela ou «Usar a cor da família»; seletor da cor da família na barra; ↺ restaura tudo.
- **Dramatis:** pastas e subpastas nas abas (Alexandria › Casa Valedorn…), «＋ Subaba» e «Mover aba para…»; contorno do cartão verde (aliado), amarelo (neutro) ou vermelho (inimigo), escolhido pelo Mestre na janela do NPC; campos «Quem é» e «História» maiores.
- **Linha do tempo:** evento em foco em vermelho.
- **Grupo:** clicar no retrato abre a ficha sem fechar o menu.
- **Conteúdo de Alexandria (em `.local/`):** corrigido o pacote (NPCs agora vão para a aba da casa, «Quem é» e «História» separados); pasta Alexandria em Casas e em Histórias.
- Ainda **não testado no Foundry real** (ADR-094).

## 1.5.0 — pastas na Lore e nas árvores, só banner, linha do tempo que acompanha o eixo

- **Lore:** toda entrada pode ter subentradas (Alexandria › Torre Estrelada, Bosquedouro). Botões «＋ Subentrada» e «Mover para…»; excluir uma entrada não apaga as de dentro.
- **Árvores genealógicas:** pastas de árvores (ex.: Alexandria com as casas Valedorn e Serrane); só o estilo banner, com nome e títulos completos (sem reticências); «Trazer do Dramatis» usa a caixa grande com abas e busca.
- **Linha do tempo:** os cartões acompanham o eixo (evento em foco ao centro e 2 vizinhos de cada lado); «Citado em» recolhido (ADR-093).
- Conteúdo de Alexandria agora com imagens dos PDFs e as pastas (pacote em `.local/`, fora do Git).
- Ainda **não testado no Foundry real**.

## 1.4.0 — parentescos livres, linha do tempo, vínculos maiores e pacote de conteúdo

- **Árvore genealógica:** filho de quem tem cônjuge pergunta quem são os pais (pode ser só um); cada parentesco direto tem × para desvincular; «Trazer do Dramatis» (só nome e imagem); linhas coloridas por família; títulos em todos os estilos; NPC ganha «Ver na árvore genealógica».
- **Vínculos:** janela grande com busca e abas (Pessoas, uma por seção da Lore, Linha do tempo, Quests); NPC e pessoa da árvore ligados contam como um só; novo alvo: evento da linha do tempo.
- **Linha do tempo (ADR-092):** nova aba na Lore, com eixo de anos, zoom, períodos, «momento atual» e eventos com texto vinculável. O calendário do jogo entra depois (campo «data» já existe).
- **Exportar/Importar** (Mestre): arquivo JSON com todo o conteúdo do menu; importar junta ao que existe, sem apagar nada.
- Ainda **não testado no Foundry real**.

## 1.3.0 — árvores genealógicas, vínculos na Lore e aba Idiomas

- **Árvores genealógicas (ADR-091):** nova aba «Árvores genealógicas» dentro da Lore, inspirada no app Cythera. Várias árvores; pessoas com ficha (títulos, casa ou família, idade, texto); posição automática por geração com casais lado a lado; estilos Diagrama, Retrato e Banner; zoom, arrastar e centralizar. O Mestre acrescenta pai/mãe, cônjuge, filho(a), irmão(ã) ou traz a família, escolhendo alguém que já existe ou criando na hora; desfazer e refazer; uma pessoa pode ser ligada a um NPC do Dramatis Personae.
- **Vínculos no texto da Lore:** o Mestre seleciona um trecho (na Lore, no «Sobre» da pessoa, no «Quem é» e na «História» do NPC) e o liga a um NPC, uma pessoa da árvore, uma entrada ou página da Lore ou uma quest. Para todos o trecho vira um link; as fichas mostram «Citado em». NPC oculto não aparece para o jogador.
- **Aba Idiomas:** criada ao lado da Lore, ainda vazia («em breve»).
- **Grupo:** volta às imagens em diagonal, com contorno dourado.
- Dados do menu passam ao formato v4 (mundos com o menu 1.2 continuam funcionando). **Ainda não testado no Foundry real.**

## 1.2.1 — menu no estilo da ficha

- **Menu remodelado (ADR-090):** fundo em vitral, abas como peças de vitral coloridas, títulos com divisória ornamental, painéis de couro e bronze, cartões do Grupo em arco com moldura de bronze e placa escura com nome, raça, classe e nível. Quests em couro escuro. Só visual; nada de função mudou. **Ainda não testado no Foundry real.**

## 1.2.0 — menu em tela cheia

- **Menu do jogo (ADR-089):** a tecla **M** abre um menu em tela cheia com cinco abas: **Grupo** (retratos dos personagens da pasta «Party»; clicar abre a ficha), **Lore** (livro com abas, entradas e páginas; imagens com filtro sépia), **Mundo** (foto do mapa ao redor do grupo e botão «Ir ao mapa»), **Dramatis Personae** (NPCs que o Mestre revela) e **Quests** (ativas e concluídas, com desdobramentos).
- Só o Mestre edita (botão «Modo edição»); as edições chegam a todos os jogadores sem recarregar. NPCs ocultos ficam num diário só do Mestre e nunca chegam ao jogador.
- Clique direito num ator (ou o botão no cabeçalho da ficha) → «Enviar ao Dramatis Personae».
- Som e volume do menu por jogador; opção «Abrir o menu ao entrar no mundo».
- Menu novo e vazio: nenhum conteúdo de campanha vem junto. Detalhes em docs/MENU.md. **Ainda não testado no Foundry real.**

## 1.1.0 — bônus separados do valor base e outros 10 pedidos de Lucas

- **Valor base × bônus (ADR-088):** o bônus de item/efeito (ex.: Cinto da Força dos Gigantes) fica separado do valor base, com o tipo (sem tipo = sorte). A janela «Detalhes» do atributo mostra valor base, cada bônus com tipo e origem, e o total; as rolagens de atributo e perícia mostram o tipo de cada bônus. PV (Constituição), estamina, graduações por nível, espaços de magia extras por Int/Sab/Car e pré-requisitos de talento usam só o valor base — tirar o item não «desaprende» nada.
- **Livros de atributo** (Manual da Força/Destreza/Constituição/Inteligência/Sabedoria/Carisma +N) somam ao valor base, permanentemente.
- **Mochila:** item guardado é desequipado sozinho e não se equipa de dentro dela; os itens guardados ganharam os botões − e + de quantidade.
- **Escudo** (qualquer um) ocupa o antebraço quando equipado.
- **Magia:** a janela cheia da magia mostra, na descrição, escola/círculo, tempo de conjuração, alcance, área, duração, teste de resistência, RM, componentes e dano como no livro. O cartão da ficha não mudou.
- **Dados de vida pendentes:** com mais de um, pergunta «todos de uma vez» ou «um a um»; em lote soma o total num cartão para aceitar.
- **PV máximo editável** na ficha (lápis ao lado do PV máximo).
- **Obra-prima separada do minério:** aba Aprimoramentos com interruptor próprio; convive com um minério; nome e preço somam os dois.
- **Defesas automáticas visíveis:** RD, resistências e imunidades que vêm da raça, da classe, de talentos, de itens vestidos e de magias ativas aparecem no «Estado de combate» e na janela «Defesas de dano», cada uma com a origem. «Eletricidade» digitada à mão agora vale (era gravada com um id que o dano não reconhecia).
- **Automações novas:** Casco de Tartaruga (RD 3/concussivo), Aspecto de Lich, Carvalhoforme, Toque de Baal.
- **Itens com espaços de magia extras:** Chapéu da Capacidade Mágica, Bracelete da Reserva Mágica, Escudo de Espaço Mágico e os talentos Arquivo Mental, Prodígio em Conjurações e Preparar Magias Adicional.
- **Dicas de cálculo:** passar o mouse sobre uma perícia ou sobre a CA mostra cada parcela e cada bônus com o tipo.
- **Espaços de magia à mão:** o contador de cada círculo na aba Magias abre uma janela com «atual» e «máximo» de todos os círculos (Mestre e jogador); ao lado, o botão ↺ restaura o círculo; na janela há «Restaurar todos» (máximo igual ao automático volta a seguir a classe e os itens).
- **Dicas de cálculo com 1,2 s** (a das perícias abre para baixo): CA, perícias, Fortitude, Reflexo, Vontade, BBA, Iniciativa, Deslocamento, PV e Estamina também mostram a conta ao deixar o mouse parado. Saiu a dica preta com o nome das abas da ficha. O botão de editar PV máximo só aparece no modo de edição. O Bracelete da Reserva Mágica vale também para o 0º círculo.
- Mundos antigos: o «Importar catálogo» só traz o que ainda não existe; itens já importados seguem a tabela do sistema quando a automação deles vem da tabela.

## 1.0.1 — textos em qualquer idioma do Foundry

- **Correção:** quem usava o Foundry em outro idioma (inglês, por exemplo) via só as chaves de texto na ficha (`DNDCONCEPT.HP`, `TYPES.Actor.character`…), porque o sistema só declarava o português. O arquivo de textos agora também é declarado como idioma padrão (`en`), então o sistema aparece em português em qualquer idioma do Foundry.
- Quem já tinha importado o catálogo numa versão anterior continua com os itens daquela versão (o «Importar catálogo» só traz o que ainda não existe no mundo).

## 1.0.0 — lançamento oficial

- **Habilidades raciais com descrição:** em 24 raças (41 habilidades) a lista «Habilidades raciais» mostrava só o nome. Agora cada uma traz a primeira frase da descrição da habilidade, como as demais já tinham, na ficha completa da raça e na aba lateral «Navegar — raças». Raças: Camazotz, Centauro, Cybrius, Desalmado, Etergênito, Eterno, Fauno, Githyanki, Golias, Kenku, Kor, Leonino, Meio-Gigante, Meio-Orc, Mokolé, Nezumi, Nukuri, Orochi, Pandarem, Rinokh, Sélvio, Thrall, Vedalkeano e Wukong. O texto completo continua na ficha de cada habilidade (clique no nome).
- Catálogo dos compêndios refeito com essa correção.

## 0.90.0 — primeira versão pública

- **Instalação por URL do manifesto** (GitHub): `system.json` ganhou `url`, `manifest`, `download`, `license`, `readme`, `bugs` e `changelog`; compatibilidade mínima 14.371 (sem máximo).
- **Lançamento automático:** `scripts/release/montar-zip.mjs` monta o zip (sem dependências) e `.github/workflows/lancamento.yml` publica o lançamento ao enviar uma etiqueta `vX.Y.Z`.
- Licença MIT para o código; README público; caminhos pessoais retirados de docs e scripts.

## 0.89.2

- **O sistema se chama «DnD Concept»** (título, textos, nome dos compêndios). O ID interno `dnd-concept` não mudou, então mundos existentes continuam funcionando.
- **Botões de preparação escondidos:** «Importar itens/armas», «Modelo de armas (CSV)», «Gravar automação», «Cadastrar dados do livro» e «Criar modelos de invocações» só aparecem ligando a opção «Botões de preparação do catálogo» nas configurações (o mundo de laboratório fica com ela ligada). «Criar personagem (assistente)» continua para todos.
- **Importar catálogo:** botão novo na aba Itens (só Mestre) e aviso na primeira abertura de um mundo vazio: copia dos compêndios para o mundo as classes, raças, talentos, magias, equipamentos, referências e modelos de invocação, com as pastas e cores. Só entra o que ainda não existe.
- **Ícones na janela dos compêndios:** os itens do compêndio mostram o desenho e a moldura do sistema (antes só o saquinho padrão). O índice do compêndio passa a guardar os poucos campos que a regra de ícone lê, então não é preciso abrir os 4.280 itens.
- **Moldura dos ícones: o padrão agora é «Automática».** Antes era «Nenhuma», e quem instalasse o sistema veria só saquinhos até mudar a configuração. Quem já escolheu outra opção continua com a sua.

## 0.89.1

- **Cores das pastas de itens** (mundo de laboratório e compêndio): cada pasta principal tem a sua cor; a subpasta fica um tom mais escura e a de baixo mais escura ainda (Equipamento → Armaduras → Armaduras leves). Em Magias, cada natureza tem a cor da ficha e das imagens: Arcanas azul, Divinas dourada, Silvestres verde, Sombrias roxa, e os círculos dentro de cada uma ficam um tom mais escuros.
- Compêndio `catalogo` refeito com as novas cores (4.280 itens e 195 pastas).

## 0.89.0

- **Compêndios dentro do sistema** (preparação para publicar): `packs/catalogo` (4.280 itens: classes, raças, talentos, habilidades, magias, equipamento, itens mágicos, referências, idiomas, subtipos, antecedentes, com as 195 pastas e cores) e `packs/invocacoes` (46 invocações). Quem instalar o sistema passa a ter o mesmo conteúdo do mundo de laboratório.
- **Versão enxuta:** cada documento é gravado só com o que difere do padrão do modelo (o Foundry preenche o resto ao abrir). Os 4.280 itens e as 46 invocações reabrem idênticos (conferido campo a campo); 26 MB viraram 2,7 MB.
- Montagem: `node scripts/packs/montar-compendios.mjs` a partir de uma exportação do mundo (fica fora do Git, traz o texto dos livros). Ferramenta oficial do Foundry usada só para montar, fora do pacote e do `package.json`.
- Validação do pacote, instalador e build aceitam `packs/` (opcional; sem eles o pacote sai sem compêndios).

## 0.88.2

- **Limpeza final antes do GitHub.** Ocultados na ficha e nas fichas de item os textos de fase de teste e ajudas que não servem em jogo (notas e referências, "como organizar os itens", "conteúdo manual", "listagem informativa", explicações das entradas de combate e de Inepto, aviso de ataque, lista de ações que provocam ataque de oportunidade) e os botões «Painel de combate (Mestre)» e «Descanso completo» da ficha (o painel segue nas Ferramentas do Mestre) e o campo «Caminho da imagem» (a imagem se troca clicando no retrato).
- O diário técnico «D&D Concept — registro de combate» não aparece mais na lista de Diários (continua existindo; não apague).
- Botão «Cadastrar dados do livro» (aba Itens) com nome curto, que não vazava do quadro.
- O relógio do mundo agora ocupa toda a largura do chat, colado logo acima dele.
- Mundo de laboratório (não faz parte do pacote): pastas de itens reorganizadas em 5 pastas principais (Equipamento, Habilidades e talentos, Magias, Personagem, Regras e perigos), cada uma com uma cor só para tudo que está dentro; Dardo de zarabatana e Rocha do Geomante colocados nas pastas certas.

## 0.88.1

- **NPC novo nasce sem PV, resistências e BBA preenchidos** (só nível 1). Antes nascia com 10 PV em modo manual, o que desligava os dados de vida da ficha completa. Agora a ficha completa funciona normalmente; ao digitar o PV máximo na ficha de NPC, ele vira valor manual só se ainda não houver dados de vida (e o PV atual é preenchido junto).

## 0.88.0

- **Ficha de NPC (antes «Criatura»):** nova ficha compacta no estilo da ficha de NPC do PF2e, com as cores do sistema. Lado esquerdo: CA, CA de toque, PV (atual / máximo / temporários), iniciativa, resistências, BBA, deslocamento, RM, imunidades, fraquezas e resistências. Lado direito, em abas: Principal (atributos, ataques, perícias, sentidos, idiomas, habilidades e talentos), Inventário, Magias, Efeitos e Anotações.
- **Toda caixa é editável:** o Mestre digita o valor final (CA 25, PV 75, Fortitude +11, perícia +13, Força 22…) e o sistema grava só o ajuste necessário; o valor continua sendo calculado (itens, efeitos e condições seguem valendo). Cálculo puro e testado em `src/engine/npc/overrides.ts`.
- **Arrastar item para a ficha funciona** (itens, magias, talentos, equipamentos); as linhas também podem ser arrastadas para fora. Ataques têm bônus, dados de dano e tipo editáveis na própria linha; perícias podem ser adicionadas do livro ou com nome livre.
- NPC novo já nasce com nível 1 (ver 0.88.1 para PV e resistências).
- Iniciativa ganhou um ajuste manual (`direct.initiative`), usado pela caixa de iniciativa do NPC.
- **Removido o tipo «Ator de teste (demo)»**, que não servia para nada. O tipo interno do NPC continua `creature` (nenhuma ficha existente precisa de migração); só o nome mostrado mudou para «NPC».

## 0.87.17

- **Figuras recortadas de novo:** as 42 classes e 43 raças foram recortadas com um removedor de fundo por IA (birefnet). Acabaram os buracos nas roupas escuras e o contorno aparece só ao redor da figura de verdade.
- **Equipamento e perícias completos** na aba (antes cortados com «…»); as informações longas quebram em mais de uma linha.
- **Fichas completas de classe e raça:** o cabeçalho das tabelas (Item/Valor, Nível/BBA…) ficava claro sobre fundo bege e não dava para ler; agora tem letra escura.
- **«Ver na ficha completa» da divindade** abre na frente da janela «Escolher divindade» (a janela deixou de ser modal).
- **Arte das divindades mais visível:** camada extra com as cores reais da arte por cima da mistura com o fundo.
- **Heliod** ganhou a arte (página 299 do livro) e o retrato.

## 0.87.16

- **Aba lateral abre já com o primeiro item** (ou com a divindade que a ficha já tem), em classes, raças e divindades.
- **Subtítulos que faltavam:** 15 classes e a Grande Espiral ganharam um subtítulo curto, resumido da primeira frase da descrição do livro.
- **Fundo e detalhes por grupo:** cada classe, raça e divindade usa o cenário e os cantos do seu grupo, gerados no Flux. Raças: floresta, montanha, engrenagem, cidade, sombrio, vulcânico, selvagem, pântano, mar e etéreo. Classes: guerra, arcano, sagrado, natureza, astúcia e ofício. Divindades: celestial, natureza, sombrio, cósmico e forja. Cada grupo também tem a sua cor de destaque e de moldura. Lista dos grupos em src/engine/content/panel-theme.ts.

## 0.87.15

- **Aba lateral de detalhes (classes, raças e divindades):** nas janelas «Navegar — classes/raças» e «Escolher divindade», clicar num item abre uma aba à direita com a imagem do livro em destaque e o texto organizado. Classe: visão geral, como jogar e primeiros níveis. Raça: sobre o povo, características e habilidades raciais. Divindade: posto, tendência e o texto do livro. A janela se alarga sozinha na primeira escolha.
- **Um visual para cada tipo:** classe = moldura de aço e ouro com salão de guerra; raça = madeira e verde com floresta; divindade = céu estrelado com a arte inteira da divindade. Molduras, fundos e cantos gerados no Flux (assets/aba).
- **Figuras sem fundo:** 42 classes e 43 raças com a figura de corpo inteiro do Livro do Jogador, contorno claro leve. 42 divindades com a arte inteira (Heliod não tem arte no livro).
- Leitor do texto da aba em src/engine/content/browse-panel.ts, com testes (tests/browse-panel.test.mjs).

## 0.87.14

- **Imagens de raças, classes e divindades:** 43 raças, 42 classes e 42 divindades ganharam o retrato do Livro do Jogador (fundo preto removido, 256 px, nomeados pelo nome da raça/classe/divindade; Heliod não tem arte no livro). A moldura é provisória (raça couro, classe metal, divindade ouro) até o visual final (ADR-038). Script: `scripts/icones/png-para-webp.mjs` (opção `tirarFundo`).

## 0.87.13

- **Dano das magias:** 31 magias com dano de vários componentes agora têm o dano completo do livro (Arco Voltaico, Corrente de Gelo, Corrente de Relâmpagos, Meteoro, Gêiser, Grito, Retalhar, Sopro Congelante, Pedra Mágica e outras), com dano por nível, tetos e dano de especialista. O que sobra à mão aparece como nota no cartão da magia. Rajadas de Perfuratriz e dos 100 Cortes ganharam o +1d8 da rajada mística. Lista do que ficou de fora e por quê: docs/revisao-final/30-magias-dano-pendente.md.

## 0.87.12

- **Conferência do dano das magias com os livros:** 134 das 142 magias com dano batem com o texto; corrigidos Juízo Final (22d8, não 20d8) e os tipos de Raio de Gelo (frio) e Raio Elétrico (elétrico); 16 magias que tinham dano no livro e nenhum nos dados ganharam o dano (Ciclone, Chuva de Trovões, Detonação, Enervação, Pesadelo e outras). Lista das 69 que ainda faltam em docs/revisao-final/30-magias-dano-pendente.md.
- **Talentos:** triagem de todos os talentos sem automação (docs/revisao-final/31-talentos-sem-automacao.md).
- **Fichas com classe antiga:** novas ferramentas do Mestre `game.system.api.classCopies()` (só relata) e `refreshClass(id, true)` (guarda a tabela antiga na ficha e atualiza). Nada roda sozinho.

## 0.87.11

- **Munição da zarabatana:** novo item «Dardo de zarabatana» (homebrew: o livro cita o dardo mas não dá preço nem peso) e a Zarabatana passa a exigir dardo escolhido, como arco/besta/pólvora. O livro não tem funda, então não há munição de funda. Imagens novas do dardo e da Rocha do Geomante.
- **Geomante:** Manipular Eletricidade paralisa (Fortitude, todos na área), Manipular Fogo deixa sufocado (nova condição: -2 ataque, -3 Concentração, Fortitude com desvantagem) e Manipular Madeira tira 2d6 de Força e Destreza por 1 min de quem falhar na Fortitude. Tudo aplicado sozinho pelo cartão de uso (novo campo `then` no teste de resistência).
- **Oratório Santificado (magia conjunta):** o 2º conjurador precisa estar a 1,5 m, conhecer a magia e ter espaço do círculo; ao aceitar, gasta o espaço e também concentra (Div. p.33).

## 0.87.10

- **Durabilidade mágica automática (decisão de Lucas):** item mágico ganha +4 dureza e +10 PV, mais o bônus da raridade (Raro +5/+11, Muito Raro +11/+15, Lendário +14/+17, Artefato +20/+20), segundo o Livro dos Itens p.3. Recalcula sozinho quando a raridade muda (refinação, propriedade, minério, edição) ou o item é criado; o valor-base do material que você digitar é preservado. O livro não traz tabela de dureza por material, então a base continua sendo digitada na ficha.
- **Selo estendido (D-24):** pedidos de partilha de dano e de ajuste de objeto também são conferidos pelo Mestre contra edição da mensagem.

## 0.87.9

Decisões de Lucas (23/12/2026) aplicadas:
- **Munição:** arma de arco, besta ou pólvora só ataca com munição escolhida na aba de combate (menu abaixo da arma); cada disparo gasta 1 da quantidade do inventário. Arco usa Flecha, besta usa Virote, pólvora usa Bala.
- **PV fora das mensagens:** o chat mostra só o dano ou a cura; nada de PV atual/máximo (inclusive no painel do Mestre, nos testes de morte, sangramento, cura e ressurreição).
- **Bônus morais contra o alvo não somam** (Cego, Caído, Surdo, flanco): vale o maior. Luz e circunstância seguem somando.
- Falsificador: +2 (vale o maior entre perícia e talento).
- Doenças e venenos: teste de hora em hora (também doença longa) e não se contrai o mesmo mal duas vezes (R95 p.377).
- Criatura Grande ou maior ganha os dados de vida extras do tamanho (Grande +3, Enorme +8, Imenso +24, Colossal +36).
- Ficha do item mostra o bônus de durabilidade de item mágico por raridade (Livro dos Itens p.3).

## 0.87.8

- Teste de Concentração automático: ao perder PV com magia de concentração ativa, o Mestre rola o teste (CD 15 ou metade do dano, o maior) e a magia termina se falhar; falhar no teste manual de manter também encerra a magia.
- «Rolar dano/resistência de todos os alvos» agora funciona para o Jogador contra tokens do Mestre; botão de dano da magia chama-se «Rolar e aplicar dano».
- Manipular Rochas cria a arma temporária «Rocha do Geomante» (2d6+4 concussivo, 12 m, crítico 20/x3) por 1 rodada.
- Dados de classe do mundo corrigidos pelo livro: Reflexos do Senhor da Guerra e do Xamã; chi do Monge do 2º ao 20º nível.

## 0.87.7

- Dano, efeito de magia e efeito de crítico rolados pelo Jogador contra um alvo do Mestre agora são aplicados na hora pelo Mestre conectado (antes ficava «aguardando o Mestre»). O selo contra dano adulterado continua conferido; se ele falhar ou faltar, não aplica sozinho. Opção de mundo «Aplicar sozinho o que o jogador rolou» (ligada) para desligar.
- Efeitos que só existiam no campo manual dos itens do mundo foram para a tabela do sistema (antecedentes como Artesão e Tutor, e talentos como Sangue Ofídico, Passos Silenciosos, Alma Musical…), conferidos com o livro; o campo manual desses 83 itens foi esvaziado no mundo (cópia em docs/revisao-final/backup-efeitos-manuais.json).

## 0.87.6

- Varredura completa de armas (89) e armaduras/escudos (88) no Foundry real: dano e CA conferidos. Escudo com limite de Destreza (Escudo Grande de Corpo, Des máx. +2) agora limita a Destreza na CA.
- Hibernar recupera o dobro do VALOR de Constituição (livro), não do modificador; Descanso de Urso continua dobro do modificador.

## 0.87.5

- Magia pessoal sem área, ataque nem teste (Escudo Arcano, por exemplo) passa a valer para o próprio conjurador sem precisar marcá-lo como alvo; antes o espaço era gasto e nada acontecia.

## 0.87.4

- Revisão final, correções conferidas no livro: dano contra alvo Imenso deixa de falhar; magia lançada por varinha, pergaminho ou item não soma o modificador do atributo (LJ p.386); Explosões (Congelante, Flamejante, Trovejante) dão +1d10 por multiplicador de crítico (×3 = 3d10); a etiqueta «constructo» estava escrita «construto» em 5 itens (flecha e bala de adamante, Recobrir com Adamante, Estilhaçador, Martelo da Desconstrução).

## 0.87.3

- Revisão final: carga com Força 27 ou mais usa ×13 (média) e ×19 (pesada) do valor da Força (decisão de Lucas, ADR-087).
- Segurança do dano (achado S-01): o Mestre guarda uma cópia fiel dos dados rolados e recusa aplicar um dano cuja mensagem foi alterada pelo jogador; também impede aplicar o mesmo dano duas vezes. Sem Mestre conectado na hora da rolagem, aplica com aviso «sem conferência».
- Ficha do Grupo: a descrição de benefício deixa de aceitar HTML (achado ACH-183 do auditor).

## 0.87.2

- Ruína: os +2d6 causam dano do tipo da arma (informado por Lucas).

## 0.87.1

- Preços da refinação (+1 a +5) e de todas as propriedades de armas e de armaduras/escudos vêm da tabela do livro (informada por Lucas); só o degrau mais alto (Impactante, Resistência a Energia/Magia, Fortificação) cobra. O que não está na tabela continua «pendente».
- Ruína: a lista de escolha é a dos itens «Subtipos» do mundo (60 opções).
- A aba mostra o que cada propriedade aplica com o tipo de dano («+1d6 de dano (fogo)»); Fortificação aparece no nome só com o grau (Leve, Moderada, Pesada), sem a porcentagem.
- Corrigido: salvar um item que não é arma (armadura, escudo…) mostrava «Dano inválido ""».

## 0.87.0

- **Nova aba «Aprimoramentos»** na ficha de arma, armadura e escudo: refinação (+1 a +5), minério e propriedades (lidos das pastas «Propriedades…» e «Minérios…» do mundo).
- O nome é composto sozinho no padrão do livro («Espada Longa Flamejante Afiada +2»); novo campo **Apelido** (ex.: «Corta-Vidas») vence o nome composto. O nome original do item não muda.
- **Valor e raridade** recalculam a cada mudança (partindo do valor original, sem somar duas vezes); raridade pelas faixas do livro. Preço da refinação e das propriedades **pendente** (o livro não traz): fica marcado «pendente» e não é somado.
- Automação: refinação agora soma ataque e dano das armas; Flamejante/Congelante/Trovejante/Malévola, Afiada, Comandante, Sagrada, Explosões, Ruína, Impactante (+1 dado da arma por degrau), Célere, Translúcida, Brisas, Resistência a Energia/Magia. As outras propriedades aparecem como «manual».
- Regras iguais (mesmo tipo/condição) agora se somam para caber nos 4 espaços de regra da arma.
- Barra lateral: «Deslocamento (M)» não vaza mais para fora do quadro.

## 0.86.2

- Perícias: textura de volta (só mais escura) e perícias treinadas em destaque outra vez.
- Quantidade dos itens sempre aparece (itens sem quantidade gravada contam como 1).
- Navegar: removida a marca duplicada das caixas de seleção.

## 0.86.1

- Perícias: fundo dos nomes bem mais escuro para leitura.
- Navegar (magias, equipamentos, habilidades): caixas de seleção próprias (marca centralizada), mais espaço entre opções e filtros ocupando toda a altura.
- Atributos: removido o quadrado marrom atrás dos arcos.
- Barra lateral: CA e CA de toque em escudo de ferro enferrujado (imagem nova `escudo.webp`); barras de PV e estamina com trilho de metal e preenchimento texturizado.
- Aba Geral: cartões em duas colunas (Classe/Raça, Subtipos/Antecedente, Tendência/Divindade, Posição social/Tamanho/Altura/Peso, Idiomas), sem mudar nenhuma função.

## 0.86.0 — Texturas por aba em couro, ferro e bronze; botões de metal e couro; manequim novo
- Cada aba da ficha tem sua textura de fundo com desgaste e um toque de ferrugem nos cantos: Geral (couro vermelho), Combate (aço com ferrugem), Perícias (bronze azinhavrado), Inventário (couro de mochila), Habilidades e talentos (latão azulado), Magias (ferro violeta), Efeitos (ferro queimado), Biografia (couro verde-azulado).
- Os cartões (grupos, moedas, carga, painel de detalhes) alternam metal e couro com filete chanfrado, em contraste com o fundo de cada aba.
- Botões: metal escovado por padrão; os de ícone (quantidade, editar, excluir) em couro; os de ação principal (Atacar, Conjurar, Usar) em couro tingido com a cor da aba; os ligados (Equipado, posturas) em metal tingido.
- Boneco de equipamentos: figura humana de corpo inteiro em aquarela (camisa, túnica, calça e botas simples), pontos do corpo refeitos; a imagem do item agora tem exatamente o tamanho do quadrado.
- Moedas em duas colunas na coluna da lista do Inventário.

## 0.85.1 — Barra lateral em ferro, PV temporário clicável, boneco reorganizado
- Barra lateral: fundo e blocos em ferro levemente enferrujado (textura nova), rebites de latão, botões e quadros no mesmo metal; títulos menores para não quebrar linha.
- PV temporário: saiu o selo abaixo do título «Pontos de Vida». A barra azul agora tem o mesmo tamanho da de vida, um tom de azul diferente por fonte, e **cada pedaço é clicável** (a lista de fontes também). A janela de ajuste ganhou contadores −10 −5 −1 +1 +5 +10 e, ao trocar a fonte, mostra o valor dela.
- Inventário: moedas e carga foram para o alto da coluna da lista, e o boneco ficou maior. Os espaços ficam numa só coluna; os quadradinhos dos itens ficam afastados do corpo, ligados por uma linha ao ponto do corpo (bijuterias embaixo, sem linha). Em janela estreita o boneco vem acima da lista.
- Imagens dos itens do boneco: agora seguem o modo «Moldura dos ícones» (antes apareciam como saquinho branco no modo automático e sumiam nos quadradinhos).

## 0.85.0 — Boneco de equipamentos, carga automática, várias RD, barra lateral nova
- Inventário: o resumo do lado direito foi trocado pelo **boneco de equipamentos** (espaços: cabeça, face, pescoço, ombros, corpo, antebraço, pulsos, mãos, 2 dedos, cintura, pés, vestimenta, 3 bijuterias). Cada espaço mostra a imagem do item equipado, a quantidade de usos (atual/total) quando houver, um botão para ver a descrição e outro para desequipar. Equipar um item num espaço cheio desequipa o primeiro da lista naquele espaço. Acessório com espaço escolhido passa a poder ser equipado. A caixa de Carga continua no topo da aba.
- Carga (livro, p. 375) automática: passou do limite, a ficha cria sozinha a condição «Carga Média» (-4 ataque/iniciativa, deslocamento pela metade) ou «Carga Pesada» (-6 ataque, -8 iniciativa, -6 Reflexos, deslocamento 3 m, sem correr); tirou peso, a condição sai. O dono recebe um aviso privado. A exaustão por hora de carga pesada continua manual.
- Várias RD: a janela de Defesas agora tem uma linha por RD (valor e exceção). Em cada golpe vale a RD que mais reduz entre as que se aplicam (não se somam; interpretação a confirmar — ADR-085).
- Estamina máxima não sobe mais com bônus temporários de ataque (ex.: Lutar na Ofensiva); só a base de ataque conta.
- Comida e água do grupo: 1 ração alimenta uma pessoa por 4 h; 1 cantil dura 9 h.
- Ficha do Grupo: marcas de porcentagem nas barras de PV (10/30/50 %) e estamina (50 %).
- PV temporário: selo azul «+N PV Temp.» no alto da barra de vida, barra azul segmentada por fonte e lista de fontes; clicar no selo ou na fonte abre a janela para **ajustar o valor** (zero remove a fonte); selo do ferimento (Machucado/Ferido/Ferido Gravemente).
- Barra lateral: cabeçalhos com ícone, barras de PV e estamina maiores com brilho de vitral.

## 0.84.6 — Ficha do Grupo na Catedral de Vitral; benefícios de equipe automáticos e conferidos com o livro
- Ficha do Grupo: abas em metal e dourado, cartões dos membros com retrato em moldura, barras de PV/estamina, quadros de CA e resistências e etiquetas de condição; idiomas em etiquetas; perícias do grupo separadas em Físicas/Mentais/Sociais com faixas coloridas; suprimentos e benefícios em cartões de couro.
- Benefícios de equipe: cada linha agora diz quem recebe (todos, só o líder da tarefa ou só os companheiros). Quando o livro só exige presença na cena (grupo inteiro, líder ou aliado), o efeito liga SOZINHO e vale na ficha e nas rolagens; sai sozinho quando alguém sai da cena. Os demais continuam como caixa para o jogador ligar.
- Corrigido o que estava trocado: +2 de CA do alertado é do Assobiar Baixinho (não do Reposicionar Formação); +4 no ataque da investida é do Incentivar Investida; +1 competência à distância é do Apontar o Alvo. Líder: Artistas Unidos (+5), Conhecimento Compartilhado (+2), Vasculhar Ambientes (+2 líder / +1 demais), Treinamento Médico (vantagem do líder).
- Novos: Espírito de Guerra (+1 dano), Emboscada Astuta (+1d6), Carga Acumulada (+1 por companheiro, máx. +5), Aventureiros Focados (+3 contra exaustão), Se Movimentando Taticamente (+1,5 m). Reposicionar Formação e os demais sem número ficam só como lembrete.
- HUD: rótulo «Iniciativa» menor para não vazar do quadro.

## 0.84.5 — HUD: moldura retangular, quadros iguais, barras maiores, perícias por grupo
- Retrato em moldura retangular (bronze, couro e joias) que ocupa a altura toda do quadro; a moldura em arco foi removida.
- CA, CA de toque e Iniciativa em três quadros do mesmo tamanho, cada um com o rótulo em cima.
- Barras de PV e estamina maiores, com ícone redondo, aro de metal, brilho e números dentro.
- Lista de Perícias da HUD separada por grupos (físicas, mentais, sociais) com faixas coloridas.

## 0.84.4 — retrato sem fundo preto e HUD mais compacta
- A moldura do retrato agora tem fundo transparente (sem o retângulo preto); HUD mais compacta e tamanho padrão 1,1 (cerca de 10% menor que a 0.84.3).

## 0.84.3 — HUD em três quadros de mesma altura, couro e metal
- Quadros: retrato (com ficha/grupo/cadeado/descanso), ações + atributos + resistências + posturas, e atalhos de macro, todos da mesma altura. Os 6 botões de ação ficam em cima dos atributos, espalhados de ponta a ponta.
- Barras de PV e estamina como as da ficha (sem textura de vitral); CA no mesmo escudo da ficha; Iniciativa em botão dourado com rótulo e dado.
- Quadros em couro escuro com borda de metal e rebites; botões de aço. Nenhuma função mudou.

## 0.84.2 — HUD compacta e plana (estilo PF2e)
- Botões simples e escuros (sem textura de bronze/vitral), atributos em quadradinhos com uma tarja da cor de cada atributo, resistências e posturas planas, tudo mais junto. Ficha, grupo, cadeado e descanso ficaram colados ao retrato; a grade de ações ficou só com Ataques, Magias, Itens, Habilidades, Perícias e Estamina. O retrato em arco com moldura foi mantido. Nenhuma função mudou.

## 0.84.1 — HUD em blocos abertos e 20% menor
- A HUD deixou de ser uma placa única: agora são blocos separados (retrato com PV/estamina/CA, atributos com resistências e posturas, grade de ações e atalhos de macro), como no modelo de Lucas. Tamanho padrão 1,2 (20% menor que a 0.84.0); o ajuste «Tamanho da HUD» continua. Ficha, grupo e cadeado foram para a grade de ações. Nenhuma função mudou.

## 0.84.0 — nova HUD «Catedral de Vitral»
- **HUD remodelada e 50% maior** (ajuste do cliente «Tamanho da HUD», 1 a 2, padrão 1,5): placa de couro e bronze, retrato em arco com moldura dourada, barras de PV/estamina de vitral (rubi e âmbar), atributos em arcos de vitral, resistências coloridas (Fortitude vermelho, Reflexo amarelo, Vontade roxo), CA em escudo, botões de bronze e janelas de listas em couro. Mesmas ações e botões de antes (nenhuma função mudou).
- Imagens novas (Flux): moldura em arco, vitral de PV, vitral de estamina e placa de bronze.
- Perícias: faixas dos grupos um pouco mais escuras (pastel médio).

## 0.83.4 — defesas de dano em tabela e faixas finas
- **Defesas de dano:** nova janela (botão no Estado de combate) com RD (quantidade + «não vale contra») e tabela de tipos de dano com Imune / Vulnerável / Resistência, em vez de campos de texto. Grava nos mesmos campos; tipos desconhecidos já escritos são preservados. Regras conferidas no Livro do Jogador (RD só em dano físico, mínimo 1; RD x/- reduz todo físico; resistência pode zerar; vulnerável = dobro; imune = zero) — o motor de dano já seguia isso.
- **Perícias:** faixas dos grupos mais finas, pastéis e com texturas diferentes por grupo.

## 0.83.3 — faixas de grupo das perícias
- Faixas FÍSICAS/MENTAIS/SOCIAIS claras, com ícone e ponta, para não se confundir com as perícias treinadas (que seguem a cor do grupo); G e A alinhados às colunas em qualquer largura. Ícone do dado do Agarrar não vaza mais da caixa.

## 0.83.2 — dano no chat por alvo, reverter dano, perícias e moedas
- **Chat de magia:** agora cada alvo recebe seu cartão de dano (valor final, aplicado ou não, metade/crítico); antes só saía a mensagem de quem teve dados rolados.
- **Reverter dano (Mestre):** ícone ↺ nos cartões de dano de arma, de magia (cartão da magia e cartão de cada alvo) e da divisão de dano. Funciona também em tokens não vinculados; mostra «já revertido» depois.
- **Perícias:** G e A dentro da faixa de cada grupo (sem linha extra); perícias treinadas voltam à cor do grupo; avisos de pontos menores.
- **Moedas:** campos mais largos (1000+ cabe), platina azulada para não confundir com a prata.
- **Resistências:** Reflexo amarelo.

## 0.83.1 — correções do cartão de magia e ajustes da ficha
- **Dano de magia:** corrigido o erro «Use um ID ASCII estável…» em alvos com RD «mágico» (acento). Textos com acento nas listas de defesa viram id sem acento.
- **Cartão de magia:** a imagem da magia usa a mesma imagem (com moldura) da ficha.
- **Forçar:** removida a linha de soma detalhada abaixo do cartão.
- **Perícias:** títulos FÍSICAS/MENTAIS/SOCIAIS mais fortes; treinadas em marfim (não se confundem com a cor do grupo); colunas **G** (graduações) e **A** (ajustes manuais); pontos de perícia e aviso de treinadas a mais maiores e piscando quando incompletos.
- **Ficha lateral:** CA sem o ⓘ (clicar no escudo ainda abre o cálculo); resistências em cores diferentes; BBA, Iniciativa etc. centralizados; **Agarrar** agora rola (d20 + bônus de agarrar).

## 0.83.0 — visual: cartão de magia, Navegar compacto, atributos só na Geral, moedas com imagem
- **Chat de magias:** cabeçalho com a imagem da magia; clicar nele abre/fecha a descrição. Barra de botões só com o que a magia pede (marcar mais alvos, teste de resistência de todos, dano, área, invocar, dissipar). Cada alvo vira uma linha com selo **Sucesso/Falha (ou Acertou/Errou) + total**; clicar no alvo abre o detalhe do teste; o dano aparece como número final ao lado do nome.
- **Novo botão «Marcar mais alvos»:** acrescenta ao cartão os alvos selecionados no mapa depois de conjurar (mesmas exclusões e limite da conjuração).
- **Navegar:** filtros ocupam a altura toda, opções em colunas; itens com fundo alternado.
- **Ficha:** os seis atributos aparecem só na aba Geral; as outras abas ganham altura. Moedas com imagem (platina, ouro, prata, cobre) em quadros separados.
- Ainda não feito: o dono do alvo rolar a própria resistência pelo cartão (muda quem tem autoridade de rolar; precisa de decisão).

## 0.82.0 — visual: couro e metal, dados no chat, vantagem/desvantagem em botões
- **Janelas e chat:** a faixa de vitral das barras de título e dos cartões do chat foi trocada por couro com costura e rebites de metal (nova imagem Flux).
- **Chat:** nos cartões de golpe, confirmação e dano, clicar no número agora abre os dados que saíram (igual à rolagem de testes); o ícone do dado, que aparecia cortado, foi corrigido.
- **Janela de rolagem:** vantagem, normal e desvantagem viraram três botões grandes (verde, dourado, vermelho) em vez de quadros soltos; o campo continua o mesmo.

## 0.81.0 — visual: janelas, caixas de diálogo, rolagens e chat no estilo vitral
- **Todas as janelas** (confirmações, escolhas, rolagem, Navegar, item, painel de combate, grupo, calendário, ferramentas) agora têm barra de título de vitral, fundo de couro escuro, bordas de bronze/dourado, botões e campos escuros. Só tela: nenhuma ação mudou.
- **Chat:** todas as mensagens (texto, cartões de golpe/magia, testes, dado de vida, «Forçar») usam o mesmo cartão marrom/dourado com faixa de vitral no topo; a rolagem nativa (fórmula/total/detalhes) ficou escura com dourado, em vez de branca.
- **Painel de detalhes:** a imagem do item/magia acompanha a linha selecionada também ao abrir a ficha ou trocar de aba (antes podia ficar com o saquinho até clicar em outra coisa).
- Novas imagens (Flux): faixa de vitral, textura de couro escuro, divisor dourado (US$ 0,07).
- O calendário mantém o tom da estação do ano (de propósito).

## 0.80.2 — visual: cavaleiro do vitral com elmo fechado
- Nova imagem do cabeçalho: o mesmo vitral (lua, castelo, árvore seca, corvos), agora com o cavaleiro de elmo fechado; enquadramento ajustado para mostrar elmo e espada.
- **Perícias treinadas** bem mais destacadas: faixa lateral, fundo, nome e estrela na cor do grupo (Físicas vermelho, Mentais azul, Sociais dourado).

## 0.80.1 — visual: cliques do painel à prova de falha, vitral de verdade, perícias expandidas alinhadas
- **Cliques no painel de detalhes:** o painel agora responde ao *apertar* do mouse (antes esperava o *soltar*). A linha é arrastável e, com a mão tremendo um pouco, o clique virava «arrastar» e nunca chegava; uma redesenhada da ficha entre apertar e soltar também o perdia. Vale para Magias, Inventário e Habilidades e talentos; clicar em qualquer parte da linha (fora dos botões) já escolhe o item. Só tela, nada é gravado.
- **Cabeçalho:** vitral novo feito só de painéis planos de vidro colorido com chumbo grosso (cavaleiro ajoelhado, lua, castelo, corvos), como as referências; cabeçalho mais alto; retrato maior ocupando a altura toda; «Rolar d20» embaixo de «Editar ficha»; medalhão do nível sem o canto preto.
- **Perícias:** ao abrir a edição de uma perícia, a linha ocupa a largura toda e os campos ficam alinhados.
- **Habilidades e talentos:** lista mais larga que o painel, linhas numa linha só; nome das abas laterais com linhas juntas.

## 0.80.0 — visual: ajustes pedidos por Lucas após testar a 0.79.0
- **Cliques no painel de detalhes:** clicar no nome de uma magia/item/habilidade agora sempre atualiza o painel (antes o clique rápido ou durante outra ação era ignorado). Só tela, nada é gravado.
- **Imagem no painel:** o painel mostra a mesma imagem (e moldura) da linha clicada.
- **Base preta:** o fundo azul-ardósia virou preto; as cores de cada aba continuam como destaque.
- **Cabeçalho:** vitral novo, com chumbo grosso e vidro colorido (castelo ao luar, estandarte do leão), cabeçalho mais alto e retrato maior.
- **Perícias por tipo:** Físicas, Mentais, Sociais (e Outras, para as criadas à mão), cada grupo com título colorido; só muda a exibição, a ordem das perícias nos dados continua igual.
- **Painel lateral:** CA de toque sem a borda dupla antiga; «Visão» com rótulo e valor em tamanhos parecidos.
- **Aba Geral:** letras menores e cartões que não quebram o nome; **Habilidades e talentos:** linhas mais juntas.

## 0.79.0 — visual: cabeçalho novo, cores por aba, painel de detalhes em Magias, Inventário e Habilidades
- **Tamanho:** a ficha de personagem abre maior (1180×860; o Foundry reduz sozinho se a tela for menor).
- **Cabeçalho:** vitral novo, detalhado e melancólico (catedral inundada, corvos, cavaleiro sob a lua); escurece à esquerda para o nome ficar legível.
- **Cores e contraste:** a área de conteúdo ficou azul-ardósia (fria) e o painel lateral em couro (quente); cada aba tem a sua cor (Geral vermelho, Combate laranja, Perícias verde, Inventário bronze, Habilidades azul, Magias roxo, Efeitos fogo, Biografia verde-água) nos títulos, cartões e botões; linhas alternadas e destaque ao passar o mouse; botões de ação (Conjurar, Atacar, Usar) coloridos; PV vinho, estamina âmbar, resistências azuis, estatísticas verdes.
- **Painel de detalhes** (janela larga): clicar no nome de uma magia, item ou habilidade mostra ao lado a imagem, escola/círculo, componentes V/S/M (com o material), tempo, alcance, duração, resistência, RM, dano e, para magias com área, a **figura da área** desenhada com os mesmos quadrados do «Posicionar área» (1 quadrado = 1,5 m); em itens: categoria, empunhadura, dano, armadura, peso, preço, durabilidade, raridade; em talentos/habilidades: pré-requisito, origem, usos. Os botões do painel (Conjurar, Usar, Enviar para o chat, Abrir) apertam os botões da própria linha — nada novo foi criado. Em janela estreita o painel some e o nome volta a expandir a linha como antes.
- **Magias:** medalhões dos espaços por círculo (anel que esvazia conforme usa). **Barras:** marcas em 10%, 30% e 50% (PV: Ferido Gravemente, Ferido, Machucado) e 50% na estamina (Estamina Reduzida). **Aba Geral:** imagens maiores nos cartões e idiomas como etiquetas. **Biografia:** texto em fundo de pergaminho.
- Só visual e leitura: nenhuma regra, fórmula ou dado mudou. Novo módulo puro `engine/spells/area-figure.ts` (desenho da área) com teste.

## 0.78.0 — visual: ficha «Catedral de Vitral» (primeira entrega: moldura nova, painel lateral, atributos e abas)
- **Novo visual da ficha do personagem** (modelo A escolhido por Lucas, ADR-084): cabeçalho com vitral gótico e medalhão de nível, retrato em arco, seis atributos em vitrais coloridos (visíveis em todas as abas), abas como botões de vidro colorido na coluna da direita (no tamanho pequeno vão para o topo), cartões escuros com filete de bronze.
- **Painel lateral:** escudos de bronze para CA e CA de toque, placas para resistências e estatísticas; vida e estamina em placas de couro e bronze.
- **Só visual:** nenhum botão, campo, ação, regra ou fórmula mudou (todos os `data-action` continuam). A barra de atributos saiu da aba Personagem e agora aparece no topo de todas; a barra de abas mudou de lugar (teste ajustado: `aria-orientation` vertical).
- Imagens novas em `assets/ficha/` (3 arquivos WebP, ~130 KB); o estilo vale só para a ficha de personagem (criaturas, itens e outras janelas não mudam).
- **Ajuste pedido por Lucas:** o retrato saiu do painel lateral e ficou no cabeçalho, à esquerda do nome/raça/classe; o painel lateral ganhou espaço (vida, estamina, CA, resistências e estatísticas aparecem sem rolar tanto). Links dentro dos cartões (divindade, posição social) voltaram a parecer texto.
- Falta (próximas versões 0.78.x): refinar cada aba uma a uma (Personagem, Combate, Perícias, Inventário em «boneco» por parte do corpo, Habilidades, Magias em medalhões por círculo, Efeitos, Biografia), depois chat e HUD.

## 0.77.0 — HUD com aba de Habilidades, itens da ficha nos macros, «enviar para o chat» e Navegar no inventário
- **Macros:** arrastar qualquer item da ficha (arma, magia, habilidade, talento, consumível…) ou da HUD para a barra de macros do Foundry (ou para os espaços da HUD) cria um macro com a imagem do item. O macro faz o mesmo que o botão do item: ataca (arma), conjura (magia; se prepara magias, usa uma preparada), usa/ativa (itens e habilidades com regra ou usos) e, quando não há nada para ativar, manda a descrição para o chat. Arrastar o mesmo item de novo reaproveita o macro. Só guarda o UUID do item; para desfazer basta apagar o macro. Jogadores precisam da permissão de macros de script do Foundry.
- **Enviar para o chat:** botão com balãozinho ao lado de Editar em Habilidades e talentos, Magias, Inventário (e nas linhas de ataque e nos cartões de classe/raça): manda a imagem e a descrição do item. Não ativa nem gasta nada.
- **Inventário:** cada tipo (Armas, Armaduras e escudos, Acessórios, Consumíveis, Tesouros, Outros) tem o botão Navegar (lupa) que abre a lista só daquele tipo para adicionar; os tipos aparecem mesmo vazios.
- **HUD:** nova aba **Habilidades** (talentos e habilidades com regra de uso, com restantes/total); **Itens** agora só lista itens do inventário, com a quantidade (×N) e os usos restantes/total; **Magias** com os círculos separados por faixas.
- Janela Navegar: as imagens das magias (vitral) saíam espremidas (44×34) e coladas no texto; agora quadradas, 44×44, com espaço.

## 0.76.1 — visual: imagens nas janelas Navegar, no HUD e nas condições do token
- **Janelas Navegar** (talentos, magias, habilidades… todas as abas de filtros): cada linha mostra a imagem do item (pronta, com moldura) no lugar do saquinho.
- **HUD do token:** as listas de Ataques, Magias e Itens mostram a imagem do item. Os efeitos de status (condições) do token usam o desenho da condição (placa) no lugar do ícone genérico; os efeitos já existentes são atualizados pelo Mestre ao abrir o mundo.
- **11 desenhos novos de condição** (placa, estilo das outras condições): Machucado, Ferido, Ferido Gravemente, Estamina Reduzida, Morrendo, Cobertura Leve/Média/Total, Lutar na Defensiva, Lutar na Ofensiva e Defesa Total; Medo I–IV usam o desenho de Medo.
- **Ficha do item:** o contorno cinza fino em volta da imagem (que parecia uma borda a mais, como no medalhão de «Escolhido do Destino») foi removido das imagens prontas.
- Quem não está no modo «Automática» continua vendo as imagens de antes.

## 0.76.0 — visual: imagens já com a moldura (assadas), cartões da aba Geral e Quick Insert uniformes
- **Imagens prontas:** em `assets/icones/prontas/` há uma imagem para cada combinação desenho+moldura+numeral usada pelos itens do mundo (3.860 arquivos, ~28 MB, média 7 KB; 132 px, nítidas até 3× de zoom). No modo automático o sistema só troca o `src` — o Foundry não monta mais a moldura por CSS, o Quick Insert não "pisca" nem perde a moldura ao rolar a lista e todos os lugares mostram a mesma imagem. Combinação sem arquivo pronto continua caindo na moldura por CSS (nada quebra).
- Gerado por `scripts/icones/assar-molduras.mjs` (usa o mesmo CSS do sistema, no Edge) a partir de `montar-combinacoes.mjs`; **se uma moldura ou o CSS dela mudar, é preciso assar de novo** (ver docs/ICONES-GUIA.md).
- **Cartões da aba Geral** (antecedente, subtipo, posição social): ícone sempre com 34 px, igual nos três; a posição social voltou a mostrar o desenho (antes só o texto) e sem a plaquinha, porque o nome já está ao lado.
- **Quick Insert:** imagens com 34 px, mesmo tamanho da lista lateral.

## 0.75.4 — visual: Quick Insert, efeitos, escolhas e golpe desarmado com imagem; margens da ficha
- **Quick Insert:** os resultados de itens do mundo mostram o desenho e a moldura do sistema (modo automático), com a mesma regra da lista lateral.
- **Aba Efeitos da ficha:** condicionais ativadas por item, efeitos de magia e efeitos ativos mostram a imagem do item de origem (sem desenho próprio, nenhuma imagem é mostrada em vez do saquinho padrão).
- **Escolhas herdam a imagem do pai:** um item com escolha entre parênteses («Especialização (Abjuração)») usa o desenho de «Especialização»; vale para talentos, habilidades, magias e equipamentos.
- **Golpe Desarmado** ganhou imagem (punho com faixa de couro) e as armas naturais («Garras (natural)») uma imagem de garra.
- **Ficha:** a coluna do ícone no inventário tem sempre o mesmo tamanho (com ou sem moldura) e as linhas ganharam folga nas laterais (imagem e lixeira não encostam mais nas bordas).
- **Grafia:** «Especializção» corrigida para «Especialização» na tabela de automação (a grafia antiga continua aceita nos itens já criados) e no desenho do mapa.
- Só exibição; nenhuma regra mudou.

## 0.75.3 — visual: melhorias da revisão final (autorizadas pelo Lucas)
- Cápsulas (velocidade, vigor, batalha, antitoxina) viram ampolas de vidro com rolha e cinta de latão (símbolo do efeito); a antitoxina troca a cruz por uma folha, e a Bala antitoxina também.
- Rajadas sombrias (necrótica, cáustica, dissipadora) deixam de parecer seringa: agora são feixes de energia.
- 9 habilidades com rosto fraco viram objetos: Corpo Magro, Evasão, Dança do Corpo Rígido, Dança do Ventre, Esquiva Sobrenatural (e Aprimorada), Forma de Espírito, Perito em Duelo, Ritmo Caótico.
- Botão de Pânico (gema vermelha em placa de ferro com espinhos), Chave Ajustável (chave antiga de latão) e Kit de Primeiros Socorros (bolsa de couro, sem alfinete).
- Só exibição. Dependem de decisão de regra e ficaram como estavam: escudos mágicos com `gear.metal`, Magia Penetrante, Habilidade Divina, plaquinha das posições sociais, cruzes divinas.

## 0.75.2 — visual: revisão final das imagens (rodada 2, depois da revisão dentro do Foundry)
- Revisão **dentro do Foundry real** (moldura aplicada, 4 revisores em sequência): 4.150 itens com moldura vistos, 3.651 arquivos únicos respondendo 200, nenhuma imagem faltando; Classes, Raças e divindades continuam sem imagem por decisão.
- **Desenhos refeitos (último recurso):** 14 magias com fundo na cor errada ou lâmpada elétrica (detectar magia, onda psíquica, já sabia, enfraquecer o intelecto, caminho para o exílio, forma celeste, iluminação, descansar como a vida, fortalecer estrutura, muralha de espinhos, preencher com madeira, toca da besta, supersimplificar, despertar intelecto), Retalhar, Resistir ao Frio Maior (volta a ter desenho próprio), Tiara do Futuro Próximo (sem mostrador de relógio), Maximizar Magia (sem pseudoletras), Desordeiros (mancha), Inspirar Dano (lâmpada elétrica), Escapar Ileso, Presas de Raposa.
- **Ligações corrigidas:** Transferência de Vida × Tranca Dimensional, Ressecar a Vida × Retalhar e Presas de Raposa × Presas de Serpente tinham o desenho trocado.
- **Retoque sem IA:** 15 itens escuros clareados (balas, mantos, bandanas, poção de erva preta…), 16 magias das sombrias e outras escuras clareadas, 11 habilidades escuras, 4 talentos escuros; 33 talentos com aro próprio ampliados para não formar aro duplo; Pérola do Poder e Manuais deslocados para a plaquinha não cobrir; cabeça de touro, cavaleiro por natureza e tiro na cabeça com mais margem no losango.
- Script `retocar-webp.mjs` ganhou `gama` e `transformar` (escala e deslocamento). Só exibição; nenhuma regra mudou.

## 0.75.1 — visual: revisão final das imagens (rodada 1)
- Vistoria de todos os 3.653 desenhos (11 pastas) em pranchas, com triagem automática e ampliação das suspeitas (6 revisores em paralelo, no disco).
- **Retoque sem IA** em ~120 desenhos: texto/letras apagados (talentos, magias, habilidades), faixa preta de borda cortada (talentos e referências), cor da tradição da magia ajustada (divina dourada, arcana azul, silvestre verde, sombria roxa), vitrais de referência recentrados, condições escuras clareadas.
- **Ligações trocadas** (desenho no lugar certo): 6 pares de magias deslocadas (ossos de ferro, golens, passos trovejantes, moeda espiã, lâminas de chumbo, mira abençoada) mais 4 cadeias (palma do trovão, imolação, memória do rio, mentalidade/obediência) e habilidades (lutar sujo, maestria em flechas/terreno); Passo das Brumas e Resistir ao Frio Maior passam a usar o desenho do Passo Nebuloso e do Resistir ao Frio Menor.
- **67 desenhos refeitos** (último recurso): rostos fora de lugar, texto, anacronismos (algemas, bota militar, muletas de tubo, copo de vidro), pessoa onde era objeto (kit de disfarce, traje de entretenimento), cruz em acessórios e runa, desenho trocado.
- Scripts: `retocar-webp.mjs`, `png-para-webp.mjs`, `refazer-revisao.mjs`; `revisao-pranchas.mjs` com perfil separado do Edge para as capturas.

## 0.75.0 — visual: idiomas e subtipos
- Idiomas (71): uma imagem só para todos, duas cabeças de perfil (humano e elfa) sob uma faixa de runas inventadas, em moldura redonda de corda trançada.
- Subtipos (60): uma imagem só para todos, rostos de povos e criaturas (humanos, tiefling, elfo, anão, fada, espírito de árvore, caveira) em volta de um dragão, em moldura redonda de esmalte azul com pérolas.
- Código: molduras `corda` e `esmalte` (aro em SVG dentro do CSS), regra para as categorias language e subtype, `referenciasGenericas.language/subtype` no mapa, imagens `idiomas.webp` e `subtipos.webp` (192 px). Imagem escolhida pelo usuário continua sendo respeitada. Só exibição; nenhuma regra mudou.
- Aba Geral da ficha: o cartão do subtipo e o do antecedente passam a usar a mesma regra (antes mostravam o ícone padrão do Foundry).
- Scripts: `gerar-unica.mjs` (imagem grande de um desenho só), `recortar-circulo.ps1` (recorta o disco e deixa o canto preto), protótipo das molduras redondas.

## 0.74.3 — visual: livro dos antecedentes e antecedentes sem duplicata
- Livro do antecedente refeito no recorte: aparecia um pedaço de outro livro em cima e embaixo; agora só um livro, inteiro e centrado.
- Antecedentes duplicados: o mundo tinha 2 itens por antecedente na mesma pasta (Personagem / Antecedentes), o da ficha (com os bônus de perícia, que a ficha aplica ao arrastar) e uma referência só com texto. As 23 referências foram apagadas do mundo (backup em JSON, fora do Git); ficou o item da ficha. Nenhum código mudou.

## 0.74.2 — visual: um desenho para cada tendência e posição social; plaquinha menor; posições sociais sem duplicata
- **19 desenhos medievais** (iluminura em cores chapadas): um para cada uma das 9 tendências (Rebelde = tocha e corrente partida, Destruidor = torre em chamas, Espírito Livre = ave, Cruzado = escudo com cruz, Dominador = manopla com corrente e coroa, Juiz = martelo, pergaminho e balança, Indeciso = placa de encruzilhada, Benfeitor = mão com pão e moedas, Malfeitor = adaga e bolsa) e das 10 posições sociais (Monarca, Nobre, Lorde, Vassalo, Militar, Clero, Aventureiro, Artista, Miserável, Escravo). O nome continua na plaquinha dourada. Arquivos em `referenciasLivres` (slug do nome → arquivo de mesmo nome).
- **Plaquinha menor em todas as imagens** (numerais I–VI, +, nomes): ~25% menor em lista, diretório e ficha do item.
- **Posições sociais duplicadas:** o mundo tinha duas cópias (a referência em Personagem / Posições sociais e a biblioteca "Posições Sociais" fora). A lista de escolha da ficha agora usa as referências (como as divindades) e a ficha guarda uma cópia como item social; `seedLibrary` não cadastra mais posições sociais. As 10 cópias de fora foram apagadas do mundo (backup em JSON).
- Só exibição para os desenhos; nenhuma regra mudou.

## 0.74.1 — visual: tendências e posições sociais
- Os 19 itens "?" ganharam imagem: **9 tendências** (escudo heráldico vermelho e azul com uma balança dourada) e **10 posições sociais** (coroa, elmo e tigela de camponês), um desenho para cada grupo, em estilo de iluminura medieval (cores chapadas, contorno grosso, folha de ouro), em moldura de couro, com o **nome numa plaquinha com letras douradas** embaixo (padrão do numeral). Tendência mostra o apelido (Rebelde, Juiz…) e, nas listas pequenas, a sigla (CB, LN, N…); posição social mostra o nome (Artista no lugar de "Artista/Prestador de Serviço").
- As categorias próprias de criação **Antecedente** (23) e **Posição social** (10) usam o mesmo livro e o mesmo desenho e nome das referências de mesmo nome. Mapa: seções novas `referenciasLivres` e `referenciasEtiquetaCurta` (só itens sem tipo; nomes de outros tipos não pegam esses desenhos). Script `montar-referencias-livres.mjs`. Só exibição. Teste novo.

## 0.74.0 — visual: propriedades mágicas em runas e antecedentes com um livro
- Propriedades (45 itens, 42 desenhos): runa luminosa entalhada em pedra, dentro de um **seixo redondo de pedra irregular**. Aro **cobre** para propriedade de arma e **aço azulado** para armadura e escudo (campo "alvo da propriedade"); a cor do brilho da runa mostra o elemento. Impactante Menor/Maior/Superior dividem um desenho com I, II, III na plaquinha; as duas "Refinação +1 á +5" (arma e armadura) dividem outro; as três Explosões têm runa própria com anel.
- Antecedentes (23): **uma imagem só** — livro aberto — em moldura de couro, para qualquer nome (decisão de Lucas, 22/12/2026).
- Só exibição: nenhum dado nem regra mudou. Testes novos (2) e um ajustado. Ainda sem ícone: classes, raças, divindades (imagem própria) e os 19 "?" (tendências e posições sociais).

## 0.73.1 — visual: revisão das referências
- Revisão no Foundry real (ficha de personagem com um item de cada tipo): moldura, numeral e tamanho de lista (34 px) corretos; nenhum nome do mundo ficou sem desenho nem com desenho trocado entre tipos (sem nomes repetidos entre domínio, equipe, incomum, condição e perigo).
- Endurecido: tipo de referência inesperado (ex.: "constructor") não vira moldura. Teste novo.
- `montar-referencias.mjs` deixou de apagar as entradas de condições e perigos ao rodar de novo; comentários dos scripts corrigidos.

## 0.73.0 — visual: ícones de condições (29 desenhos, 39 itens) e perigos (45)
- Condições: pintura sombria de grimório (estilo C), em **placa de ferro chanfrada com aro vermelho e rebites** (decisão de Lucas, 22/12/2026). O desenho é centrado automaticamente com margem igual. Exausto I–VI, Medo I–IV e Trauma I–III dividem um desenho cada, com o numeral na plaquinha.
- Perigos (venenos e doenças): xilogravura em pergaminho (estilo A), em **pergaminho chanfrado com rebites**; aro **verde** para veneno e **roxo** para doença.
- Só exibição: nenhum dado nem regra mudou. Testes novos (2). Propriedades, antecedentes e os "?" ainda sem estilo.

## 0.72.1 — visual: revisão no Foundry dos 82 ícones de referências
- Refeitos 4 desenhos que ficaram fracos na revisão dentro do Foundry: Muralha de Aço (agora uma fileira de escudos), Enxame (aranhas legíveis), Apontar o Alvo (mão no alvo) e Domínio da Terra (rocha sobre morro).

## 0.72.0 — visual: ícones de domínios, benefícios de equipe e habilidades incomuns (82 desenhos)
- 82 desenhos em vitral (24 domínios, 33 benefícios de equipe, 25 habilidades incomuns), no mesmo estilo das magias. A cor de fundo de cada vitral segue o tema do desenho; a cor do tipo fica só na moldura.
- Moldura (decisão de Lucas, 22/12/2026, opção B): uma forma por tipo — domínio = arco gótico dourado, benefício de equipe = octógono turquesa, habilidade incomum = brasão laranja.
- Condições, perigos, propriedades, antecedentes e os "?" ainda não têm desenho (estilo a definir); divindades terão imagem própria; classes e raças ficam fora.
- Só exibição: nenhum dado nem regra mudou. Testes novos (2) para a regra e para o mapa. Pasta nova `assets/icones/referencias`.

## 0.71.0 — visual: ícones das 607 habilidades de classe e de raça
- 607 desenhos novos (um por nome de habilidade; "Invocar Elemental Maior", criada depois do levantamento, ganhou o seu) em estilo emblema: símbolo dourado em relevo com detalhes esmaltados, sem texto e sem rosto. Cada desenho foi revisado um a um; 44 foram refeitos (texto no desenho, objetos colados, desenho trocado).
- Moldura (decisão de Lucas, 22/12/2026): habilidade de classe = hexágono dourado com plaquinha do nível ("Nv 8"); habilidade de raça = losango ametista, sem plaquinha (raça sempre concede no nível 1).
- Origem e nível vêm da concessão gravada no item (a classe ou raça que deu a habilidade); sem ela, do mapa — e o nível só aparece quando é o mesmo em todas as classes (nunca se chuta). Resistência Mágica existe em classe e raça: segue a concessão.
- Habilidades com evolução (Maior, Superior...) têm desenho próprio; a plaquinha mostra o nível.
- Só exibição: nenhum dado nem regra mudou. Testes novos (2) para a regra e para o mapa.

## 0.70.0 — visual: ícones de consumíveis, ferramentas e outros (187 desenhos, 206 itens)
- Consumíveis (119: poções, bombas, munição, alquímicos, revestimentos), ferramentas (9) e outros (78: minérios, itens de viagem, transporte, trajes) ganham desenho e moldura automática.
- Moldura pelo preço em PO, como as armas (esses itens não têm raridade): até 50 PO couro/bronze, 51–999 metal, 1000 ou mais ouro. Preço em PP/PC fica em couro.
- Poção de Cura, de Estamina e de Mana (I a V) usam o mesmo desenho com a plaquinha do numeral. Minérios de arma e de armadura do mesmo material dividem o desenho.
- Documentação nova: docs/ICONES-GUIA.md (molduras decididas, fluxo, lições) e skill .claude/skills/dnd-concept-icones para as próximas atualizações.
- Só exibição: nenhum dado nem regra mudou.

## 0.69.2 — visual: ícones convertidos para WebP (−73% de peso)
- Os 2639 ícones (armas, armaduras, escudos, acessórios, magias e talentos) passaram de PNG para WebP qualidade 95: de 154 MB para 42 MB. Transparência idêntica; só o ruído fino do vidro fica mais liso, invisível no tamanho de uso (comparado lado a lado a 3× e a 80 px).
- Os PNG originais ficaram fora do Git, em uma pasta de segurança do Lucas. Scripts de conversão em scripts/icones (servidor-conversao.mjs e converter-webp.browser.js).
- Só exibição: nenhum dado nem regra mudou.

## 0.69.1 — visual: talentos revisados, recortados e moldura mais fina
- Revisão rigorosa dos 1138 desenhos de talento comparando imagem, nome e descrição: 73 refeitos (Bote do Leão e Boiar trocados de lugar, Acrobático, Bandear, Asas de Anjo, Corpo Amigo, esquivas, estamina, roupas modernas, texto embaralhado, etc.) e 38 imagens fora de ordem recolocadas (15 folhas).
- Todos os desenhos recortados por dentro da borda real do vitral (faixa preta e margem desigual removidas), de 192 para 128 px.
- Medalhão mais fino (borda de 2 px nas listas, 3 px no cabeçalho, anel de 1 a 1,5 px) e plaquinha do degrau (Aprimorado, Maior...) mais abaixo, sobrepondo menos o desenho.
- Só exibição: nenhum dado nem regra mudou.

## 0.69.0 — visual: 1195 talentos em medalhão
- Ícones de talento em vitral (1138 desenhos): cada família evolutiva (Vitalidade, Vitalidade Aprimorada, Vitalidade Maior...) compartilha o mesmo desenho.
- Moldura de código em medalhão redondo com anel duplo, na cor do tipo: classe azul-escuro, combate vermelho, racial verde-escuro, metamágico roxo-escuro, primeiro nível dourado, geral prata, perícia turquesa, cooperativo pérola.
- Talentos que evoluem ganham plaquinha com letras douradas embaixo do medalhão (Aprimorado, Maior, II, 3...); em listas pequenas vira +, ++.
- 26 desenhos refeitos (texto embaralhado, roupas modernas, ordem trocada). Só exibição: nenhum dado nem regra mudou.

## 0.68.10 — visual: recorte das magias reavaliado
- Revisadas as 947 magias: 425 recortadas na borda real do vitral (faixas pretas e margens desiguais removidas) e 11 ajustadas à mão.
- 5 magias refeitas por desenho vazando da moldura ou sem moldura: Sangue e Carne Elemental, Bruxaria, Detectar o Mal, Detectar Mortos-Vivos, Impulso Gravitacional.

## 0.68.9 — visual: moldura das magias pela tradição e revisão de acessórios e magias
- Moldura de código nas magias na cor da tradição (arcana azul-aço, divina ouro, silvestre verde-bronze, sombria ametista); o desenho é recortado 4,5% por dentro para esconder falhas de borda.
- Acessórios: 52 desenhos refeitos (cor e material conforme a descrição, ex.: botas, mantos, robes, vestimentas, elmo galhado, coroas) e 5 pares trocados (amuleto dos ataques poderosos/anel contra gigantes, capa de pedra/do dragão, chapéu de mago/do curandeiro, colar da vontade forte/das trevas, óculos da visão perfeita/de coruja).
- Magias: 7 refeitas (Cristal Nova, Comando Divino, Compartilhar/Compreender Idiomas, Recorrer a Anátema, Regra de Lei, Recitação Divina).

## 0.68.8 — visual: retrato de magia sem moldura dupla
- No cabeçalho da ficha de item o vitral agora aparece sozinho, 80×80 px, sem a borda e o fundo marrom do botão do retrato.

## 0.68.7 — visual: retrato de magia sem corte
- O retrato do cabeçalho da ficha de item (62×72 px) cortava o vitral; agora é quadrado (72 px) e mostra o painel inteiro.
- 12 painéis com borda aberta (cortados na folha) foram refeitos.

## 0.68.6 — visual: ícones das magias em vitral
- 947 painéis de vitral quadrados (128 px) em `assets/icones/magias`, um por nome de magia; mapa.json ganhou a seção `magias`.
- Cor de fundo pela tradição: arcana azul/ciano, divina dourado/âmbar, silvestre verde-esmeralda, sombria roxo escuro com carmesim.
- Sem moldura de código: o próprio desenho é o painel (arredondado por CSS, sem borda).
- Revisão visual das 62 folhas: 1 folha reordenada, 10 painéis refeitos (texto ilegível, fora do estilo ou item errado).

## 0.68.5 — visual: ícones dos 572 acessórios
- 480 desenhos (um por família; evoluções "(I)–(X)", "+N", "(tipo N)" e "(N° círculo)" compartilham o desenho) em `assets/icones/acessorios`; mapa.json cobre os 572 itens.
- Moldura por raridade: incomum/comum couro e bronze, rara metal polido, muito rara ouro, lendária ametista (prata, esmalte roxo e brilho). O vitral foi removido.
- Plaquinha pequena com o numeral (romano ou +N) por dentro da moldura, no canto inferior direito.
- Revisão visual folha a folha: 15 desenhos refeitos (itens juntos, duplicados ou fora de ordem) e 12 folhas reordenadas.

## 0.68.4 — visual: ícones de armaduras e escudos; armas pendentes
- 12 armaduras-base e 5 escudos-base (PNG sem moldura) em `assets/icones/armaduras` e `assets/icones/escudos`; mapa.json cobre as 45 armaduras e os 43 escudos do catálogo (variantes mágicas usam o desenho-base; Escudo de Espinhos tem desenho próprio).
- Moldura de armadura e escudo: metal se o desenho-base tem metal, senão couro; nas variantes mágicas (que no catálogo vêm sem o campo metal) segue o item-base.
- Armas refeitas: katar, arco curto (agora menor que o longo), besta leve e besta pesada (distintas) e totem de batalha (só madeira).

## 0.68.3 — visual: revisão dos ícones de armas contra as descrições
- Revisadas as 92 armas: corrigidos 3 erros de mapeamento meus (lança longa mostrava maça, maça leve/pesada estavam trocadas) e substituídos ícones que não batiam com a descrição: devastadora férrea e pau de ferro (armas de pólvora), alabarda (machado + ponta de lança + gancho), machadinha, katar, mangual e mangual pesado, katana, gancho kor (com corda), kukri, bordão (madeira lisa), espada grande, chicote (mais legível).
- Ainda fracos: katar, totem de batalha (descrição diz só madeira; o desenho tem caveiras), arco curto parecido com o longo, besta leve parecida com a pesada.

## 0.68.2 — visual: ícones também na lista lateral de Itens
- A lista de Itens do mundo (tela do Foundry) passa a mostrar o ícone e a moldura automáticos; só exibição, nenhum item é alterado.

## 0.68.1 — visual: ícones de armas no pacote e moldura automática por tipo
- 57 ícones de armas-base (PNG sem moldura, fundo transparente) em `assets/icones/armas/`, mais `assets/icones/mapa.json` (94 nomes → arquivo; as 92 armas do catálogo têm ícone; variantes mágicas usam o desenho da arma-base).
- O pacote passa a levar `assets/icones` (vite, validação do pacote e instalador); só PNG e mapa.json entram.
- Nova opção «Automática» em Moldura dos ícones: troca só o ícone padrão do Foundry (nada é gravado no item) e escolhe a moldura pelo tipo (simples = couro, marcial = metal, exótica ou mágica = ouro; armadura/escudo = metal se tiver metal, senão couro). Também há a moldura ouro nas opções fixas.
- Regra pura em `src/engine/items/icon-rule.ts` com testes (`tests/icon-rule.test.mjs`). Imagem escolhida pelo usuário nunca é trocada.
- Pendente: confirmar licença das imagens geradas (Flux 3 Klein) antes de publicar no GitHub; testar no Foundry real.

## 0.68.0 — visual: moldura de ícones por código (teste de molduras)

- **Nova configuração do jogador:** «Moldura dos ícones de itens» (Configurações do jogo > D&D Concept): Nenhuma (padrão, aparência de sempre), Couro e bronze, Metal polido ou Vitral com chumbo. Só visual: nenhuma regra, dado ou imagem salva muda.
- A moldura é CSS desenhado na própria imagem (borda, fundo e preenchimento) e usa «contain»: o desenho do ícone nunca é cortado. Vale para listas de itens, inventário, ataques, diretório e o retrato da ficha de item (agora quadrado, 76 px, quando uma moldura está ativa).
- Ícones com fundo transparente combinam melhor; os ícones atuais (fundo opaco) continuam funcionando.

## 0.67.0 — benefícios de equipe: pré-requisitos certos, efeitos nas fichas, arrastar do item

- **Pré-requisitos corrigidos.** Antes qualquer benefício com «ou» aparecia sempre. Agora cada pedaço é conferido na ficha: graduações («blefar ou intimidar» herda o número; «e» exige as duas), «qualquer conhecimento» e «N conhecimentos diferentes», atributo (valor, não modificador), «ser elfo/anão/ladino/bardo…» (raça, sub-raça ou classe), tamanho, talento/habilidade já possuídos e tendência «/leal» entre os membros. Líder = quem cumpre o requisito do líder; todos os outros cumprem o do restante (sem requisito de líder, todos cumprem). O que o sistema não consegue conferir (ex.: «poder usar escudo pesado») deixa o benefício como «Talvez», para o Mestre conferir.
- **Efeitos sozinhos.** Escolher um benefício coloca «Equipe: <nome>» na lista de efeitos de TODAS as fichas do grupo (com o texto do benefício como lembrete); remover ou perder o pré-requisito tira. Os 19 benefícios com número do livro (ex.: +2 de iniciativa moral, +3 CA de sorte ao fugir) trazem a linha pronta, sempre `com condição`: aparece desligada na janela de rolagem e quem rola liga na hora (o livro sempre condiciona a líder, cena, distância ou rodada). Os outros entram só como lembrete. O Mestre ativo sincroniza.
- **Arrastar do item.** Arraste um benefício de equipe do Diretório de Itens (ou de uma ficha) para a janela da Ficha do Grupo: o Mestre escolhe na hora; o jogador deixa um cartão «Escolher benefício» para o Mestre. Só aceita se couber no limite de escolhas e se o grupo cumprir os pré-requisitos.
- Testes automáticos: pré-requisitos reais do livro, efeitos válidos na linguagem de efeitos e sincronização idempotente.
- **Testado no Foundry real (14.371):** a lista passou a esconder os benefícios sem pré-requisito (com o grupo atual, nenhum aparece); com um benefício de teste liberado, arrastar como Mestre escolhe e põe o efeito nas 2 fichas do grupo, remover tira; arrastar como Player2 gera o cartão e o Mestre aplica com o botão (efeito nas 3 fichas). **Não testado:** ligar a linha condicional na janela de rolagem, e o texto «Talvez».

## 0.66.1 — crítico em ataque de magia

- Ataque de magia com crítico confirmado também soma um nível de Trauma e mostra o botão «Rolar tabela de crítico»; o tipo de dano é o da magia (principal e extras; pergunta se houver mais de um). Dano extra do resultado não entra sozinho na magia: some à mão. Erro crítico de magia não tem tabela (as do livro são por grupo de arma). Confirmado pelo Lucas: um dado por atributo, dano de atributo e arma natural/desarmada como estavam. **Não testado no Foundry real** (só compila e passa nos testes).

## 0.66.0 — Divindade, Posição Social e tabelas de crítico / erro crítico

- **Aba Geral da ficha:** novos espaços **Divindade** e **Posição Social**, como Antecedente e Idiomas: tabela própria, escolha livre (jogador e Mestre), o escolhido fica na ficha como item com lixeira e lápis. Divindades = os itens de referência «divindade» que já existem no mundo (com filtro de texto na janela); Posições Sociais = os 10 itens do livro (p.294–298) criados pelo botão «Cadastrar itens do livro» (pasta «Posições Sociais»), com custo de vida, bônus em perícia social, recursos e morada. Uma de cada por personagem (a nova troca a antiga). [?] O bônus de perícia social e o custo mensal são só informativos: o livro não diz em quais perícias vale.
- **Crítico confirmado:** soma **um nível de Trauma** sozinho (I; no crítico seguinte II junto com o I; depois III) na ficha do alvo. Abaixo da confirmação aparece **«Rolar tabela de crítico»**: se o dano tem mais de um tipo (ex.: cortante + fogo) pergunta qual tabela; rola o dado (d20/d10/d4 conforme o livro), põe o **dano extra** do resultado (ex.: +2d10, dano maximizado) no próximo dano do golpe e grava o **efeito na ficha do alvo** (lista de efeitos: números em «linhas», condições como Sangrando/Caído/Cego, duração em rodadas e o texto do livro como lembrete). 12 tipos de dano (pp.364–366).
- **Erro crítico (1 natural no ataque):** botão **«Rolar erro crítico»** no cartão do ataque; a tabela vem do grupo da arma (clavas/maças, arcos/bestas, mangual/correntes, lâminas/machados/espadas, lanças/hastes, pólvora; armas naturais e golpe desarmado por tipo de dano). O efeito entra na ficha de **quem atacou**. «Nascido com a Sorte» é imune.
- **Recuperação é manual** (decisão de Lucas): o sistema não conta cura nem descanso; o efeito sai pela lixeira da lista de efeitos. Perícias e testes de resistência não chamam as tabelas.
- Quem não é dono da ficha do alvo não escreve nela (ADR-041): sai um cartão «aguardando o Mestre» com botão **Aplicar na ficha**.
- [?] «1d10 de dano em força e destreza» rola um dado para cada atributo; «-6 em destreza» e afins tratados como dano de atributo; «Trauma II automaticamente» (erro crítico de maça) liga o Trauma II com o I; arma natural/desarmada usa a tabela «arma natural»; tabelas só no ataque com arma (magia de ataque ainda não).
- **Testado no Foundry real (14.371, Mestre e Player2):** escolher/trocar/remover Divindade e Posição Social; filtro da tabela de divindades; crítico confirmado → Trauma I, depois II com o I; botão da tabela, pergunta do tipo (cortante × fogo), +2d10 entrando no dano do golpe, efeito e Sangrando na ficha; erro crítico com Maça Pesada (−4 Fortitude por 4 rodadas na ficha do atacante); como jogador, Trauma e efeito ficam «aguardando o Mestre» e o Mestre aplica com o botão. **Não testado:** «Nascido com a Sorte», armas naturais, ataque a distância/pólvora, dano extra depois de o dano já rolado, tabelas de tipos raros (frio, eletricidade etc.) só nos testes automáticos.

## 0.65.1 — ajustes da HUD e da Ficha do Grupo

- **Benefícios de equipe:** a lista só mostra benefícios com pré-requisitos cumpridos («Confirmar com o Mestre» quando o requisito é manual); o nível do grupo é o do personagem de **maior** nível; se o grupo deixa de cumprir os pré-requisitos, perde o benefício (sussurro ao Mestre); os benefícios abertos não fecham mais quando a janela se atualiza.
- **Estoque:** armas aparecem (menos o Golpe Desarmado) e os itens vêm separados por tipo, como no inventário.
- **Venenos e doenças:** saíram da Ficha do Grupo. Com «Explorando» ligado, o Mestre recebe um lembrete por hora do relógio quando alguém do grupo está envenenado ou doente (os testes de Fortitude continuam sozinhos).
- **HUD:** perícias com bônus total e treinadas em amarelo; efeitos coloridos: manobras (roxo, sempre primeiro), habilidades/talentos da ficha (azul), só bônus (verde), só penalidade (vermelho), os dois ou nenhum número (amarelo); condição sem número conta como penalidade; a caixa de jogadores foi para o canto direito.
- [?] Como expor um personagem a veneno/doença sem a seção: hoje só pelo veneno aplicado em arma; se Lucas quiser, volta um botão em outro lugar.

## 0.65.0 — HUD do sistema, botão Explorando, ajustes do relógio e da Ficha do Grupo

- **HUD fixa embaixo da tela** (substitui a barra de macros do Foundry; opção «HUD do sistema» nas configurações, por navegador): retrato com PV, estamina, CA, toque e iniciativa; atributos e resistências rolláveis; botões de Ataques, Magias, Itens, Perícias, gasto de estamina e descanso longo; posturas; efeitos ativos (botão direito encerra); 10 atalhos de macro (arraste macros para os slots, botão direito esvazia). Jogador vê o personagem selecionado (ou o dele). O Mestre vê o token em que clicar e, na vez de um inimigo no combate, a HUD troca para ele. O cadeado fixa o personagem na HUD.
- **Botão «Explorando»** no relógio do mundo (Ferramentas do Mestre): só ligado o sistema anuncia comida/sono/aventura. Desligado (cidade, vila) zera os contadores e tira as condições. As seções «Necessidades» e «Venenos e doenças» saíram das Ferramentas do Mestre: comeram/dormiram/voltaram à cidade ficam na aba Exploração da Ficha do Grupo; expor a veneno/doença e acompanhar infectados ficam na Visão geral (só Mestre).
- **Iniciativa dos inimigos** agora fica no painel de Combate do Foundry.
- **Ficha do Grupo:** ícone na pasta «Party» do diretório de atores (o botão da faixa do chat saiu); a faixa do relógio ficou compacta, só com play/pausa; a janela rola; tabelas mais compactas; **Benefícios de equipe** funcionam como os talentos: espaços por nível (3, 5, 7… 19), lista pesquisável, escolher/remover.
- Lembretes de necessidades só no modo Explorando [?: ao ligar, os três contadores (comida, sono, aventura) começam a contar de agora].

## 0.64.0 — Ficha do Grupo, posturas de combate, flanquear, ataque de oportunidade, venenos e doenças, necessidades, morrendo

**Testado no Foundry real (14.371, Mestre e Player2, 21/12/2026):** ficha do grupo abre para jogador e Mestre; posturas (CA 10→14 Defesa Total, 11 Defensiva, 9 Ofensiva) e expiração da Defesa Total no início do turno; flanquear (+2) avisado no ataque; aviso de oportunidade em sussurro para Mestre e donos; Morrendo (buffs removidos, teste de morte por turno, PV caindo); necessidades (1 sussurro com som em salto de 1 h, 1 resumo em salto de 30 dias); veneno de Aranha (Fortitude, -1 FOR entra como efeito na ficha e reduz o atributo; cura). **Não testado ainda no Foundry real:** doença de vários dias, Medicina nos venenos, veneno em arma, Estoque/Uso com itens reais (os personagens de teste não tinham ração), descanso longo do grupo, iniciativa pública vs. oculta, cobertura pelo seletor do token, estabilizar.
- Corrigido nos testes: Defesa Total contava +4 de CA duas vezes (situação e condição); dano de atributo de venenos não entrava no atributo (linha precisa de «atributo:»); doenças longas testam 1 vez por dia [?]; resumo de salto grande agora uma linha por tipo; perícia usada em testes do grupo/Medicina agora acha a linha da ficha pelo nome.

- **Iniciativa dos inimigos:** agora é **pública**; só os inimigos com token **oculto** rolam em sussurro para o Mestre.
- **Morrendo e teste de morte (p.10):** abaixo de 0 PV a ficha liga sozinha **Morrendo** (caído e indefeso) e perde os bônus ativos (condições, venenos e doenças ficam). No início de cada turno rola 1d20: **18–20 estanca**, senão perde 1 PV; em **-10 - estamina máxima** a criatura morre. Botão **Estabilizar (Medicina CD 18)** na aba do Mestre [?: regra do livro ambígua, F3-R-48]. Voltar a 0 PV ou mais desliga tudo.
- **Posturas (p.361):** botões **Defesa Parcial** (Lutar na Defensiva: +1 CA, -1 ataque, +1 Reflexo, -1,5 m), **Lutar na Ofensiva** (+1 ataque e dano, -1 CA) e **Defesa Total** (+4 CA, -2 Percepção/Concentração, metade do movimento; acaba no início do próximo turno) na aba Combate. Defensiva e Defesa Total não combinam.
- **Cobertura (p.355):** condições **Cobertura Leve (+2 CA)**, **Média (+6 CA)** e **Total (impossível de acertar)**, ligadas pelo seletor de efeitos do token.
- **Flanquear automático:** ataque corpo a corpo com aliado apto em lado ou canto oposto do alvo ganha **+2 de moral** sozinho.
- **Ataque de oportunidade (aviso):** quem sai da área de ameaça de um oponente (combate iniciado) faz o **dono do oponente** receber um sussurro; conjurar sem defensiva e uma lista de ações que provocam (derrubar, encontrão, desarmar, agarrar, estourada, levantar-se, golpe de misericórdia, veneno na arma, montar, esconder-se) avisam do mesmo jeito.
- **Necessidades do grupo (p.374):** Fome/Sede (4 h), sono (6 h; primeiro teste em 24 h [?]) e cansaço de aventura (10, 24, 39, 57, 79 h), com botões na aba do Mestre. Sussurro com som **só** quando o horário é alcançado pelo relógio natural ou por pulos de até 1 h; pulos maiores geram um único resumo. Botão no aviso rola a Fortitude do grupo (pasta Party) e aplica a exaustão.
- **Venenos e doenças (pp.377–378):** usam os itens de referência «perigo» do mundo. Exposição rola Fortitude na hora e de hora em hora (CD +2), dano de atributo vira efeito na ficha, Medicina (2/dia, +3), veneno em arma (ação padrão que provoca; some ao acertar/12 h; flechas até 7).
- **Ficha do Grupo:** janela (botão na faixa do chat e na aba do Mestre) com **Visão geral**, **Exploração** (melhor de cada perícia, suprimentos em dias/horas, descanso longo do grupo), **Estoque** (quem carrega cada item, com Usar) e **Benefícios de equipe** (requisitos conferidos, escolha pelo Mestre).

## 0.63.2 — Iniciativa dos inimigos, lembretes de evento, visão de 12 m e relógio só em tempo real

- **Iniciativa dos inimigos (Ferramentas do Mestre):** rola a iniciativa de todos os inimigos da cena (tokens que não são personagens de jogadores nem aliados) em sussurro para o Mestre, cria o combate da cena se não houver e **não o inicia**; quem já rolou não rola de novo. A iniciativa do rastreador passa a ser **d20 + iniciativa da ficha**.
- **Eventos do calendário:** o lembrete vai **sempre em sussurro só para o Mestre** (jogadores não recebem nada) e **toca um aviso sonoro** no Mestre.
- **Visão:** o alcance padrão de qualquer tipo de visão passa de 26 m para **12 m** (a distância escrita na ficha continua mandando).
- **Relógio:** removida a escolha de velocidade (sempre tempo real, 1×). O botão **Rodar/Pausar** do chat agora mostra o texto e, com a sincronia ligada, **liga/desliga o relógio e despausa/pausa o jogo juntos**; o botão de pausa do Foundry também liga/desliga o relógio. A opção chama-se «Sincronizar com a pausa do Foundry».

## 0.63.1 — Relógio rodando, calendário por estação, pastas na aba do Mestre

- **Relógio do mundo no chat:** faixa no topo do chat (Mestre e jogadores) com data, hora **com segundos**, estação e lua, em tempo real. Clicar abre o calendário; **jogadores só leem** (sem controles, sem eventos secretos).
- **Tempo rodando:** botões «Rodar/Pausar o tempo» (faixa do chat, calendário e aba do Mestre), **«Pausar com o Foundry»** (o relógio para quando o jogo está pausado no Foundry) e **velocidade** 1× / 10× / 60×. Em combate o relógio continua parado (6 s por rodada). Só o Mestre ativo avança o relógio.
- **Calendário:** dias grandes e legíveis (o botão estava encolhido), **hoje** em creme, **dias com evento** em rosa, e a cor da janela muda com a **estação** do mês visto (primavera verde, verão amarelo, outono laranja, inverno azul).
- **Aba Ferramentas do Mestre:** o resumo da cena agora vem **separado pelas pastas dos atores** (subpastas aparecem como «Pasta / Subpasta»); **personagens de jogadores em destaque**.
- **Pasta «Party»** criada no diretório de atores (se não existir) para os personagens dos jogadores; no resumo ela vem **sempre primeiro**.

## 0.63.0 — Calendário, Ferramentas do Mestre, gasto de estamina e visão do token

- **Calendário do mundo:** meses com os nomes do mundo (Mês da Morada = janeiro … Mês do Ferreiro = dezembro), dias, semanas, estações, anos bissextos e fases da lua iguais ao calendário gregoriano. Janela do calendário (abre pelo botão «Calendário» da aba Ferramentas do Mestre; é uma ferramenta do Mestre): grade do mês, dia de hoje, luas, eventos. O Mestre avança ou volta o relógio (1 rodada, minutos, horas, dias, semanas, meses, anos ou quantidade livre), define data e hora e cria/edita/apaga **eventos** (com hora opcional, repetição anual e modo secreto); quando o relógio passa por um evento ele avisa no chat. É o relógio das durações de magias e efeitos. **Em combate o relógio fica parado e soma 6 segundos ao fim de cada rodada** (10 rodadas = 1 minuto).
- **Aba lateral «Ferramentas do Mestre»** (só o Mestre): relógio com atalhos (+10 min, +1 h, +8 h, +1 dia) e calendário; **resumo da cena** com PV, estamina, CA e condições de cada token (clique abre a ficha); **descanso longo do grupo**; sincronizar a visão dos tokens; painel de combate. Novas ferramentas entram nessa aba.
- **Gastar estamina (p.13):** botão sob a estamina com todas as opções do livro (CA, resistências, movimentação, perícia, livramento ofensivo, dano crítico, RD, manobra, iniciativa, acerto, ofensivo, dano duplo, dano mágico, livramento crítico). Desconta os pontos, valida faixa e saldo, avisa no chat e põe o bônus como efeito de 1 rodada que entra nas rolagens e some sozinho. Interpretação a confirmar: +1 por ponto de «bônus de sorte»; «proporção de 2 pontos» = +2 de dano (ou +5%) a cada 2 pontos.
- **Descanso longo** agora também devolve a estamina inteira, tira as condições «até o descanso completo» (Estressado, Exaurido, Frustrado) e os efeitos de estamina gasta.
- **Espaços de magia adicionais pelo atributo:** agora valem para **toda classe que conjura** (pelo atributo de conjuração dela), só nos círculos já liberados.
- **Visão da ficha no token (padrão 26 m para todo tipo de visão):** o alcance de Visão no Escuro e Visão na Penumbra escritos na ficha passam para o token (modo e alcance; no diálogo de Sentidos dá para digitar o alcance mesmo dos sentidos que vêm da raça); Ver o Invisível/Visão Verdadeira, Sentido Sísmico e Ecolocalização viram modos de detecção com a distância da ficha; sem sentido especial o token vê 26 m do que está iluminado. Muda sozinho quando a ficha, a raça, um talento, um item ou uma magia mudam, e em tokens novos.

## 0.62.0 — Ferimentos, estamina, espaços de magia pelo atributo e ficha compacta

- **Ferimentos (p.10):** a ficha liga sozinha **Machucado** (≤50% dos PV), **Ferido** (≤30%) e **Ferido Gravemente** (≤10%), um de cada vez, com ícone no token e aviso no chat (Mestre e donos). Entram sozinhos: -1/-2/-3 em ataque, CA, resistências e perícias mentais/sociais; -3/-4/-5 nas físicas; 5/10/15% de falhar ao conjurar (já vem preenchido na janela de conjuração); -1,5 m (Ferido) e metade do deslocamento sem correr (Grave). Os dados de dano (-1d3/-1d4/-1d6 causados e +1d4/+1d8/+1d12 recebidos) continuam no cartão de dano, sem contar duas vezes.
- **Estamina (p.12):** na metade ou menos da estamina total liga **Estamina Reduzida** (-3 em ataques, resistências, perícias e atributos, -1 de CA, -3 m); com estamina zerada recebe **4 pontos de exaustão** (Exausto IV) uma vez. Penalidades temporárias (ferimentos, medo…) **não** diminuem mais a estamina máxima (antes o BBA reduzido por condições baixava o máximo).
- **Espaços de magia pelo atributo (p.5–7):** Magos (INT), Sacerdotes e Druidas (SAB), Feiticeiros e Bruxos (CAR) ganham os espaços adicionais da tabela da p.5, só em círculos que a classe já tem; aparece na aba Magias. Atributo 9 ou menos avisa «incapaz de conjurar».
- **Ficha:** Classe/Raça/Subtipo/Antecedente em cima e Tendência, Tamanho, **Altura**, **Peso** (campos de texto livres, salvam sozinhos) e Idiomas embaixo. A tendência aparece no cabeçalho ao lado da classe. A janela de idiomas virou tabela (idioma, significado, grupo). Corrigido o texto vertical do conteúdo da mochila.
- **Compactação** das abas Geral, Perícias (duas colunas), Inventário, Magias e Talentos: atributos baixos, listas densas, espaços de magia vazios finos, barra de ferramentas das magias em uma linha.
- Pendente (registrado): gastos de estamina da p.13 e os gatilhos de perda da p.12 continuam à mão; criaturas com «determinação» ainda não ignoram os ferimentos.

## 0.61.0 — Ficha mais limpa, mochilas extra-planares, idiomas com grupo

- **Identidade e características** agora fica logo abaixo dos atributos e só tem o que não está nos espaços de escolha: **Tendência** (nove do livro, escolhida numa lista como classe/raça), Tamanho e Idiomas. Saíram as linhas repetidas (raça, classe, subtipo, antecedente), as Tags e o bloco «Notas e referências».
- **Apagar talentos e magias:** lixeira em cada talento e em cada magia preparada; a janela do Grimório ganhou a lista «Magias do grimório — apagar» (a magia apagada sai também dos espaços de preparação). O corpo do Grimório agora rola.
- **Mochila Extra-planar (tipos I a IV: 125/250/500/750 kg)** e qualquer item com a etiqueta `recipiente:<kg>` funcionam como recipiente no Inventário: arraste um equipamento para cima dela (ou use o botão de caixa); o que está dentro pesa para a mochila (mostrado «Conteúdo: x / y kg»), **não** para a carga da personagem. Não cabe se passar da capacidade, não aceita outro recipiente e não guarda criaturas (só equipamento). Tirar da mochila não apaga nada.
- **Idiomas com grupo:** tabela da p.33 (56 idiomas raciais com o significado e o grupo pertencente) mais os 15 regionais (Essos, Uran, Pampeia). O botão do Mestre «Cadastrar subtipos, antecedentes e idiomas do livro» também atualiza a descrição dos já existentes.

## 0.60.0 — Subtipos nas magias, efeitos sorteados, 2º conjurador e Magma Opus

- **Magias que excluem o morto-vivo (etiqueta do subtipo):** Espiral de Gelo e Morte e Purgar não escolhem como alvo quem tem o subtipo morto-vivo; a Espiral também ignora quem tem Sabedoria acima de 14 (dano por turno, «Medo II (Abalado)» ao sofrer o dano e PV máximos −29 no efeito). O mínimo de 1 PV máximo e sair da área continuam à mão.
- **Efeitos sorteados automáticos** (texto `A|B|C`, com `dano:N:tipo` e `+` para juntar partes): Leque Cromático (1d4), Padrões Cintilantes (1d4), Rajada Prismática (1d6, +9 de dano para especialista), Purgar (paralisado), Grito Primal (atordoado só para a criatura escolhida) e Atrair Relâmpago (paralisado 1 rodada). O dado do sorteio aparece no chat. Leque e Padrão Hipnótico: dano de energia só para especialista.
- **Oratório Santificado:** o conjurador escolhe um aliado no mapa como 2º conjurador; o dono dele aceita num botão do cartão (sem sockets: vale a mensagem dele no chat); só então a cura sai, já com o modificador de Sabedoria do 2º somado.
- **Magma Opus:** duas magias auxiliares (Raio de Energia e Raio de Fogo, ataque de toque à distância, 4d6, até 4 alvos) criadas pelo botão do Mestre; ao fim da duração o cartão pergunta se o conjurador sacrifica 3 espaços (escolhe os círculos) ou sofre 66 de dano de energia sem redução.
- **Etiqueta armadura-metal:** Atração Chocante (+3 de sorte no ataque), Toque Chocante (+4 de competência) e Vida Procurando Passagem (cura exata 1 com metal, 9 sem).
- **Arco do Impacto Profundo:** dano 18 ou mais pede sozinho o teste de Força CD 27 do alvo; empurrar 1,5 m continua à mão.
- Novas regras no motor de magias: `exclude`, `wisMax`, `damageCondition`, `endCost`, `attackVsTag`, `healByTag`, `heal.pair`.

## 0.59.0 — Subtipos, antecedentes e idiomas como itens

- Subtipos (tabela da p.16, 60 itens): vários por ficha, bônus somam (atributos, talentos, BBA, resistências); o subtipo da raça entra sozinho; tabela «Escolher subtipos» na ficha; morto-vivo e demais subtipos viram etiquetas de alvo (ADR-076).
- Dados de vida por nível = 1 + «dx» (raça + subtipos): 1º nível = máximo, depois rola cada dado (abaixo da metade vale metade).
- Antecedentes como itens (23 do livro + criar o próprio só na ficha, +1 de sorte em duas perícias) e idiomas como itens (clicar abre a ficha; 10 graduações de Linguística = 1 idioma; botão pisca).
- Botão do Mestre no diretório de itens: «Cadastrar subtipos, antecedentes e idiomas do livro».

## 0.58.1 — Dano de dois tipos

- Dano com dois tipos (fogo/radiante no Pulso de Chamas Divinas) conta uma vez: fraqueza dobra uma só vez; fraqueza + resistência nos tipos = dano normal; imune aos dois = 0 (ADR-075).

## 0.58.0 — Metal nas armaduras, investida, itens diários, efeitos secundários e áreas especiais

- **Armaduras e escudos:** novo campo «Possui metal» na ficha do item (seguindo a tabela do Livro do Jogador); vale para a etiqueta armadura-metal / escudo-metal usada pelas magias e itens de dano contra metal.
- **Investida** conta como ação total (bloqueada por Zonzo, Exausto IV etc.).
- **Cimitarra da Destruição:** o +3d4 vale só para o próximo ataque e só contra Caído (2 usos por dia).
- **Arco do Impacto Profundo:** «Usar» arma o próximo ataque com o modificador de Força somado ao dano (3 por dia). **Espada Curta da Sorte:** botão «Refazer ataque» no cartão de um ataque que errou (1 uso por dia; fica com a nova jogada).
- **Magias:** botão «2º teste (efeito)» no cartão (surdez, queda, petrificação, atordoamento etc.), com condição e duração; área «espalhada» (Labirinto de Espinhos escolhe 16 quadrados); caixa «dano por turno» na ficha da magia; Espiral de Gelo e Morte, Magma Opus e Armadura Pulsante de Gelo cadastradas; Oratório Santificado vira cura (4d10 + Sabedoria).
- Fica à mão: pulso diário da Armadura Pulsante, raios e elemental da Magma Opus, PV máximo reduzido da Espiral, teletransporte do Guardião Solar, soma do 2º conjurador do Oratório.

## 0.57.0 — Efeitos automáticos das condições

- **Rolagens:** desvantagem por condição entra pré-marcada na janela de rolagem (Exausto I/III, Enfraquecido, Fascinado, Atordoado e Confuso em Vontade); falha automática (Reflexo de Atordoado, Paralisado e Petrificado) vira aviso no chat sem rolar; Medo II/IV aplicam a penalidade nos testes de atributo; Cego/Surdo avisam que testes de visão/audição falham.
- **Ataques:** quem ataca com Cego/Exausto III tem desvantagem; atacar Caído (corpo a corpo), Cego, Paralisado ou Petrificado dá vantagem; bônus moral contra Caído (+4), Cego (+6) e Surdo (+1); Indefeso/Inconsciente sempre acerta. Arma com alcance (campo «alcance») conta como à distância.
- **Ficha:** perder a Destreza na CA (Agarrado, Atordoado, Cego, Paralisado, Surpreso), deslocamento (Exausto II metade, V zero, Trauma −1,5/−6 m) e PV máximos pela metade (Exausto IV) mudam a ficha derivada; Petrificado +10 de CA natural.
- **Dano:** Trauma I/II/III somam +4/+6/+9 ao dano recebido e tiram 1d8/2d12 do dano de armas (Trauma III −2d12). Ação total e investida são bloqueadas (Zonzo, Exausto IV, Trauma I com Con ≤ 12, não pode correr).
- **Início do turno (só o Mestre ativo):** Sangrando perde 1 PV; Atordoado rola Fortitude CD 20 (falhou: fica Caído) e perde o turno; Confuso rola o d100; Medo I/IV rolam a chance de perder o turno; Paralisado/Petrificado/Indefeso perdem o turno.
- **Conjuração:** Desajeitado e Estupefato exigem teste de Concentração CD 14 (+ círculo no Estupefato); Trauma sugere 10/20/40% de perder a magia (soma por nível).
- **Níveis:** ligar Exausto N liga os anteriores (e Enjoado em V, Sangrando em VI); Trauma II/III ligam os anteriores. Desligar tira o que veio junto.
- Escolha simples (sem texto do livro): Trauma Emocional, Fome/Sede, Cansaço Corporal, Intempéries, Privação do Sono e Medo III seguem manuais (dependem de tempo, ambiente ou do Mestre).

## 0.56.0 — Condições no HUD, dano por turno em área, dano extra por armadura de metal (21/12/2026)

- **Condições no lugar dos efeitos de status:** o HUD do token passa a listar as condições do sistema (tabela de condições), com ícone genérico por enquanto (`CONDITION_ICONS` em `src/foundry/conditions.ts`). Clicar liga/desliga a condição na ficha (mesma lista `spellFx` das magias); o ícone do token é só espelho. Condições viram etiquetas do alvo (`alvo=caido`).
- **Dano por turno em área:** magia com `areaTurn` reabre a linha da criatura no cartão (resistência e dano de novo) quando ela COMEÇA o turno dentro da área (Mestre executa; gancho `combatTurnChange`).
- **Dano extra por condição do alvo (`requireTag` no dano extra):** sem teste de resistência e sem redução à metade. Usado para armadura de metal (etiqueta `metal` no item vestido gera a etiqueta de alvo `armadura-metal`). Vampiro: não criado, a pedido.
- **Itens por dia:** Cimitarra da Destruição (+3d4 vs Caído por 1 rodada) e Martelo da Desconstrução (ignora armadura por 1 min) agora aplicam o efeito. Escolha simples: 1 rodada para a Cimitarra (o livro não diz a duração).

## 0.55.0 — Dano e cura por atributo total (21/12/2026)

Magias podem somar o valor TOTAL de um atributo ao dano fixo (campo flatAttr do dano) e curar pela Sabedoria total (regra de cura wisScore). Pulso de Chamas Divinas usa os dois: dano = Sabedoria total (fogo e radiante, fortitude reduz à metade) e cura de aliados = Sabedoria total.

## 0.54.1 — Área de magia em meios metros (21/12/2026)

O tamanho da área aceita múltiplos de 0,5 m (como 4,5 m do livro), na ficha, na importação e na sugestão automática. Valores que não são meio metro (4,7 m) continuam pedindo preenchimento à mão.

## 0.54.0 — Dano de magia com vários tipos e dano fixo por nível (21/12/2026)

Novo: o cadastro de dano da magia aceita dano fixo por nível de conjurador com teto (ex.: «6d4 +1 por nível, máx. +13») e até 4 danos extras de outros tipos na mesma magia (ex.: 3d6 concussivo + 2d4 cortante + 1d4 perfurante). Ficha do item mostra tudo; importar/exportar aceitam os campos novos. Testes novos em `spell-cast.test.mjs`. Sem dependências novas.

## 0.53.1 — Cartão de resistência e golpe desarmado sem proficiência (21/12/2026)

Corrigido: o cartão de teste de resistência de magia mostrava «Bônus de itens e talentos aplicados: {list}» (variável sem valor); agora diz «efeito aplicado no alvo». O Golpe Desarmado não avisa mais «sem proficiência». Verificado no Foundry real: 272 magias com efeito (228 direto, 44 após falha no teste de resistência) e 33 magias de área (posicionar, resistência, dano) sem erros.

## 0.53.0 — Golpe desarmado, ameaça e dano sem tipo (21/12/2026)

Novo (decisão de Lucas, ADR-073): toda ficha de personagem ganha a arma «Golpe Desarmado» (1d6 + Força, concussivo não letal); as soqueiras somam dano fixo e tipo a ela em vez de serem arma. A aba de combate mostra se a ficha «ameaça» (pode dar ataque de oportunidade): só com arma corpo a corpo ou natural; mago sem arma, quem só tem golpe desarmado e arqueiro só com arco não ameaçam; Monge e o talento Golpe Desarmado fazem o soco ameaçar. Arma sem tipo de dano agora causa dano concussivo (antes recusava o ataque, o que travava os modelos de invocação). Testes novos em `unarmed.test.mjs` e `combat-sheet.test.mjs`. Sem dependências novas.

## 0.52.5 — Bateria B6: escolhas de itens e de grupos repetidos (21/12/2026)

Corrigido (achados da bateria no Foundry real): (1) itens de equipamento com escolha (por exemplo Capa da Resistência Única, Anel da Resistência à Energia) nunca abriam a janela «Escolha: …» nem mostravam o botão de escolher; agora abrem como as habilidades e os talentos. (2) Raciocínio Apurado e outros com dois grupos de opções iguais (cinco perícias + um conhecimento): o segundo grupo ficava vazio porque o motor descartava opções repetidas entre grupos; agora a repetição só conta dentro do mesmo grupo. Teste novo em `choices.test.mjs`.

## 0.52.4 — Bateria B4: dano de armas com tipo duplo (20/12/2026)

Corrigido (achado da bateria no Foundry real): o botão «Dano» falhava com «Use um ID ASCII estável» em armas de tipo duplo do livro (Adaga, Alabarda, Gancho Kor, Katar, Kukri, Mangual, Maça-Estrela... — «perfurante/cortante», «perfurante/concussivo», «concussivo/perfurante»). O motor agora usa o primeiro tipo; a escolha do segundo tipo (por exemplo contra resistências) fica registrada como pendência. Teste novo em `combat-sheet.test.mjs`.

## 0.52.3 — Bateria B2: o tamanho da raça vira o tamanho da ficha (20/12/2026)

Corrigido (achado da bateria no Foundry real): ao colocar uma raça numa ficha o tamanho não mudava (Gnomo, Halfling, Nukuri e Pixie ficavam Médios). Agora a raça define o tamanho da ficha (`profile.size`) junto com o subtipo; remover a raça devolve Médio quando o tamanho ainda era o dela. O dono da ficha continua podendo trocar à mão. Camazotz não tem tamanho nos dados (vai para as pendências da bateria). Sem dependências novas.

## 0.52.2 — PV e dureza dos objetos; mínimo de 1 uso (20/12/2026)

Novo: durabilidade na ficha do item (`system.durability`: PV atuais, PV máximos e dureza; aba de Equipamento mostra «PV x/y · Dureza z» e tem botões «Causar dano» e «Consertar», que mexem direto no item como o PV da ficha; os três campos são editáveis no modo de edição). Golpe comum: a dureza abate de cada golpe (opção marcada por padrão); magia que mira o objeto tira o valor EXATO da caixa (sem dureza). Na janela de conjuração de magia de dano há «Mirar no PV de um objeto» (objetos com PV das fichas alvo e do conjurador); a linha do dono do objeto passa a aplicar o dano no item (precisa de permissão de dono ou Mestre, senão avisa o valor para aplicar à mão); objeto a 0 PV ou menos aparece como DESTRUÍDO (o item não é apagado). Ajustes Mecânicos agora soma +9 PV e +3 de dureza na própria caixa do objeto e desfaz ao fim do tempo (o PV atual perde o bônus, mínimo 1 se ainda estava inteiro). Corrigido: habilidades com «(mínimo de 1)» no livro agora têm pelo menos 1 uso por dia (`~min1`): Ajustes Mecânicos, Modelar Arma, Habilidade Arcana/Divina/Sombria, Poderes Oratórios. Limite: o ataque comum com arma ainda não escolhe um objeto como alvo (use «Causar dano» na ficha do objeto). Sem dependências novas. Não testado no Foundry real.

## 0.52.1 — Ajustes Mecânicos (20/12/2026)

O Artífice ajusta um objeto de até 3 kg que já está no inventário do alvo (próprio ou de outro jogador): +3 dureza, +9 PV e, em arma corpo a corpo, +1 de acerto, por 2 h + mod. de Int, direto no item (o acerto altera `attackBonus` da arma; dureza e PV ficam registrados numa linha marcada nas notas do objeto e em uma flag). Em ficha de outro jogador, o dono recebe um pedido no chat (sem sockets, sem elevar permissão), aceita e escolhe o objeto na máquina dele. Reverte sozinho quando o tempo do mundo passa. Limite conhecido: o sistema não tem campos de dureza/PV de objeto, então esses dois valores são só informativos. O uso é gasto ao pedir; se o dono recusar, devolva o uso à mão. Sem dependências novas. Não testado no Foundry real.

## 0.52.0 — Golpes extras, agarrar à distância e Luvas de Minérios (20/12/2026)

Motor de golpes extras (`engine/combat/bonus-strikes.ts`): depois de um ataque, talentos geram golpes de brinde rolados no mesmo fluxo de combate com uma arma auxiliar criada sozinha na ficha («Pancada de escudo», «Outra ponta da arma»). Finalização Esmagadora (alvo a 10% de vida ou menos, um golpe por ataque; decisão: o livro diz «seu dado de dano» e o escudo não tem dado próprio, então usa o dado da arma do ataque, +For, concussivo) e Combater com Armas de Haste (Alabarda, Lança, Lança Longa, Guisarme; 1d4+For concussivo depois de ataque padrão que acertou). Motor de agarrar à distância (`grapple`): toque (Des+BBA) contra a CA de toque, teste de Agarrar (For+BBA) contra a CD, estado Agarrado; usar de novo no alvo agarrado faz o teste de soltar (Formidável Língua). Luvas Silvestres de Minérios: menu dos 20 minérios da tabela do livro com os bônus como efeitos de 1 minuto e condições no diálogo de ataque. Sem dependências novas. Não testado no Foundry real.

## 0.51.12 — Armas temporárias, guia e investida (20/12/2026)

Modelar Arma e Prototipagem Modular criam uma cópia da arma comum escolhida na ficha, que some sozinha quando o tempo do mundo passa (`conjureWeapon`); Proteção do Guia lê o guia materializado e soma metade das resistências dele (`guideSaves`); Recuperação de Vida Matemática (+1d4 x Int na cura de paridade escolhida, nova escolha em Matemática Mágica); Arrancada Demolidora (efeito `dados-metade`: na investida os dados da arma contam da metade para cima). Sem dependências novas. Não testado no Foundry real.

## 0.51.11 — Cinco guiados viram motor (20/12/2026)

Perito em Duelo (dado `{dado:duelo}` da tabela da classe, como toggle de dano); Controle de Marionetes (aliado marcado recebe metade dos atributos do bardo por 4+Car rodadas, token `{meio:atributo}`); Canção da Interrupção (menu de imunidade elemental à área marcada); Códice do Multiverso (`castDraw:random`: 1d4 tradição + magia aleatória, 999 cargas); Devoto de Truques (`castDraw:ask`: escolhe e conjura truque sem espaço; a lista de escolhidos e o limite diário não são impostos); Destino das Cartas (`cards`: sorteia a carta lida da descrição + teste de Vontade; efeitos pelo Mestre). Sem dependências novas. Não testado no Foundry real.

## 0.51.10 — Ritual Sombrio e Conjuração Livre (20/12/2026)

Ritual Sombrio vira opção na janela de conjuração (gasta 1 uso; dobra a duração; +1 na CD) como uma metamagia sem ajuste de nível. Conjuração Livre: o conjurador mantém várias magias de concentração (antes só uma) e a ficha avisa a CD 19 + círculos das magias além da segunda para o teste de início de turno (rolado à mão). Sem dependências novas. Não testado no Foundry real.

## 0.51.9 — Ataque Incisivo (20/12/2026)

Novo efeito `ignora-armadura`: o alvo atacado tem a CA reduzida do bônus de armadura e de armadura natural (visão de combate ganhou `armorAc`). Ataque Incisivo dá o efeito por 2 rodadas; o teste de Percepção CD = CA do alvo continua a ser rolado à mão. Estandarte Adicional: nenhuma regra do sistema limita estandartes, então nada a mudar. Sem dependências novas. Não testado no Foundry real.

## 0.51.8 — Religar Espírito e Múltiplo de 5 (20/12/2026)

Religar Espírito: chave `revive` (alvo marcado e morto, nunca o próprio, volta com 50% dos PV totais sem perder efeitos). Aritmética Curativa: dano de magia arcana com total final múltiplo de 5 soma +5d6 automaticamente. Sem dependências novas. Não testado no Foundry real.

## 0.51.7 — Zumbis de Animar os Mortos (20/12/2026)

Enxerto de Carne (+10 PV), Força Cadavérica (+2 de sorte em Força) e Ossos Velozes (+3 m) agora alteram a ficha dos zumbis ao invocar Animar os Mortos e Animar os Mortos Maior (modelo próprio por combinação de talentos, motor em `engine/summons/zombie.ts`). Não testado no Foundry real.

## 0.51.6 — Motores dos itens guiados (20/12/2026)

Motores novos: operações em espaços de magia (`slots`: gastar, recuperar por círculo, quantidade ou dado, sacrificar PV) para Recurso Final, Ritual Macabro, Astúcia Diabólica, Reação Mística e Varinha como Canal; efeito `espacos:N +K` (Despertar Sangue Mágico soma +2 espaços no total da ficha); reserva diária sorteada (`dailyRoll`, Despertar Heroico 1d4, zera no descanso longo); escala `iniciativa` (Iniciativa de Evasão e Aprimorada somam a iniciativa à CA); Pacto com o Sobrenatural (+1 na RD e na Resistência Diabólica do bruxo); Resistência Mágica Melhorada (+1d8 de redução de dano de magia); Saltar e Golpear (menu de dano por Ataque Poderoso); Concentrar/Super Concentração. Itens que continuam guiados por nota (17): zumbis de Animar os Mortos, Estandarte Adicional, Ajustes Mecânicos, Controle de Marionetes, Religar Espírito, Modelar Arma, Prototipagem Modular, Proteção do Guia, Códice do Multiverso, Luvas Silvestres, Canção da Interrupção, Conjuração Livre, Destino das Cartas, Arrancada Demolidora, Aritmética Curativa, Recuperação de Vida Matemática, Perito em Duelo, Ritual Sombrio, Ataque Incisivo, Devoto de Truques, Finalização Esmagadora, Formidável Língua. Sem dependências novas. Não testado no Foundry real.

## 0.51.5 — Fim do backlog de pendências (20/12/2026)

Novos: escolha de totem/domínio/juramento/patrono/fórmula/poder (Totem Primal, Invocar o Totem, Essência Primal com 90 poderes, Domínio, Juramento, Magia de Pacto, Dádiva do Pacto, Fórmula Secreta); Saúde de um Urso (+4 PV por nível ganho depois de pegar, sem retroativo); Mente Inabalável (+2 nos aumentos de Int/Sab por magia); Pontos de Vida Ofensivos (`{pvtemp}` no dano); escala `soma-mods` nos efeitos; Potência contra Mortos-Vivos, Recodificar Proteção Química, Escolha Estranha e Macabra, Varinha com Vontade Própria, Sangue Astral Resistente, Arsenal Modelado, Respirar e Mirar, Pacto Ritualístico, Ameaçar, Leal Além da Morte. Limite de opções de escolha subiu de 80 para 100. As 29 habilidades marcadas [i] não têm motor completo: o sistema mostra a regra e os números na ficha (alvos que não são fichas, objetos, ordem de tabela, criaturas invocadas) e cada uso ainda é aplicado à mão. Sem dependências novas. Não testado no Foundry real.

## 0.51.4 — Tamanho por efeito (20/12/2026)

Novo efeito `tamanho +N`: sobe N categorias de tamanho enquanto durar (a CA, o ataque e o dano de arma da coluna «Dano (G)» usam o tamanho novo). Forma Selvagem a partir do 8º nível fica Grande sozinha. Ombreira de Quinquilharias, Colar do Amigo Secreto, Anfíbio, Aprendizado Ilitide. Sem dependências novas. Não testado no Foundry real.

## 0.51.3 — Dom Celestial e recursos (20/12/2026)

Dom Celestial: +2 em toda RD /mal e /bem (lido da ficha). Novo motor `regain` (recupera recurso da ficha pelo nome: Recuperar Matéria 1d10; precisa de um recurso «Matéria» na ficha). Poderes Psiônicos, Tatuagem Mágica, Aura Ofensiva Mágica, Ferramentas Diferenciadas. Não testado no Foundry real.

## 0.51.2 — Descanso longo, Canalizar Fé e escolha de magia (20/12/2026)

REGRA NOVA (ADR-072, decisão de Lucas): o descanso longo recupera só o modificador de Constituição em PV (mín. 1); Hibernar e Descanso de Urso dobram. Antes restaurava todos os PV. Novos motores: escada por nível em fórmulas de cura (Canalizar Fé 1d6…10d6 + Sab), `castPick` (Habilidade Arcana/Divina/Sombria e Tatuagem Mágica: escolhe a magia na 1ª vez e grava), Rajada de Flechas e Pólvora Modificada como opção no ataque (dados da arma contam N vezes), Forma Selvagem por nível (bônus, PV, regeneração, RM, garra), Poder de Linhagem (cor, garras, pele, sopro por nível, bônus de magia), Poderes Psiônicos. Sem dependências novas. Não testado no Foundry real.

## 0.51.1 — Dano por tamanho e ataque brutal (20/12/2026)

Arma empunhada por criatura Grande (ou maior) usa o dado da coluna «Dano (G)» das tabelas de armas (tabela em `src/engine/combat/weapon-size.ts`; só troca se o dado da ficha for o dado M da tabela; Enorme em diante também usa G, o livro não traz mais colunas). Ataque Brutal Aprimorado (margem brutal 3 abaixo do crítico) e Poderoso (2 dados no brutal) agora são lidos da ficha. Potência Abjuradora e Proteção Metamágica: menus por círculo. Sem dependências novas. Não testado no Foundry real.

## 0.51.0 — Motores que os talentos pedem (20/12/2026)

Mente/Sabedoria sobre Matéria: no 1º nível o modificador de Int/Sab substitui o de Con só para PV (ADR-071). Poder Psiônico e Técnica Arcana: reservas de pontos com escolha por uso e custo (Combustível Corporal, Esquiva Psiônica, Armadilha Energética gastam da reserva). Táticas de Guerra e Unir Elemento: escolha por uso. Profeta do Caos: usos = soma dos seis modificadores (novo termo `soma-mods`), com +10 resistência / +9 perícia automáticos e crítico no aviso. Obsessão Gnômica: contador diário por perícia escolhida (+1…+6 racial) aplicado na janela de teste e zerado no descanso longo. Magia Necromântica: pergunta o atributo e aplica 1d6 de dano de atributo por 1 hora. Novo termo de usos `terco-nivel`. Sem dependências novas. Não testado no Foundry real.

## 0.50.1 — Backlog, lote 2 (20/12/2026)

~25 habilidades/talentos que só tinham contador agora têm efeito (Amigo dos Animais, Armamento Melhorado, Asas de Pássaro, Ataque Mágico, Audácia, Caminho do Vento, Duas Chances, Escolhido do Destino, Magia Tritônica, Poder Celeste, Poderes Oratórios, Salto Etéreo, Treinamento Militar…). docs/PENDENCIAS.md reclassificado: [x] automatizado, [i] sem número a automatizar, [f] teleporte/crafting/iniciativa, [?] precisa de motor novo.

## 0.50.0 — Backlog de automação, lote 1 (20/12/2026)

Reauditoria: o backlog real era menor (muitos itens já estavam modelados). Novos: ~75 talentos/habilidades/itens com efeitos (Ataque Poderoso e Especialização em Combate com escolha de quanto converter, Defesa Arcana por círculo, Ajuste Perspicaz, Auréola, Tolerante ao Clima, Mestre em Alquimia, Tiro Preparado, Anel dos Três Desejos, Manto do Ferro Arcano, Bracelete do Sopro Dracônico etc.); ~100 magias com regra explícita (cura de Cura Xamânica, Semear o Coração, Orbes de Vida… e as demais como «resolução à mão» com o motivo). Novo: **Resoluto** (Fortitude/Vontade bem-sucedidos anulam o dano «metade» das magias) e usos pelo maior modificador (`maior:car:sab/dia`, para Golpe de Herói e Determinação Humana). Metamagias já automáticas ganharam linha de nota na tabela. Decisão simples registrada: efeitos de «Defesa no Susto Maior» etc. já existentes foram mantidos; tamanho/tabela de dano (pág. 346) segue [?] para Lucas.

## 0.49.1 — Metamagias pos-dano (20/12/2026)

Magia de Antidefesa (-2 CA, 3 rodadas, dano 10+), Magia de Lentidão (-3 m, 3 rodadas, dano 10+), Magia Ecoante (rola 4d6 e avisa no chat), Magia Envenenada (Fortitude CD 22; ácido e veneno à mão), Magia de Enredamento (Reflexo CD 15+metade do nível do conjurador; sem deslocamento por 2 rodadas). Só testado em compilação e teste automatizado; não conjurado no Foundry real.

## 0.49.0 — Evasão, contadores de marcadores e custo por uso (20/12/2026)

Evasão / Evasão Aprimorada: em magia de área com Reflexo «metade», sucesso = nenhum dano e (Aprimorada) falha = metade; confira carga leve e armadura leve. Novo motor `count` (marcadores: Terceiro Olho da Vida Extra, Selos da Terra/Elemental/Vegetação/Magma) e `cost` (usa N usos por vez: Anel de Absorver Magias, 1 a 9 círculos). Testado no Foundry real: marcadores 1→2→libera, Anel 3º círculo (3d10, gasta 3 de 9). Evasão só em testes automatizados.

## 0.48.1 — Metamagia Guardiã/Acolhedora/Conjurador Sortudo e ~20 habilidades (20/12/2026)

Metamagia: Magia Guardiã (+2 CA/resistências e RD 7 por 5 rodadas nos alvos de magia com efeito), Magia Acolhedora (cura remove efeitos com assustado/abalado/apavorado/paralisado/confuso), Conjurador Sortudo (1 nos dados de dano e cura rolam de novo). Linhas novas: Dança Macabra, Distanciamento Matemático, Múltiplo de, Bushido, Redenção, Reserva de Éter, Núvem de Temperos, Terceiro Olho da Vida Extra, Anel de Absorver Magias, Raciocínio Apurado, Livre Arbítrio, Quebrar a Forma Aprimorada e outras. Só em testes/compilação: a metamagia de magia (não foi lançada uma cura com alvo no Foundry).

## 0.48.0 — Dado por círculo, metamagia de cura e escolhas por uso (20/12/2026)

Dado por círculo da magia (`dano-magia +1d6xcirculo[/teto]`: Anel da Feitiçaria, Manopla da Bruxa). Metamagia de cura: Maximizar/Intensificar agora valem na cura, Cura Assegurada (metade dos dados no máximo) e Magia Temporária Vital (PV temporários = cura, 5 rodadas). Escolhas: Propriedades Arcanas, Maestria em Terreno (sem Subterrâneo: texto do livro cortado na extração), Novo Estandarte (Resistência e Defesa). Foundry real: diálogo de escolha e registro do dado por círculo; só testes: soma do dado por círculo e flags de metamagia; cura com metamagia não rolada no Foundry.

## 0.47.2 — Rajadas místicas linkadas e magias de proteção (20/12/2026)

Magias instantâneas que adicionam dado à Rajada Mística (Aterradora, Enfeitiçadora, Impactante, Nociva, do Tamanho, do Trovão, Apertada, Lança Mística, Corrente Mística, Devorar Essência, Golpe do Abismo) agora ficam 6 s no conjurador e a rajada soma o dado (efeito registrado no Foundry real; o dano final com alvo não foi rolado). Também: Santíssimo Sacramento, Descansar como a Vida, Linha do Terror Sombrio. Os efeitos extras das rajadas (abalado, enjoado, empurrar) seguem à mão.

## 0.47.0 — Escolha múltipla, absorção de dano e ~170 habilidades com mecânica real (20/12/2026)

Motores novos: escolha múltipla por grupos (`?[1,1,1]`, `@fisicas|@mentais|@sociais`, `{escolhaN}`), reserva de absorção de dano (`absorb`: por tipo/fonte crítico-brutal, converte em PV), gatilhos de reação a 30% e 10% dos PV, PV temporários com dados, termo `refinos`, passo de dado de arma (`passo-dado`, `| arma-natural`), melhoria de habilidade-base (`over`), tokens `{mesmos:N}` e `{qtd}`, dano em várias parcelas (`3d10+3 fogo, 3d10+3 frio`). ~170 habilidades que só tinham contador de usos passaram a ter o efeito numérico (Samurai, Geomante, Místico, Rompante, Mediador, itens de absorção etc.). Comprovado no Foundry real: diálogo de escolha múltipla (Eclético), PV temporários com dados, uso/gasto de reserva. Só em testes (921): cálculo da absorção no dano, passo de dado.

## 0.46.0 — Motores de reação, margem de crítico e usos fracionados (20/12/2026)

Novos motores: reações no chat (gatilhos dano, crítico, brutal, maciço, cura, falha/sucesso de resistência por magia/habilidade, morte), margem/multiplicador de crítico por efeito (`margem-critico`, `mult-critico`), usos por dia fracionados (`meio-mod:xxx`, `grad:perícia`, `meio-grad:perícia`) e dano de uso com escada por nível. Cerca de 120 talentos, habilidades, equipamentos e magias modelados (Julgamento em três graus, Destruir Mortos-Vivos, danças da Odalisca, Estandarte, anéis, manoplas, etc.).

## 0.45.2 — Talentos e itens (20/12/2026)

Cravar Lança, Críticos (Atordoante, Incapacitante, Lentidão), Impacto Estonteante (+Aprimorado), Impressionar Oponentes, Lutar com Cauda Amiga, Lições de Dança, Pacto Ritualístico Aprimorado, Falcão Treinado, Garras Infernais, Ácido Resfriante, amuletos de vida, Colar da Bravura, Grito de Liberdade, Relaxar, Seguir a Mente do Guia, Fortaleza Ambulante.

## 0.45.1 — Mais habilidades-base e magias (20/12/2026)

Choque Violento, Rastreador Implacável e 7 magias (Antagonista, Cheiro de Arma Ofensiva, Debandada, Favor Divino, Pacto com os Deuses, Propriedade Divina Menor, Movimentação Divina).

## 0.45.0 — Motores: melhorias de outra habilidade, escada por nível, graduação e escolha de atributo (20/12/2026)

**Melhorias de outra habilidade:** `cdhab:hab +N` (CD do teste de resistência), `dadoextra:hab +1d4` (dado extra no dano/cura/`{dado}`), `dado:hab +1d8` agora troca só o tamanho do dado (mantém a quantidade) também nos efeitos com `{dado}`, `bonus:hab@dano|cura +N`. `dmg` de uso aceita `{dado}` (dado da tabela da classe, ex.: Rajada Mística 1d6…10d6).
**Escada por nível:** `{n:1=1d4,5=1d6,9=1d8}` em efeitos passivos e de uso (Fúria Potente).
**Graduação:** `+1xgrad-perícia` e `+1xmeio-grad-perícia` (Colar de Vida e Concentração, Olhos de Falcão Real). O teto `/N` já existia (`+1xmod-sab/4`).
**Escolha de atributo:** `{atributo}` (Aventureiro Nato).
**Novos itens:** Rajada Mística, Golpe Taiko, Maleficência (com teste de resistência), melhorias de Escaramuça, Rajada, Dança e Música, Crer, Chapéu Multicolorido e outros.

## 0.44.1 — Primeira leva da auditoria (20/12/2026)

+49 itens automatizados a partir da lista de pendentes (talentos de bônus fixo, equipamentos com bônus, canções/danças com teste de resistência, Corpo Fechado, Especialista em Agilidade, 5 magias). `dmg` de uso aceita valor fixo (ex.: 100 sônico). Auditoria completa em docs/AUDITORIA-AUTOMACAO.md.

## 0.44.0 — Testes de resistência no uso, crítico automático e cardápio do Cozinheiro (20/12/2026)

**Escala por valor total:** `+1xvalor-con` / `+1xmeio-valor-for` (Saúde Colossal, Instinto Crítico — só no crítico).
**Crítico/brutal automático:** efeitos `| em acerto critico` / `brutal` (opcional `corpo a corpo`/`a distancia`) entram sozinhos no dano; `maximiza-dados` (Perito em Assassinar) e `dobra-dados` (Rajada de Tiros) agem sobre os dados da arma.
**Novos campos de uso:** `save` (rola o teste de cada alvo mirado; só quem falha recebe o efeito — Espiritualista, Maldição da Lâmina, Golpe de Mestre), `spendsN` (Punho Supremo gasta 20 de chi), `selfHalf` (Sacrifício do Mártir: você sofre metade do dano extra e não pode se matar), `chance` (Falcão: d100 contra 25+mod Des+mod Car).
**Cozinheiro:** `Tempero` (escolha) e cardápios de `Petiscos` (12) e `Cocção` (57 pratos): o jogador escolhe o prato e o tempero ajusta o efeito/duração. Partes complexas ficam marcadas como à mão.
**Maldição da Lâmina:** agora afeta todas as perícias e a Maior/Superior reduzem a penalidade.

## 0.43.0 — Escolhas, valor por nível, armas naturais e melhorias de habilidade (20/12/2026)

**Nomes repetidos:** linha da tabela `Nome [palavra]` vale para o item cuja descrição contém a palavra (Percepção Aguçada de Elfo/Drow, Resistência Mágica de Alto elfo/Lâmina Maldita, Redução de Dano de Bárbaro/Bruxo).
**Valor/dado da tabela da classe:** `{valor}`, `{valor:chave}` e `{dado}` nos efeitos passivos (Redução de Dano 1→4, Crítico Brutal +15/+20/+30, Resistência Diabólica 1→5, Resistência Mágica do Lâmina Maldita); `[Ataque Furtivo: 2d6]` também vale como dado; `Duelo` vale para Perito em Duelo.
**Escolhas na ficha:** linhas `opção> efeito` só valem para a opção escolhida (Estilo de Luta, Arquétipos do Patrulheiro e do Pirata, Resistência Diabólica, Técnicas Magimodeladoras, Proeza de Ladino, Honrarias Militares com 2 benefícios). A lista de opções vem da 7ª coluna da tabela.
**Melhorias:** `pvtemp:`, `rdmais:`, `dado:` e `bonus:hab@alvo` (soma ao positivo e aumenta o negativo): Fúria Maior/Poderosa, Sacrifício do Mártir (+14/+26/+48), Maldição da Lâmina Maior/Superior, Falcão de Aço/Flagelo (1d6→1d8→1d10).
**Armas naturais:** linha `natural 1d6 cortante 20/2` cria na ficha a arma «Habilidade (natural)» (garras, presas, chifres de 13 raças) e a remove com a habilidade.
**Novos usos:** Espiritualista (Esha…Kaute), Cura Pelas Mãos, Falcão, Maldição da Lâmina, Contra-Atacar e golpes de chi.

## 0.42.1 — Estados na ficha, visão verdadeira no token e habilidades de classe (20/12/2026)

**Estados:** os estados ativos (Visão Verdadeira, Invisível, Forma Gasosa…) aparecem como etiquetas no cabeçalho da ficha. Com «Visão Verdadeira» o token passa a enxergar invisíveis (modo de detecção do Foundry) e perde isso quando o efeito acaba. O livro não dá números para os demais estados, então nada além da etiqueta é aplicado.
**Dado da tabela da classe:** `[Ataque Furtivo: 2d6]` também vale como dado da habilidade. Ataque Furtivo, Escaramuça e Acuidade Ninja viram uso de 1 rodada com `dano +dado`.
**Tabela:** +19 (Aparar, Defesa sem Armadura, Esquiva Intelectual, Mente e Corpo, Vitalidade Protetora, Nascidos das Montanhas, Sangue Troll, Sangue Faérico, Saúde Planar, Melhoria na Saúde, Fonte de Vida, Olhos Treinados e as habilidades de chi do Monge).

## 0.42.0 — Estados, chance de falha, ressurreição, metamagia e melhorias de habilidade (20/12/2026)

**Elemental Maior:** 2/dia, 6 rodadas (mesmas regras do Menor).
**Motores novos:** linhas `estado <id>` (Visão Verdadeira, Invisibilidade, Forma Gasosa…), `falha N` (Nublar/Forma Gasosa: d100 no ataque não mágico), `reviver N` (Reviver os Mortos, Ressurreição, Vívido Reviver, Últimos Ritos; morto-vivo falha; perde os efeitos ativos), `limpar <estado>` (Quebrar Encantamento), `reducao-magia N` e `reducao-magia-unico N` (Bloqueio Arcano, Privilégio do Puro), PV temporários com `+mod:con` (Salvamento Inesperado) e `bonus:<habilidade>` também nos efeitos passivos (Punhos Firmes Aprimorado etc.).
**Metamagia:** talentos metamágicos aparecem como caixas ao conjurar; o ajuste de nível exige espaço de círculo suficiente (Metamagia Nobre reduz 1); Maximizar, Potencializar, Intensificar, Prolongar, Dilatar, Explosiva, Corrompida e Perturbadora alteram dano, duração, área e CD.
**Tabela:** +~70 talentos/habilidades pelo efeito mecânico (raciais, de classe, gerais).

## 0.41.1 — Mais talentos pelo efeito mecânico (20/12/2026)

+43 talentos de combate, gerais, raciais e de classe ganharam efeitos pela tabela (bônus de ataque/dano/CA/resistência/perícia com condição, Surto Heróico meio-nível/dia, etc.). Só o número conta; o texto interpretativo é ignorado. Os que apenas alteram o valor de outra habilidade ("agora passa de X para Y") dependem de motor de substituição e ficam pendentes.

## 0.41.0 — Talentos por tipo de nível, arrastar magia, efeitos de ~200 magias, regeneração (20/12/2026)

**Talentos:** cada nível dá um tipo (talento, racial, de classe, atributo ou talento); a ficha mostra o nível e o tipo de cada vaga, o contador separa por tipo e o navegador/arrastar bloqueiam o tipo sem vaga (Mestre livre).
**Magias:** arrastar uma magia para um espaço vazio do círculo a prepara ali.
**Efeitos mecânicos de magias:** 197 magias ganharam efeitos pela tabela curada (bônus, penalidades, atributos, RD, resistências, RM, PV temporários, deslocamento, voo, regeneração); só o efeito mecânico conta, o texto interpretativo não. Marcadores por nível do conjurador e especialista.
**Motores novos:** `pv-temp`, `regeneracao` (cura no início do turno) e bloqueio de dois elementais do mesmo tipo.

## 0.40.0 — Místico, descanso longo, motor de talentos que melhoram habilidades (20/12/2026)

**Místico:** o atributo-chave de conjuração vem da escolha em Destino Traçado (Inteligência, Sabedoria ou Carisma) e passa a valer na ficha de magias e no Grimório (preparação).
**Descanso longo:** restaura todos os PV.
**Motor de melhorias:** efeitos `rodadas:<habilidade> +N` (mais rodadas), `bonus:<habilidade> +N` (soma nos números positivos) e `usos:<habilidade> +N`; ligados a Fúria Prolongada, Performance Duradoura, Incentivar a Equipe e usos extras (Espíritos, Katana, Psiônica…).
**Invocar Elemental Maior** (tabela da classe, sem texto próprio no livro importado).

## 0.39.0 — padrões de tipo, fichas de criaturas das habilidades (20/12/2026)

**Padrões (decisão de Lucas):** bônus sem tipo = sorte; dano sem tipo = concussivo (efeitos de talentos e itens; «sem-tipo» força sem tipo; «dano +1d6 fogo» escolhe o tipo).
**Fichas de criaturas:** o leitor de fichas do livro agora entende os outros formatos (companheiros animais, guia espiritual por faixa de nível, elementais, golems, Troll/Gigante do Alquimista, Sem Rosto): 71 fichas lidas, 0 com problema. Habilidades que invocam (Invocar Elemental Menor/Superior, Materializar Guia, Companheiro Animal, Experimento Eloquente) ganharam o uso «invocar» (escolhe a ficha, posiciona no mapa, tempo de duração; cancelar não gasta o uso).
**Talentos:** + usos extras (Chi, Repertório, Totem, Destruir Mortos-Vivos, Concentração, Infusão), Armadura Modelada, Incentivar a Equipe.

## 0.38.0 — mais talentos automatizados (ADR-070) (20/12/2026)

Lidos e automatizados os talentos de combate, gerais, raciais, de classe e metamágicos com números claros (~100 linhas novas: CA, ataque, dano, RM, PV, resistências, dados extras, súbitos 1/dia). O que depende de manobra, escolha ou decisão do Mestre continua como nota.

## 0.37.0 — duração por rodadas, fórmulas, dados de bônus, dano dividido (ADR-070) (20/12/2026)

**Duração por rodadas:** `fx.rounds` («4+mod:con») calcula a duração em rodadas (6 s cada) com a ficha de quem usa; o efeito acaba sozinho.
**Fórmulas:** PV temporários por fórmula (`tempF`), cura com atributo («{dado}+mod:car»), `{f:15+mod:car}` nos efeitos, e `{dado}` = dado da tabela da classe (canções do Bardo por nível).
**Gasto de outra habilidade:** `spends` (canções gastam uma música do Repertório; Vida no Totem gasta Invocar o Totem). PV temporários e efeitos vão para todos os alvos mirados.
**Dado de bônus** em ataque e testes (`ataque +1d4 competencia`): rolado à parte, aparece no chat para somar.
**Dano dividido (Partilhar a Carne):** `divide-dano R`. Se quem aplica o dano não é dono da ficha do parceiro, o dono recebe a pergunta no chat; aceitar aplica a parte dele; negar ou não responder (60 s) cancela a divisão nos dois. Sem sockets.
**Reações:** botões de uso com lembrete (Combate Montado, Cavaleiro Protetor, Interceptação Ensaiada…); Ataque Distrativo aplica o bônus aos aliados mirados.

## 0.36.0 — usos por classe, contagem, auras, aliados e companheiros (ADR-070) (20/12/2026)

**Usos por dia vindos da tabela da classe:** «Forma Selvagem 2/dia», «Julgamento 1/dia», «[Fúria: 2+mod cons.]» etc. valem pelo nível do personagem; o botão «Ativar» aparece e os talentos «X Adicional» somam por cima.
**Contagem:** `+1xtalentos-combate/4`, `xtalentos-cooperativo`, `xsintonizados`, `xmod-car`, `xmeio-mod-car` (com limite `/N`).
**Auras:** `aura3:…` (dono e aliados), `aliados3:…`, `inimigos6:…`, `companheiros:…`; alcance pela tabela da classe (`@habilidade`) e aumentos `raio:<habilidade> +N`. Calculado em cada cliente pelas posições dos tokens da cena (nada é gravado nem enviado).
**Companheiros e invocações:** botão «Definir dono» na aba Efeitos; efeitos `companheiros:` do dono passam a valer na criatura (Obedecer ao Dono, Fortalecer Elementais, Aumentar Invocações…).
**Canções, brados e danças:** o efeito vai para todos os alvos mirados (usa a permissão de cada ficha).

## 0.35.0 — escolhas, usos extras, escala, corrida/voo e ignorar RD (ADR-070) (20/12/2026)

**Escolha por item:** talentos de arma/escola/elemento/perícia/conhecimento escolhido (Foco em Arma, Foco em Magia, Foco em Perícia, Instruído…) pedem a escolha uma vez (janela já existente) e o bônus passa a valer sozinho; «arma» lista as armas da própria ficha e o bônus só vale no ataque com ela.
**Usos extras:** `usos:<habilidade> +N` soma usos por dia a outra habilidade (Adrenalina Pura Adicional, Canalizar Adicional, Rajadas de Flechas…).
**Escala:** `+NxNivel`, `+NxMeio-nivel`, `+Nxcirculo`; resistências `3+meio-nivel`/`9+mod:con`. **Novos:** `ignora-rd N`, `corrida N` (aparece na ficha), `voo N` (deslocamento de voo).
**Tabela viva:** a automação gravada com o código da tabela do sistema acompanha as atualizações da tabela; itens nas fichas também recebem automação e lista de escolhas, em silêncio.

## 0.34.0 — mais ~110 talentos e habilidades automatizados (ADR-070) (20/12/2026)

Segunda leitura da lista de talentos: dano extra em dado condicional (apunhalar, estraçalhar, duelista, investida), cura recebida, estamina/PV máximos, deslocamento, resistências, RD e bônus de CD por escola. Ficam como nota os talentos de escolha (arma/escola/perícia), com aliado/invocação/companheiro, com escala por nível e usos extras de outras habilidades.

## 0.33.0 — redução de dano por fonte, ataque extra, penetração de RM e ~190 talentos (ADR-070) (20/12/2026)

**Motores:** `resistencia-dano magia N` e `resistencia-dano arma N` cortam cada dano dessa fonte (Escudo de Absorção Mágica, Robe Comedor de Magia); `ataque-extra +N` soma ataques no ataque total; `penetracao-rm +N` soma na rolagem para superar RM.
**Talentos:** ~190 talentos/habilidades com bônus objetivos de perícia, CA, ataque, dano, resistência, iniciativa, PV, deslocamento, resistências e cura; os condicionais viram caixas de marcar/interruptores.
**Continua manual:** escolhas (arma/escola/perícia escolhida), ataques/ações dependentes de manobra, aliados/invocações/companheiros, escala por nível de habilidade, corrida/voo, RD por tendência/tamanho.

## 0.32.0 — dano de magia, CD, nível, cura, materiais e condicionais de CA (ADR-070) (20/12/2026)

**Magia:** bônus de itens/talentos em `dano-magia`, `cd`, `nc` e `cura` agora valem ao conjurar. A condição (`| quando`) é avaliada sozinha para tradição, escola, descritor e círculo; qualquer outra condição vira caixa de marcar no diálogo de conjuração (com contagem de usos). Dado extra (+1d6) é rolado junto do dano.
**Ataque:** dano só em crítico/brutal, bônus de confirmação de crítico, dano fixo por tipo (munição +1 fogo etc.), condicionais de ataque/dano como caixas de marcar no diálogo de ataque.
**Ficha:** aba Efeitos ganhou interruptores de bônus condicionais de CA/ataque/iniciativa/PV; RM e deslocamento de itens e talentos somam nos derivados; cura recebida soma na cura de PV.
**Materiais especiais:** o campo Material da arma/armadura/escudo aplica as regras do minério (Adamante, Ferro Frio/Infernal/Estelar/Enrijecido, Prata, Obsidiana etc.).
**Talentos:** +17 talentos de bônus fixo de perícia.
**Fica como nota (interpretativo/reativo):** escolhas narrativas, reações, redução de dano genérica de magia/queda/%, ataque extra, penetração de RM, companheiros.

## 0.31.0 — munição e coberturas armadas, CD de itens, mais itens (ADR-070) (20/12/2026)

**CD de magia de item:** itens que conjuram usam o atributo do item, se ele indicar um, ou o maior entre Sabedoria, Inteligência e Carisma; nível de conjurador = nível do personagem (ou o mínimo da magia, se maior). **Motor novo «armar»:** munição (flechas e balas) e coberturas alquímicas somam regras de arma (dano extra, bônus de ataque, dano contra tipos de alvo) aos próximos ataques; munição fica armada e gasta 1 unidade por ataque (Usar liga/desliga), coberturas valem por tempo ou por número de ataques. Novos: ~65 consumíveis (munição elemental, de prata e de adamante, coberturas, Água Benta, Bálsamo, bastões, pedras), 8 ferramentas e kits com bônus condicional de perícia e contagem de cargas, 4 escudos de resistência a Cura, 12 acessórios (Defesa Rápida, Natação, Precisão etc.).
**Fica como nota:** efeitos reativos, escolhas narrativas, movimento de token, redução de dano genérica, materiais especiais (mithril etc.), bônus de dano/cura/CD de magia (armazenados, sem consumo no motor), munição crítica/mata-magia.

## 0.30.0 — automação intrínseca e itens que conjuram as magias do mundo (ADR-070) (20/12/2026)

**Intrínseca:** todo item novo (mundo, ficha, compêndio, importação) já nasce com a automação gravada (`autoId`/`auto`) quando a tabela do sistema o reconhece, e o Mestre completa em silêncio os itens do mundo que ainda não têm — só campos vazios, nada é sobrescrito, sem botão e sem importar/exportar. A tabela vive no código do sistema, então funciona em qualquer mundo mesmo antes da gravação. **Itens que conjuram:** ao Ativar, usam a **magia do mundo** (Itens → magia), não a da ficha: sem espaço, sem preparo, nível mínimo; sem classe de conjurador usam o nível do personagem e CD sem modificador (avisado no cartão). Mais itens: 5 que conjuram, 10 armas (dano extra, investida), 3 talentos com bônus de perícia/resistência.

## 0.29.0 — AUT-10: automação dentro do item, usos, armas/armaduras/escudos/consumíveis (ADR-070) (20/12/2026)

**Novo:** a automação agora pode ficar **dentro do item** (campos `autoId` e `auto`), então não se perde ao renomear nem ao levar o item a outro mundo (vai junto no Exportar/Importar). Botão do Mestre **Gravar automação** no diretório de Itens: grava só esses campos, pede confirmação e baixa um backup antes. **Marcador de usos** (ex.: «2/3 por dia»; o máximo pode depender de atributo ou nível), botão **Ativar** (gasta 1 uso), ↺ para recarregar e restauração no descanso longo. Condicionais com usos mostram «(restantes/máx)» no on/off do teste e gastam 1 uso ao ligar. Tabela curada (~580 itens): acessórios, armas mágicas (dano extra/ataque por regras de arma), armaduras e escudos mágicos, bombas e curativos, usos por dia de ~276 talentos/habilidades. Defesas de itens vestidos (resistência, imunidade, RD) entram na ficha. Novos alvos de efeito: dano, dano-magia, cura, cura-recebida, cd, nc, rm, deslocamento (armazenados; o consumo no motor vem aos poucos).
**Fica como nota (interpretativo):** o que depende do Mestre, escolhas narrativas, movimento de token, invocações e ilusões.

## 0.28.0 — AUT-10: itens, condições, cura e atributos (ADR-069) (19/12/2026)

**Novo:** botão **Usar** nas poções, ervas, antídotos, cápsulas e óleos do inventário (cura PV/estamina, devolve espaço de magia, dá PV temporário, remove efeito, aplica efeito temporário, gasta 1 unidade, avisa no chat). Botão **Aplicar condição** na aba Efeitos (≈40 condições com os números do livro: Cego, Atordoado, Exausto I–VI, Medo I–IV etc.; o que não é número fica em nota). Acessórios mágicos vestidos (124 modelos, com variantes +N) aplicam seus bônus passivos sozinhos. A linguagem de efeitos ganhou atributo (`atributo:sab`), `pv-max`, `estamina-max`, `ca-toque` e grupos de perícias (`pericias:fisicas|mentais|sociais|conhecimento|atr-int...|todas`). Magias de cura (Curar Ferimentos, Cura Silvestre, Cura Completa, Oração Curativa etc.) têm botão de cura no cartão.
**Testado no Foundry real (Mestre):** acessório vestido altera CA/atributo/PV máximo; Poção de Cura I curou 7 PV (4→11/16), gastou 1 unidade e postou no chat; Aplicar condição «Cego» gravou o efeito com a nota. **Não testado:** cura de magia em grupo, jogador (Player2).

## 0.27.0 — AUT-9, lote 2: escolha em tempo de execução (ADR-068) (19/12/2026)

As 39 magias «complexas por escolha» foram decididas caso a caso. **Automatizadas (7):** Resistir Elemento, Resistência a Elemento e Imunidade a Energia (escolha do elemento no diálogo; resistência/imunidade passam a valer no dano recebido enquanto o efeito durar, 10/12, 3/4 para especialista), Benevolência, Adivinhar a Sorte (7 alvos; 9 especialista), Três Passos a Frente (Reflexo +1/+5) e Libertação (botão desfaz os efeitos de magia dos alvos). **Resolução à mão com motivo (32):** o cartão mostra por que (teletransporte, portal, cura de PV, bônus de atributo, narrativo…). A triagem ganhou o nível «manual».

## 0.26.0 — AUT-9, lote 1: Dissipar Magia (ADR-067) (19/12/2026)

Triagem: 946 magias = 293 automáticas, 141 parciais, 101 complexas, 411 só texto. Lote 1: **Dissipar Magia** e **Dissipar Magia Maior** — botão no cartão, escolha do efeito de cada alvo marcado, teste de Inteligência contra CD (15 ou 10 + nível do alvo; 10 + nível para especialista/Maior), sucesso **suprime por 1 hora** (efeito some dos cálculos e aparece vermelho na aba Efeitos; volta sozinho). Itens mágicos: pendente.

## 0.25.0 — modelos de invocação, ficha de criatura, token vinculado, filtros de talentos, inventário (ADR-066) (19/12/2026)

**Corrigido:** Descanso longo não restaurava espaços de magia em token NÃO vinculado (apagar a chave não esconde o valor do ator-base; agora grava zeros). Dano de magia/arma agora é aplicado também em token não vinculado (no ator sintético do próprio token, nunca no ator-base; sem desfazer automático nesses casos). Textos de descrição quebram dentro da janela. Navegar/Grimório redimensionáveis, com lista rolável e «Limpar filtros» sempre visível.
**Novo:** invocações são cópias temporárias (token solto) de uma ficha-modelo na pasta Invocações (botão «Criar modelos de invocações» no menu Atores, só Mestre) — nada para apagar depois; ficha compacta de criatura (estilo NPC do PF2e) com botão «Ficha completa»; botão «Vincular token» (copia PV/estado do token para a ficha e vincula); personagens novos já nascem com token vinculado; Navegar com filtros por tipo/classe de talento, origem/nível de habilidade, tipo/grupo de equipamento, descrição ao clicar, Detalhes e, em talentos, filtro «só os que posso pegar» (pré-requisitos lidos do texto) ligado por padrão; inventário com filtros por tipo e descrição ao clicar; penalidades tipadas (mesmo tipo vale a pior); CD de magia sobe 1 por círculo acima do da magia; Grimório (antes Preparação).

## 0.24.0 — efeito só depois do teste, aba Efeitos, preparação de magias, dado de vida, nível e descanso (ADR-065) (19/12/2026)

Efeito de magia só entra depois do resultado (teste de resistência falhado / ataque que acertou / RM superada), com penalidades; aba Efeitos com cartões (verde ativo, laranja parcialmente suprimido, vermelho suprimido); cartão de magia com chips, CD e botões "Teste de resistência de todos" / "Rolar dano de todos"; divino = sagrado (nome "Divino"); botão "Rolar dado de vida" (Aceitar/Rerolar no chat; dado da raça ou de habilidade `dado-de-vida dN`); nível editável no selo; botão Descanso longo; "Preparação de Magias" (grimório), magias preparadas riscadas, círculo maior com confirmação; aba Habilidades e talentos em seções; botão Navegar (busca por tipo); descrições e "Como jogar" das 42 classes reescritos.

## 0.23.0 — área no mapa, efeito automático, tipos de bônus, criatura invocada (AUT-7 fecha, AUT-8, AUT-9; ADR-063/064) (19/12/2026)

Prévia da área que segue o mouse + Região no mapa; explosão (linha de efeito) ≠ dispersão (contorna); paredes/portas do Foundry; efeito de magia aplicado sozinho (sem cartão "Aceitar"); bônus divino e alimentício; "Invocar criatura" (47 fichas lidas do texto das magias; ator + armas + token com duração); triagem `automationReport`. Auditoria dos espaços de magia: tabelas conferem com o livro.

## 0.22.0 — magias: dados extraídos, efeito em alvo, área de efeito (AUT-6/AUT-7, ADR-062) (19/12/2026)

Ferramenta `suggestSpells` (186 magias no mundo); botão "Aplicar efeito" com duração e "Magias ativas sobre você"; botão "Posicionar área" (explosão, cone, linha) pela figura do livro; sem Resistência à Magia em área.

## 0.21.0 — efeitos de habilidades/talentos/raças (AUT-5, ADR-061) (19/12/2026)

Campo Efeitos; bônus incondicionais no cálculo e no total da perícia; condicionais como linhas desligadas na rolagem; lote 1 (57 raças, 18 habilidades de classe).

## 0.20.0 — escolhas em habilidades e talentos (AUT-4, ADR-060) (19/12/2026)

Campo Escolhas; janela de escolha ao receber a habilidade; nome "Nome (Opção)"; selo de escolha pendente.

## 0.19.0 — janela de rolagem com modificadores; situações; penalidades de armadura; 22 efeitos do livro por graduação (19/12/2026)

ADR-059. CA de toque sem limite de Destreza.

## 0.18.1 — AUT-3 (parte 1): Concentração 10+ graduações = +3 estamina (19/12/2026)

ADR-058.

## 0.18.0 — AUT-2b: Equipar, CA automática por armadura/escudo, limite de Destreza e metade do bônus sem proficiência (19/12/2026)

Samurai e Meio-Elfo completados. ADR-057.

## 0.17.0 — AUT-2a: proficiência com armas, armaduras e escudos; RM com atributo (19/12/2026)

Tokens de proficiência em classe/raça/talento, aviso "sem proficiência" no inventário, ao ligar o item e ao atacar; RM da Pixie (15 + CAR). ADR-056 e emenda à ADR-055.

## 0.16.0 — AUT-0/AUT-1: sentidos, deslocamento, idiomas e RM vindos da raça (19/12/2026)

Janela Sentidos na ficha (a Visão agora é escolha), campos de deslocamento/sentidos/RM na raça, cálculo por fonte com origem. ADR-055.

## 0.15.2 — campo Visão na lateral esquerda da ficha do personagem (19/12/2026)

Texto livre (ex.: visão na penumbra 18 m); aplicação automática pela raça fica para a automação.

## 0.15.1 — habilidades concedidas por chave (valem em qualquer mundo); nível que baixa remove; subtipo da raça (19/12/2026)

Emenda à ADR-054.

## 0.15.0 — descrição única com formatação e links; habilidades concedidas por raça/classe (19/12/2026)

Sem "texto simples"/Observações; parágrafos, listas, tabelas e links entre fichas; raça/classe concedem habilidades por nível; riqueza inicial da classe; personagem novo no nível 1. ADR-054.

## 0.14.6 (inclui 0.14.5) — ficha de arma/magia enxuta; CA base 10 na criação; Inepto automático (19/12/2026)

Dano numa caixa só, sem "é uma arma", seção única; personagem novo completo; Inepto por graduação < 1. ADR-053.

## 0.14.3 — fonte padronizada obrigatória na importação; varinha 0,5 kg (19/12/2026)

Padrão Livro_versão, p.página; coluna Fonte na tabela de armas; ADR-052.

## 0.14.2 — fonte visível em todo item (19/12/2026)

Campo Fonte no equipamento e linha Fonte no modo de jogo de qualquer item.

## 0.14.1 — fichas completas; subtipo adapta na hora (19/12/2026)

Corrige a troca de subtipo (equipamento e referência) que só valia após salvar; perfil de raça, classe e magia; condição com família/grau; habilidade. ADR-051.

## 0.14.0 — fichas de talento e referência; pergaminho/varinha da magia (19/12/2026)

Talento por categoria, referência (antecedente, divindade, domínio, condição, veneno/doença, propriedade, benefício de equipe, habilidade), fonte em todo item, botões Criar pergaminho/varinha. ADR-050.

## 0.13.0 — ficha única de equipamento por subtipo (19/12/2026)

Tipo (arma, armadura, escudo, acessório, consumível…) adapta a ficha: campos de arma, armadura/escudo, espaço no corpo, raridade e aura. Só dados, sem automação. ADR-049.

## 0.12.0 — ajustes de ficha antes da F7 (18/12/2026)

Perícias do livro já na ficha nova, lista compacta com treino e gaveta de edição; Forçar e detalhes no cartão de chat; classe/raça/subtipo em encaixes; subir de nível automático (Dado de Vida); Ataque Extra por nível; retrato no cabeçalho, PV temporário e estado de combate na lateral; item por categoria, regras recolhidas, equipamento com tipo/grupo/material/refino/propriedades. ADR-048.

## 0.11.0 — remodelo das fichas e campos novos (18/12/2026)

Dano por nível conta só acima do nível mínimo da magia; varinha/pergaminho usam o nível mínimo e não gastam espaço. Ficha do personagem refeita (barra lateral vinho, abas redondas, inventário com moedas/carga/busca, magias por círculo com Conjurar por linha, ataques no Combate); ficha do item com abas Descrição/Detalhes/Regras. Campos novos: RM (já preenche o teste de RM do alvo), Agarrar, idiomas, moedas, peso dos itens e carga leve/média/pesada (informativa). ADR-047.

## 0.10.0 — F6 magias (18/12/2026)

Magia como dado (círculo, escola, alcance, área, duração, ataque de toque, resistência, RM, dano por nível); classe com atributo-chave e espaços por dia; conjurar a partir da ficha (nível de conjurador, na defensiva, chance de falha); cartão por alvo com ataque de toque, resistência, RM e dano pelo motor da F3; teste de Concentração; magias ativas com expiração pelo relógio do mundo; amostras Mago/Raio de Fogo/Bola de Fogo. Sintonização/tempo de itens ficam manuais (decisão de Lucas). ADR-046.

## 0.9.2 — pendências da F5 respondidas por Lucas (17/12/2026)

Catálogo de perícias conferido com o livro e a ficha de exemplo (39 perícias; 10 Conhecimentos; Linguística e Profissão); Inepto por grupo (valor digitado, perícia com graduação 0, entra na rolagem e no total); Mago de amostra com a lista completa de perícias. Multiclasse fora; talento do subtipo humano no 1º nível; pré-requisitos de talentos um a um, depois.

## 0.9.1 — correção das rolagens (17/12/2026)

As rolagens da ficha ignoravam classe, raça e itens (usavam os dados crus): agora usam os valores calculados. Marcador "Inepta" nas perícias sem treino nem graduações (sem penalidade, valor pendente).

## 0.9.0 — F5 progressão (17/12/2026)

Classe e raça/subtipo como itens (tabela de 20 níveis, atributos raciais); painel Progressão; auditoria de perícias; Forçar e Descanso; subir de nível; assistente de criação; amostras Guerreiro/Mago/Ladino. Decisões de Lucas: Força ×1,5 para baixo, crítico confirmado antes do dano, itens substituem Fort/Ref/Von/BBA digitados. ADR-045.

## 0.8.1 — correção da validação ao salvar (17/12/2026)

Na 0.8.0 a ficha do item salvava regra inválida (o formulário envia caminhos achatados e a validação lia o formato aninhado). Agora a validação é um módulo puro testado (`item-validate`).

## 0.8.0 — F4-03/F4-04 condições, validação e conteúdo local (17/12/2026)

Regras de item com condições de atacante, ação e tipo de dano da arma; regra inválida não salva e a tela diz o que corrigir; exportar item (JSON); importar itens (JSON) e tabela de armas (CSV) com modelo gerado pelo sistema. ADR-044.

## 0.7.0 — F4-02 bônus passivos de item (17/12/2026)

Item com até 4 bônus passivos (CA, CA de toque, Fortitude, Reflexos, Vontade, BBA, iniciativa) por tipo de bônus; estado Automático/Ligado/Desligado; a ficha mostra a origem de cada bônus e avisa quando um valor digitado à mão impede a soma. Cálculo pelo motor de modificadores da F2 (acúmulo por tipo já aprovado).

## 0.6.0 — F4-01 regras da arma pela tela (17/12/2026)

Novo no item: até 4 regras (bônus no ataque, bônus fixo no dano, dano extra de dados), com condição opcional por TAG do alvo (campo TAGs da ficha). Dano extra de dados não dobra no crítico (ADR-042). Etiqueta "Regras do item" no cartão de ataque. Itens antigos continuam iguais (regras vazias).

## 0.5.3 — texto (17/12/2026)

Aviso antigo da ficha ("ataques não estão implementados") trocado por uma orientação correta.

## 0.5.2 — correção (17/12/2026)

Botões e dados do Mestre nos cartões de combate agora também funcionam em mensagens que já estavam no chat ao abrir o mundo (o gancho era ligado tarde demais). Achado no teste real da 0.5.1.

## 0.5.1 — F3 fechamento (17/12/2026)

Novo campo da arma "Soma ao dano" (nada / Força / Força ×1,5 de duas mãos; padrão nada, sem alterar armas existentes). Textos do estado pendente e do crítico manual. Relatório de fechamento da F3.

## 0.5.0 — F3-07 combate sem Mestre obrigatório (17/12/2026)

Jogadores e Mestre rolam acerto, crítico e dano sozinhos (sem aprovação nem fila). Alvo opcional: sem alvo, lembrete antes de rolar; só rolagens, nada aplicado, crítico manual. Dano aplicado por quem tem permissão no alvo; sem permissão fica "aguardando" e o Mestre aplica com um clique (mesmas rolagens). Estado do golpe nas flags da mensagem. Botões do cartão legíveis. ADR-041.

## 0.4.0 — F3-07 combate por golpe, estilo PF2e (17/12/2026)

Um cartão por golpe: o GM rola o acerto; botões [Dano] e [Confirmar crítico] (nova jogada; imune a crítico não vê o botão). CA/PV/CD ficam só no registro oculto e são injetados no chat apenas do Mestre; sem sussurro de detalhe. Botão Desfazer no cartão de dano do Mestre. Cartão mostra etiquetas de bônus, fórmula e total. Mensagens de transporte (intenção/clique) ficam ocultas e são apagadas.

## 0.3.1 — correção do ataque simples + kit de teste F3 (17/12/2026)

Ataque simples e investida ignoram Ataque Extra/duas armas da ficha (antes um personagem com Ataque Extra não conseguia atacar sem ataque total). Macros de criação/remoção do kit de teste em macros/ (fora do pacote do sistema).

## 0.3.0 — F3 combate funcional (candidata de laboratório, 17/12/2026)

Motor puro de alvos, ataque, dano (PV temporário, dano maciço, estados de ferimento), tabelas, ações do turno; GM executor com ledger por Actor, idempotência, retomada e desfazer compensatório; adaptador Foundry (intenção do jogador por chat sussurrado, painel do Mestre, cartão de chat). Campos novos só aditivos: Actor.system.combat e Item.system.weapon. Sem socket, sem dependências novas. NÃO testado no Foundry real até o teste de Lucas (docs/tickets/F3-06.md).

## F2 — implementação e validação técnica concluídas (17/12/2026)

- Encerramento autorizado por Lucas, com ressalva exclusiva de zoom real150/200%: NÃO VALIDADO — EXCEÇÃO ACEITA PELO RESPONSÁVEL. Única tentativa final pelo Edge bloqueada pela ferramenta; ADR-035 e backlog F8-02, sem declarar teste aprovado ou reabrir F2 automaticamente.
- Relatório único docs/F2-CLOSURE-REPORT.md; aceite formal sujeito à revisão independente do pacote final pelo ChatGPT.573 Node e suítes anteriores preservados. Conferência final de instalação8hashes, integridade/10recibos/recurso/permissões/portas fechadas, sem mudança de código/dados ou nova instalação.
- Limites do piloto preservados, sem infraestrutura transacional multiplayer geral. F3 não iniciada; transferência planejada para Claude antes de sua implementação. Commit/archive local com SHA-256; sem push/publicação, pasta visual preservada.

## F2 — validação complementar de permissões (17/12/2026)

- Casos A–I observados no Foundry14.371: revogação nativa, GM com outro Owner bloqueado, Player2 não-GM Owner/Observer/sem acesso bloqueado. Macro diagnóstica temporária removida; login humano, permissões operadas pela automação.
- Restaurado ownership encontrado, incluindo Player2 Owner por decisão de Lucas. Agregado piloto/system íntegros por SHA-256,10recibos, mesma revisão/recurso8; portas fechadas e API geral bloqueada. Sem repetir operações mecânicas.
- Visual100% real aprovado;150/200% bloqueados por ferramenta, sem falsa aprovação por escala lateral/fixture. Relatório docs/F2-ACCEPTANCE-VALIDATION.md. Código/versão0.2.0/instalação intactos;573 Node e demais suítes anteriores preservados, sem nova execução desnecessária. Sem aceite definitivo ou F3.

## 0.2.0 — candidata exclusiva de laboratório (16/12/2026)

Concept Core puro preservado e piloto de flags versionadas demo preparado. Porta nativa GM/laboratório/Actor/sessão explícitos, recibos/replay/reconciliação, inspetor de leitura; API geral bloqueada. 569 Node, UI125/inspetor12/installer12 aprovados. Sem dependências novas ou migração; F2 sem aceite definitivo.

## F2-P-B…E — persistência piloto preparada

Autoridade injetada, planejador agregado, recibos/replay/reconciliação, coleta exclusiva demo e inspetor de leitura. 37 novos testes, total555; bateria F1/UI/instalador preservada. Porta geral bloqueada; nativa ainda não ativada.

## F2-P-A — contrato piloto experimental (não instalado)

Contrato, catálogo demo fechado, recibo próprio, serialização limitada e validação cruzada; oito testes novos. Sem alteração F1.

# Changelog

## F2-R-FIX-02 — prova de contexto antes da ativação (manifesto permanece 0.1.2)

- AUD-F2-09: resolveConditionalModifiers valida identidade de consulta, operação/revisão/instância; fatos sem âncora confiável ficam desconhecidos. A/B inalteradas.
- AUD-F2-10: avaliação comum com identidade nas pontes C/D/fórmulas/eventos mascara fatos sem prova antes da lógica, incluindo falso não comprovado. Preservadas constantes decisivas, inativação externa e validação integral.
- AUD-F2-11: vínculo efêmero sourceItemInstanceId do host identifica o equipamento de origem do evento; não equivale ao ID de efeito. Ausência/incompatibilidade não gera intenção dependente; independentes preservados.
- 518 Node (496 anteriores +22), tipos/build, 125 UI F1, 12 inspetor e 12 instalador em fixtures aprovados. P18 adaptado com provas explícitas, mesmas assertions. Relatório: tests/F2-R-FIX-02-VALIDATION.md. Python local indisponível; revisão independente anterior preservada. Sem instalação, persistência, mundos ou F3.


## F2-R-FIX — auditoria independente (manifesto/instalação permanecem 0.1.2)

- AUD-F2-01/02: pontes condicionais e extração de efeitos isolam sujeito/alvo; tokens preservam identidade completa.
- AUD-F2-03/04/06: contextos correlacionados por sujeito/revisão/operação/instância; intenção de recurso validada antes de leitura/spread. Ausência fica pendente, divergência não gera intenção dependente.
- AUD-F2-05: refresh/expiração exigem precondições e novas revisões em mudanças efetivas; saídas são projeções planned, sem confirmação de gravação.
- AUD-F2-07/08: estados por componente/agregado coerentes; cálculo permanente mantido em etapas do contextual, classificação recursiva e fontes no DOM autorizado.
- 496 Node (463 anteriores +33 novos), tipos/build, 125 UI F1, 12 inspetor e 12 instalador em fixtures aprovados. Python local indisponível; aprovação independente anterior preservada. Relatório: tests/F2-R-FIX-VALIDATION.md. Sem instalação, mundos, mutação real ou aceite definitivo F2.


## F2-05C — preparação do aceite Concept Core (versão instalada permanece 0.1.2)

- Roteiro manual consolidado, matriz de 224 vetores e relatório de arquivos/commits/resultados. 463 Node, typecheck/build e fixtures UI/instalador aprovados; Python/check-kit e provas reais pendentes.
- Documentação de arquitetura, contratos efêmeros, roadmap, testes e tickets atualizada. API experimental ConceptCore e inspetor restrito; nenhuma integração de armazenamento ou mutação real.
- Proposta 0.2.0 para entrega futura aceita, sem alterar manifesto ou instalação. F2 não aceita integralmente, F3 não iniciada. Aguardar revisão independente e decisões/autorização do responsável.


## Checkpoint vigente — F2-05B

- Revisão adversarial e regressões concluídas no escopo local: plano de descanso restrito ao sujeito/relógio, predicados sem avaliação duplicada, transições explícitas de efeitos, concorrência local por sujeito, ledger limitado e validação aninhada da explicação. Sem novas regras ou autoridade presumida. Novos testes core-security.test.mjs; benchmark-core.mjs, F2-PERFORMANCE.json e F2-VALIDATION.md com matriz dos 224 vetores. ADR-031 registra limites e diferenças técnicas. Python/check-kit indisponível; validação real continua pendente.
- Validação: 463 Node aprovados (226 novos, 237 anteriores preservados), zero falhas/skips; typecheck/build; 125 UI F1 + 11 inspetor Edge; 12 instalador fixtures; benchmarks 100 amostras/20 warmups. Python não iniciou por falta de intérprete. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `0c70294`. Este checkpoint é identificado pelo commit específico de F2-05B.
- Próximo: F2-05C: relatório/roteiro/proposta de versão, sem instalação, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-04C (restrita)

- ApplicationV2 de leitura com DOM textContent, localização PT-BR, detalhes/fontes/dependências/diagnósticos, paginação 128, foco/teclado/zoom/scroll; sem ações mecânicas. Entrada discreta CA/toque na ficha somente GM local e Actor não sintético, sem salvar rascunhos; seletor cobre as 15 estatísticas stat. Leitura F1 já derivada e classificada GM, sem autocoleta F2 real. Demo pública efêmera separada. API ConceptCore exportada na build, sem registrar armazenamento/coletores. Hooks só invalidam leituras, removidos no fechamento; permissão/revisão rechecadas antes/depois de cada espera e render. Fonte pública/implementação local de ApplicationV2 conferidas. Build mantém 8 arquivos, sem split adicional. Aceite nativo real continua pendente.
- Validação: 429 Node aprovados; typecheck/build aprovados; 11 DOM/teclado/zoom do inspetor em Edge e 125 regressões UI F1; 12 cenários instalador em fixtures aprovados. Nenhum Foundry real aberto. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `dc4694c`. Este checkpoint é identificado pelo commit específico de F2-04C (restrita).
- Próximo: F2-05B, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-03D (simulado)

- Adaptador core-adapter.ts restrito a recurso demo em memória, sujeito único e ação conhecida; custo recalculado pela fixture do host, confirmação e recibo pela infraestrutura C. Porta executeRealCoreOperation sempre bloqueada por persistence-not-authorized sem ler Documents. Integração real continua pendente da ADR-030 e autorização específica. Não alegar fase integralmente concluída.
- Validação: 425 Node aprovados, zero falhas/skips; typecheck aprovado; zero operações em campanhas. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `9756ffb`. Este checkpoint é identificado pelo commit específico de F2-03D (simulado).
- Próximo: F2-04C, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-04B

- Projeção default deny antes da apresentação, classificação completa por componente/revisão/sujeito e grant obtido pelo host; sem dados restritos ou totais inferíveis em negação. Modelo normalizado novamente sem recalcular. Sessão invalida callbacks e limpa view em revogação/revisão divergente. Arquivos: explanations/projection.ts, services/explanation-session.ts, projection.test.mjs. Garantia limitada à fronteira pura e simulação; documentos já enviados a clientes não se tornam secretos por UI.
- Validação: 422 Node aprovados, zero falhas/skips (I04-19–21 e projeção/async); typecheck aprovado; contas reais não executadas. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `3ed9ae5`. Este checkpoint é identificado pelo commit específico de F2-04B.
- Próximo: F2-03D simulado e F2-04C restrita, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-04A

- Modelo interno de explicação em explanations/{contracts,explain}.ts; snapshots copiados/limitados e Calculation preservada, sem recomputar. Pontuação/modificador separados, agregados F1 rotulados sem inventar origem, decisões aplicadas/suprimidas/inativas/incompatíveis/ignoradas, predicados, fórmulas, dependências, referências, avisos e revisão/histórico explícitos. Não é payload autorizado; projeção em B. Aceita fonte vazia F1 sem atribuir item fictício.
- Validação: 415 Node aprovados, zero falhas/skips (I04-01–18 e estruturas adversariais); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `bae28dc`. Este checkpoint é identificado pelo commit específico de F2-04A.
- Próximo: F2-04B, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-03C

- Recursos demo: snapshots e intenções validados, políticas explícitas, planejamento sem débito/clamp e fórmula opcional. Coordenador com portas confiáveis injetadas e somente simuladas: confirmação, revalidação de sessão/permissão/revisão, ack antes de sucesso, colisão de ID, deduplicação de sessão, conflito e needsReview sem retry/rollback. Arquivos: resources/{contracts,planner}.ts, operations/contracts.ts, services/operations/coordinator.ts, resources.test.mjs e fixture. Sem semântica nova para PV/Estamina, nenhum storage ou Document.update.
- Validação: 396 Node aprovados, zero falhas/skips (E03-30–40 e contratos/concurrency em simulação); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `1e1045a`. Este checkpoint é identificado pelo commit específico de F2-03C.
- Próximo: F2-04A, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-03B

- Definições/instâncias de efeito validadas, duração manual/worldTime/turnBoundary/rest e planos de aplicação/refresh/expiração. Refresh equivalente conserva identidade/contribuições e renova âncora; potência/revisão/unidade diferentes ficam pendentes. Supressão não pausa duração; expiração desativa sem apagar. Relógio e revisão separados no envelope, sem conversão de rodadas, relógio de parede ou sintonização. Arquivos: effects/{contracts,lifecycle,duration}.ts, fixtures/effects.mjs, effects.test.mjs e contrato temporal de events. Dados apenas propostos em memória.
- Validação: 382 Node aprovados, zero falhas/skips (E03-13–29 e regressões); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `bda1de6`. Este checkpoint é identificado pelo commit específico de F2-03B.
- Próximo: F2-03C, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-03A

- Envelopes discriminados e allowlist de oito eventos, referências Actor/sintético explícitas, gatilhos declarativos com predicados/fórmulas e proveniência A. Dispatcher puro com deduplicação por ocorrência/regra/alvo/instância, conflitos de payload, ciclos de origem, limites 8/128/64/32 e orçamento agregado. Precedência mecânica desconhecida fica pendente. Arquivos: events/contracts.ts, dispatcher.ts, provenance.ts, tests/events.test.mjs. Nenhum listener ou escrita automática.
- Validação: 363 Node aprovados, zero falhas/skips (E03-01–12 e adversariais); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `a2a7c74`. Este checkpoint é identificado pelo commit específico de F2-03A.
- Próximo: F2-03B, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-05A

- Investigação somente leitura concluída no alcance disponível: API pública e implementação local 14.371, sem campanhas. ADR-030 em docs/F2-05A-AUTHORITY.md e DECISIONS.md. Hooks de cliente não comprovam autoridade; CAS/ledger durável não demonstrados. Decisão conservadora: ponte de operações simulada, sem sockets/flags/schema/escrita; projeção default deny e interface restrita. Segurança multiplayer e persistência reais continuam pendentes, sem impedir módulos puros independentes.
- Validação: typecheck aprovado; 350 Node do checkpoint anterior; nenhum teste real de contas/mundo executado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `db941ae`. Este checkpoint é identificado pelo commit específico de F2-05A.
- Próximo: F2-03A, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-02C

- Grafo validado com 256 nós/1024 arestas, identidade composta, ordem determinística, rejeição de fases futuras e diagnóstico de ciclos/cadeias. Ponte formulas/integration.ts inclui dependências F1 explícitas e reutiliza D, sem duplicar matemática. Componentes cíclicos/ausentes bloqueiam dependentes; independentes preservados. Contexto numérico por instância/revisão, sem resultado antigo de fórmula. Inativo valida estrutura sem avaliar numericamente. IDs de contribuição que colidam com chave de nó numérico são rejeitados explicitamente; grafo total inclui 28 nós F1, respeitando o teto 256. Testes em formulas-integration.test.mjs.
- Validação: 350 Node aprovados, zero falhas/skips; F02-01–36 cobertos por A/B/C e regressões; typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `fcf275c`. Este checkpoint é identificado pelo commit específico de F2-02C.
- Próximo: F2-05A, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-02B

- Catálogo numérico de 29 referências com unidades/disponibilidade e fases; coleta pura do snapshot F1 fornecido e consulta por sujeito/fase/classe. Nível de classe somente explícito, sem inferir nomes ou total. Arquivos: formulas/catalog.ts, selectors.ts e tests/formula-selectors.test.mjs. Exemplos são fixtures de capacidade, não automação de habilidades.
- Validação: 339 Node aprovados, zero falhas/skips (6 novos, F02-27–30 e contratos); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `d705a05`. Este checkpoint é identificado pelo commit específico de F2-02B.
- Próximo: F2-02C, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-02A

- AST aritmética pura validada integralmente, catálogo finito de chaves tipadas, BigInt com intervalo seguro por operação, divisão por piso e explicação por nó. Ausência gera pending, erro determinável domina pendência. Arquivos: formulas/contracts.ts, evaluator.ts, tests/formulas.test.mjs. Catálogo semântico/coletor em B; dependências em C. Sem fórmulas aleatórias, parser livre ou persistência.
- Validação: 333 Node aprovados, zero falhas/skips (F02-01–26); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `d097fb4`. Este checkpoint é identificado pelo commit específico de F2-02A.
- Próximo: F2-02B, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-01D

- Integração pura opt-in em modifiers/integration.ts; transformações explícitas em stats.ts antes dos dependentes, checks.ts aceita derivados fornecidos e Calculation recebe metadados opcionais. Sem opção/lote vazio, caminho F1 estruturalmente idêntico. Fontes/partição e descritores exatos validados; agregados e exceções sem política produzem pendência. Bases, grants e contadores preservados. Arquivos de teste: modifiers-integration.test.mjs e fixtures/core.mjs. Sem novos schemas persistidos ou ligação às fichas.
- Validação: 307 Node aprovados, zero falhas/skips (39 novos, D01–D38 e contratos); typecheck aprovado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `75c8f41`. Este checkpoint é identificado pelo commit específico de F2-01D.
- Próximo: F2-02A, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## Checkpoint vigente — F2-01C

- Predicados puros com catálogo fechado, validação integral, lógica trivalente, explicações, limites e ponte efêmera A/B. Arquivos: src/engine/data-validation.ts, src/engine/predicates/{catalog,contracts,evaluator}.ts, tests/predicates.test.mjs e script npm test. Fatos não disponíveis não recebem defaults. Sem coletores, persistência, duração ou tempo de sintonização.
- Validação: 268 Node aprovados, zero falhas/skips (31 novos, P01–P30 e tabela completa); typecheck aprovado; A/B conferidas com 237 testes de baseline, sem defeito evidenciado. Sem instalação, migração, push, publicação ou alteração de mundos.
- Instalação preservada em 0.1.2. Commit anterior: `4320f64`. Este checkpoint é identificado pelo commit específico de F2-01C.
- Próximo: F2-01D, sob autorização consolidada de Lucas (16/12/2026). F3 não autorizada.


## F2-01B — resolvedor puro (versão permanece 0.1.2)

- Resolução por seletor/fase/ativação, tipos auditados e políticas explícitas com
  grupo/escopo/proveniência, reutilizando integralmente a validação de A.
- Decisões por ID, fontes suprimidas preservadas, empates estáveis para explicação,
  referências e diagnósticos. Pendências/conflitos não produzem total arbitrário.
- Intermediários aritméticos exatos e rejeição de total inseguro; entradas preservadas.
  Escopos sobrepostos e tipos compartilhados entre grupos com exceção explícita
  ficam pendentes enquanto sua interação não tiver regra auditada.
- 37 testes novos (M01–M24 + 13 regressões): 237 Node aprovados, zero falhas/skips,
  preservados os 200 anteriores. Typecheck/build aprovados.
- Sem integração, duração, reaplicação, dependências ou alteração de F1/manifesto/
  versão instalada/mundos. Sem instalação, migração, push ou publicação. Encerrar
  em B; C exige nova autorização. F2-S-01 preservada.

## F2-01A — contratos e catálogo puros (versão permanece 0.1.2)

- IDs estáveis, fases/seletores fechados, catálogo dos 16 tipos auditados, referências
  próprias e políticas com grupo/escopo/proveniência. Sem algoritmo de acúmulo.
- Validação runtime com limites, rejeição de campos/valores inválidos, diagnósticos de
  pendência, IDs duplicados e cópias sem mutar entradas. Null e zero permanecem distintos.
- 73 testes novos incluídos na lista explícita: 200 Node aprovados, zero falhas/skips;
  typecheck/build aprovados. Os 127 casos anteriores foram preservados.
- Sem integração, alteração de manifesto/modelos/fórmulas/versão instalada, dependência,
  migração, instalação ou mudança em mundos. Encerramento em A; B exige nova autorização.

## Planejamento consolidado F2 (somente documentação)

- F2-03 eventos/efeitos/recursos (40 vetores), F2-04 inspetor (24), F2-05 segurança/aceite (32), plano de execução em lotes. F2-01/02 preservadas; total 224 vetores propostos.
- F2-05A é pré-requisito para mutação e projeção reais. Sem código, testes novos executados, build, instalação ou Codex. F2-S-01 preservada.

## Preparação F2-02 (somente documentação)
- Fórmulas declarativas inteiras, catálogo de consultas e dependências propostos; 36 vetores em `docs/tickets/F2-02.md`. Sem execução, código, build ou instalação. F2-S-01 preservada.

## Preparação F2-01D (somente documentação)
- Especificação de integração pura opt-in, ordem de dependências, proteção de entradas F1, explicação e 38 vetores propostos em `docs/tickets/F2-01D.md`. Sem código, testes executados, build ou instalação. F2-S-01 preservada.

## Ajuste F2-S-01 — 15/12/2026 (somente documentação)
- Tempo de sintonização manual; removidos fato temporal e testes específicos de sintonia da F2-01C. Comparações e lógica continuam cobertas por exemplos genéricos. Relógio de campanha e duração de outros efeitos preservados. Sem código, build ou instalação.

## Preparação F2-01C — 15/12/2026 (somente documentação)
- Contrato de predicados, lógica trivalente, catálogo de fatos, limites e 30 vetores propostos em `docs/tickets/F2-01C.md`.
- Exemplos conferidos em Arcanas R23 (PDF 8) e Itens R09 (PDF 2). Sem automação de efeitos ou conjuração.
- Nenhum código, teste novo executado, build ou instalação.

## Preparação F2-01 — 15/12/2026 (somente documentação)
- F2-Q-01 a 05 aprovadas; Q-002 parcialmente resolvida.
- Contrato e vetores de teste propostos, sem código, build ou instalação.
- Versão instalada continua 0.1.2; aceite F1 preservado.

## Aceite F1 — 15/12/2026 (documental, versão permanece 0.1.2)
- Responsável confirmou 40/40 testes manuais sem observações; revisão focal anterior favorável. Ver `tests/F1-ACCEPTANCE.md`.
- F1 aceita no escopo; F2-01 em preparação, sem implementação. Pendências e limitações preservadas.
- As entradas abaixo registram o estado histórico na data da entrega.

## 0.1.2 — F1-R-FIX instalada, aceite F1 pendente — 15/12/2026
- AUD-F1-01/02: leitura atual separada de base/rascunhos; fechamento com salvar/descartar/
  continuar, falhas mantêm janela e entradas. Revogação descarta rascunhos e invalida callbacks.
- AUD-F1-03: novas perícias com ajuste 0 e graduações null; registros anteriores inalterados.
  Total/pendências reutilizam a soma do motor, sem fórmula nova.
- AUD-F1-04/05: retrato sincronizado, conflito de imagem e regressões de campos/arrays/IDs,
  permissões durante esperas e recuperação. Rolagens mantêm snapshots e privacidade nativa.
- AUD-F1-06/07/08: auditoria incorporada, limites/F2 documentados e ausência informada do
  Actor demo registrada para investigação autorizada, sem restaurar/migrar mundo.
- 127 testes Node, 12 cenários instalador, 125 verificações DOM/CSS, tipos/build/check
  aprovados. Validador legado aprovado em cópia limpa; caminhos portáveis no Windows.
- Sem dependências, redesign, schemas novos ou avanço de fase. Testes no aplicativo real pendentes.
- Instalação autorizada, com Foundry fechado, pelo instalador existente. Backups do sistema
  0.1.1 e laboratório verificados; origem do mundo intacta. Oito arquivos iguais à build,
  destino validado. Sem migração, restauração ou investigação do Actor demo.

## 0.1.1 — F1-R instalada, aceite pendente — 15/12/2026
- Layout híbrido em personagem/criatura: painel permanente de recursos/defesas, atributos
  em brasões e abas verticais; Item com a mesma identidade e distribuição própria.
- Modos de jogo/edição, rascunhos locais, indicação de alterações pendentes e salvamento
  explícito com bloqueio durante gravação. Preservação dos nomes/IDs e dos conflitos.
- FilePicker público para retratos, seleção como rascunho. Barras apenas visuais preservam
  valores negativos e acima do máximo; rolagens e políticas de chat anteriores conservadas.
- Fonte dos controles nativos protegida pelo escopo do CSS; foco, teclado, tooltips e
  aria-selected. Sem fontes remotas, arte de terceiros, pacotes ou mecânicas novas.
- 99 testes Node, 12 cenários do instalador, tipos/build e 64 verificações em navegador.
  Prévias 600/940/1200 px; integração efetiva no Foundry continua pendente.
- Backups e instalação autorizados e executados com Foundry fechado. Laboratório e
  sistema 0.1.0 preservados/conferidos; mundo original intacto. Oito arquivos instalados
  iguais à build e destino validado. Sem migração ou alterações em outros sistemas/mundos.

## 0.1.0 — F1-04 implementada — 15/12/2026
- Rolagens por d20, atributos, resistências, perícias e iniciativa pela ficha, com CD
  opcional, ajustes, vantagem/desvantagem e seleção de atributo de perícia.
- Política de naturais por tipo; API Roll V14 com messageMode, chat localizado e escapado.
- Ownership/snapshot revalidados; sem consumo de recursos, dano ou alteração de Combat.
- 92 testes Node e 12 cenários do instalador, tipos/build aprovados; pacote com oito arquivos.
- Instalação autorizada e executada com Foundry fechado; backups integrais do laboratório
  e sistema 0.0.1 conferidos por SHA256. Laboratório original intacto, sem migração.
- Oito arquivos instalados e validados. Roteiro manual pronto; aceite visual/funcional pendente.
- Correção do ignore de Data para preservar contratos de código no Git do Windows.
- Encerramento em F1-04; nenhuma Fase 2 iniciada.

## F1-03 concluída — 15/12/2026
- Decisões F1-Q-01 a 05 aplicadas: tamanho nos atributos efetivos, fórmula contínua,
  maior par nas resistências e BBA exato por nível com modos de compatibilidade manual.
- PV padrão usa CON uma vez por nível; concessões/resultados de DV e exceções separados.
  CON especial de tamanho permanece pendente e sinalizada.
- 74 testes Node e 12 cenários do instalador, tipos/build aprovados; sem instalar ou migrar mundos.

## Checkpoint parcial F1-03 — 15/12/2026
- Auditoria focal de texto e tabelas do Jogador R95; questões encaminhadas ao responsável.
- Motor puro e resultados com entradas/origens/referências; CA, toque, BBA com base manual,
  Estamina, deslocamento e modificador de iniciativa. Nenhum derivado persistido.
- Núcleo compartilhado dos cálculos auditados com os protótipos, sem duplicação de fórmulas.
- Limites físicos informativos e estrutura de concessões de DV; partes ambíguas permanecem pendentes.
- 35 testes Node + 12 cenários do instalador, tipos/build aprovados. Sem instalação ou início de F1-04.

## Em desenvolvimento 0.1.0 — F1-02 — 15/12/2026
- Modelos validados de personagem, criatura e Item básico; demo preservado.
- Fichas ApplicationV2/Handlebars em PT-BR com tema escuro/bronze, abas e campos manuais.
- Edição por diferenças, rejeição de conflitos observados, permissões nativas e escape de texto.
- Validação de inteiros sem arredondar entradas; schemas reais 14.371 e serialização testados no Node.
- Pacote ampliado para CSS/templates públicos; proteção do instalador preservada.
- 27 testes Node e 12 cenários de instalador; avaliação no Foundry pendente até a instalação final.

## Retomada Fase 1 — 15/12/2026
- F1-01 oficialmente aceita: dez testes manuais confirmados pelo usuário no mundo
  `dandd-concept-laboratorio`, incluindo abertura de ficha e persistência após reiniciar.
- Autorizadas somente F1-02, F1-03 e F1-04. Encerramento obrigatório antes de F2.

## Sistema 0.0.1 — F1-01 — 15/12/2026
- F0-02 técnica concluída: kit preservado no commit inicial; exclusões do Git ampliadas.
- TypeScript estrito, Vite, lockfile e comandos de teste, tipos, build e desenvolvimento.
- Manifesto para 14.371, hooks públicos, localização PT-BR e modelo Actor demo vazio.
- `dist` limitado a três arquivos públicos; protótipos não incorporados ao runtime.
- Validador e instalador PowerShell 5.1 com simulação, hashes, backup e proteção de destino.
- 20 testes Node e 11 cenários do instalador aprovados; tipos/build aprovados.
- Primeira instalação externa autorizada e executada com Foundry fechado; hashes e
  validador aprovados no destino. Setup, mundo e Actor aguardam validação manual.
- Nenhuma regra, ficha própria, compêndio ou alteração de campanha.

## Checkpoint F0-01 — 15/12/2026
- Diagnóstico Windows concluído com versões e caminhos informados; Foundry 14.371 definido como alvo.
- Seis livros disponíveis no Projeto ChatGPT; inventário local e auditoria ainda pendentes.
- F0-02 iniciada; testes locais, Git e backup antes de intervenção no Foundry ainda pendentes. Nenhum código de produção alterado.

## Kit 0.1.0 — 14/12/2026
- Documentação inicial, escopo aprovado e seis melhorias selecionadas.
- Roadmap, regras de colaboração e retomada, catálogo preliminar, dados de exemplo, vetores de teste e protótipos locais.
- Foundry V14 proposto, diagnóstico do ambiente pendente; nenhuma implementação instalada.
- Direitos de publicação e auditoria integral dos livros pendentes.

### Checkpoint de implantação0.2.0

Backup integral verificado e instalação controlada executados; oito hashes conferidos. Abertura real do laboratório bloqueada no aviso nativo de migração, aguardando decisão focal. Nenhum piloto/flag/operação real executado; F2 sem aceite.

## F2-LIVE-FINAL — correção localizada LIVE-ISSUE-01

Comparação pós-update tolera somente _stats.modifiedTime válido administrado pelo Foundry; demais stats, campos mecânicos, ownership e flags continuam protegidos, comparação pré-commit integral. Quatro novas regressões,573 Node e bateria de UI/instalador aprovados. Revalidação nativa/reinstalação ainda pendentes neste checkpoint.

### F2-LIVE-FINAL — revalidação e persistência

LIVE-ISSUE-01 passou em disable/enable reais com committed, sem falso needsReview. Fluxos demo, no-op/cancelamento/limites, refresh/expiração, replay/colisão/stale/reconciliação e inspetor conferidos. Dez recibos em disco após saída completa; dois Actors F1 e Item incorporado idênticos byte a byte ao backup0.1.2. Porta desativada; perfis adicionais/releitura final cliente dependem de intervenção humana.0.2.0 corrigida instalada, sem nova migração ou aceite definitivo.
