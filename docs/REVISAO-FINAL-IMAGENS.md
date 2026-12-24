# Revisão final das imagens — briefing para a sessão de vistoria

Escrito em 22/12/2026 (versão 0.75.0 instalada). Leia este arquivo inteiro, depois `docs/ICONES-GUIA.md` (molduras, estilo de cada família, lições) e `.claude/skills/dnd-concept-icones/SKILL.md` (roteiro de execução, instalação, conferência). Fale com Lucas em PT-BR, simples e curto (ele não programa).

## 1. O que Lucas quer

Vistoriar **toda imagem de item do mundo** (≈ 3 650 desenhos WebP em `assets/icones/`, cobrindo ≈ 3 900 itens), procurando os defeitos típicos de imagem gerada por IA listados na seção 3. O que tiver defeito deve ser **corrigido da melhor forma possível; gerar de novo só em último caso**. A sessão trabalha **item por item, de ponta a ponta, em um único pedido**: só responde a Lucas depois de ter visto tudo e corrigido tudo o que era corrigível. Não pare no meio para perguntar «quer que eu continue?».

Fora do escopo: classes (42), raças (43) e divindades (43) não têm ícone por decisão de Lucas; imagem que o usuário escolheu num item (img diferente de `icons/svg/…`) nunca é trocada; nenhuma regra de jogo muda (só exibição).

## 1B. Plano em duas fases e subagentes (decidido por Lucas em 22/12/2026; esforço da sessão: alto)

**O que importa é como cada item aparece DENTRO do Foundry, já com a moldura** (a moldura pode deixar um desenho estranho: canto cortado pelo círculo, plaquinha cobrindo o detalhe, desenho pequeno demais no aro). Por isso a revisão final é no Foundry; a revisão no disco é só uma fase prévia para corrigir cedo e barato.

**Fase A — disco, em paralelo (subagentes).** Um subagente por grupo de pastas, **pastas diferentes = arquivos diferentes** (sem conflito): (1) armas, armaduras, escudos, consumiveis, ferramentas, outros; (2) acessorios; (3) magias; (4) talentos; (5) habilidades; (6) referencias (+ idiomas.webp e subtipos.webp). Cada um: roda `triagem` e `pranchas` da sua pasta (seção 2), olha **todas** as pranchas, dá `ampliar` nas suspeitas, e corrige no disco o que for **retoque** (degrau 1 da escada, seção 4: só arquivos WebP da sua pasta). **Não editam `mapa.json`, não geram imagens novas, não instalam, não commitam**: devolvem um relatório curto (≤ 40 linhas) com (a) defeitos por código e arquivo, (b) o que já corrigiram, (c) pedidos de troca de ligação no mapa (`chave → arquivo`), (d) lista de «refazer» com um pedido em inglês por item. Gravam o detalhe num arquivo do *scratchpad*, não no relatório. A sessão principal aplica os pedidos do mapa, junta todos os «refazer» numa só rodada de geração (≤ 2 itens distintos por folha, ≥ 4 candidatos, olhar a imagem), repete a vistoria do que foi refeito, converte e instala.

**Fase B — Foundry real, um revisor por vez** (só há um mundo, uma vaga de Gamemaster e um navegador do painel: **nunca dois revisores ao mesmo tempo no Foundry**). Depois de instalar (seção 5), a revisão decisiva olha **todos os itens como o Foundry os mostra**, usando o painel pronto `scripts/icones/revisao-foundry-painel.js` (verificado: 56 itens reais, com moldura e plaquinha, por screenshot; ≈ 77 telas para os 4 278 itens do mundo). Divida em 3 a 4 subagentes **em sequência** (cada um com contexto novo, devolvendo só um relatório curto): (B1) Equipamento + Itens mágicos; (B2) Magias; (B3) Talentos; (B4) Habilidades + Personagem + Regras + Perigos + Subtipos + Idiomas. Cada um segue a seção 5, anota defeitos por código (D01–D19, incluindo D19 de moldura) e devolve a lista de itens com defeito e o arquivo/ligação responsável; a sessão principal corrige (mesma escada), reinstala só **uma vez por rodada** e manda reconferir **só o que mudou** (painel com `pasta` + os nomes afetados).

