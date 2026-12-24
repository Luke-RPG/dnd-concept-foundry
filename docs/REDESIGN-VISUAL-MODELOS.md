# Redesign visual da ficha — 3 modelos gerais (para Lucas escolher)

Mockups gerados com Flux 3.1 (fal.ai) em `prototypes/visual/ficha-modelos/` (PNG 2512×1664, **não vão para o Git por peso**; os prompts estão em `prompts/`). Cada modelo tem **2 imagens**: aba **Personagem** (`X-personagem.png`) e aba **Inventário** (`X-inventario.png`, com o "boneco" de equipamento). Personagem fictício «Aldric Valen» só para demonstração. **Textos e números dos mockups são ilustrativos** (a IA erra letras pequenas); na ficha real tudo é HTML/CSS dinâmico — só moldura, vitral, textura e ícone viram imagem.

## A · Catedral de Vitral (a direção das referências, completa)
Arquivos: `A-personagem.png`, `A-inventario.png`
- **O melhor deste modelo:** é o mais fiel à direção já aprovada (DESIGN-01 a 05) e o mais marcante. Cabeçalho em vitral com medalhão de nível, atributos como janelas góticas de vidro colorido (âmbar/verde/azul/roxo), abas como peças de vitral coloridas, títulos em faixas de bronze. Muita personalidade; combina com os ícones de magias/talentos em vitral que já temos.
- **O que vou implementar:** paleta obsidiana + bronze + vitral escuro; faixa de vitral no cabeçalho (família "Universal" no início, oito famílias funcionais depois); relicários de atributo com lupa; painel lateral com retrato em arco; navegação à direita com peças coloridas; áreas de leitura em painel escuro liso (sem vitral atrás de texto). Inventário com boneco por espaço do corpo (usa `bodySlot`, que já existe no item).
- **Ponto de atenção:** é o mais pesado de imagens (vitrais, moldura de arco, 8 peças de aba) e o mais colorido; exige cuidado para não cansar a vista.

## B · Códice de Couro e Bronze (livro antigo, leitura máxima)
Arquivos: `B-personagem.png`, `B-inventario.png`
- **O melhor deste modelo:** **legibilidade**. O conteúdo fica em folhas de pergaminho (tinta escura sobre papel), cercado de couro, rebites e bronze. Sensação de ficha de papel luxuosa; ótimo para listas longas (perícias, inventário, magias). Selo de lacre vermelho para o nível; atributos como escudos de bronze; abas como marcadores de couro.
- **O que vou implementar:** couro escuro + pergaminho nos painéis de conteúdo; vitral só em pequenas gemas/acentos (os ícones de magias e talentos continuam em vitral — contraste bonito com o pergaminho); escudos de bronze para atributos e CA; abas como marcadores que "saem" do livro. Boneco do inventário gravado em sépia sobre o pergaminho.
- **Ponto de atenção:** foge do "vitral gótico sombrio" aprovado (é mais claro e quente) — precisa do seu OK explícito.

## C · Obsidiana e Vidro Fumê (minimalista, rápido de ler)
Arquivos: `C-personagem.png`, `C-inventario.png`
- **O melhor deste modelo:** **limpeza e densidade**. Quase preto, linhas finas de ouro, vitral só como brilho suave nas janelas dos atributos e atrás do nome; ícones de linha dourada. Cabe mais informação em janela pequena e é o mais leve (poucas imagens → ficha rápida e fácil de manter).
- **O que vou implementar:** painéis de vidro fumê com filete dourado; atributos em janelas ogivais finas com cor suave (quentes = físicos, frias = mentais); navegação em trilho fino de ícones dourados com gema colorida na aba ativa; painel lateral compacto; boneco em silhueta fina com espaços em contorno.
- **Ponto de atenção:** menos "uau" e menos vitral que as referências; depende mais de tipografia e espaçamento bem acertados.

## Como adaptei o que a referência tem e a nossa ficha não
- **Ações do turno** (padrão/movimento/…): não há regra de ação por turno na ficha → viram a faixa de **Posturas** (que existem). Controle de ações gastas = sugestão, não implemento.
- **Favoritos:** não existem no sistema → no painel lateral uso **Condições ativas** (leitura) e recursos; os atalhos de item já existem como macros/HUD (0.77). Os mockups mostram "Favoritos" só como espaço ilustrativo — **diga se quer esse bloco como novidade**.
- **Boneco de equipamento:** o item já tem espaço do corpo e durabilidade, então vira uma **visão** do que está equipado (sem regra nova). **Sintonização:** descartada (não existe).
- **Inspiração/Heroísmo, "Desenvolvimento", tradições de magia como abas:** descartados (não existem); círculos de magia viram medalhões de espaços.
- Nada some: lupa Navegar, balãozinho de chat, arrastar item, atacar/usar/conjurar etc. continuam (ver `docs/REDESIGN-VISUAL-INVENTARIO.md`).

## Minha recomendação
**A** se você quer a identidade mais forte e fiel às referências; **C** se prioriza leveza e leitura em janela pequena; **B** é o mais legível e acolhedor, mas o mais distante do vitral sombrio aprovado. Há um híbrido que eu faria: **A no cabeçalho, atributos e abas + áreas de leitura lisas e calmas, estilo C** (vitral onde dá personalidade, calma onde se lê).

Custo: US$ 0,27 (estimado) dos US$ 5,37 — ver `docs/REDESIGN-VISUAL-CUSTOS.md`.
