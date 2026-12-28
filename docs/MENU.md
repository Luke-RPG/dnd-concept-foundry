# Menu em tela cheia (ADR-089, ADR-091, ADR-092)

Menu no estilo de menu de videogame, **nativo do sistema** (seção própria: `src/menu/`, `styles/menu.css`, `assets/menu/`). Nasceu do módulo independente `km-menu` (Luke-RPG/km-menu), que continua separado e intocado; aqui o código evolui por conta própria, para o menu receber modificações específicas do Concept.

Abre e fecha com **M** (atalho configurável em Configurações → Atalhos) ou por `game.system.api.menu.toggle()`. Cada jogador pode ligar «Abrir o menu ao entrar no mundo» (Configurações do sistema).

## Visual
Segue o estilo «Catedral de Vitral» da ficha (ADR-090): fundo em vitral escurecido, abas de vitral coloridas, painéis de couro com filete de bronze, ouro envelhecido nos títulos, cartões do Grupo em diagonal com contorno dourado. Tudo em `styles/menu.css`; as imagens vêm de `assets/ficha/` (`cab-vitral`, `vidro`, `jan-couro`, `jan-divisor`, `jan-textura`). O livro do Lore segue em pergaminho de propósito (as imagens ganham o efeito de desenho sépia).

## Abas
| Aba | O que mostra | Quem edita |
|---|---|---|
| Grupo | Retratos grandes dos personagens da pasta «Party» do diretório de atores (mesma regra do restante do sistema: `partyActors()`); clicar abre a ficha por cima do menu, que continua aberto | Mestre enquadra o retrato |
| Lore | Livro de duas páginas, com abas (seções), entradas e páginas; imagens recebem filtro sépia e bordas irregulares para parecerem desenhadas no papel. Última aba: **Árvores genealógicas** (ver abaixo). Trechos do texto podem ser vinculados | Mestre |
| Idiomas | Reservada; mostra «em breve» | — |
| Mundo | Foto da região do mapa ao redor do grupo (cena escolhida pelo Mestre), botão «Ir ao mapa» | Mestre escolhe cena, tamanho do recorte e atores extras que representam o grupo |
| Dramatis Personae | NPCs que o Mestre revelar, em abas e subabas (pastas); contorno do cartão verde/amarelo/vermelho por atitude; janela com imagem, «Quem é» e «História» | Mestre |
| Quests | Ativas e concluídas, em escada de desdobramentos | Mestre |

O Concept não tem um ator «grupo»: o token do grupo é o de qualquer personagem da pasta «Party». Se o grupo viaja num token de outro ator, o Mestre o adiciona em «Atores extras» da aba Mundo.

## Árvores genealógicas e vínculos (ADR-091)
- **Árvores:** na Lore, aba «Árvores genealógicas». Cada árvore escolhe quais pessoas mostra; a pessoa é um cadastro único e pode estar em várias árvores. Só o estilo banner (nome e títulos completos embaixo do retrato). As árvores podem ficar em **pastas** (ex.: Alexandria reúne as casas): a primeira fileira de abas tem as pastas e as árvores soltas, a segunda as árvores da pasta aberta. Arrastar o fundo move, a roda ou os botões dão zoom, ⌂ centraliza. Clicar numa pessoa abre a ficha ao lado (títulos, casa ou família, idade, texto, parentes, «citado em»).
- **Mestre (modo edição):** nova árvore, nova pessoa, acrescentar pai ou mãe, cônjuge, filho ou filha (com escolha do cônjuge), irmão ou irmã, «Trazer a família», tirar da árvore, excluir pessoa, ligar a um NPC do Dramatis Personae, desfazer e refazer. Recusa: mais de dois pais, ciclo na família, irmão de quem não tem pais.
- **Vínculos:** no modo edição, selecione um trecho de texto e use «Vincular seleção» para ligá-lo a um NPC, uma pessoa da árvore, uma entrada ou página da Lore ou uma quest; «Desvincular» desfaz (selecione o trecho vinculado). No texto guardado o vínculo é `[[trecho|tipo:id]]`. Jogadores clicam no trecho para ir até o alvo; alvo oculto ou apagado vira texto comum. As fichas listam «Citado em».
- **Parentescos livres:** filho de quem tem cônjuge pergunta quem são os pais; o × de cada parente desvincula. «Trazer do Dramatis» cria a pessoa só com nome e imagem, ligada ao NPC (o NPC mostra «Ver na árvore genealógica»). Linhas coloridas por família (botão ◐), títulos em todos os estilos.
- **Cor das linhas:** no modo edição, clique numa linha da árvore para escolher a cor só dela ou voltar à cor da família (seletor na barra da árvore; ↺ apaga todas as cores escolhidas).
- **Dramatis em pastas:** «＋ Subaba» cria uma aba dentro da aberta; «Mover aba para…» muda de pasta. Na janela do NPC o Mestre escolhe a atitude (aliado, neutro, inimigo) que pinta o contorno do cartão.
- **Subentradas na Lore:** toda entrada é também uma pasta. «＋ Subentrada» cria uma dentro da entrada aberta, «Mover para…» troca de pasta; na estante ▸/▾ abre e recolhe. Excluir uma entrada faz as de dentro subirem um nível.
- **Linha do tempo:** última aba da Lore. Eixo de anos (zoom pela roda, arrastar o fundo, ⌂ ajusta tudo), clique no eixo para marcar um evento, período com fim, «momento atual» como bandeira. Abaixo do eixo, o evento em foco (o mais perto do centro) aparece ao meio com 2 vizinhos de cada lado; arrastar o eixo troca o foco, ◀ ▶ andam de evento em evento. «Citado em» fica recolhido. Cada evento tem texto com vínculos e pode ser alvo de vínculo. O campo «data» é texto livre para o futuro calendário do jogo.
- **Caixa de vínculos:** janela grande com busca e abas (Pessoas, uma aba por seção da Lore como Locais e Facções, Linha do tempo, Quests). Quem é NPC e também pessoa da árvore aparece uma vez só; clicar nele leva ao Dramatis.
- **Exportar / Importar** (botões do Mestre no topo): arquivo JSON com o conteúdo do menu. Importar junta (mesmo código = substitui; nada é apagado). O conteúdo de Alexandria vem num pacote assim, em `.local/menu-alexandria/` (fora do Git).
- **Ainda não existe:** família, local e evento como entidades próprias com ficha, e o estilo Pergaminho do Cythera.

