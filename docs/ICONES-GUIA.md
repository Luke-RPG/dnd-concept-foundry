# Guia dos ícones do sistema (molduras, geração, revisão, instalação)

Registro permanente do que foi decidido por Lucas e de como os ícones são feitos. Serve para refazer, ampliar ou corrigir imagens em atualizações futuras sem redescobrir nada. Só exibição: nenhum dado nem regra do sistema depende dos ícones.

## 1. Onde fica cada coisa

| O quê | Onde |
|---|---|
| Desenhos (WebP, 256 px armas/armaduras/escudos/acessórios/consumíveis/ferramentas/outros; 128 px magias e talentos) | `assets/icones/<pasta>/<slug>.webp` |
| Ligação nome do item → desenho | `assets/icones/mapa.json` (chave = slug do nome do item; valor = arquivo sem extensão) |
| Regra pura (qual desenho, qual moldura, numeral) | `src/engine/items/icon-rule.ts` (testes em `tests/icon-rule.test.mjs`) |
| Aplicação na tela (troca do `img`, plaquinha do numeral) | `src/foundry/icon-frame.ts` |
| Molduras (CSS) | `styles/dnd-concept.css`, seção «Modo automático … data-moldura» |
| Scripts de geração/montagem | `scripts/icones/` (ver seção 5) |
| Créditos/licença | `assets/icones/CREDITOS.md` (**licença do Flux ainda a confirmar antes de publicar no GitHub**) |
| Pastas permitidas no pacote | `tiposIcone` em `scripts/package-validation.mjs` |

Slug do nome: `slugIcone` (tira acento, minúsculas, não alfanumérico vira `-`). «Poção de Cura II» → `pocao-de-cura-ii`. Renomear um item exige renomear o arquivo e o `mapa.json`.

## 2. Regras de moldura (decisões de Lucas)

A moldura é desenhada por código (CSS) em volta de um ícone sem moldura, fundo transparente; o desenho nunca é cortado. Cores: `couro` (couro e bronze), `metal` (metal polido), `ouro`, `ametista`.

