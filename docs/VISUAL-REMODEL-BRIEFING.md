# Remodelação visual completa — briefing de início (22/12/2026)

> Escrito pela sessão de mecânicas (0.67.0) para a sessão visual. Idioma de trabalho: **PT-BR**. Lucas é iniciante em programação: explique o necessário, de forma breve. Este arquivo é o ponto de partida; `AGENTS.md`, `STATUS.md` e `docs/DECISIONS.md` continuam valendo (ADR-038 foi superada para esta etapa: a ficha funcional existe, as mecânicas estão fechadas por ora).

## 1. O pedido de Lucas (palavras dele, resumidas)

- Remodelação **visual completa** da ficha de personagem **e do chat do jogo**, sem perder nenhum conteúdo sistêmico, deixando tudo organizado.
- Material de referência: pasta `DND-Concept-Referencias-Visuais-DESIGN-01-02/` (na raiz do projeto). Foram feitas no ChatGPT, **antes de a ficha real estar pronta**: muita coisa difere do que existe hoje. **Usar como REFERÊNCIA, não como molde exato.**
- Se as imagens sugerirem melhorias para a ficha, **avisar Lucas**. Muitas áreas da ficha **não estão nas referências**: analisar e criar um modelo coerente para elas.
- **Ordem de trabalho:**
  1. Analisar **detalhe a detalhe, aba a aba**, a ficha atual (todas as abas) e o **chat** do jogo.
  2. Analisar as referências e propor como remodelar ficha e chat para combinar com elas sem perder conteúdo.
  3. **Enviar a Lucas TRÊS ideias visuais diferentes (de forma visual, não só texto)** para ele escolher.
  4. Depois da escolha: trabalhar **aba por aba, uma por vez**, cada uma conforme a decisão dele.
- Se tiver ideia para melhorar o fluxo de trabalho ou apresentar resultados melhores, **dizer a Lucas**.

## 2. O que há na pasta de referências (já analisada por mim)

Leia primeiro `LEIA-ME.md` (índice das imagens e ressalvas), depois `documentacao/DESIGN-01…11` (≈220 KB; cada um tem «decisões aprovadas», «correções obrigatórias do mockup» e «critérios de aceite»).

| Doc | Tema | Nome da peça |
|---|---|---|
| DESIGN-01 | Direção artística geral, paleta, composição global | Códice de Obsidiana |
| DESIGN-02 | Cabeçalho, retrato, selo de nível, famílias de fundo | Vitrais da Decadência (**prevalece sobre o 01**) |
| DESIGN-03 | Painel lateral permanente (PV, Estamina, CA, resistências, condições, favoritos) | Relicário Gótico |
| DESIGN-04 | Seis atributos | Relicários Sacros |
| DESIGN-05 | Navegação vertical à direita | Marcadores do Códice |
| DESIGN-06 | Aba Personagem | Arquivo da Catedral |
| DESIGN-07 | Combate (régua de ações, armas, manobras, janela de ataque, cartões no chat) | Mesa de Guerra |
| DESIGN-08 | Perícias | Arquivo dos Saberes |
| DESIGN-09 | Inventário | Acervo do Viajante |
| DESIGN-10 | Habilidades | Códice dos Legados |
| DESIGN-11 | Magias (+ janela de conjuração, cartões de chat) | Grimório dos Quatro Caminhos |

Também há `integracao/` (decisões de PV temporário/Estamina — **são regras, já tratadas no motor; não reimplementar**), `alternativas/` (descartadas, só histórico), `assets-referencia/` (ícones de objetos/moedas), `Imagens/` e `MD - DESING FICHA.zip`.

**Leitura das imagens (resumo):**
- Linguagem: fantasia sombria; obsidiana/couro escuro, bronze e ouro envelhecido, vitral gótico melancólico com brilho contido (DESIGN-02: «sem heroísmo triunfante»). Títulos serifados (Cinzel / Cormorant Garamond), texto em Source Sans 3, números tabulares.
- Layout-base: **painel esquerdo permanente** (retrato, PV/PV temp., Estamina, CA e CA de toque em escudos, Fort/Ref/Vont, BBA/Iniciativa/Desloc./DV, condições, proteções, favoritos) + **faixa de cabeçalho** com nome, raça/classe, selo de Nível + **seis escudos de atributo** + **área da aba** + **navegação vertical à direita** (Personagem, Combate, Perícias, Inventário, Habilidades, Magias, Efeitos, Biografia).
- Paleta de tokens aprovada: fundo `#171614`, superfície `#29231C`, bronze `#716047`, ouro `#D5B681`, texto `#E9DDC6`, PV `#B95149`, Estamina `#BC9A45`, magia `#7297B7`, benefício `#668D73`.
- Cartão de chat de referência (`03-cartao-chat.png`): moldura dourada, retrato+nome+ação, alvo, d20 em poliedro «18 + 8 = 26», faixa «ATAQUE BRUTAL», «Detalhamento da rolagem», bloco de dano (principal / adicional / total), botões «Consultar efeitos» e «Aplicar dano», chips de variação (Acerto/Erro/Brutal/Crítico).
- Ressalvas **repetidas em todos os docs**: os mockups têm dados fictícios e condições incorretas; não copiar números/textos/brasões; não recortar os mockups como assets (criar assets sem dados incorporados); retrato do jogador **sem filtro**; sem brasão regional nem coroa de louros; o nível **não** pode aparecer duplicado; não classificar Guerreiro como «tanque».
- **Atenção a conflitos:** as referências usam termos que o sistema real não tem ou trata diferente (ex.: «Brutal», «PV Temp.» com várias fontes, «Régua de ações», «Oportunidade») — conferir sempre no motor/livros antes de desenhar (AGENTS.md: nunca inventar regra; UI não decide resultado mecânico).