## Onde ficam os dados
- **Configuração de mundo `dnd-concept.menuData`** (só o Mestre grava): lore, quests, NPCs revelados, pessoas e árvores genealógicas, enquadramentos, cena e atores do mapa. Chega a todos pelo hook `updateSetting`; o menu aberto se redesenha sozinho (sem atropelar quem está digitando ou enquadrando).
- **NPCs ocultos** ficam num diário só do Mestre (`ownership.default = NONE`, nome «D&D Concept — NPCs ocultos do menu (não apagar)») e escondido do diretório de diários. Quando o Mestre revela, o NPC passa para a configuração de mundo. Assim o jogador nunca recebe os segredos.
- **Configurações de cliente:** abrir ao entrar, som ligado, volume (multiplica o volume de interface do Foundry).
- `normalize()` (`src/menu/data.ts`) nunca lança: dado inválido vira padrão, enquadramento é limitado, ciclos de quests são desfeitos.

## Enviar ator ao menu (Mestre)
Clique direito no ator (diretório) → «Enviar ao Dramatis Personae», ou o botão do cabeçalho da ficha (criatura ou personagem). Copia só nome e imagem; nada da ficha vai para o menu.

## Mapa
`captureMap()` move a câmera do canvas até o grupo, espera 3 quadros, copia o canvas para uma imagem e restaura a câmera. Jogador só tem a foto se a cena escolhida estiver aberta no canvas dele; senão vê a última foto com a hora, ou um aviso. A imagem de fundo da cena nunca é mostrada ao jogador (não revelar áreas inexploradas).

## Arquivos
- `src/menu/data.ts` dados puros e `normalize` · `store.ts` configurações, diário secreto e gravações · `foundry.ts` tipos mínimos do Foundry · `dom.ts` estado e utilitários · `frame.ts` enquadramento de imagem · `world.ts` aba Mundo · `views.ts` abas Grupo/Lore/NPCs/Quests e janela do NPC · `menu.ts` estrutura, teclado, hooks · `sound.ts`.
- Textos: `DNDCONCEPT.Menu.*` em `lang/pt-BR.json`. Créditos de fontes, texturas e sons: `assets/menu/CREDITOS.md`.
- Árvores e vínculos: `tree-layout.ts` (posição), `tree-ops.ts` (parentescos), `tree.ts` (tela), `timeline.ts` e `timeline-util.ts` (linha do tempo), `refs.ts` e `links.ts` (vínculos, caixa de escolha e «citado em»), `bundle.ts` e `transfer.ts` (exportar/importar).
- Testes: `tests/menu-data.test.mjs` (dados), `tests/menu-tree.test.mjs` (árvores, parentescos, vínculos) e `tests/menu-lang.test.mjs` (toda chave de texto usada existe).

## O que foi verificado
- Verificado: testes Node, `tsc` estrito, build, validação do pacote; simulador de navegador (Foundry falso) como Mestre e como jogador: cinco abas abrem, criar quest/desdobramento, escolher cena e foto do mapa, lore com virada de página, NPC oculto não chega ao jogador, sem controles de edição para jogador, sem erro de console.
- **Não verificado no Foundry real** (o Foundry estava aberto; nada foi instalado em `Data/`): hook do cabeçalho das fichas (`getHeaderControlsApplicationV2`), menu de contexto do diretório de atores, atalho M, diário secreto com permissões reais, foto do mapa com a cena real, som, mais de um cliente ao mesmo tempo.