| Tipo | Regra |
|---|---|
| Armas | simples = couro; marcial = metal; exótica ou mágica (com raridade) = ouro. Variante mágica reaproveita o desenho da arma-base. |
| Armaduras e escudos | sem metal = couro; com metal = metal. Variante mágica segue o desenho-base (`mapa.metal`). |
| Acessórios | pela raridade: comum/incomum couro, rara metal, muito rara ouro, lendária ametista. Plaquinha com o numeral de evolução (II, III, +2…). |
| Magias | painel de vitral quadrado já pintado no desenho; cor pela tradição: arcana azul/ciano, divina dourado/âmbar, silvestre verde-esmeralda, sombria roxo escuro com carmesim. |
| Talentos | medalhão redondo de anel duplo na cor do tipo (classe azul-escuro, combate vermelho, racial verde-escuro, metamágico roxo-escuro, primeiro nível dourado, geral prata, perícia turquesa, cooperativo pérola). Família evolutiva (Vitalidade / Aprimorada / Maior…) usa o mesmo desenho; etiqueta do degrau em letras douradas numa plaquinha (`mapa.talentosEtiqueta`). |
| Consumíveis, ferramentas, outros (22/12/2026) | Mesma moldura das armas, **pelo preço em PO** (esses itens não têm raridade): até 50 PO = couro (bronze); 51 a 999 PO = metal; 1000 PO ou mais = ouro. Preço em PP/PC ou texto livre = couro. Poção de Cura, Estamina e Mana I..V: mesmo desenho + plaquinha do numeral (I a V). Minério «(armas)» e «(armaduras e escudos)» do mesmo material dividem o desenho. |
| Habilidades de classe e de raça (decidido e implementado 22/12/2026, 0.71.0) | Classe = **hexágono dourado**; raça = **losango ametista**. **Só a habilidade de classe leva plaquinha dourada com o nível** em que é concedida («Nv 8»; nas listas pequenas só o número); a de raça não leva (raça sempre concede no nível 1). Estilo do desenho: **emblema** (símbolo dourado em relevo com detalhes esmaltados, sem texto, sem rosto). Origem e nível: concessão gravada no item (`flags.dnd-concept.grant`: `classe.<slug>.<habilidade>`/`raca.<slug>.<habilidade>` + nível); sem ela, `habilidadesInfo` do mapa (`o` = classe/raca/ambas; `n` só quando o nível é igual em todas as classes — senão sem plaquinha, nunca se chuta). Habilidade que evolui (Maior, Superior…) tem **desenho próprio**; a plaquinha mostra o nível. O aro é o `::before` do invólucro `.concept-icone-wrap[data-forma]`. Protótipo: `prototypes/visual/molduras-habilidades.html`. |
| Referências em vitral (decidido e implementado 22/12/2026, 0.72.0) | Desenho = painel de vitral como o das magias, **com o fundo na cor que combina com o tema** (a cor do tipo é só da moldura). Moldura = **uma forma por tipo**: **domínio = arco gótico dourado**, **benefício de equipe = octógono turquesa**, **habilidade incomum = brasão laranja**. Sem plaquinha. Condições, perigos, propriedades, antecedentes e "?" ainda sem estilo; divindades têm imagem própria; classes e raças fora. |
| Tendências e posições sociais (decidido e implementado 22/12/2026, 0.74.1) | Um desenho por grupo em iluminura medieval (escudo heráldico com balança; coroa, elmo e tigela), moldura de couro e o **nome numa plaquinha dourada** (`referenciasLivres`, `referenciasEtiqueta`, `referenciasEtiquetaCurta` no mapa; `montar-referencias-livres.mjs`); sigla nas listas pequenas. Vale também para os itens das categorias `background` e `social` (criação de personagem) |
| Propriedades mágicas e antecedentes (decidido e implementado 22/12/2026, 0.74.0) | **Propriedades**: runa luminosa entalhada em tablete de pedra (`runa` em `gerar-lote-condicoes-perigos.mjs`), moldura **seixo redondo de pedra irregular** (`runa`): aro cobre = arma, aço azulado = armadura/escudo (`refData.propertyTarget`); séries com numeral (Impactante). **Antecedentes**: um livro aberto só (`referenciasGenericas.background` no mapa), moldura de couro |
| Idiomas e subtipos (decidido e implementado 22/12/2026, 0.75.0) | **Uma imagem só por categoria.** Idiomas: duas cabeças de perfil (humano e elfa, sem chifres) sob faixa de runas inventadas, moldura redonda de **corda trançada** (`corda`). Subtipos: rostos de povos e criaturas em volta de um dragão, moldura redonda de **esmalte azul com pérolas** (`esmalte`). Imagens geradas em 1024 com `gerar-unica.mjs` e recortadas em disco com `recortar-circulo.ps1` (192 px, WebP 95); mapa `referenciasGenericas.language/subtype`. O aro é SVG dentro do CSS; o disco entra num círculo de 76% do tamanho. |
| Condições e perigos (decidido e implementado 22/12/2026, 0.73.0) | **Condições**: pintura sombria de grimório em fundo preto, desenho centrado com margem igual (script `cortar-condicoes.ps1`), moldura **placa de ferro chanfrada** com aro vermelho e rebites; séries (Exausto I–VI, Medo I–IV, Trauma I–III) dividem o desenho e levam o numeral. **Perigos** (venenos e doenças): xilogravura em pergaminho (acento verde-ácido), moldura **pergaminho chanfrado** com rebites; aro **verde = veneno**, **roxo = doença** (`refData.hazardType`). Propriedades, antecedentes e "?" ainda sem estilo. |

Imagem escolhida pelo usuário (ícone que não seja `icons/svg/…`) é sempre respeitada. A configuração «Moldura dos ícones de itens» tem os modos Nenhuma / Automática / forçar couro-metal-ouro-ametista.

## 3. Peso das imagens (0.69.2)

PNG → **WebP qualidade 95** (154 MB → 42 MB, −73%). Transparência idêntica; só o ruído fino do vidro fica mais liso (comparado a 3× e no tamanho de uso). Não há conversor instalado: a codificação é feita pelo Chromium do painel do navegador (`OffscreenCanvas.convertToBlob`), com `scripts/icones/servidor-conversao.mjs` + `converter-webp.browser.js`. A extensão `.webp` está em `icon-rule.ts`, `package-validation.mjs`, `vite.config.mjs` e nos testes. **Guarde os PNG originais fora do Git** (há uma cópia em `Documents\dnd-concept-icones-png-originais`). Não reduzir o tamanho (px) sem comparar de novo.

## 4. Fluxo para criar ou refazer ícones (resumo; a skill `dnd-concept-icones` tem o passo a passo)

