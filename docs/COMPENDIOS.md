# Compêndios do sistema (0.89.0)

O sistema traz dois compêndios, montados a partir do mundo de laboratório: `catalogo` (itens: classes, raças, talentos, habilidades, magias, equipamento, itens mágicos, referências, idiomas, subtipos, antecedentes, com as pastas e cores) e `invocacoes` (modelos de invocação).

## Como foram feitos (e como refazer)
1. Mundo de laboratório aberto como Mestre. `node scripts/packs/receptor-local.mjs .local/packs-src` (fica escutando só em 127.0.0.1:8765).
2. No console do Foundry, colar `scripts/packs/exportar-do-mundo.browser.js`. Ele grava cada documento só com o que difere do padrão do modelo e, antes de enviar, confere que cada um reabre idêntico.
3. Parar o receptor. `npm install --prefix .local/ferramentas @foundryvtt/foundryvtt-cli@3.0.5` (uma vez) e `node scripts/packs/montar-compendios.mjs` → `packs/`.
4. `npm run build` copia `packs/` para `dist/`; o instalador e a validação do pacote aceitam `packs/` (opcional).

`packs/` e `.local/packs-src/` ficam fora do Git: trazem o texto dos livros (pendente: Q-008 / decisão de publicação).

## O que foi provado no Foundry real (24/12/2026, 0.89.0, como Mestre)
- Os 4.280 itens, as 195 pastas (nome, cor, hierarquia) e as 46 invocações do compêndio, abertos pelo Foundry, são idênticos aos do mundo (nome, imagem, sistema, flags, ordem, pasta).
- Importar um item e uma invocação para o mundo abre a ficha normalmente.
- 26 MB de dados viraram 2,7 MB.

## Atenção ao importar
`importFromCompendium` mantém o ID de origem; se o documento já existe no mundo, ele é **sobrescrito** (e apagá-lo depois apaga o original). Qualquer função de importação do sistema deve pular o que já existe.

## Limites conhecidos
- O código do sistema lê `game.items` e `game.actors` (7 arquivos): num mundo novo é preciso **importar** o conteúdo dos compêndios para o mundo uma vez (ainda não existe botão para isso).
- Na janela do compêndio os ícones aparecem genéricos (a moldura e o desenho são aplicados nos itens do mundo e nas fichas).

## Cores das pastas (0.89.1)
Pasta principal = cor própria (Equipamento bronze, Habilidades e talentos violeta, Magias azul-escuro, Personagem verde, Regras e perigos vermelho). Subpasta = 82% da luminosidade da principal; sub-subpasta = 64%. Em Magias, o 2º nível usa a cor da natureza (Arcanas #3f86d0, Divinas #c29330, Silvestres #4a8a3c, Sombrias #6a3fb0) e os círculos ficam a 74% dela.

## Importar o catálogo num mundo novo (0.89.2)
- O sistema lê classes, raças, talentos, magias etc. dos itens **do mundo**. Num mundo novo o Mestre vê, na primeira abertura, o aviso «Catálogo do DnD Concept»; «Sim» (ou o botão «Importar catálogo» na aba Itens) copia os compêndios para o mundo, com pastas e cores.
- Seguro para repetir: só entra o que ainda não existe (IDs iguais seriam sobrescritos pelo Foundry, por isso são pulados).
- Testado em mundo novo e vazio (`zz-mundo-novo-teste`): 4.280 itens, 46 modelos de invocação e 196 pastas idênticos aos compêndios; segunda importação trouxe 0; ficha criou com classe e raça; ícones automáticos.
- Botões de preparação (importar itens/armas, modelo CSV, gravar automação, cadastrar dados do livro, criar modelos de invocações) só aparecem com a opção «Botões de preparação do catálogo» ligada (mundo de laboratório).