**Economia de tokens sem perder qualidade:** triagem automática antes de olhar; pranchas de 40 (disco) e 56 (Foundry) por imagem; `unicos: true` no painel (não repete miniaturas idênticas); relatórios curtos dos subagentes e detalhes em arquivo; nada de ler o mesmo lote duas vezes (registro de progresso); instalar poucas vezes; refazer só no fim, em lote. Não economize em: olhar todas as telas, dar zoom nas suspeitas e reconferir no Foundry o que foi mexido.

## 2. Como ver as imagens no disco (Fase A — ferramenta pronta)

`scripts/icones/revisao-pranchas.mjs` (usa o Microsoft Edge instalado, sem internet; cria um servidor local e o encerra sozinho). Escreva sempre numa pasta fora do Git (o *scratchpad* da sessão).

```powershell
node scripts/icones/revisao-pranchas.mjs triagem  <pasta-saida>              # ~20 s para tudo: medidas automáticas → triagem.json
node scripts/icones/revisao-pranchas.mjs pranchas <pasta-saida> [pasta ...]   # pranchas de 40 desenhos, nome embaixo, borda vermelha = suspeita da triagem
node scripts/icones/revisao-pranchas.mjs ampliar  <pasta-saida> armas/azagaia.webp magias/bola-de-fogo.webp ...   # 6 por imagem, ampliado, sobre fundo escuro e claro
```

- Pastas: `armas armaduras escudos acessorios consumiveis ferramentas outros magias talentos habilidades referencias`.
- `pranchas-indice.json` diz, para cada número da prancha, o arquivo e **todos os itens que usam aquele desenho** (o rótulo só mostra o primeiro nome + «+N»).
- A triagem é só **dica**: acha borda tocada, descentrado, pedaço solto na borda, quase-duplicatas (hash visual), painel escuro demais. Tem falsos positivos (armas diagonais, o livro dos antecedentes é opaco de propósito) e **não enxerga** texto, mão com dedo a mais, anacronismo, desenho errado para o nome. **Todas as pranchas devem ser olhadas, marcadas ou não.** Use a triagem para decidir onde dar zoom e para priorizar.
- Ler imagem: ferramenta Read em PNG/JPG (as pranchas são PNG). WebP não abre no Read: use `ampliar`.
- Aviso sobre o Edge: só encerre processos que a própria sessão abriu (o script já faz isso).

## 3. Lista de defeitos a procurar

Marcado **[ocorreu]** = já aconteceu neste projeto; **[comum]** = típico de IA, ainda não visto aqui (procure assim mesmo).

