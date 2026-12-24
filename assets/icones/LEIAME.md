# Ícones do sistema D&D Concept

Ícones de itens, feitiços e habilidades usados pela ficha. Ficam **dentro do sistema** para funcionar em qualquer mundo.

## Regras
- **Caminho relativo ao sistema:** `systems/dnd-concept/assets/icones/<tipo>/<nome>.webp`. Nunca caminho de mundo, de disco ou de outro módulo.
- **Só o desenho do objeto**, fundo transparente, sem moldura. A moldura (couro, metal, ouro, vitral) é CSS e depende do tipo do item (ver `docs/VISUAL-INVENTARIO-E-CONCEITOS.md`, seção 9).
- **Nome do arquivo = identificador do nome do item** (minúsculas, sem acento, hífens): «Espada Longa» → `armas/espada-longa.webp`. Itens do catálogo não têm ID estável entre mundos, por isso o nome é a chave; renomear um item no catálogo exige renomear o arquivo e o `mapa.json`.
- **Variantes mágicas reaproveitam o desenho da arma-base:** `mapa.json` liga «espada-longa-feral» → `espada-longa`. A diferença visual é a moldura de ouro.
- Tamanho final: 256 × 256 px (armas, armaduras, escudos, acessórios, consumíveis, ferramentas e outros) ou 128 × 128 px (magias e talentos), em WebP qualidade 95. Sem texto, sem marcas de água, sem logotipos, sem personagens ou obras protegidas.

## Estrutura
`armas/` · `armaduras/` · `escudos/` · `acessorios/` · `consumiveis/` · `ferramentas/` · `outros/` · `magias/` · `talentos/` · `referencias/` (idiomas.webp e subtipos.webp = uma imagem só por categoria, 0.75.0; 201 desenhos: vitrais de domínios, benefícios de equipe e habilidades incomuns, condições, perigos, runas das propriedades o livro dos antecedentes, o escudo das tendências e a coroa das posições sociais) · `habilidades/` (606+1 emblemas de habilidades de classe e raça, 256 px; moldura hexágono dourado/losango ametista). Regras de moldura, fluxo e scripts: `docs/ICONES-GUIA.md`.

## Como foram feitos
Gerados por IA (ver `CREDITOS.md`), fatiados e com fundo removido por script. As folhas brutas e as chaves de acesso **não** ficam no Git.

## Pendente
- Incluir `assets/` no pacote: lista de arquivos do `vite.config.mjs`, validação do pacote e instalador copiam hoje só `system.json, lang, scripts, styles, templates`.
- Confirmar os termos de uso das imagens geradas antes de publicar o repositório.
