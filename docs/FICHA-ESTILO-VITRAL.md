# Guia de estilo — ficha «Catedral de Vitral» (ADR-084)

Referências (fora do Git): `DND-Concept-Referencias-Visuais-DESIGN-01-02/` e mockup `prototypes/visual/ficha-modelos/A-*.png`. Só visual; texto, números e controles são sempre HTML.

## Materiais
- **Obsidiana** (fundo): `#100f0d` → `#171614`, textura de ruído discreta.
- **Couro escuro** (painéis): `#211c16` / `#29231c`; **bronze** (molduras): `#716047` → `#9c845c`; **ouro envelhecido** (títulos/destaques): `#d5b681`.
- **Vitral** (só em cabeçalho, relicários de atributo, peças de aba, medalhão): vidro escuro e envelhecido, brilho contido; nunca atrás de texto corrido. Quentes (âmbar/laranja/verde) = atributos físicos; frios (azul/roxo) = mentais.
- **Pergaminho** (`#e9ddc6`) só para texto sobre fundo escuro.

## Tokens novos (sob `.dnd-concept`)
`--vit-obsidian`, `--vit-leather`, `--vit-bronze`, `--vit-bronze-hi`, `--vit-gold`, `--vit-glass-amber/-green/-blue/-purple/-red/-teal`, `--vit-line` (filete dourado 1px), `--vit-radius`. Cores de recurso continuam as já existentes (PV, Estamina, magia).

## Tipografia
Títulos: pilha serifada local («Cinzel», «Cormorant Garamond», Georgia, serif) — sem fonte remota; nome do personagem em capitulares; dados em «Segoe UI»/sans local (números tabulares).

## Componentes
| Componente | Técnica |
|---|---|
| Cabeçalho | faixa de vitral (imagem WebP, família Universal) com escurecimento CSS atrás do nome; medalhão de nível (imagem de anel de louros vazio + número HTML) |
| Retrato | moldura em arco (CSS + filete bronze); imagem do jogador **sem filtro** |
| Painel lateral | blocos em couro com filete bronze; barras de PV/Estamina/PV temp. em CSS (marcas 10/30/50% nas frações reais); escudos de CA em CSS |
| Atributos | janela em arco gótico feita em CSS (recorte em arco + filete de bronze + textura de vidro `vidro.webp` com cor girada por atributo); modificador, valor e lupa em HTML |
| Navegação | trilho à direita; peça de vitral colorida por aba (textura de vidro + ícone FontAwesome); ativa = contorno dourado + marcador lateral; só ícone em janela estreita, ícone+nome em larga |
| Títulos de aba | faixa de bronze (imagem 9-slice) com o nome |
| Seções | painel couro + cabeçalho com filete dourado e ornamento nos cantos (SVG) |
| Linhas de item | lisas; imagem pronta do item à esquerda; botões de ícone com foco visível |

## Cores das abas
Personagem vermelho · Combate laranja · Perícias verde · Inventário bronze · Habilidades azul · Magias roxo · Efeitos laranja‑fogo · Biografia azul‑petróleo.

## Assets (`assets/ficha/`, WebP; entram em `package-validation.mjs` e `vite.config.mjs`)
Arquivos em uso: `cab-vitral.webp` (cabeçalho), `vidro.webp` (textura de vidro, repetida e colorida por CSS), `medalhao.webp` (selo de nível). Total ~130 KB (meta < 600 KB). As molduras de relicário, fita e arco do retrato foram testadas e descartadas (grossas demais em tamanho pequeno): o arco é feito em CSS. Originais PNG e prompts ficam em `prototypes/visual/ficha-assets/` (fora do Git).

## Acessibilidade e responsividade
Foco visível dourado; `aria-*` e teclado das abas preservados; contraste mínimo AA em texto (conferir sobre fundos de vidro); breakpoints por largura da própria janela (1100/860/500) mantidos.

## 0.79.0 — ajustes pedidos por Lucas
- Retrato no cabeçalho (à esquerda do nome). Cabeçalho com vitral detalhado e melancólico (`cab-vitral.webp`, 244 KB, 21:9).
- Conteúdo «frio» (azul-ardósia) × painel lateral «quente» (couro); cor de cada aba em `--acc`/`--acc-hi` (definidas em `section.tab[data-tab]`) usada em títulos, cartões, linhas e botões.
- Painel de detalhes (`[data-detail-scope]`): lista + painel; dados montados em `detail-bank.ts`, tela em `detail-pane.ts`, figura da área em `engine/spells/area-figure.ts`.