| Cód. | Defeito | Como reconhecer | Correção preferida |
|---|---|---|---|
| D01 | **Pedaço de outro desenho** [ocorreu] (livro dos antecedentes tinha outro livro em cima e embaixo; recortes de tendências/posições) | lasca, beirada ou objeto parcial colado na borda da imagem; a triagem marca «pedaco-na-borda» | recortar de novo na folha original ou apagar a componente solta; senão refazer |
| D02 | **Objeto cortado / mal enquadrado** [ocorreu] | ponta de arma, asa, base ou cabeça tocando a borda; margem desigual; muito pequeno no quadro | reenquadrar (recorte com margem igual, fundo transparente ou preto); refazer se faltar parte do objeto |
| D03 | **Desenho trocado de lugar / de nome** [ocorreu: pedidos saem deslocados 1 casa em ~1 de cada 3 folhas; Malfeitor × Artista; habilidades k↔k+1] | o desenho não combina com o nome do item (espada para «Escudo», fogo para «Gelo») | corrigir a ligação em `assets/icones/mapa.json` (trocar o arquivo da chave); só refazer se nenhum arquivo servir |
| D04 | **Item omitido, substituído ou duplicado pelo gerador** [ocorreu: «botão de madeira» no lugar de um item real; potes todos iguais] | dois itens diferentes com o mesmo desenho sem ser família; item sem desenho; desenho de preenchimento | refazer o item com pedido concreto («one object only») |
| D05 | **Texto, letras, números ou rabiscos de escrita** [ocorreu: BONUS, SUMMON, cartelas e fitas com pseudoletras] | qualquer palavra/algarismo legível ou rabisco de letra. **Permitido de propósito:** runas inventadas (propriedades, faixa dos idiomas) e as plaquinhas feitas por código | apagar/cobrir se for área pequena; senão refazer com «no text, no letters, no numbers, no symbols» |
| D06 | **Duas ideias coladas num desenho** [ocorreu: «punho + espada»] | objeto duplo ou híbrido onde o item é um só | refazer com «one object only» |
| D07 | **Rosto, cabeça ou pessoa onde só devia haver objeto** [ocorreu: kit de disfarce] | rosto no item que não pede rosto | refazer descrevendo só os objetos |
| D08 | **Anatomia/objeto deformado ou impossível** [comum] | mão com dedo a mais, arma de duas lâminas sem querer, olhos assimétricos, cabo que não encaixa, simetria quebrada, corda que atravessa o objeto | tentar retoque por recorte se for pequeno; senão refazer |
| D09 | **Anacronismo / elemento moderno** [ocorreu: algemas modernas em «Escravo»] | zíper, parafuso moderno, plástico, vidro de laboratório, relógio, logotipo; armas de fogo e munição **ficam** (classe Pistoleiro) | refazer com descrição medieval/fantasia |
| D10 | **Elemento indesejado ou característica errada** [ocorreu: chifres nas duas cabeças dos idiomas] | chifre, asa, cruz, símbolo religioso, caveira que ninguém pediu (cruz de «água benta» contaminou potes) | refazer com «no horns/no cross/no symbols» |
| D11 | **Pouca legibilidade em tamanho pequeno** [ocorreu: Camuflagem apagada, espada do Vorpal sobre glifos] | a 34 px e a 24 px a silhueta some; contraste fraco; detalhe fino demais | aumentar contraste/saturação por script se bastar; senão refazer com silhueta mais forte |
| D12 | **Fundo e cantos** [ocorreu: cantos escuros do tablete nas runas; fundo de vitral] | fundo que devia ser transparente ou preto liso mas tem mancha, gradiente, halo claro/escuro em volta, canto sujo | limpar fundo/halo por script (máscara); refazer se o objeto estiver contaminado |
| D13 | **Borda ou moldura própria duplicando a do código** [ocorreu: ouro do disco dos idiomas; quadro retangular dourado] | aro, filete ou retângulo desenhado dentro da imagem, que se soma à moldura CSS | recortar para dentro do aro próprio |
| D14 | **Estilo fora da família** [comum] | 3D/realista onde a família é pintura plana (ou o contrário); cor de fundo errada para a tradição de magia (arcana azul, divina dourada, silvestre verde, sombria roxa); medalhão de talento na cor do tipo errada | refazer no estilo da família (veja ICONES-GUIA seção 2 e os `ESTILO` nos scripts) |
| D15 | **Cor/material errado para o item** [comum] | «prata líquida» transparente (pedir «mercury, not transparent»); minério de ferro dourado; consumível com cor que contradiz o nome | retoque de cor por script se simples; senão refazer |
| D16 | **Quase-repetição indevida** [ocorreu] | a triagem lista «parecido-com»; confira se é família legítima (Vitalidade/Aprimorada/Maior) ou erro | se erro, refazer um dos dois |
| D17 | **Desenho não aparece / ligação quebrada** [comum] | item com ícone padrão do Foundry (`icons/svg/…`) que deveria ter desenho; arquivo do mapa que não existe (HTTP 404); arquivo órfão sem item | consertar `mapa.json` ou o nome do arquivo (slug = nome do item sem acento); criar desenho só se faltar de verdade |
| D18 | **Problemas de arquivo** [comum] | tamanho fora do padrão (equipamentos 256 px; magias e talentos 128 px; idiomas/subtipos 192 px), peso muito acima dos vizinhos, WebP corrompido | reconverter (WebP q95) do original; ver `docs/ICONES-GUIA.md` seção 3 |
| D19 | **Problemas de moldura (código + imagem)** [ocorreu: cantos cortados pelo círculo, plaquinha cobrindo o desenho, imagem preta com `object-view-box`] | conferir **no Foundry real** (seção 5): o desenho cabe dentro do aro, a plaquinha não esconde o detalhe principal, sigla correta nas listas pequenas | ajustar o recorte do desenho (margem) ou, se for regra de moldura, **parar e perguntar a Lucas** |