## 3. O que existe hoje (ponto de partida técnico)

- Sistema Foundry `dnd-concept` 14.371, ApplicationV2 + Handlebars. Ficha de personagem: `templates/ui/actor.hbs` (222 linhas), `src/applications/actor-sheet.ts` (~600), `styles/dnd-concept.css` (~935 linhas, tokens `--concept-*`). Abas (`data-tab`): `general`, `combat`, `skills`, `inventory`, `features`, `spells`, `effects`, `biography`. Há compactação de abas (0.62).
- Outras janelas/UI que **também precisam entrar no remodelamento** (não aparecem nas referências): ficha de item (`item.hbs`, `item-sheet.ts`), ficha de criatura (`creature.hbs`), janela de rolagem (`roll-dialog.hbs`), cartão de perícia/teste (`check-chat.hbs`), **Ficha do Grupo** (`party-sheet.ts`: visão geral, exploração, estoque, benefícios), **HUD do sistema** (`hud.ts`), **Ferramentas do Mestre/relógio/calendário** (`master-tools.ts`, `world-clock.ts`, `calendar-app.ts`), diálogos de biblioteca (`library-dialogs.ts`: raça/classe/antecedente/idioma/divindade/posição social), inspetor de cálculo, painel de combate (`combat-panel.ts`, `combat-tools.ts`).
- **Chat** (cartões gerados em código TypeScript): ataque/confirmação/dano (`src/foundry/combat-card.ts`, `combat-runtime.ts`), tabelas de crítico/erro crítico (`critical-tables.ts`), magias (`spell-runtime.ts`), necessidades/descanso (`needs.ts`), cartões «aguardando o Mestre», pedidos de benefício etc. Classes comuns: `.concept-strike-card`, `.concept-crit-card`.
- Conteúdo da ficha que as referências **não** cobrem ou cobrem de outro jeito (inventariar na análise): aba Geral com Classe/Raça/Subtipo/Antecedente/Tendência/**Divindade/Posição Social**/Tamanho/Altura/Peso/Idiomas; PV com limiares e **ferimentos**; Estamina; mochila e espaços; espaços de magia e preparo; efeitos/condições e **efeitos de equipe**; favoritos; modo Explorando e necessidades (fome/sede/sono/veneno/doença); Trauma e Morrendo; posturas, cobertura, flanquear; resistências/imunidades; recursos personalizados.
- A ficha atual é totalmente funcional e testada; **nenhuma mecânica deve regredir**. Cuidado ao mudar IDs/`data-action`/nomes de campos: os testes (`tests/sheets.test.mjs` etc.) e o motor dependem deles. Prefira mudar markup/CSS e manter contratos; se precisar mudar estrutura, ajuste os testes junto.

## 4. Restrições do projeto que valem aqui