1. **Listar** o que falta a partir dos itens do mundo (`.local/aut/world-items.json`: `n` nome, `c` categoria, `g` gear com `kind`, `group`, `price`, `rarity`). Definir **famílias** (desenhos compartilhados) e um pedido em inglês por família (`equipamentos-lista.mjs`, `acessorios-lista.mjs`, `talentos-familias.mjs`).
2. **Gerar** folhas 4×4 de 16 objetos no fal.ai (Flux 3 Klein; ~US$ 0,01 por folha) com `gerar-lote.mjs`. Estilo por variável `ESTILO_ICONES`. Chave só em `FAL_KEY` (variável de ambiente do Windows; nunca no Git, nunca impressa).
3. **Fatiar** (`fatiar-folha.ps1`, fundo preto `-Lo 9 -Hi 30`): recorta cada objeto pelo contorno, sem grade fixa, e monta a prancha rotulada. Só aceita folha com exatamente 16 objetos (repete até 3 vezes).
4. **Revisar toda prancha, uma a uma, olhando a imagem, não só o rótulo.** O modelo **embaralha a ordem** dos objetos com frequência e às vezes **omite ou duplica** um. Anotar por lote: slot → número da imagem (`CORRECOES`) e `0` = refazer.
5. **Refazer** os ruins em folhas novas (`refazer-*.mjs`; lista `slug|pedido`). Se o objeto vier errado de novo, mudar o pedido (mais concreto, dizer «no symbols/no faces»).
6. **Montar** (`montar-*.mjs`): copia as aprovadas para a pasta do tipo e grava a seção do `mapa.json`.
7. **Converter** para WebP (seção 3), copiar para `assets/icones/<tipo>/`.
8. **Código e testes**: regra em `icon-rule.ts`, teste em `tests/icon-rule.test.mjs` (todo arquivo do mapa existe; todo item do catálogo tem desenho), pasta em `tiposIcone`.
9. `npm run check` → subir versão (package.json, system.json, package-lock.json linhas 3 e 9, CHANGELOG, STATUS linha 7) → `npm run build` → fechar o Foundry → `scripts/install-system.ps1 -SystemsPath '<pasta de dados do Foundry>\Data\systems' -BackupRoot '<pasta de dados do Foundry>\Backups\dnd-concept-development' -FoundryClosed` → abrir o Foundry → conferir no mundo «D&D Concept — Laboratório».
10. Conferir no Foundry real: arquivos do mapa carregam (HEAD 200), ficha de item e lista do ator mostram imagem + moldura + plaquinha. Não mexer nos atores Tet e hum; usar só atores `ZZ-*` e apagá-los.

## 5. Scripts (`scripts/icones/`)

`gerar-folha.mjs` (uma folha), `gerar-lote.mjs` (lotes de 16 de uma lista de famílias), `fatiar-folha.ps1`, `prancha-rotulada.ps1`, `contato.ps1` (folha de contato rotulada), `reduzir.ps1`, `acessorios-lista.mjs`, `montar-acessorios.mjs`, `refazer-acessorios.mjs`, `gerar-lote-magias.mjs`, `cortar-paineis.ps1`, `montar-magias.mjs`, `refazer-magias.mjs`, `magias-correcoes.json`, `gerar-lote-talentos.mjs`, `talentos-familias.mjs`, `montar-talentos.mjs`, `refazer-talentos.mjs`, `juntar-refeitos.mjs`, `recortar-talentos.ps1`, `talentos-correcoes.json`, `equipamentos-lista.mjs`, `refazer-equipamentos.mjs`, `montar-equipamentos.mjs`, `habilidades-lista.mjs`, `habilidades-pedidos.txt`, `montar-habilidades.mjs`, `servidor-conversao.mjs`, `converter-webp.browser.js`.

## 6. Cobertura atual (0.74.1)

| Pasta | Desenhos | Itens cobertos |
|---|---|---|
| armas | 57 | 92 (variantes mágicas dividem) |
| armaduras / escudos | 12 / 5 | 45 / 43 |
| acessorios | 480 | 572 |
| magias | 947 | 946 |
| talentos | 1138 | 1195 (famílias dividem) |
| consumiveis | 111 | 119 |
| ferramentas | 9 | 9 |
| outros | 67 | 78 |
| habilidades | 607 | 664 (um desenho por nome; 663 do mundo mais Invocar Elemental Maior) |
| referencias | 201 | 246 (vitral: domínios 24, benefícios de equipe 33, habilidades incomuns 25; condições 29 desenhos para 39 itens; perigos 45; propriedades 42 desenhos para 45 itens; antecedentes 1 desenho para 23 itens; tendências e posições sociais 2 desenhos para 19 itens) |