## 4. Procedimento (uma passada completa)

1. **Preparação.** `git status` (só mexa nos seus arquivos; há arquivos soltos em `prototypes/visual/` que não são seus). `npm run check` como linha de base. Crie o registro `…/revisao-registro.json` no *scratchpad* (e, ao fim, resuma em `docs/REVISAO-FINAL-IMAGENS-RESULTADO.md`).
2. **Triagem:** rode `triagem` para tudo e leia o resumo por pasta.
3. **Pranchas:** gere as pranchas da pasta, **olhe todas** (uma por vez, com a ferramenta Read) e anote por desenho: ok ou código do defeito + decisão. Dê `ampliar` em tudo que for suspeito ou que tenha detalhe fino (rostos, mãos, texto possível, bordas). Ao julgar «desenho × nome», lembre que o rótulo mostra só o primeiro nome: consulte `pranchas-indice.json` para os outros usos.
4. **Corrigir cada defeito subindo esta escada, parando no primeiro degrau que resolve:**
   1. *Retoque sem IA*: reenquadrar, recortar, limpar fundo/halo, apagar pedaço solto, ajustar contraste (scripts em `scripts/icones/`: `reduzir.ps1`, `cortar-*.ps1`, `recortar-circulo.ps1`, `recortar-talentos.ps1`; o original em PNG costuma estar nas pastas de trabalho do lote, fora do Git; se não existir, o WebP serve de partida para retoques leves).
   2. *Consertar a ligação*: trocar o arquivo no `mapa.json` (D03, D16, D17).
   3. *Reaproveitar* outro desenho já aprovado da mesma família, quando o item é uma variante.
   4. **Refazer (último caso):** `scripts/icones/refazer-*.mjs`, `gerar-folha.mjs` ou `gerar-unica.mjs` (fal.ai Flux; **a chave está só na variável `FAL_KEY`: nunca imprimir, salvar ou commitar**; ~US$ 0,01 por folha). Gere **≥ 4 candidatos**, escolha olhando a imagem, nunca o rótulo (trocas de posição são comuns), mantenha o estilo da família, pedidos concretos em inglês com «one object only, no text, no letters». Só 1–2 itens distintos por folha de refazer. Depois do refazer, **repita a vistoria no resultado** (um refazer pode trazer defeito novo).
   5. Se duas rodadas não resolverem: registre como **pendente** com o motivo e siga (não trave a passada).
5. **Montar e converter**: WebP q95 no tamanho da pasta, copie para `assets/icones/<pasta>/<slug>.webp`, atualize `mapa.json` pelos `montar-*.mjs` da categoria (ou à mão no JSON, mantendo o formato). Atenção: `montar-condicoes-perigos.mjs` preserva `referenciasGenericas`.
6. **Um commit local por pasta** (apenas arquivos seus; **nunca `git push`**).

## 5. Conferência no Foundry real (Fase B — a decisiva)

Rotina de instalação e de entrar no mundo: `.claude/skills/dnd-concept-icones/SKILL.md` passos 9 e 10 (versão nova em `package.json`, `system.json`, `package-lock.json` (linhas 3 e 9), CHANGELOG, STATUS linha 7; `npm run check`; `npm run build`; fechar o Foundry; `scripts/install-system.ps1 … -FoundryClosed`; abrir; mundo «D&D Concept — Laboratório»; entrar como **Gamemaster só se a vaga estiver livre** (`select[name=userId]`, opção não desabilitada), senão como Player2 só para leitura; sem senha). Depois de cada abertura: `game.settings.set('dnd-concept','iconFrame','automatica')`.

