# Geração de ícones (uso do mantenedor, não entra no pacote)

1. `node scripts/icones/gerar-folha.mjs <saida.png> "<estilo>" "item1|...|item16"` gera uma folha 4x4 pelo fal.ai (Flux 3 Klein). A chave vem da variável de ambiente `FAL_KEY` (nunca no Git). Custo aproximado: US$ 0,01 por folha.
2. `./scripts/icones/fatiar-folha.ps1 -SrcPath <folha.png> -OutDir <pasta> -Prefix <nome> [-Lo 38 -Hi 95]` remove o fundo pela cor medida na própria folha (fundo preto: use `-Lo 9 -Hi 30`), recorta cada objeto pelo contorno (sem grade fixa, nada é cortado), centraliza em 256 px e gera pranchas de conferência.
3. Conferir a prancha, refazer as folhas ruins, montar os aprovados e atualizar `assets/icones/mapa.json`. Converter para WebP q95 (`servidor-conversao.mjs` + `converter-webp.browser.js`) e copiar para `assets/icones/<tipo>/<identificador>.webp`.

Referências (domínios, benefícios de equipe, habilidades incomuns): `referencias-sujeitos.txt` + `gerar-lote-referencias.mjs` (folhas de 16), `refazer-referencias.mjs`, `referencias-correcoes.json` e `montar-referencias.mjs`.

Condições e perigos: `condicoes-perigos-sujeitos.txt` + `gerar-lote-condicoes-perigos.mjs`, `cortar-condicoes.ps1`, `condicoes-perigos-correcoes.json`, `condicoes-perigos-series.json` e `montar-condicoes-perigos.mjs`. Os mesmos scripts geram as **runas das propriedades** (linhas `runa|nome|sujeito` do arquivo de sujeitos, fatia `runa`) e montam o **livro único dos antecedentes** (`genericos` em `condicoes-perigos-correcoes.json`). Os caminhos de `slots`/`extras`/`genericos` são relativos à pasta de trabalho (fora do Git); refazer uma runa: `refazer-referencias.mjs <saida> <lista> runa`.

Habilidades de classe e raça: `habilidades-lista.mjs` (lista de desenhos a partir das concessões do mundo + `habilidades-pedidos.txt`) e `montar-habilidades.mjs`.

Fluxo completo, regras de moldura e lições: `docs/ICONES-GUIA.md` e a skill `.claude/skills/dnd-concept-icones`.