Ainda sem ícone: classes (42), raças (43), referências sem estilo definido (nenhuma; divindades 43 terão imagem própria). Sem regra de moldura definida. Habilidade criada depois do levantamento fica sem ícone até ganhar desenho e entrada em `habilidades`/`habilidadesInfo` do mapa (o teste de contagem do mapa avisa).

## 7. Lições (erros que já custaram tempo)

- Texto no desenho: o modelo escreve palavras e números (BONUS, SUMMON, «Moved 6 meters», equações) mesmo com «no text». Procurar em cada prancha e refazer com «no text, no letters, no numbers»; cartelas e fitas costumam sair com rabiscos de letras.
- Folha com 16 itens e lista de 9 (sobra de lote): o gerador pode trocar um item por «botão de madeira» (preenchimento) e deixar de fora um real; conferir o último lote.
- Duas ideias no mesmo pedido saem coladas num só desenho («punho + espada»): pedir «one object only».
- Habilidades: pedidos escritos em lote podem sair deslocados de 1 posição (o pedido k desenha o nome k+1); conferir pelo desenho, e mapear `slot → imagem` por lote (`montar-habilidades.mjs` lê `correcoes.txt`).
- Referências: o gerador (`gerar-lote-referencias.mjs`) embaralha e mistura objetos como nos outros lotes; conferir cada prancha, mapear `slot → imagem` em `referencias-correcoes.json` e refazer o que falhar com `refazer-referencias.mjs` (cada item entra 2x na folha; peça 1 ou 2 itens por vez, pedidos com 3 saem deslocados). Fundo do vitral livre (cor pelo tema) dá desenhos mais legíveis que fundo de uma cor só.
- Condições e perigos: `gerar-lote-condicoes-perigos.mjs` (pedidos em `condicoes-perigos-sujeitos.txt`), conferência por prancha, `condicoes-perigos-correcoes.json` (`slots`, `extras`, `apelidos` para nome sem acento no mundo) e `montar-condicoes-perigos.mjs`; refazer com `refazer-referencias.mjs <saida> <lista> condicao|perigo`. Nomes de item no mundo podem não ter acento ("Intemperes Ambientais"): conferir pelo mapa depois de instalar. Pedidos em folha saem trocados de 1 casa com frequência.
- Nunca confiar no rótulo da prancha: conferir o desenho. Trocas de posição são comuns (cerca de 1 em cada 3 folhas).
- Folhas com itens muito parecidos (11 potes de revestimento) saem todas iguais e contaminam o pedido (uma cruz de «água benta» apareceu em todos): variar o recipiente e escrever «no symbols, no crosses».
- Pedido com pessoas/rosto (kit de disfarce) gera cabeças: descrever só os objetos.
- Líquido «prata líquida» sai transparente se não pedir «mercury, not transparent».
- Armas de fogo e munição de bala **ficam** (existe a classe Pistoleiro).
- Recorte dos vitrais (talentos): o contorno real tem margem escura de 10–16 px; `recortar-talentos.ps1` mede a margem por lado e corta no limite real.
- `package.json`, `system.json` e `npm run build` precisam estar na mesma versão antes de instalar, ou o instalador recusa.
- A janela do navegador do painel tem 945 px: o Foundry reclama «requer 1024×768» (inofensivo).

## 8. Revisão final das imagens (0.75.1 e 0.75.2): lições e dúvidas abertas
Resultado completo em `docs/REVISAO-FINAL-IMAGENS-RESULTADO.md`; cobertura agora: **3.651 desenhos** (2 apagados: Passo das Brumas e a cópia do Resistir ao Frio Maior; este depois ganhou desenho próprio).

Ferramentas novas: `revisao-pranchas.mjs` (triagem + pranchas + ampliar), `revisao-foundry-painel.js` (painel de miniaturas reais dentro do mundo; cabem 48 por tela), `retocar-webp.mjs` (retoque sem IA: apagar retângulos, gama, escala/deslocamento…), `png-para-webp.mjs` (PNG → WebP no tamanho certo, com reenquadre), `refazer-revisao.mjs` (refaz uma lista «slug|pedido» em folhas 4×4 com no máx. 2 itens por folha).