Checar no real: (a) todo arquivo do mapa responde 200 (HEAD); (b) `game.items` com `img` ainda `icons/svg/…` e sem regra → listar (esperado: classes, raças, divindades); (c) **painel de revisão**: injete `scripts/icones/revisao-foundry-painel.js` na aba do mundo (conteúdo do arquivo no `javascript_tool`), rode `await zzPainel({ de: 0, n: 56, pasta: /^Magias/i })`, tire **um screenshot** da aba e olhe; repita com `de: 56, 112…` até `proximo: null`. O painel clona as miniaturas reais do diretório de Itens (44 px, ampliadas 1,7×); para o tamanho da ficha do item (80 px) e das listas da ficha (34/24 px) passe `escala: 1.8` e `escala: 0.8` em amostras de cada família (e abra de fato 1 ficha de ator `ZZ-…` e 1 ficha de item por família). Se `semMoldura` for maior que zero numa pasta que devia ter moldura (só classes, raças e divindades ficam sem), é defeito D17; (d) contar molduras no diretório de Itens (`#items img.thumbnail[data-moldura]`); (e) Tet e hum continuam com os mesmos itens e 0 atores `ZZ-*`.

## 6. Regras que não mudam

- Nunca `git push`. Commits só com seus arquivos. Rodapé do commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- **Não alterar os atores «Tet» e «hum»** (Tet 26 itens, hum 29 na última conferência). Teste só com atores `ZZ-*` e apague-os.
- Não digitar senhas; não derrubar a sessão de Lucas como Gamemaster; encerrar só processos que você iniciou.
- Instalar só com backup (o script já faz) e Foundry fechado. Não guardar PDFs, livros ou dados do mundo no Git. Não copiar texto dos livros.
- Nunca inventar regra; é só exibição. Em dúvida sobre o que um item é, pergunte a Lucas no relatório final (não no meio).
- O classificador do modo automático bloqueia edições em `.claude/skills/dnd-concept-icones/SKILL.md` e alterações/exclusões de itens do mundo sem pedido claro; se bloquear, não contorne: avise e peça a Lucas.
- No fim: aviso sonoro `[console]::Beep(880,300); [console]::Beep(1175,300); [console]::Beep(1568,500)` (pelo PowerShell) e relatório honesto.

## 7. Relatório final esperado (PT-BR, curto)

1. Quantas imagens vistas por pasta (tem que fechar com 3 650 desenhos) e quantas tinham defeito, **por código** (D01…D19).
2. Como cada uma foi resolvida: retoque, ligação, reaproveitamento, refeita, pendente (com lista dos pendentes e o motivo).
3. O que foi conferido no Foundry real e o que não foi.
4. Imagens de amostra antes/depois dos casos mais visíveis (envie com a ferramenta de arquivos).
5. Atualizações: `docs/ICONES-GUIA.md` (lições novas, cobertura), CHANGELOG, STATUS, `docs/REVISAO-FINAL-IMAGENS-RESULTADO.md`.

## 8. Dicas de ritmo (para não perder qualidade)

- Trabalhe **pasta por pasta**, na ordem: armas/armaduras/escudos → consumíveis/ferramentas/outros → acessórios → referências → magias → talentos → habilidades. Feche cada pasta (corrigir, montar, commitar) antes da seguinte; o contexto é longo e será resumido: **grave o progresso no registro** (pasta, prancha, desenhos vistos, defeitos, decisões) a cada prancha, para retomar sem rever o que já foi visto.
- Resolva primeiro o que é barato (ligação, enquadramento) e deixe o refazer para o fim de cada pasta, juntando tudo numa só rodada de geração.
- Lotes de refazer: ≤ 2 itens distintos por folha; sempre revisar a folha olhando a imagem.
- Lucas **autorizou subagentes** (ver 1B). Cada subagente recebe: este arquivo, a pasta ou grupo dele, as regras da seção 6 e o formato do relatório curto; se o Foundry estiver na fase B, **um de cada vez**.