- Nunca `git push`; commits locais por lote; sem publicar compêndios, migrar campanhas ou mexer em dados de usuário (só atores `ZZ-*` de teste; **não tocar nos atores/tokens «Tet» e «hum» do Lucas**).
- UI em PT-BR, chaves de idioma estáveis (`lang/pt-BR.json`), acessibilidade (contraste, foco visível, não depender só de cor), janela mínima do Foundry 1024×768 (o navegador do app tem 945×935 — aviso inofensivo).
- Não salvar PDFs/livros/chaves/dados de mundo no Git. **A pasta de referências (97 MB) não vai para o runtime nem para o pacote** — decidir se entra no Git (provavelmente `.gitignore` ou fora do repo; perguntar/avisar Lucas).
- Fontes e imagens: só com licença clara (Cinzel, Cormorant Garamond e Source Sans 3 são OFL — empacotar localmente, Foundry pode estar offline). Assets de vitral/molduras devem ser **originais**, sem texto/retrato/números embutidos.
- Instalar no Foundry: `npm run check` → versão em `package.json`, `system.json` e `package-lock.json` (linhas 3 e 9) → Foundry fechado → `./scripts/install-system.ps1 -SystemsPath '<pasta de dados do Foundry>\Data\systems' -BackupRoot '<pasta de dados do Foundry>\Backups\dnd-concept-development' -FoundryClosed` → abrir o Foundry **em comando separado** (`Start-Process 'C:\Program Files\Foundry Virtual Tabletop\Foundry Virtual Tabletop.exe'`, ~65 s), lançar o mundo `dandd-concept-laboratorio` e entrar como *Gamemaster* (senha vazia; **nunca digitar senhas**) ou *Player2*. Só encerrar processos do Foundry que você mesmo abriu.
- Teste prático: o harness `BAT` (servidor local na porta 30556, `delete window.BAT; (0,eval)(await (await fetch("http://localhost:30556/")).text())` no console) cria `ZZ-<nome>`; apagar tudo ao fim. Forçar dados: `CONFIG.Dice.randomUniform=()=>0` (d20 = 20) e restaurar depois.
- Versionamento: a última versão mecânica é **0.67.0** (commit `b1c46fd`). Sugestão: 0.68.x para a etapa visual, uma subversão por aba aprovada.

## 5. Processo sugerido (para a sessão visual propor a Lucas)

1. **Inventário** (documento em `docs/` + capturas): para cada aba e cada janela/cartão de chat, listar *tudo* que existe hoje (campos, botões, estados vazios/cheios, casos extremos: nome longo, muitas condições). Use o Foundry real e capturas de tela (`mcp__Claude_Browser__computer` screenshot) com um personagem de teste bem populado.
2. **Análise das referências** cruzada com o inventário: o que mapeia 1-para-1, o que falta, o que as referências sugerem que o sistema não tem (marcar «sem suporte»), melhorias a propor.
3. **Três conceitos visuais** da *mesma tela* (sugiro Personagem ou Combate, com dados reais) apresentados como **protótipos HTML/CSS navegáveis** (artefato ou arquivos abertos no navegador do app), cada um com: paleta, tipografia, tratamento de molduras/vitral, painel esquerdo, atributos, navegação e um cartão de chat. Lucas escolhe (ou mistura).
4. **Design tokens + base** (`styles/`): variáveis, fontes locais, molduras reutilizáveis, componentes (escudo de atributo, barra de recurso, chip, selo, cartão de chat) — uma vez aprovado o conceito.
5. **Aba por aba**: protótipo curto → aprovação → implementação → captura no Foundry real → ajuste → commit/versão. Ordem sugerida: casca (cabeçalho + painel + navegação) → Personagem → Combate → Perícias → Inventário → Habilidades → Magias → Efeitos → Biografia → item/criatura → chat → Ficha do Grupo/HUD/Mestre.

## 6. Ideias de melhoria já percebidas (para repassar a Lucas)

- **Chave de tema**: manter o tema atual como «Clássico» e o novo como opção (configuração de cliente) durante a transição, para nunca deixar a mesa sem ficha utilizável.
- **Modo de jogo × modo de edição** (VIS-005 já aprovado): esconder controles de edição em jogo reduz ruído; avaliar para todas as abas.
- **Painel esquerdo denso demais** para o que já temos (ferimentos, estamina, necessidades, condições, benefícios de equipe, trauma): propor seções recolhíveis e prioridade por contexto (em combate vs. exploração).
- **Cartões de chat com uma hierarquia única**: resultado (grande) → detalhes recolhíveis → ações; um mesmo componente para ataque, magia, perícia, crítico, necessidade.
- **Biblioteca de ícones** própria (SVG) no lugar de Font Awesome onde as referências usam ícones temáticos; começar com os de navegação, escudos de atributo e tipos de dano.
- **Tokens de tipo de bônus/efeito** (cores do HUD e dos efeitos já existem em 0.65.1) unificados com a paleta nova.
- **Capturas automatizadas** (antes/depois por aba, em duas larguras de janela) guardadas fora do Git ou num relatório, para Lucas aprovar rápido e para evitar regressões.
- Aviso: janela real do Foundry costuma ser **menor** que a do mockup (880×800 / 680×640 compacta): validar sempre nessas larguras.

## 7. Primeiro passo concreto

Ler `AGENTS.md`, `STATUS.md`, este arquivo e `DND-Concept-Referencias-Visuais-DESIGN-01-02/LEIA-ME.md`; abrir as 10–12 imagens principais; subir o Foundry e fotografar cada aba da ficha e cada tipo de cartão de chat; só então apresentar a Lucas o inventário resumido e os **três conceitos visuais**. Não implementar nada antes da escolha dele.