Lições:
- Rode **no máximo 2–3 gerações ao mesmo tempo** (muitas juntas dão erro HTTP no fal.ai); refaça as que falharam em fila.
- Condições (rosto/estado) e itens de líquido: folhas 4×4 saem desalinhadas ou transparentes. Gere uma imagem grande de um só desenho (`gerar-unica.mjs`) e converta com reenquadre; para metal líquido use uma tigela com o líquido brilhante.
- Uma folha de um só item às vezes sai fora da grade (sobra faixa do vizinho no topo): escolha a candidata cujo recorte esteja inteiro ou gere de novo com outro pedido.
- Dê nomes das candidatas pela **posição** da prancha: o conteúdo pode alternar entre os dois itens da folha; olhe a imagem, não o rótulo.
- A revisão decisiva é no Foundry com a moldura (aro duplo, plaquinha cobrindo, cor do tipo só aparecem lá).
- Escuro sobre escuro some a 34 px: `gama` 0,78–0,8 resolve sem refazer.

### Dúvidas abertas da revisão final (decisão do Lucas)
*(Em 0.75.3 o Lucas autorizou melhorar o que fosse visual: cápsulas, cruz em antitoxina, rajadas, rostos fracos de 9 habilidades, botão de pânico, chave e kit já foram refeitos. Restam só as de regra: escudos mágicos `gear.metal`, Magia Penetrante, Habilidade Divina e plaquinha das posições sociais; as cruzes divinas e os antecedentes ficam como estão.)*
- Cápsulas (velocidade, vigor, batalha, antitoxina) estão como pílulas de farmácia; trocar por ampola/bolo/pastilha?
- Cruz branca em Cápsula/Bala antitoxina, cruz verde (Domínio da Cura, Escudo Leal e Bom Cruzado), cruzes em Eclesiástico, Treinado pela Igreja, Melhorar a Fé e magias divinas: manter pelo tema?
- 38 escudos mágicos têm `gear.metal = false` mas moldura de metal (herdam o desenho-base). Está certo?
- Rajadas sombrias (necrótica, cáustica, dissipadora) parecem seringa; refazer como feixe?
- Habilidades com rosto fraco (corpo magro, correr sobre a água, desaparecer, ladinagem, evasão, dança do corpo rígido, dança do ventre, esquiva sobrenatural, forma de espírito, natureza feroz, perito em duelo, ritmo caótico, ritual dos ressurgidos, dança macabra, estudo oculto): refazer?
- Magia Penetrante (e Maior) estão no grupo «geral» (aro prata) e não metamágico; Habilidade Divina não tem numeral na plaquinha como a Arcana: intencional?
- Posições sociais com nome longo estouram a plaquinha (Aventureiro, Miserável, Monarca, Vassalo, Artista): reduzir fonte ou abreviar?
- Os 23 antecedentes usam todos o mesmo livro: intencional (sim, decidido em 0.74.0), só confirmar.
- Botão de pânico parece botão de costura; chave ajustável moderna; disco de éons com glifos; alfinete do kit de primeiros socorros.

## 9. Imagens com a moldura assada (0.76.0)
- `assets/icones/prontas/<chave>.webp` = desenho + moldura + plaquinha já juntos (chave = `chaveProntaDe()` em `icon-rule.ts`: `<pasta>-<desenho>__<moldura>[__grupo][__tradição][__n<numeral>][__c<curto>]`, tudo minúsculo). `_indice.json` lista as chaves; o sistema carrega no `ready` e, se a combinação existe, só troca o `src` (e marca `data-pronta`).
- Para refazer (depois de mexer em desenho, moldura ou CSS da moldura): no Foundry, no console, exportar as tuplas da lista de Itens (`src`, `moldura`, `grupo`, `tradicao`, numeral) para um JSON; `node scripts/icones/montar-combinacoes.mjs <tuplas.json> <comb.json>` (precisa de `npx tsc --noEmit false --outDir .local-tests/compiled`); dividir em lotes de ~400 e rodar `node scripts/icones/assar-molduras.mjs <lote.json> <saida> 3 0.88` (a página alta demais estoura o limite de textura do navegador); copiar para `assets/icones/prontas/` e regerar `_indice.json`.
- Custo medido: 3.858 arquivos, ~28 MB (média 7 KB). Item novo com combinação inédita usa a moldura por CSS até a próxima rodada de assar.
