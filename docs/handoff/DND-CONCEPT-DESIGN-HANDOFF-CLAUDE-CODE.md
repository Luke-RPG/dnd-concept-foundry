# D&D CONCEPT — DESIGN HANDOFF PARA CLAUDE CODE

**Checkpoint de transferência: 17/12/2026 | Responsável: Lucas | Foundry VTT 14.371 | Sistema independente `dnd-concept` | PT-BR**

## 1. Leitura inicial e autoridade

Este é o registro autossuficiente do Estúdio Visual, não uma autorização de implementação. O objetivo original foi conceber fichas nativas de alta qualidade, com identidade própria, ergonomia de sessão, modularidade e fidelidade às regras, em paralelo ao desenvolvimento técnico. O fluxo foi discutir alternativas, selecionar composição, aprovar requisitos, validar mockups e entregar Markdown e referências ao agente de código. Não iniciar novos designs nesta transferência.

**Estado técnico mais recente informado por Lucas:** versão 0.2.0, F1 concluída, F2 tecnicamente concluída no escopo experimental, F3 não iniciada. Não foi inspecionado o repositório 0.2.0. Os documentos técnicos anexados descrevem 0.1.2 e checkpoints anteriores; suas proibições históricas de F2 e aceite F1 pendente não são o checkpoint atual. Não inferir que F2 experimental implica automações de produção, integração visual ou segurança multiplayer concluídas. Confrontar código, Git, testes, manifesto e instalação antes de alterar a ficha.

**Hierarquia:** decisão explícita mais recente de Lucas > especificação visual aprovada pertinente > mockup > proposta. Para mecânica, livros e decisões autorais registradas; para implementação, repositório local e contratos efetivos. Não importar regras, arte ou código de PF2e/5e. Não usar números desenhados como dados oficiais. Em conflito não resolvido, registrar e consultar Lucas. Os anexos textuais abaixo reproduzem as especificações originais integralmente para conservar IDs, medidas, exceções e critérios; datas, checkpoints e propostas neles são históricos, não novas aprovações.

Vocabulário: **aprovado** = escolha expressa; **validado visualmente** = mockup aceito, não teste funcional; **implementado** = código comprovado em versão identificada; **proposto** = ainda não aprovado; **não escolhido** = alternativa que não é padrão, não necessariamente proibida em qualquer contexto; **pendente** = sem definição ou teste suficiente.

## 2. Estado e sequência visual

11 de 16 etapas encerradas quanto à definição visual (68,75%, não progresso de código). Última entrega validada: DESIGN-11. DESIGN-12 foi apresentado com protótipos interativos e questionário de 24 decisões, ainda sem resposta. Não existe aceite de DESIGN-12.

| Etapa | Resultado | Estado |
|---|---|---|
| 01 | Códice de Obsidiana v0.2, composição híbrida | Direção escolhida |
| 02 | Heráldica, Moldura Nobre, Selo Ancestral, Nobreza Clássica, Vitrais da Decadência | Direção/composição aprovadas; arte final pendente |
| 03 | Painel permanente, Relicário Gótico | Mockup aprovado; adendo autoral de regras aprovado |
| 04 | Relicários Sacros | Mockup aprovado |
| 05 | Marcadores do Códice | Mockup aprovado |
| 06 | Arquivo da Catedral | Mockup revisado aprovado |
| 07 | Mesa de Guerra | Aba, janela de ataque e cartões aprovados |
| 08 | Arquivo dos Saberes | Aba, janela de perícia e cartão Forçar aprovados |
| 09 | Acervo do Viajante | Imagem 3 escolhida; complementos aprovados |
| 10 | Códice dos Legados | Imagem 2 preferida na validação final; detalhes, recursos e miniaturas aprovados |
| 11 | Grimório dos Quatro Caminhos | Imagem 1 escolhida; tradições, círculos/preparação, conjuração/metamagia, chat/miniaturas aprovados |
| 12 | Efeitos | Propostas apresentadas, nenhuma decisão final |
| 13 | Biografia | Planejada, design específico não definido |
| 14 | Modo de edição e responsividade | Planejada; preservar decisões transversais anteriores |
| 15 | Design system e assets | Planejada; produção de assets independentes pendente |
| 16 | Protótipo final e entrega | Planejada; integração e aceite final pendentes |

## 3. Síntese operacional da ficha futura

Identidade: Códice de Obsidiana, Vitrais da Decadência. Fantasia medieval religiosa, melancólica, decadente, dessaturada; vidro fosco envelhecido, chumbo escuro, metal oxidado, couro e obsidiana. Evitar neon, heroísmo triunfal, excesso de brilho e ornamentação que prejudique leitura. Retrato original do jogador sem filtro. Base #171614, #29231C, #716047, #D5B681, #E9DDC6, PV #B95149, Estamina #BC9A45, magia #7297B7, benefícios #668D73. Cinzel para identidade, Cormorant Garamond para seções, Source Sans 3 para leitura e controles. Valores adicionais e medidas propostas estão nos anexos; não congelar aproximações cromáticas como tokens finais. Não enviar fontes sem verificar licença e distribuição local.

Cabeçalho Heráldico: retrato independente à esquerda, banner à direita, nome/raça/classe/subtipo/tamanho, nível no Selo Ancestral, edição separada. A evolução mais importante foi abandonar fundo exclusivo por classe em favor de oito famílias funcionais cosméticas + Universal. Brasão regional adiado até mapa. Não fixar associação classe/família ou lore. Painel esquerdo permanente: retrato, PV temporários acima de reais em escalas independentes, Estamina, CA e toque distintos, Fort/Ref/Vont, grade BBA/iniciativa/deslocamento/DV, condições, proteções, favoritos. Atributos FOR DES CON INT SAB CAR: modificador efetivo dominante, pontuação efetiva secundária, lupa independente, base em edição/inspetor; seis em linha ou 3×2. Navegação única à direita, compacta/expandida ou horizontal em largura estreita; oito destinos Personagem, Combate, Perícias, Inventário, Habilidades, Magias, Efeitos, Biografia. Conteúdo rola independentemente. Não duplicar navegação nem retrato.

Personagem: identidade, posição social (dez selos), tendência, divindade, antecedente, idiomas/proficiências, desenvolvimento/nível/Inspiração. Raça/classe como atalhos, não cartões duplicados. Sem seção permanente de sobrevivência; apenas alertas pertinentes. Progressão completa ainda não desenhada. Combate: régua de ações, oportunidade separada, armas equipadas/naturais, modalidades e sequência de ataque total, manobras compactas, alvos revisáveis, Estamina contextual, chat com resultados e detalhes. Perícias: físicas âmbar, mentais azul, sociais violeta; treinamento textual e simbólico, Inepto separado, ofícios/conhecimentos expansíveis, Forçar contextual no chat com confirmação de risco. Inventário: efígie anatômica neutra, slots visíveis, empunhadas vinculadas, carga, quatro moedas, lingotes como itens, recipientes, identificação, raridade, durabilidade, sintonização e cargas. Habilidades: origem, ativa/passiva/condicional/alternável, usos e reservas compartilhadas, requisitos, TAGs e detalhes. Magias: quatro tradições, sete escolas arcanas, círculos, fontes, preparação diária, componentes, áreas, metamagia, concentração e chat. Favoritos centralizados no painel, sem estrelas repetidas nas listas. Efeitos e Biografia ainda não finalizados.

## 4. UX, arquitetura e integração

Modo Jogo inicial: consultar, rolar, gerir recursos voláteis e ações de sessão autorizadas (inclusive preparação diária). Edição para bases, cadastro, graduações e mudanças estruturais. Não confundir modo visual com autorização. Preferir controles contextuais, detalhes progressivos, busca e filtros pertinentes, seções recolhíveis com preferências locais, estados vazios claros. Preservar comportamento técnico já validado: salvamento explícito, rascunhos, confirmação ao fechar, erro/conflito mantém rascunho, bloqueio durante gravação, revalidação de ownership e descarte de rascunhos quando revogado. A política definitiva de edição e responsividade é DESIGN-14, ainda não aprovada. Não inventar atalhos de teclado, zoom próprio ou permissões adicionais. Manter foco visível, Tab, setas/Home/End nas abas conforme baseline, nomes acessíveis, texto além de cor, alternativa a drag/drop, contraste e alvos clicáveis. Testar zoom do cliente e janelas reais; não alegar WCAG integral. GM, proprietário e observador devem receber somente ações e informações autorizadas; observador consulta sem mutar/rolar conforme baseline. Ocultação CSS não é segurança. Erros devem explicar o problema e conservar dados, não apresentar sucesso antes do commit.

Separar UI, motor Concept Core, Creator e Library. Inspetor recebe decomposição e fontes do motor; não recalcular em template. Não persistir derivados como segunda verdade; preservar IDs, dados e homebrew. Chat não é autoridade; validar ação, origem, alvos, revisão, permissões, custo e resultado. F3 exige idempotência, concorrência, recuperação de commit parcial, undo seguro e multiplayer; não presumir atomicidade entre documentos ou autenticação de sockets. Não expor segredos em payloads, chat, contadores ou inspetor. Criaturas compartilham componentes no baseline, retrato menor e identificação própria; ficha ideal específica de criatura, NPC, invocação, companheiro e Item não foi validada integralmente no estúdio. Não inventar novos tipos de Actor.

### O que já existia versus futuro

O DESIGN-SYSTEM.md histórico 0.1.2 documenta paleta base, layout híbrido, cabeçalho compacto, retrato clicável, barras, CA/toque, resistências, seis atributos, oito abas, rolagens F1-04, modos e rascunhos. Fontes então Georgia/Segoe UI, ícones Font Awesome nativos, não a arte final de vitral. Efeitos eram listagem; inventário básico; biografia texto simples; favoritos, condições automáticas, ataques, conjuração e inspetor completo eram extensões. Não afirmar que continuam assim na 0.2.0 sem diff. As especificações DESIGN-01–11 são alvo futuro, não evidência de instalação. Ver baseline integral no anexo técnico.

## 5. Continuação e qualidade com economia de contexto

Recomendação de retomada, não decisão nova: primeiro reconciliar os documentos com o repositório 0.2.0, sem alterar arquivos. Em seguida obter escolhas do DESIGN-12 e validar suas cinco referências; seguir 13–16. Paralelamente, somente se autorizado, F3 pode aproveitar componentes e contratos já estáveis de 03/04/05/07 (alvos, diálogo, resultados, PV, inspetor), sem exigir que toda arte final exista. F4 Creator depende de contratos de item/atividade/regra e pode reutilizar controles de inventário/habilidades; F5 progressão, perícias/Forçar, raça/classe e talentos dependem de conteúdo auditado; F6 magia, relógio, expiração, sintonização, segredos e inventário avançado; F7 enciclopédia/compêndios; F8 polimento e acessibilidade. Roadmap histórico anexado como referência de dependências, não autorização.

Evitar reconstruir ficha inteira antes de conhecer contratos F3–F6. Extrair componentes reutilizáveis (moldura, selo, barra, linha, contador, inspetor, lista/detalhes, diálogo, cartão chat, filtros, estado vazio, navegação), tokens CSS escopados e adaptadores de view-model. Arte em camadas independentes SVG/PNG/WebP, textos/números dinâmicos, não screenshots como interface. Validar primeiro protótipo isolado e fixtures explícitas; não instalar automaticamente. Preservar dados e funcionalidades aprovadas. Critérios de aceite: correspondência de composição e hierarquia às imagens principais, legibilidade em escala real, sem overflow/corte/duplicação, estados vazios/longos/negativos/excedentes, teclado/foco, permissões reais GM/owner/observer, ausência de vazamento, cálculos reproduzíveis, testes de regressão e persistência, validação no Foundry 14.371 e aceite de Lucas. Não confundir testes estáticos com multiplayer real.

Claude Pro: usar este resumo e checkpoint como contexto inicial; carregar apenas anexo DESIGN pertinente e arquivos de código diretamente afetados por ticket. Manter decisões permanentes em registro curto com IDs, links locais, status e critérios; histórico e imagens alternativas sob demanda. Reutilizar fixtures, screenshots de referência e testes visuais em larguras representativas; diffs pequenos e revisão por componente. Não repetir discussões aprovadas nem reprocessar livros inteiros; consultar páginas relevantes. Atualizar STATUS/CHANGELOG/DECISIONS quando trabalho real for autorizado e validado. Não reduzir recursos aprovados para poupar tokens. Limites de uso compartilhados não justificam atalhos de segurança ou regra.

## 6. DESIGN-12 — registro de propostas não aprovadas

Proposta C — Códice dos Presságios (lista agrupada + inspetor interno); alternativas A Registro das Condições (lista) e B Relicário das Aflições (galeria). Protótipos inline de composição, filtros, seleção, duração simulada, permissões simuladas, intensidades/acúmulos, token, inspetor e histórico foram apresentados, não são código exportado ou funcionalidade Foundry. As 24 recomendações do questionário, ainda pendentes de Lucas:

1. Códice dos Presságios; 2. agrupar por natureza (condições, benefícios, penalidades, outros); 3. verde benefícios, carmesim penalidades, âmbar condições, azul concentração, cinza neutros; 4. vitrais individuais reconhecíveis; 5. versão simplificada para token; 6. numeral romano + símbolo e marcas de intensidade; 7. ×N e expansão de aplicações; 8. fontes e estados de aplicação no inspetor; 9. ordem alfabética com alertas separados; 10. indicador compacto e texto de duração; 11. selo circular e descrição completa no inspetor; 12. carmesim discreto e ampulheta perto da expiração; 13. símbolos de duração condicional/permanente e encerramento; 14. seção contextual de concentração com atalhos autorizados; 15. painel interno e documento original; 16. consequências, valores, tipos e fontes autorizadas; 17. ativo/suprimido e demais estados fornecidos; 18. menu contextual por permissão/natureza; 19. visão GM diferenciada e somente informações autorizadas ao jogador; 20. atalho ao histórico; 21. busca nome/origem e filtros categoria/estado/duração; 22. resumo clicável no painel permanente; 23. lista/inspetor lado a lado adaptáveis; 24. vitral discreto, metal oxidado e recolhimento persistente.

Fontes consultadas R95 pp. 10, 36, 370–374, concentração cap. Magia e Professor (Conjuração Livre). Medo I–IV: Assustado, Abalado, Apavorado, Amedrontado; Exausto I–VI; Trauma I–III; Machucado/Ferido/Ferido Gravemente. Exaurido, Estressado, Frustrado acumulam por falha em Forçar; não confundir Exaurido, Exausto e Fatigado. Condições individuais levantadas: Paralisado, Atordoado, Enjoado, Zonzo, Sangrando, Petrificado, Agarrado, Cego, Surdo, Confuso, Desajeitado, Surpreso, Exaurido, Estressado, Frustrado, Enfraquecido, Caído, Fatigado, Indefeso/Inconsciente, Estupefato, Fascinado. Catálogo não exaustivo. Intensidade, acúmulo e fontes são conceitos distintos; não inferir regra de acumulação. Duração em rodadas/minutos/horas, até descanso, permanente, condicional, especial ou desconhecida autorizada. Não impor limite visual de uma concentração, há exceções. Efeito completamente oculto não aparece nem em contador; parcial somente conforme autorização. Efeitos derivados não removíveis arbitrariamente. Exemplos Benção/Escudo de Fogo e valores dos protótipos não auditados como regras. A redação de Trauma II sobre descanso parece repetir Trauma I: registrar para auditoria, não corrigir unilateralmente.

Próximas cinco referências previstas (não produzidas/validadas): ficha Códice dos Presságios; Vitrais das Aflições; Selos do Tempo/intensidades/acúmulos; inspetor/concentração; tokens/painel lateral/visão GM. Futuro DESIGN-12-EFEITOS.md e ZIP somente após aprovação. Não criar agora.

## 7. Inventário verificável de materiais a transferir

Os ZIPs abaixo foram encontrados e lidos nesta transferência. São arquivos reais, não links presumidos. Transferir os dez ZIPs integralmente ao Claude Code, preservando caminhos internos; não presumir acesso ao chat. Cada pacote contém LEIA-ME e especificação. PNGs são mockups/pranchas estáticas, SVGs estudos vetoriais (podem conter raster incorporado), recortes de inventário são referência, não assets finais. A aprovação é da composição indicada nos anexos, não de cada pixel ou estatística. Não há código de produção do estúdio comprovado nesses pacotes. As alternativas explicitamente nomeadas são secundárias/não padrão. Os hashes permitem verificar a cópia.


### `DND-Concept-Referencias-Visuais-DESIGN-01-02.zip`

SHA-256: `b23f246e1eae8a62571d5a3766fc86121cc60497a8f33d47cc1f8e6b2840a1f6`

- `LEIA-ME.md`
- `referencias/01-ficha-geral/a_highly_detailed_polished_fantasy_rpg_character.png`
- `referencias/02-cabecalho/a_detailed_high_quality_ui_design_comparison_imag.png`
- `referencias/02-cabecalho/cabeçalho_de_aldric_valen_no_códice_de_obsidiana.png`
- `referencias/02-cabecalho/selo_ancestral_de_aldric_valen.png`
- `referencias/02-cabecalho/a_highly_detailed_polished_ui_design_presentation.png`
- `referencias/02-cabecalho/a_highly_detailed_ornate_fantasy_ui_header_banner.png`
- `referencias/03-estilo-vitral/vitral_gótico_do_vale_e_fortaleza_crimson.png`
- `documentacao/DESIGN-01-DIRECAO-ARTISTICA.md`
- `documentacao/DESIGN-02-CABECALHO.md`


### `DND-Concept-Referencias-Visuais-DESIGN-03.zip`

SHA-256: `bac424d0b9704e6153aec5dc41b7f09efe44b84bd78fb830e51b99441e67f964`

- `LEIA-ME.md`
- `documentacao/DESIGN-03-PAINEL-LATERAL.md`
- `referencias/03-painel-lateral-aprovado.png`
- `integracao/DECISOES-MECANICAS-DESIGN-03.md`
- `integracao/INTEGRACAO-DOCUMENTAL.md`


### `DND-Concept-Referencias-Visuais-DESIGN-04.zip`

SHA-256: `1c119cd35eeaa7f4fa7ccf14cdf5141509edcec7aacf1ba61c04d2b2478bdb04`

- `LEIA-ME.md`
- `documentacao/DESIGN-04-ATRIBUTOS.md`
- `referencias/04-relicarios-sacros-aprovados.png`


### `DND-Concept-Referencias-Visuais-DESIGN-05.zip`

SHA-256: `ab7c41db593af1554e170db24b46a3ab19b9107fb2ab203ff0b96fa1b39af9ba`

- `LEIA-ME.md`
- `documentacao/DESIGN-05-NAVEGACAO.md`
- `referencias/05-marcadores-do-codice-aprovados.png`


### `DND-Concept-Referencias-Visuais-DESIGN-06.zip`

SHA-256: `cabffa2e8c9bb5b30ffad4502b0d2eb7ae831be2d11a9a67a31edb5927825109`

- `LEIA-ME.md`
- `documentacao/DESIGN-06-PERSONAGEM.md`
- `referencias/06-arquivo-da-catedral-aprovado.png`


### `DND-Concept-Referencias-Visuais-DESIGN-07.zip`

SHA-256: `e0267e16f2bd92823a299f1e7d15a6a7c8dc484ba80cb656f09f662cd7070bb2`

- `DESIGN-07-COMBATE.md`
- `LEIA-ME.md`
- `referencias/01-mesa-de-guerra.png`
- `referencias/02-configuracao-ataque.png`
- `referencias/02-configuracao-ataque.svg`
- `referencias/03-cartao-chat.png`
- `referencias/03-cartao-chat.svg`


### `DND-Concept-Referencias-Visuais-DESIGN-08.zip`

SHA-256: `f59aff35e6751925f62b1992eb709f98b213397fc8652d86f632b21199e38acc`

- `LEIA-ME.md`
- `DESIGN-08-PERICIAS.md`
- `referencias/01-arquivo-dos-saberes.png`
- `referencias/02-configuracao-pericia.png`
- `referencias/02-configuracao-pericia.svg`
- `referencias/03-cartao-forcar.png`
- `referencias/03-cartao-forcar.svg`


### `DND-Concept-Referencias-Visuais-DESIGN-09.zip`

SHA-256: `bd92fb799c6f712faceed287912b8fd5d7abb2b39ea6fded0ca7f5c7e8ad2a4b`

- `01-acervo-do-viajante.png`
- `02-efigie-recorte.png`
- `03-detalhes-item.png`
- `03-detalhes-item.svg`
- `04-prancha-objetos.png`
- `04-prancha-objetos.svg`
- `DESIGN-09-INVENTARIO.md`
- `LEIA-ME.md`
- `assets-referencia/anel.png`
- `assets-referencia/armadura.png`
- `assets-referencia/cobre.png`
- `assets-referencia/corda.png`
- `assets-referencia/escudo.png`
- `assets-referencia/espada.png`
- `assets-referencia/lingote.png`
- `assets-referencia/ouro.png`
- `assets-referencia/pergaminho.png`
- `assets-referencia/platina.png`
- `assets-referencia/pocao.png`
- `assets-referencia/prata.png`


### `DND-Concept-Referencias-Visuais-DESIGN-10.zip`

SHA-256: `58ffe5fc528d834163d2a4848e1201d4eb298b37664247e72492e2a6b4af8e60`

- `01-codice-dos-legados.png`
- `alternativas/01-expansao-individual.png`
- `alternativas/03-composicao-alternativa.png`
- `DESIGN-10-HABILIDADES.md`
- `02-detalhes-habilidade.png`
- `02-detalhes-habilidade.svg`
- `03-recursos-estados.png`
- `03-recursos-estados.svg`
- `04-familias-vitrais.png`
- `04-familias-vitrais.svg`
- `LEIA-ME.md`


### `DND-Concept-Referencias-Visuais-DESIGN-11.zip`

SHA-256: `25c471a8a87ffd62325fb43f22b319468cd85087065026e2809465d9bf2de3ed`

- `LEIA-ME.md`
- `DESIGN-11-MAGIAS.md`
- `01-grimorio-compacto.png`
- `alternativas/02-grimorio-selos-ampliados.png`
- `02-tradicoes.png`
- `02-tradicoes.svg`
- `03-circulos-preparacao.png`
- `03-circulos-preparacao.svg`
- `04-configuracao-conjuracao.png`
- `04-configuracao-conjuracao.svg`
- `05-chat-miniaturas.png`
- `05-chat-miniaturas.svg`


### Outros materiais recuperados

Arquivos de imagem soltos abaixo estavam disponíveis nesta sessão. Nomes genéricos não identificam aprovação; usar os ZIPs como referência canônica. Capturas PF2e/5e e ficha inicial foram referências ergonômicas, não assets. A correspondência exata de cada imagem solta com ordem de geração não foi verificada visualmente nesta transferência. Transferir separadamente somente se precisar do histórico; protótipos inline e alternativas não empacotadas podem exigir exportação manual do chat.


- `Screen Shot 2026-12-15 at 09.33.38.webp`
- `a_cinematic_high_detail_matte_painting_style_fant.png`
- `a_cinematic_highly_detailed_digital_landscape_con.png`
- `a_detailed_dark_ornate_fantasy_rpg_ui_mockup_in_po.png`
- `a_detailed_high_quality_ui_design_comparison_imag.png`
- `a_detailed_high_resolution_dark_fantasy_rpg_charac.png`
- `a_detailed_high_resolution_fantasy_rpg_character.png`
- `a_detailed_high_resolution_ui_panel_mockup_in_a_d.png`
- `a_detailed_highly_ornate_dark_fantasy_rpg_charact.png`
- `a_detailed_ornate_dark_fantasy_rpg_character_shee.png`
- `a_detailed_ornate_high_resolution_ui_screenshot.png`
- `a_highly_detailed_dark_fantasy_ui_graphic_a_wide.png`
- `a_highly_detailed_fantasy_rpg_character_sheet_inve.png`
- `a_highly_detailed_front_facing_ui_screenshot.png`
- `a_highly_detailed_ornate_dark_fantasy_rpg_charact.png`
- `a_highly_detailed_ornate_dark_fantasy_rpg_sheet_u.png`
- `a_highly_detailed_ornate_dark_fantasy_rpg_ui_scre.png`
- `a_highly_detailed_ornate_fantasy_ui_header_banner.png`
- `a_highly_detailed_ornate_gothic_fantasy_rpg_chara.png`
- `a_highly_detailed_ornate_stained_glass_and_parchm.png`
- `a_highly_detailed_ornate_ui_design_presentation_f.png`
- `a_highly_detailed_ornate_ui_header_banner_for_a.png`
- `a_highly_detailed_polished_fantasy_rpg_character.png`
- `a_highly_detailed_polished_ui_design_presentation.png`
- `a_highly_detailed_ui_mockup_of_a_tabletop_rpg_char.png`
- `a_highly_detailed_ui_screenshot_illustration_fant.png`
- `a_richly_detailed_high_fidelity_ui_mockup_dark_m.png`
- `a_wide_cinematic_fantasy_landscape_digital_painti.png`
- `a_wide_cinematic_sepia_and_bronze_engraved_illus.png`
- `cabeçalho_de_aldric_valen_no_códice_de_obsidiana.png`
- `fortaleza_carmesim_ao_pôr_do_sol.png`
- `fortaleza_gótica_ao_pôr_do_sol.png`
- `image.webp`
- `imagegen.png`
- `selo_ancestral_de_aldric_valen.png`
- `vitral_gótico_do_vale_e_fortaleza_crimson.png`
- `última_fortaleza_em_tapeçaria_medieval.png`


Documentos de projeto a transferir separadamente: `PROJECT.md`, `AGENTS.md`, `ARCHITECTURE.md`, `DATA-SCHEMA.md`, `RULE-ELEMENTS.md`, `RULEBOOK.md`, `DECISIONS.md`, `ROADMAP.md`, `STATUS.md`, `CHANGELOG.md`, `DESIGN-SYSTEM.md`, `AI-WORKFLOW.md`, `RULES-AUDIT-F1.md`, `F1-ARCHITECTURE-REVIEW.md`, `F1-R-FIX-VALIDATION.md`, `Texto colado.txt` (instruções originais do estúdio), Livro do Jogador R95, Itens Mágicos R09, quatro livros de Magias R23. Usar versões atuais do repositório quando divergirem. Não redistribuir livros privados publicamente.

## 8. Especificações permanentes integrais (anexos textuais)

Os onze textos a seguir são cópias dos arquivos existentes, sem reescrita de decisões. Cada seção mantém a revisão original e distingue propostas. Referências relativas apontam para os ZIPs inventariados.



---

## Anexo — `DESIGN-01-DIRECAO-ARTISTICA.md`

# D&D Concept — Ficha de personagem
## DESIGN-01 — Direção artística: Códice de Obsidiana

| Metadado | Valor |
|---|---|
| Data | 15/12/2026 |
| Revisão desta especificação | 1.0 |
| Referência visual | Códice de Obsidiana v0.2 |
| Sistema | `dnd-concept` |
| Plataforma-alvo | Foundry VTT 14.371, conforme informado pelo responsável |
| Idioma | Português brasileiro |
| Fase visual | F1-R — revisão e refinamento das fichas |
| Versão visual pretendida | 0.1.1, conforme checkpoint informado ao estúdio |
| Estado | Direção artística escolhida; detalhamento dos componentes pendente |
| Responsável pela aprovação | Lucas |
| Implementação | Não autorizada por este documento |

> Este documento registra a primeira etapa do estúdio. Não é uma especificação integral de produção: medidas, comportamentos e assets ainda serão detalhados. O mockup v0.2 foi recebido positivamente como referência, não como validação de cada campo, regra ou componente.

## 1. Objetivo

Criar uma ficha premium de RPG, funcional durante sessões, com identidade original de fantasia medieval sombria, alta legibilidade, densidade adequada e interação consistente. Usar o Foundry como plataforma nativa, respeitando a arquitetura existente e o motor próprio do Concept.

## 2. Fontes e hierarquia de autoridade

- Instruções do estúdio de design (arquivo `Texto colado.txt` no Projeto), especialmente seções 3–7, 9–15.
- `PROJECT.md`: requisitos de produto e acessibilidade.
- `ARCHITECTURE.md`: separação do motor, adaptadores e interface; a UI consome dados e não recalcula regras.
- `DATA-SCHEMA.md`: distinção entre dados base, derivados, estado persistido e recursos.
- Livro do Jogador R95, pp. 5–15 (atributos, saúde, Estamina, CA, BBA, tamanho, resistências e nível); p. 36 (Forçar) para etapa posterior.
- Livro dos Itens Mágicos R09, pp. 3–5 impressas (sintonização, espaços corporais, bônus tipificados) para etapas posteriores.
- As referências PF2e e D&D 5e são de UX, não fontes de mecânicas ou de assets a copiar.

A cópia local do repositório é a fonte de verdade técnica. As regras vêm dos livros e decisões validadas. Se uma imagem divergir das regras, da arquitetura ou de uma especificação aprovada posterior, a imagem não prevalece.

## 3. Processo criativo e decisões

| ID | Estado | Decisão / justificativa |
|---|---|---|
| VIS-001 | Aprovado como direção | Fantasia medieval sombria; obsidiana, couro, bronze, ouro envelhecido; títulos serifados e ornamentação discreta. |
| VIS-002 | Aprovado como base | Estrutura híbrida: painel permanente esquerdo inspirado na eficiência do PF2e, cabeçalho ilustrado, retrato e brasões inspirados nas soluções de apresentação do 5e; navegação vertical à direita. |
| VIS-003 | Escolhido como referência | Códice de Obsidiana v0.2: cores escuras do primeiro estudo e organização mais clara do segundo. |
| VIS-004 | Aprovado em princípio | Ilustração de cabeçalho vinculada à classe, em lugar de temas genéricos como escolha principal. |
| VIS-005 | Aprovado como diretriz | Modo de jogo separado do modo de edição; preservar alteração dos recursos atuais em jogo. |
| VIS-006 | Aprovado | Criar um Markdown detalhado por etapa finalizada; encaminhar ao Codex especificações, mockups definitivos e assets independentes. |
| VIS-007 | Proposto | Resolver imagens por referência/ID estável da classe, com fallback padrão e suporte futuro a classes personalizadas. |
| VIS-008 | Proposto | Manter uma única navegação direita; sem duplicar abas no topo. A composição híbrida é a base, dimensões finais pendentes. |

### Estudos considerados

1. **Códice de Obsidiana, estudo escuro:** preferido pela paleta, texturas e atmosfera.
2. **Códice de Obsidiana, estudo com pergaminho:** preferido pela organização e clareza estrutural, não pela cor do painel central.
3. **Códice de Obsidiana v0.2:** síntese escolhida como base visual. Mantém superfícies escuras e separação organizada das regiões; uma única navegação lateral direita.

O Relicário de Ferro foi mencionado como alternativa conceitual, mas não foi produzido nem escolhido. Não é requisito criar esse estudo.

## 4. Referência visual e arquivos

| Arquivo sugerido no pacote | Arquivo de origem nesta conversa | Estado |
|---|---|---|
| `mockups/character/01-obsidiana-escuro.png` | `a_detailed_high_resolution_fantasy_rpg_character.png` | Histórico; referência de cores |
| `mockups/character/02-obsidiana-pergaminho.png` | `a_highly_detailed_front_facing_ui_screenshot.png` | Histórico; referência de organização |
| `mockups/character/03-obsidiana-v0.2.png` | `a_highly_detailed_polished_fantasy_rpg_character.png` | Referência visual escolhida; não final |

Os caminhos do pacote são propostos, não existentes no repositório. As imagens devem ser fornecidas ao Codex separadamente. Não usar a captura inteira como fundo da interface nem extrair dela textos e números fixos.

## 5. Linguagem gráfica

- **Atmosfera:** fantasia medieval sombria, vulnerabilidade e sobrevivência; evitar aparência de formulário administrativo ou interface genérica.
- **Materiais:** couro escuro de granulação sutil, metal envelhecido, molduras de bronze e ouro discreto.
- **Ornamentação:** concentrar em moldura, retrato, cabeçalho, brasões, medalhão e divisórias significativas. Áreas de leitura e listas devem ser mais limpas.
- **Hierarquia:** nome e nível como identidade; PV, Estamina e defesas como informação operacional; modificadores de atributos em destaque sobre os valores efetivos; conteúdo secundário discreto.
- **Contraste:** texto legível sobre superfícies escuras; não depender apenas de cor para transmitir estados. Evitar texturas fortes atrás de números e textos.

### Paleta inicial aprovada (tokens semânticos propostos)

| Token sugerido | Hex | Finalidade |
|---|---|---|
| `color-bg-obsidian` | `#171614` | Fundo principal |
| `color-surface-leather` | `#29231C` | Painéis e superfícies |
| `color-border-bronze` | `#716047` | Molduras e divisórias |
| `color-accent-gold` | `#D5B681` | Destaques e títulos |
| `color-text-parchment` | `#E9DDC6` | Texto claro (não fundo claro obrigatório) |
| `color-resource-hp` | `#B95149` | Vitalidade |
| `color-resource-stamina` | `#BC9A45` | Estamina |
| `color-resource-magic` | `#7297B7` | Recursos mágicos |
| `color-effect-beneficial` | `#668D73` | Benefícios |

Códigos são base da identidade, não garantia de contraste de todas as combinações. Tokens complementares para foco, hover, seleção, erros, texto secundário, penalidades e desabilitação serão validados na consolidação. Evitar usar as cores de preenchimento de recursos como texto pequeno sem verificar contraste.

### Tipografia — candidatas, não decisão final

- Cinzel: títulos cerimoniais.
- Cormorant Garamond: nomes de personagens.
- Source Sans 3: informações, controles, listas e descrições.
- Números tabulares quando disponíveis, para evitar deslocamentos ao atualizar recursos.
- Pesos, tamanhos, fontes finais e licenças precisam de validação; não há fontes distribuídas neste documento.

## 6. Composição global

```text
+------------------------------------------------------------------+
| Controles da janela Foundry / identificação do sistema           |
+----------------------+-------------------------------------------+
| Retrato permanente   | Cabeçalho ilustrado por classe + nome       |
|                      | Raça / classe          Nível / Editar       |
|                      +-----------------------------------+-------+
| PV / PV temporários  | FOR DES CON INT SAB CAR           | Abas  |
| Estamina             +-----------------------------------+       |
| CA / CA de toque     | Conteúdo da aba selecionada        |       |
| Fort / Ref / Vont    |                                    |       |
| BBA / Inic / Desl/DV |                                    |       |
| Condições / defesas  |                                    |       |
| Recursos / favoritos |                                    |       |
+----------------------+------------------------------------+-------+
```

- Painel esquerdo mantém estatísticas essenciais acessíveis entre abas; se a janela for baixa, planejar acesso por rolagem/compactação sem ocultar informações críticas silenciosamente.
- Área central muda conforme a aba. Os seis atributos ficam acima do conteúdo, com comportamento em modo compacto a definir.
- Navegação única à direita: Personagem, Combate, Perícias, Inventário, Habilidades, Magias, Efeitos e Biografia.
- Elementos da imagem (como nome, ilustração, retrato, estatísticas, estado e itens) são dinâmicos, não fixos.

### Dimensões iniciais de estudo (não aprovadas para produção)

| Região | Faixa proposta |
|---|---|
| Janela de referência | ~880 × 800 px |
| Janela compacta | ~680 × 640 px |
| Cabeçalho | 90–115 px de altura |
| Painel esquerdo | 210–240 px de largura |
| Navegação direita | 44–52 px de largura (ícones; rótulos poderão expandir) |
| Área central | Flexível |

O mockup não usa necessariamente essas medidas. Elas devem ser testadas com conteúdo real, nomes longos e múltiplas janelas. Não reduzir tipografia a ponto de comprometer leitura para encaixar todos os elementos.

## 7. Cabeçalhos por classe

**Diretriz aprovada:** a classe determina a identidade ilustrada do cabeçalho; o resto da interface permanece consistente. Não associar automaticamente a tradições ou categorias genéricas em substituição às classes reais.

### Comportamento proposto para detalhamento em DESIGN-02

- Personagem sem classe ou sem arte disponível: imagem padrão do Concept, sem erro visual.
- Classe com arte disponível: selecionar imagem pela referência estável da classe, não pelo texto traduzido ou nome editável; resolver através de configuração de apresentação.
- Alteração de classe: refletir a imagem correspondente sem alterar dados de jogo.
- Classe personalizada: permitir associar imagem própria futuramente pelo Creator, respeitando os mecanismos de conteúdo e permissões.
- Imagem panorâmica, sem texto gravado, com zona segura para nome, nível e controles. Escurecimento localizado por CSS, posição focal e recorte responsivo a testar.
- A ilustração não altera bônus, atributos, recursos ou quaisquer regras.

### Estudos de ambientação (propostos, não artes aprovadas)

| Classe | Direção sugerida |
|---|---|
| Guerreiro | Fortaleza, estandartes, campo de batalha |
| Mago | Biblioteca arcana, grimórios, runas |
| Clérigo | Templo, altares, luz divina |
| Ladino | Vielas e telhados noturnos |
| Druida | Floresta ancestral |
| Bruxo | Santuário oculto e forças sobrenaturais |

O Livro do Jogador R95 lista diversas outras classes; o escopo artístico completo será levantado na etapa de assets. Não presumir que apenas essas seis classes existam. Não inferir mecânicas a partir de temas.

**Pendências:** comportamento em caso de multiclasses, se aplicável segundo as regras e modelo; substituição manual pelo jogador; catálogo completo; tamanhos e posição focal; permissões; arte padrão. Nenhuma imagem de classe definitiva foi produzida nesta etapa.

## 8. Requisitos de interação e fidelidade às regras

- Modo de jogo: mostrar valores efetivos, permitir rolagens quando suportadas, registrar recursos atuais e acessar ações, itens e efeitos disponíveis.
- Modo de edição: dados base e configurações estruturais; não editar diretamente valores derivados salvo mecanismo existente e autorizado.
- PV: valores atuais e máximos, PV temporários separados, suportar exibição de negativos; limiares de saúde de 50%, 30% e 10% (Jogador R95 pp. 10–11). PV temporários têm fontes distintas conforme regra; não tratar resumo agregado como modelo completo.
- Estamina: importância equivalente aos PV, valor atual/máximo e indicador de limiar de 50%; zero tem consequência própria (R95 pp. 12–13). A interface deve apresentar o estado fornecido pelo motor quando a funcionalidade existir.
- CA normal e CA de toque devem ser distintos (R95 pp. 11, 14); Fortitude, Reflexo e Vontade são testes de resistência (p. 15), não resistências a tipos de dano.
- Dados de Vida e nível são informações independentes na apresentação. Não presumir relação fixa.
- BBA não é bônus de proficiência importado de outro sistema.
- Atributos: valor efetivo e modificador; proposta de rolagem pelo modificador e consulta de composição pelo valor (inspector futuro).
- Condições, imunidades, resistências, recursos personalizados e favoritos: presença visual planejada; funcionalidade depende do motor e dos modelos existentes.
- Tooltips, foco de teclado, estados vazios, contrastes e rótulos acessíveis devem ser especificados por componente.
- Nenhuma ação automatizada deve ser simulada como disponível na produção quando não houver suporte. Sinalizar limitações ou deixar o controle indisponível de modo compreensível.

### Correções necessárias em relação aos mockups

- Os exemplos numéricos de Aldric Valen são dados de demonstração, não uma ficha auditada.
- No mockup v0.2, a barra de PV mostra 17/40 (42,5%), estado compatível com Machucado no exemplo, mas as marcações de 10%, 30% e 50% estão desenhadas em posições incorretas. Na implementação, devem corresponder às frações reais da largura da barra, sem fixar posição pela imagem.
- A barra de Estamina também deve posicionar a marca de 50% no centro real e representar 8/20 como 40%. Não extrair a arte da barra preenchida como valor fixo.
- Os estados/penalidades e valores defensivos devem vir do motor; não inferir fórmulas da imagem. Verificar o estado vazio de condições diante de recursos reduzidos antes do aceite.
- Não importar Inspiração, Pontos de Heroísmo, idiomas de cenário externo, pés como unidade padrão ou habilidades/recursos fictícios presentes nos estudos anteriores. Favoritos mostrados são apenas exemplos de interface.
- Remover redundância visual de nível, quando o detalhamento do cabeçalho for aprovado; não duplicar abas ou favoritos sem propósito.

## 9. Assets e estratégia de entrega

A produção definitiva será feita após o detalhamento visual, evitando retrabalho. Registrar desde já os componentes necessários. Todos os nomes abaixo são sugestões e não representam arquivos existentes.

| Categoria | Formato preferencial | Exemplos de caminho relativo |
|---|---|---|
| Ilustrações | WebP | `assets/backgrounds/classes/warrior.webp`, `assets/backgrounds/default.webp` |
| Texturas | WebP, repetível quando pertinente | `assets/textures/leather-dark.webp` |
| Molduras e cantos | SVG ou WebP com alfa | `assets/frames/portrait-frame.svg` |
| Brasões e escudos | SVG ou WebP com alfa | `assets/shields/attribute-base.svg`, `assets/shields/armor-class.svg` |
| Medalhões | SVG ou WebP com alfa | `assets/medallions/level.svg` |
| Ícones | SVG | `assets/icons/attributes/`, `assets/icons/navigation/` |
| Barras, botões e estados | CSS, ícones e ornamentos independentes | Especificação de tokens e componentes |
| Tipografia | WOFF2, se licenciada e necessária | Manifesto de fontes/licenças; sem fontes anexadas nesta etapa |

Cada asset final terá ID, nome de arquivo, versão, finalidade, dimensões/`viewBox`, proporção, transparência, zona segura, regras de recorte/escala, estado, origem/licença e mockup que o valida. Não gravar textos traduzíveis ou valores numéricos em imagens. Não copiar artes, logotipos ou recursos proprietários de sistemas de referência. Validar direitos antes de distribuir.

## 10. Orientações para o Codex

- Este documento é referência de direção artística, não ordem para implementar ou iniciar F2.
- Ler `AGENTS.md`, `STATUS.md` atualizado do repositório e especificações de componentes aprovadas antes de modificar arquivos.
- Inspecionar código real, templates, estilos, localização e modelos existentes. Não presumir caminhos de produção a partir deste pacote visual.
- Preservar contratos de dados, persistência, permissões e automações existentes; separar view models, templates e CSS dos cálculos. Não adicionar campos persistentes apenas para reproduzir aparência sem avaliação técnica.
- Preferir componentes e tokens reutilizáveis; escopar estilos ao sistema; não alterar estilos globais do Foundry ou de outros sistemas.
- Usar APIs públicas compatíveis com a versão instalada e validar com testes no ambiente local.
- Entregar em tickets pequenos com diff, arquivos alterados, resultados de testes, limitações e atualização do STATUS/CHANGELOG técnico quando houver implementação autorizada.
- Não implementar regras futuras apenas porque aparecem na proposta visual. Não substituir interface funcional por imagem estática.

## 11. Critérios de aceite

### Da etapa de direção artística

- [x] Referências PF2e, D&D 5e e ficha atual analisadas.
- [x] Paleta e atmosfera iniciais registradas.
- [x] Síntese escura/organizada escolhida como referência v0.2.
- [x] Diretriz de cabeçalho por classe definida.
- [x] Fluxo de documentação e entrega por etapa registrado.

### Da futura implementação (dependentes das etapas específicas)

- [ ] Componentes e mockups detalhados aprovados explicitamente por Lucas.
- [ ] Aparência consistente com a referência visual escolhida e especificações posteriores.
- [ ] Cabeçalho resolve classe e fallback conforme política aprovada, com nomes legíveis.
- [ ] Recursos e estatísticas continuam corretos, editáveis/roláveis conforme suporte já existente.
- [ ] Navegação única, estados, foco, teclado e responsividade validados.
- [ ] Assets independentes, licenciados e adequados à escala; textos e números permanecem dinâmicos.
- [ ] Comparação visual com capturas no Foundry e testes de persistência e regressão realizados.

Nenhum dos critérios de implementação foi testado ou certificado neste documento.

## 12. Continuidade e pendências

- `STATUS.md` anexado ao Projeto ainda informa Fase 0 em 14/12/2026. O briefing do estúdio informa F1-R, versão instalada 0.1.0, F1-01 validada e F1-02/03/04 implementadas aguardando aceite. O segundo é adotado somente como contexto visual mais recente informado; o código e o STATUS técnico local não foram verificados. Não sobrescrever a documentação técnica com esse checkpoint.
- Próxima etapa: **DESIGN-02 — Cabeçalho e identidade**, incluindo retrato, moldura, ilustração por classe, zona de segurança, nome, raça/classe, nível, brasão pessoal, edição e controles de janela. Produzir alternativas, revisar, aprovar e documentar.
- Depois: DESIGN-03 painel permanente; DESIGN-04 atributos; DESIGN-05 navegação; DESIGN-06 Personagem; DESIGN-07 Combate; DESIGN-08 Perícias; DESIGN-09 Inventário; DESIGN-10 Habilidades; DESIGN-11 Magias; DESIGN-12 Efeitos; DESIGN-13 Biografia; DESIGN-14 edição e responsividade; DESIGN-15 consolidação do Design System e assets; DESIGN-16 protótipo e entrega.
- As etapas posteriores podem alterar propostas preliminares mediante aprovação explícita e registro de revisão. Não declarar conclusão técnica com base em aprovação artística.

## 13. Padrão documental para as próximas etapas

Gerar um `DESIGN-NN-NOME.md` após o aceite de cada etapa, contendo: identificação e versão; objetivo; fontes consultadas; decisões aprovadas/propostas/pendentes; histórico conciso de alternativas; arquivos visuais de referência e seus papéis; composição e dimensões; tokens e tipografia; componentes e dados exibidos; interações e estados; regras e limites de suporte; responsividade e acessibilidade; inventário de assets; orientações ao Codex; critérios de aceite visual e técnico; dependências, riscos e próximo passo. Registrar medidas como propostas até a validação. Se houver mudança posterior, versionar e apontar a decisão substituída.

A entrega consolidada deverá incluir índice, Design System, tokens, especificações por etapa, mockups finais, assets e suas licenças, instruções de implementação e critérios de aceite. O documento aprovado mais recente de cada componente prevalece sobre estudos anteriores.



---

## Anexo — `DESIGN-02-CABECALHO.md`

# D&D Concept — DESIGN-02 — Cabeçalho e identidade

## 0. Identificação e autoridade

| Campo | Valor |
|---|---|
| Revisão | 1.0 |
| Data | 15/12/2026 |
| Sistema | `dnd-concept` |
| Plataforma-alvo | Foundry VTT 14.371, informado por Lucas |
| Idioma | PT-BR |
| Direção artística | Códice de Obsidiana |
| Etapa visual | DESIGN-02 — encerrada quanto às decisões de direção e composição; produção gráfica e validação técnica pendentes |
| Próxima etapa | DESIGN-03 — Painel lateral permanente |
| Autorização de implementação | Não concedida por este documento |

Este arquivo consolida as escolhas de Lucas nesta conversa e substitui as propostas incompatíveis do `DESIGN-01-DIRECAO-ARTISTICA.md` referentes ao cabeçalho. Não substitui regras do RPG, contratos técnicos ou a fonte de verdade do repositório local. Uma decisão artística aprovada não equivale a um asset aprovado para produção nem a uma implementação validada. Quando houver divergência entre imagem e texto deste documento, prevalece a especificação textual aprovada; em matéria mecânica prevalecem os livros e decisões de regras validadas.

## 1. Objetivos

- Exibir imediatamente a identidade do personagem e seu nível, com retrato individual e arte associada à função de jogo.
- Integrar o cabeçalho à estrutura Heráldica, sem prejudicar o painel permanente nem a área de conteúdo.
- Definir uma linguagem artística original, coerente com a decadência social, a vulnerabilidade e a melancolia do Concept.
- Permitir reutilização de recursos gráficos entre classes; preservar a personalização do jogador sem exigir arte nova por classe.
- Separar imagens, ornamentos, textos, controles e valores dinâmicos, para reprodução fiel pelo Codex.

## 2. Referências consultadas e limites

- `DESIGN-01-DIRECAO-ARTISTICA.md`: direção base, composição híbrida, paleta funcional e processo de documentação.
- `AGENTS.md`, `ARCHITECTURE.md`, `DATA-SCHEMA.md`, `STATUS.md`: arquitetura, autorização, separação UI/motor, dados e continuidade. Contratos de dados anexados são desenho v0, não API congelada. O STATUS anexado ainda contém a fase 0; o estúdio utiliza o checkpoint visual F1-R informado na conversa, sem inferir o estado real do código.
- Livro do Jogador R95: prefácio (vulnerabilidade, sobrevivência e escassez), cap. IV p. 83 (42 classes-base), p. 15 (nível 1–20 conforme regra do livro); pp. 84–85 Alquimista, 95–96 Artífice, 107–110 Bardo, 129–130 Cozinheiro, 153–156 Guardião e Guerreiro, 162–164 Invocador, 169–170 Ladino, 179–180 Mago, 183–184 Mediador, 209–210 Odalisca, 219 Oráculo, 239–240 Patrulheiro, 245–246 Professor, 255–256 Sacerdote, 261–262 Senhor da Guerra, 265–266 Xamã. Páginas usadas na revisão direcionada das funções, não auditoria completa de todas as classes.
- As referências de PF2e e D&D 5e são de ergonomia e apresentação; não importar regras, dados ou arte desses sistemas.

## 3. Histórico criativo e decisões

| ID | Estado | Decisão |
|---|---|---|
| H-001 | Aprovada | Composição Heráldica (A): retrato independente na coluna esquerda, cabeçalho panorâmico à direita do retrato. A Panorâmica (B), com retrato menor integrado, não é o padrão. |
| H-002 | Aprovada | Moldura Nobre (A): bronze envelhecido, linhas finas, filigranas nos cantos; mesma linguagem para todas as classes. Marcial e Sóbria não foram escolhidas. |
| H-003 | Aprovada | Retrato é a imagem fornecida pelo jogador, em seu estilo original. Não aplicar filtro de vitral, pintura, alteração de cores ou estilização automática. |
| H-004 | Adiada | Brasão pessoal reinterpretado como brasão regional. Adiar até definição do mapa e das regiões. Não exibir brasão regional nem reservar lacuna visível. |
| H-005 | Aprovada | Medalhão C — Selo Ancestral, circular com pontas ornamentais, diferenciado dos escudos de atributos e CA. |
| H-006 | Aprovada | Tipografia A — Nobreza Clássica: Cinzel, Cormorant Garamond, Source Sans 3. |
| H-007 | Aprovada | Vitral gótico de igreja como linguagem artística dos fundos e inspiração ornamental da ficha. Não revestir todas as áreas funcionais com vitral. |
| H-008 | Aprovada | Fundo por família funcional, não por classe individual. Oito famílias e uma Universal. Substitui VIS-004/VIS-007 e seção 7 do DESIGN-01 onde implicavam um asset por classe. |
| H-009 | Aprovada | Arte religiosa, melancólica, decadente e sombria; nada épico ou brilhante demais. Mundo em decadência social. Aplica-se também às futuras etapas de arte da ficha. |
| H-010 | Escolhida como tema | A Última Fortaleza, em vitral gótico. Sua aplicação à família Proteção é proposta coerente com a classificação aprovada; imagem final deverá ser refeita/validada sob H-009. Não classificar automaticamente o Guerreiro como tanque só pelo mockup. |
| H-011 | Proposta | Classe oferece função visual padrão e alternativas quando pertinente; escolha do personagem, fallback Universal e futura configuração no Creator. Política exata de permissões, multiclasse, defaults e persistência depende do código e de validação posterior. |
| H-012 | Diretriz de composição | Nível exibido apenas no medalhão dentro da identidade; botão Editar separado; sem escudo central ornamental extra. A UI do Foundry preserva seus controles reais. |

### Alternativas descartadas ou históricas

- Realismo cinematográfico, pintura a óleo, fantasia pictórica, gravura medieval, tapeçaria, barroco e manuscrito iluminado foram explorados. O vitral foi escolhido como estilo da arte, não como filtro de retrato.
- Coroa de Louros, Escudo de Ascensão e Insígnia Imperial foram alternativas de medalhão; Selo Ancestral prevalece.
- Crônicas Medievais e Legado Imperial foram alternativas tipográficas; Nobreza Clássica prevalece.
- Vitrais de alta luminosidade das rodadas anteriores não são referência final de cor, material ou iluminação.

## 4. Direção artística — vertente provisoriamente chamada Vitrais da Decadência

A arte deve sugerir uma sociedade em declínio, cuja religião, arquitetura e objetos preservam vestígios de grandeza perdida. A sensação é de beleza melancólica, não de vitória heroica. Referências conceituais: igrejas antigas, vitrais góticos, monumentos funerários, relicários, devoção, ruínas e mortalidade. Não introduzir deuses, regiões, emblemas ou eventos canônicos inexistentes; cenas simbólicas são permitidas.

**Obrigatório:** vidro envelhecido, linhas de chumbo escuras, sombras, brilho contido, cores moderadas/dessaturadas, luz difusa ou tênue, superfícies antigas, legibilidade. Ornamentos devem parecer metal envelhecido, não metal polido. A intensidade do brilho e a saturação não podem competir com os números e textos da ficha.

**Evitar:** heroísmo triunfante, explosões mágicas luminosas, neon, excesso de dourado especular, palácios idealizados, cores elétricas, ruído na zona de leitura, excesso de arabescos e símbolos religiosos que impliquem lore não aprovado. Não usar um filtro que modifique o retrato escolhido pelo jogador. Não usar imagens religiosas reais como declaração de cânone do cenário.

### Paleta

A base funcional do DESIGN-01 continua em vigor: obsidiana `#171614`, couro `#29231C`, bronze `#716047`, destaque `#D5B681`, texto `#E9DDC6`, secundário sugerido `#B8AA92`, PV `#B95149`, Estamina `#BC9A45`. Não reduzir contraste de dados funcionais para acompanhar o tom sombrio das artes.

Paleta de estudo para arte (proposta, não tokens congelados): ouro envelhecido `#B39A68`, carmesim seco `#682F30`, azul de chumbo `#344352`, verde musgo `#465547`, violeta fúnebre `#44384F`, âmbar apagado `#97723F`. A paleta de cada família pode variar em matiz mantendo luminosidade e saturação controladas. Usar sinais semânticos de estado independentes das cores da arte.

## 5. Famílias funcionais

As famílias são metadados exclusivamente cosméticos. Não são papéis obrigatórios do RPG, não concedem bônus, não limitam habilidades, não interferem no balanceamento e não substituem as regras de classe. As oito categorias mais Universal foram aprovadas; títulos, cenas, defaults de classes e associações individuais ainda precisam de validação.

| ID proposto | Rótulo PT-BR | Tema/título provisório | Motivo visual sugerido | Asset previsto |
|---|---|---|---|---|
| `offense` | Ofensiva (DPS) | O Preço da Guerra | Armas abandonadas, estandartes rasgados, desolação | `header-offense.webp` |
| `defense` | Proteção (Tanque) | A Última Fortaleza | Cidadela desgastada, muralhas, névoa | `header-defense.webp` |
| `healing` | Restauração | A Última Prece | Cálice, mãos em oração, luz tênue | `header-healing.webp` |
| `support` | Suporte tático | O Último Estandarte | Figuras cansadas unidas sob bandeira deteriorada | `header-support.webp` |
| `control` | Controle | As Correntes do Destino | Correntes, ampulheta, labirinto, destino | `header-control.webp` |
| `exploration` | Exploração e perícias | Os Caminhos Esquecidos | Estradas, ruínas, florestas, bússola | `header-exploration.webp` |
| `crafting` | Criação e preparação | As Cinzas da Forja | Oficina antiga, ferramentas, brasas apagadas | `header-crafting.webp` |
| `influence` | Influência social | O Trono Vazio | Trono vazio, coroa caída, poder decadente | `header-influence.webp` |
| `universal` | Universal | A Rosácea do Silêncio | Rosácea gótica envelhecida e vidro escuro | `header-universal.webp` |

### Justificativa da classificação (Livro do Jogador R95)

- Ofensiva: Guerreiro (p. 156) possui surto de ataque e talentos de combate; não inferir que é exclusivamente ofensivo.
- Proteção: Guardião (pp. 153–154) possui proteção direta de aliados, escudo e benefícios defensivos.
- Restauração: Sacerdote (p. 256) possui Conversão Espontânea e Canalizar Fé; Alquimista possui poções de cura (p. 85).
- Suporte tático: Senhor da Guerra (pp. 261–262) possui estandartes e táticas que beneficiam aliados, inclusive concessão de ações; Odalisca (pp. 209–210) usa danças e benefícios.
- Controle: Mediador (pp. 183–184) interfere na mente, prejudica inimigos e também fortalece aliados; Professor (p. 246) pode interferir na conjuração.
- Exploração e perícias: Ladino (pp. 169–170) possui repertório de perícias e proezas de armadilhas/infiltração; Patrulheiro (pp. 239–240) rastreia e se orienta.
- Criação e preparação: Artífice (pp. 95–96) cria, repara e infunde itens; Alquimista (pp. 84–85) fabrica fórmulas; Cozinheiro (pp. 129–130) prepara alimentos com benefícios.
- Influência social: Mediador (pp. 183–184) domina convicção oral e repertório social; Senhor da Guerra (p. 261) combina liderança e diplomacia.
- Invocador (pp. 162–164) tem efeitos ofensivos e curativos; Mago (p. 180) escolhe escola de especialização. Invocação e conjuração são meios de atuação, não categorias funcionais isoladas.

Não existe neste documento uma tabela normativa das 42 classes. Ela será criada e validada apenas quando necessário; não preencher lacunas por analogia com outros RPGs. Exemplos de funções múltiplas são evidência para flexibilidade, não defaults aprovados.

## 6. Composição e geometria

```text
┌─────────────────────────────────────────────────────────────┐
│ Barra nativa da janela Foundry                              │
├──────────────────┬──────────────────────────────────────────┤
│ Retrato original │ Nome                    Selo Ancestral   │
│ Moldura Nobre    │ Raça · Classe                NÍVEL       │
│                  │ Subtipo · Tamanho             valor      │
│                  │ Arte de fundo por função       Editar    │
│                  ├──────────────────────────────────────────┤
│                  │ Seis atributos (DESIGN-04)              │
├──────────────────┼──────────────────────────────────────────┤
│ Recursos         │ Conteúdo da aba / navegação à direita    │
│ DESIGN-03        │                                          │
└──────────────────┴──────────────────────────────────────────┘
```

A composição de referência é independente do recorte isolado de cabeçalho dos mockups; a moldura do retrato pode ocupar altura correspondente ao banner e parte da linha de atributos, conforme estudo Heráldica. Não impor altura de todo o cabeçalho igual à do retrato. A geometria definitiva deve ser validada em conjunto com DESIGN-03 e DESIGN-04. Nenhum brasão regional, escudo central extra ou navegação duplicada.

| Elemento | Medida inicial de estudo (CSS px salvo indicação) |
|---|---|
| Janela de referência global | ~880 × 800; compacta ~680 × 640 (DESIGN-01) |
| Coluna esquerda | 210–240 de largura, flexibilidade responsiva a validar |
| Retrato | Preferência 4:5; referência 220 × 275; escala proporcional; ajustar às necessidades do painel |
| Banner | Largura flexível; 90–115 de altura como referência inicial DESIGN-01; aumentar se necessário para nível e edição sem sobreposição |
| Selo | 76–96 de diâmetro no estudo normal |
| Espaçamentos | Base de 4 px, candidatos 8/12/16 px; não congelados |
| Fundo raster | Alvo proposto 2048 × 512 (4:1); proporção precisa dependerá do banner real |

### Zonas seguras

Na área do banner sem retrato: reservar aproximadamente 0–45% à esquerda para identidade; 45–78% para motivo artístico; 78–100% para medalhão e Editar. São zonas compositivas, não larguras de grid obrigatórias. A camada de contraste escura deve ser separada da arte (CSS), permitindo adaptação a nomes compridos. Não cortar a arte de modo a destruir o motivo principal nem esticar o vidro. Não usar uma única captura raster como layout.

## 7. Tipografia e identidade

Famílias aprovadas, arquivos/licenças/pesos e métricas reais ainda a verificar. Não tratar mockup gerado como amostra fiel de uma fonte específica.

| Elemento | Família sugerida/uso aprovado | Tamanho de estudo |
|---|---|---|
| Nome | Cinzel semibold/bold | 30–36 |
| Nível (número) | Cinzel ou alternativa numérica legível do conjunto, testar 1 e 20 | 36–42 |
| Título de seção | Cormorant Garamond semibold/bold | 17–20 |
| Raça e classe | Cormorant Garamond semibold | 16 |
| Subtipo e tamanho | Cormorant Garamond ou Source Sans 3 conforme legibilidade | 12–14 |
| Botões, campos, tooltips | Source Sans 3 | 12–14 |
| Título de aba / números de atributos e recursos | Cinzel / Source Sans 3, validar nas etapas específicas | 22–28 |

Cinzel para função cerimonial; Cormorant Garamond para função editorial; Source Sans 3 para função operacional. Fallbacks locais serif/sans adequados; preferir números tabulares quando suportados. Não embutir letras em imagens; preservar diacríticos PT-BR. Nomes longos devem quebrar em linhas ou usar truncamento com acesso ao nome completo; nunca sobrepor o medalhão. Evitar nível duplicado na linha de subtipo/tamanho.

## 8. Componentes e interações

### 8.1 Retrato e moldura Nobre

- Exibir imagem original selecionada pelo jogador, respeitando permissão e referência já suportadas pelo Foundry/sistema. Sem converter a imagem para vitral ou substituir estilo original. Recorte de apresentação pode usar `object-fit: cover` e posição configurável; não alterar arquivo fonte.
- Moldura em camada independente, transparente no centro, com filigranas leves nos cantos. Não bloquear clique ou foco por ornamentação decorativa. Sem brasão regional agora.
- Propostas: ampliar retrato em visualização; selecionar imagem/ajustar enquadramento em modo de edição; fallback discreto para imagem ausente. Validar comportamento nativo e permissões antes de implementar.
- Testar retratos realistas, anime, ilustração plana, fotos, verticais, quadrados e horizontais, sem filtro ou deformação.

### 8.2 Banner

- Camadas separadas: ilustração WebP, overlay escuro de leitura, ornamentos reutilizáveis, identidade e controles HTML.
- Selecionar pela família funcional efetiva, não pelo nome da classe nem por raça, tradição mágica ou nível.
- Universal se personagem sem classe, função não definida/inválida, ou arte ausente. Nunca renderizar imagem quebrada como estado normal.
- Troca cosmética não deve reprocessar progressão, regras, atributos ou recursos. Proposta de resolução: preferência de personagem permitida > default válido da classe > Universal. A política exata, conflitos de multiclasse e ownership ainda serão aprovados.

### 8.3 Selo Ancestral

- Círculo/roseta com pontas ornamentais, centro escuro, borda em bronze envelhecido; ornamentação gótica sóbria. Sem árvore, leões ou iconografia regional obrigatória; símbolos adicionais vistos em estudos não foram aprovados.
- Texto `NÍVEL` e valor são HTML dinâmico localizado, não gravados. Exibir nível efetivo autorizado pelo motor/view model; não calcular a partir de DV ou outros atributos no template.
- Clique/tooltip de consulta ao nível e eventual assistente de progressão são propostas; não implementar progressão nova por causa do mockup. Se existir edição de nível autorizada, delegar ao fluxo real e preservar validação/histórico. Não permitir alterar números derivados diretamente nem presumir que trocar um select seja progressão válida.

### 8.4 Controles da ficha

- Botão Editar abaixo ou junto ao selo, separado do medalhão, sem obscurecer a arte; ícone de lápis e rótulo PT-BR. O comportamento deve respeitar o modo jogo/edição existente e permissões de usuário. Não criar controles fictícios de janela nem duplicar controles nativos (fechar, configurar etc.).
- Estados a especificar: normal, hover, foco por teclado, ativo, desabilitado, sem permissão e erro de recurso; foco visível e contraste adequado. Elementos puramente decorativos não são botões.
- Modo de jogo mantém dados estruturais protegidos conforme suporte atual e recursos atuais operáveis; modo de edição altera dados autorizados. O detalhamento global da edição fica no DESIGN-14.

## 9. Contrato conceitual de apresentação (não schema de produção)

A UI deve receber view model preparado a partir do Actor/Item e metadados visuais. Exemplos de campos conceituais: nome, imagem, raça/classe exibidas, subtipo, tamanho, nível efetivo, família visual efetiva, URL local do asset resolvido, permissões e modo. O Codex deve inspecionar os nomes reais do código antes de mapear. Não adicionar campos derivados duplicados nem inventar API.

Proposta de metadados declarativos: `visualRoleDefault`, `visualRoleOptions`, `visualRoleOverride` (nomes ilustrativos, não contrato confirmado). IDs estáveis; validar contra registro allowlist das famílias; nunca resolver paths arbitrários vindos de conteúdo importado. Metadados cosméticos devem ser opcionais, com fallback seguro para personagens existentes. A política de escolha de personagem, disponibilidade em classes personalizadas via Creator, e multiclasse fica pendente de decisão técnica e validação das classes. Não introduzir migração destrutiva, nem sobrescrever personalização.

## 10. Responsividade e acessibilidade

- Grid flexível e componentes independentes; conservar layout Heráldico como padrão. Modo compacto a projetar no DESIGN-14, sem assumir versão B automaticamente aprovada.
- Em espaço reduzido priorizar nome, nível, retrato e acesso a Editar; reduzir ornamentação antes do tamanho mínimo legível; permitir quebra de texto; preservar recursos essenciais do painel lateral.
- Testar nome longo, classe não definida, classes personalizadas e nível de dois dígitos; ausência de arte, imagem de retrato de tamanhos variados; diferentes resoluções e zoom.
- Alvo de contraste de texto normal 4,5:1; texto grande 3:1 e controles/foco visíveis, validar no contexto da arte real. Não depender só da cor para significado. Arte decorativa com tratamento acessível apropriado; retrato e controles têm nomes acessíveis quando interativos. Sem animação obrigatória.
- Não aplicar CSS global sobre o Foundry; garantir leitura e navegação por teclado, tooltips acessíveis e fallback caso fontes/assets não carreguem.

## 11. Referências visuais e entrega de assets

Arquivos abaixo existem como estudos na conversa; os caminhos de destino do futuro pacote são sugestões. A imagem mais recente foi aceita como composição de referência, **antes da exigência posterior de melancolia e baixa luminosidade**. Não usar como arte final sem refinamento. Não extrair texto/números ou elementos de interface fundidos à imagem.

| Arquivo de origem | Finalidade / ressalva |
|---|---|
| `a_highly_detailed_polished_fantasy_rpg_character.png` | Ficha v0.2, referência global de organização; não estilo final de ilustração |
| `a_detailed_high_quality_ui_design_comparison_imag.png` | Comparação A Heráldica/B Panorâmica; usar A como referência estrutural |
| `cabeçalho_de_aldric_valen_no_códice_de_obsidiana.png` | Moldura Nobre; apresenta nível duplicado, não reproduzir |
| `selo_ancestral_de_aldric_valen.png` | Estudo do Selo Ancestral; elementos extras/nível duplicado não são requisitos |
| `a_highly_detailed_polished_ui_design_presentation.png` | Prancha tipográfica; texto da especificação prevalece sobre a imagem |
| `vitral_gótico_do_vale_e_fortaleza_crimson.png` | Referência de técnica de vitral; ainda muito luminosa para H-009 |
| `a_highly_detailed_ornate_ui_header_banner_for_a.png` | Primeira consolidação; retrato estilizado e escudo central não aprovados |
| `a_highly_detailed_ornate_fantasy_ui_header_banner.png` | Segunda consolidação, retrato independente e vitral; remover escudo central extra, reduzir brilho/saturação, não fixar Guerreiro como tanque |

### Inventário de produção (pendente; nenhum destes assets foi entregue como final)

| Caminho sugerido, relativo ao pacote visual | Formato | Requisitos |
|---|---|---|
| `assets/backgrounds/roles/header-*.webp` (9 arquivos da seção 5) | WebP | 2048×512 proposto; sem texto, números, retrato, medalhão, controle, moldura fixa externa; zonas seguras, sem arte triunfante; recorte validado |
| `assets/frames/portrait-noble.svg` ou `.webp` | SVG ou WebP alfa | Centro transparente, proporção 4:5 de referência; cantos preservados; se redimensionável, estudar segmentos/9-slice |
| `assets/medallions/level-ancestral.svg` ou `.webp` | SVG ou WebP alfa | 1:1; raster 512×512 sugerido; centro escuro; sem valor nem texto |
| `assets/frames/header-ornaments.svg` | SVG ou segmentos alfa | Bordas, arcos, divisórias discretas; não gravar na arte de função |
| `assets/textures/leather-dark.webp` | WebP | Textura sutil, repetível quando aplicável |
| `assets/icons/edit.svg` | SVG | Ícone independente, legível em pequeno tamanho; preferir ícone disponível/licenciado quando adequado |
| `assets/fonts/` | WOFF2 se licenciado | Cinzel, Cormorant Garamond, Source Sans 3, licenças e versões a verificar; nenhum arquivo de fonte entregue |

Cada asset final terá ID, versão, fonte/origem/licença, tamanho real, proporção/viewBox, alfa, finalidade, recorte, escala, zonas seguras e referência aprovada. A compressão WebP, a fidelidade em escala real e o peso total do pacote devem ser testados. As imagens demonstrativas de Aldric são apenas mockups; não são retrato obrigatório. Não distribuir arquivos dos livros ou fontes sem verificar autorização/licença.

## 12. Orientações para o Codex (quando implementação autorizada)

1. Ler AGENTS, STATUS e código local atual; confrontar DESIGN-01 e DESIGN-02, seguindo as decisões mais recentes. Não iniciar fase técnica por conta deste documento.
2. Identificar templates, view models, estilos, localização e recursos existentes; não presumir caminhos de produção a partir da pasta de estudos.
3. Implementar camadas e componentes independentes, escopados à ficha do sistema. Reaproveitar serviços/controles reais e APIs públicas validadas para o build instalado; evitar substituir funcionalidade por screenshot.
4. Separar configuração cosmética de estado/regra. Não calcular atributos, nível, PV ou Estamina no CSS/HTML; não adicionar regra de classe, progresso, bônus ou restrição a partir das imagens.
5. Verificar persistência, fallback, permissões, compatibilidade com fichas antigas e classes futuras; não expor segredos; não sobrescrever imagens de jogador ou personalizações.
6. Trabalhar em tarefas pequenas, com testes de integração locais, screenshots de comparação e registro de diferenças. Atualizar STATUS/CHANGELOG do repositório real apenas após trabalho técnico validado.

## 13. Critérios de aceite

### Direção e decisões do estúdio (fechadas para avançar)

- [x] Composição Heráldica, moldura Nobre, Selo Ancestral e Nobreza Clássica escolhidos.
- [x] Retrato de jogador sem estilização e brasão regional adiado.
- [x] Vitral gótico e oito famílias funcionais mais Universal aprovados.
- [x] Nova diretriz artística de melancolia, religiosidade, decadência e brilho contido registrada.
- [x] Referências e divergências dos estudos registradas para não serem copiadas indevidamente.

### Produção artística e implementação (a validar)

- [ ] Nove fundos originais ajustados à nova direção, aprovados em escala de uso; títulos/temas validados.
- [ ] Moldura e selo produzidos como assets independentes, legíveis e com escala correta; sem símbolos regionais e escudo central extra.
- [ ] Layout final dentro da ficha completa, com retrato original, nível exibido uma vez, texto e controles dinâmicos e sem sobreposição.
- [ ] Fontes reais, licenças, pesos, medidas e contraste conferidos.
- [ ] Família cosmética resolve corretamente casos padrão, alternativo, classe personalizada, sem classe, multiclasse (quando aplicável) e asset ausente; mudança não modifica regras ou progressão.
- [ ] Controle de edição e de nível respeita permissões e fluxo existente; foco e teclado funcionam.
- [ ] Testes locais em Foundry 14.371, redimensionamento, persistência e regressão aprovados.

Nenhum teste no Foundry foi executado pelo estúdio e nenhum asset de produção foi certificado nesta etapa.

## 14. Continuidade

**DESIGN-02:** decisões de direção/composição encerradas por aprovação de Lucas para avançar, com ressalvas explícitas de acabamento e produção acima. A nova diretriz H-009 vale para todas as próximas artes. O documento é complementar ao DESIGN-01, que permanece preservado como registro histórico. Produção definitiva dos nove fundos, texturas, molduras e fontes será consolidada em DESIGN-15; se um estudo intermediário for necessário, marcar como provisório.

**DESIGN-03:** painel lateral permanente, começando por PV, PV temporários, estados de saúde, Estamina e seus controles; depois CA/CA de toque, testes de resistência, BBA/iniciativa/deslocamento/DV, condições, defesas e favoritos. Consultar R95 pp. 10–15 e seções relevantes adicionais. Validar ambiguidades antes de automatizar. Prosseguir depois para DESIGN-04 atributos e demais etapas. Não alterar código, STATUS técnico ou documentação de regras com base exclusiva nesta especificação visual.



---

## Anexo — `DESIGN-03-PAINEL-LATERAL.md`

# D&D Concept — DESIGN-03 — Painel lateral permanente

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Responsável pelas aprovações:** Lucas

**Estado:** design e requisitos aprovados; mockup aprovado pelo responsável. Assets de produção, implementação e testes no Foundry pendentes. Não é autorização de início de F2 nem aceite técnico de F1. Alvo Foundry 14.371, sistema `dnd-concept`, PT-BR. Checkpoint técnico: 0.1.2 F1-R-FIX instalada, aceite final F1 pendente (STATUS.md de 15/12/2026). O repositório local permanece fonte de verdade do código.

## 1. Referências e precedência

- DESIGN-01-DIRECAO-ARTISTICA.md e DESIGN-02-CABECALHO.md: Códice de Obsidiana, Vitrais da Decadência, composição Heráldica, moldura Nobre, tipografia Nobreza Clássica. Este documento refina o painel, sem substituir o cabeçalho.
- Livro do Jogador R95, pp. 10–11 (PV, DV, saúde, PV temporários), pp. 12–13 (Estamina), pp. 11 e 14 (CA/toque, BBA, tamanho), p. 15 (resistências), p. 344 (iniciativa, conforme RULES-AUDIT-F1.md). Exceções de classes, talentos, itens e magias requerem auditoria específica.
- Decisões autorais desta conversa: PV reais/temporários independentes, admissão integral, gatilhos de perda de PV reais, renovação e ordem das fontes, M01–M04; ver `../integracao/DECISOES-MECANICAS-DESIGN-03.md`.
- AGENTS.md, STATUS.md, ARCHITECTURE.md, DATA-SCHEMA.md, DESIGN-SYSTEM.md, DECISIONS.md, RULEBOOK.md, ROADMAP.md e RULES-AUDIT-F1.md (checkpoint 0.1.2).
- Referência `../referencias/03-painel-lateral-aprovado.png` (1024 × 1536). É um mockup, não sprite, template, dado de personagem ou prova de funcionamento. Texto aprovado prevalece sobre arte; decisão autoral explícita prevalece sobre interpretação anterior conflitante, registrada como esclarecimento/revisão.

## 2. Objetivo e composição

Painel de consulta e ações essenciais, permanente em todas as abas; leitura rápida mesmo em combate. Ordem: retrato, PV reais/temporários, Estamina, CA/CA de toque, resistências, BBA/iniciativa/deslocamento/DV, condições, proteções especiais, favoritos. Retrato original do jogador em moldura independente; sem filtro de vitral. Cabeçalho panorâmico e navegação permanecem separados conforme DESIGN-02. O mockup isolado coloca retrato ao lado dos PV para demonstrar proximidade; na ficha completa adaptar conforme largura e manter a coluna esquerda, sem duplicar o retrato. Layout exato e dimensões são decisões técnicas a validar, não autorização de substituir a composição da ficha.

## 3. Todas as 25 decisões aprovadas

| ID | Componente | Comportamento |
|---|---|---|
| P01 | Dano e cura | Menu contextual ao clicar nos PV; sem botões permanentes de dano/cura. |
| P02 | Fontes de PV temp. | Lista recolhível, inspeção individual. |
| P03 | Gastos voluntários de Estamina | Menu próprio e integração nas rolagens pertinentes. |
| P04 | Perda por esforço | Automática quando o evento for identificado com segurança, registro e correção manual. |
| P05 | Descanso | Integração com relógio de campanha e opção manual. |
| P06 | Penalidades | Saúde e Estamina automáticas, com acesso ao detalhamento. |
| P07 | CA e CA de toque | Dois escudos distintos. |
| P08 | Interação CA | Clique abre inspetor de cálculo. |
| P09 | Resistências | Três botões lado a lado. |
| P10 | Rolagem de resistências | Clique abre configuração; opção de rolagem rápida. |
| P11 | Estatísticas secundárias | Grade 2 × 2. |
| P12 | Iniciativa | Botão integrado ao rastreador de combate quando autorizado e implementado. |
| P13 | Deslocamento | Valor efetivo e detalhamento de modalidades e penalidades. |
| P14 | DV | Quantidade e tipo de dado, com inspetor. |
| P15 | Condições | Ícone, nome, duração, detalhes ao clicar. |
| P16 | Duração | Integração ao combate e relógio de campanha. |
| P17 | Proteções | Seção recolhível com resistências, imunidades, RD e RM. |
| P18 | Sigilo | Respeitar permissões do jogador; mestre consulta tudo no escopo autorizado. |
| P19 | Favoritos | Armas, itens, magias, habilidades, perícias e manobras. |
| P20 | Reordenação | Manual por arrastar e soltar; alternativa acessível a definir. |
| P21 | Ação favorita | Contextual conforme tipo; detalhes em controle separado. |
| P22 | Quantidade | Sem limite visual fixo; rolagem ou expansão. |
| P23 | Visibilidade | Sempre visível, recolhível em janelas estreitas. |
| P24 | Seções recolhíveis | Condições, proteções e favoritos; lembrar preferências. P02 também se aplica à lista de fontes. |
| P25 | Estética | Gótica discreta, metal oxidado, superfícies escuras. |

## 4. Design system do painel

| Token conceitual | Valor | Uso |
|---|---|---|
| bg | #171614 | Obsidiana |
| surface | #29231C | Couro escuro |
| border | #716047 | Bronze ornamental |
| metal-aged | #B39A68 | Contorno envelhecido |
| accent | #D5B681 | Títulos e destaques legíveis |
| text | #E9DDC6 | Texto |
| muted | #C5B9A5 | Legenda funcional (base vigente) |
| hp | #B95149 | Identidade funcional de PV |
| hp-fill | #96463E | Preenchimento carmesim do relicário |
| stamina | #BC9A45 | Identidade funcional de Estamina |
| stamina-fill | #A58944 | Preenchimento âmbar envelhecido |
| temp-01 | #3D6384 | Azul de aço |
| temp-02 | #527E92 | Azul glacial |
| temp-03 | #434F91 | Azul safira |
| temp-04 | #326B72 | Azul petróleo |
| temp-05 | #647A96 | Azul acinzentado |
| temp-06 | #505779 | Azul índigo |
| focus | #F0D6A6 | Foco visível (base vigente) |
| danger | #EEA29B | Avisos de leitura (base vigente) |

Paleta inicial aprovada em direção; tonalidades e contrastes finais a validar. Não confundir paleta artística com cores semânticas: azul neste componente significa PV temporários, não tipo de magia. Cada fonte mantém cor/identificação estável durante sua vigência; seis cores não são limite de fontes. Reuso com separadores, padrões discretos e rótulos/inspeção acessíveis quando necessário. Nenhum filtro no retrato. Tipografia Cinzel (cerimonial), Cormorant Garamond (seções), Source Sans 3 (funcional), com fallbacks locais atuais enquanto disponibilidade/licença e legibilidade não forem validadas; sem fontes remotas. Sem brilho épico, neon, dourado polido ou ornamentação que comprometa densidade e leitura.

## 5. Relicário Gótico — vitalidade

### 5.1 Representação

Duas barras paralelas independentes, superior azul (proteções temporárias) e inferior vermelha (vida real), ambas na escala de PV máximos. Exibir PV atuais/máximos e total temporário com sinal +, sem somá-los para avaliar ferimento. Barra azul dividida por fonte, com separadores visuais e valores se houver espaço. Barra vermelha com marcadores 10%, 30%, 50%, posicionados linearmente no mesmo domínio da barra; azul sem esses marcadores. Quando sem temporários, mostrar estado vazio e zero sem desaparecer com controles essenciais. Quantidades negativas reais permanecem legíveis; desenho limitado a 0–100%, sem alterar o dado. Máximo ausente ou inválido gera estado pendente, não divisão por zero nem preenchimento falso. Proteções não podem esconder estado de saúde.

Exemplo do mockup: 17/40 PV reais (42,5%, Machucado) e +20 PV temp. (50% da escala independente), provenientes de 8, 7 e 5. Esses valores não representam atributos oficiais do Guerreiro. Marcadores e comprimentos da imagem não são precisão matemática; renderização programática deve usar proporções corretas.

### 5.2 Controles

Clique no valor de PV abre menu de dano, cura e ajuste autorizado; valida quantidade e contexto, retorna resultado/aviso. Não implica ignorar resistências, regras de cura ou condições; fluxo real depende do motor. Clique no máximo abre decomposição quando disponível. Lista recolhível das fontes: nome visível autorizado, cor, PV concedidos/restantes, origem, duração, prioridade, quantidade absorvida quando registrada. Clique na camada abre detalhe; para camadas estreitas oferecer alternativa na lista. Não exibir informações ocultas via tooltip/DOM. Histórico e reversão via serviço próprio quando implementado.

### 5.3 Mecânica aprovada

- PV reais limitados ao máximo para concessões/curas normais; PV temporários constituem outro recurso com capacidade própria igual a PV máximos. 40/40 reais e +20 temp. são válidos, assim como 1/40 reais e +20 temp. Não usar `max - hpReal - somaTemp`.
- Nova fonte distinta só entra integralmente se a soma temporária couber. Não truncar, guardar excedente ou deslocar fontes existentes; em rejeição, preservar as fontes atuais e informar motivo. PV reais não influenciam admissão. Exceções específicas auditadas prevalecem.
- Mesma fonte não soma: valor superior ao restante substitui; inferior preserva proteção existente; igual renova duração. Substituição deve respeitar limite global temporário, sem remover outras fontes; preservar registro original em rejeição. Duração em valor superior segue fonte/efeito aplicável; definir detalhes não expressamente aprovados antes de implementar.
- Dano atinge primeiro temporários, exceto quando a regra específica manda ignorá-los. Ordenar pelo valor restante crescente; empate pela antiguidade. Em consumo parcial, prioridade considera saldo atual. Cor não muda pela ordem. Expiração remove apenas saldo daquela fonte. Cura comum recupera PV reais sem remover temporários.
- Condições/efeitos cuja condição de disparo é a perda de PV reais não são acionados se dano absorvido integralmente pelos temporários. Efeitos independentes dessa perda continuam avaliados segundo a fonte. Distinguir acerto, dano após mitigação, absorção temporária e perda real; não inferir imunidade universal.
- Estados de saúde somente sobre PV reais: Machucado <=50%, Ferido <=30%, Ferido Gravemente <=10% (apresentar estado mais grave; motor define penalidades conforme R95 e decisões). Zero e negativos seguem regras próprias, inclusive exceções; não deduzir morte de um número fixo. Não aplicar clamp/morte em render. R95 p. 10 tem regras de consequências e exceções que exigem auditoria antes da automação integral.

## 6. Estamina

Relicário horizontal âmbar; atual/máxima, marcador 50%, estado e tooltip/inspetor. Menu Utilizar Estamina oferece opções contextuais e integração ao diálogo de rolagem; não duplica desconto. Gastos voluntários são ação livre conforme R95 p. 12. Menu pode listar opções indisponíveis com razão, sem simular execução. Descanso manual e relógio compartilham o mesmo serviço futuro. Perdas detectadas automaticamente devem registrar evento, motivo e correção autorizada. Não descontar por mera reabertura, render, prévia ou inferência de ação não registrada.

| Modalidade (R95 p. 13) | Custo PE | Contexto/resumo |
|---|---|---|
| Bônus de CA | 1–3 | Lutar na Defensiva/Defesa Total; sorte |
| Movimentação | 1–3 | +1,5 m por ponto |
| Livramento ofensivo | 3 | Evitar efeito da tabela de crítico |
| Redução de dano | 1–3 | RD x/− |
| Manobra | 1–3 | Agarrar/Encontrão; sorte |
| Iniciativa | 1–5 | Bônus de sorte na jogada |
| Acerto | 1–5 | Uma jogada corpo a corpo, distância ou toque de magia; sorte |
| Ofensivo | 1–3 | Lutar na Ofensiva; acerto |
| Resistência/atributo | 1–3 | Fort, Ref, Vont ou atributo físico; sorte |
| Perícia | 1–3 | Física ou mental; sorte |
| Dano crítico/brutal | 1–9 | Jogada de dano pertinente |
| Dano duplo | 2,4,6 | Armas de duas mãos, contextos da fonte |
| Dano mágico | 2,4,6,8 | Magia ofensiva |
| Livramento crítico/brutal | 2,4,6 | +5% por 2 PE; limite combinado 95% conforme fonte |

Tabela é índice de interface, não implementação de duração, acúmulo, timing ou efeitos. Conferir texto integral e exceções antes de automatizar cada modalidade. Perdas por esforço p. 12: correr dobro do mod. CON vezes/dia; ataque total ou conjuração como ação total estando ferido; seis testes de perícias físicas/dia exceto Ofícios estando ferido; três rodadas consecutivas de Defesa Total ou Agarrar estando ferido; três Encontrões/Estouradas ao dia estando ferido. Recuperar um PE exige ao menos 20 minutos de descanso. Política de contadores, mínimos, descanso múltiplo e reinício de dia ainda requer auditoria.

| ID | Decisão mecânica aprovada |
|---|---|
| M01 | Penalidade quando atual <= metade exata da máxima; 21 PE → 10 ou menos. |
| M02 | Recuperar Estamina não remove automaticamente exaustão adquirida. |
| M03 | Cada transição de valor positivo para zero gera +4 pontos de exaustão, respeitando regras próprias. Não reaplicar em zero persistido ou ao renderizar. |
| M04 | “Estando ferido” nas perdas por esforço inclui Machucado, Ferido e Ferido Gravemente: <=50% dos PV reais nos estados aplicáveis; zero/negativos seguem regras de incapacidade próprias. |

Penalidade de metade (R95 p. 12): −3 em ataques, resistências, perícias e testes de atributo; −1 CA; −3 m deslocamento. Exaustão segue suas próprias regras, não é indicador sinônimo de Estamina. Não decidir acúmulo geral de penalidades Q-002 por analogia. Inspetor deve indicar origem, contribuição e estado, sem expor segredos.

## 7. Defesas, resistências e estatísticas

- CA e CA de toque em escudos distintos, valores efetivos fornecidos pelo motor. Ambos abrem inspetor; sem rolagem de CA por clique. Não aplicar armadura/escudo/armadura natural à CA de toque (R95 p. 14); regras e contribuições já auditadas permanecem intactas.
- Fortitude, Reflexo e Vontade em três botões com ícone, abreviação ou nome acessível, modificador efetivo. Clique abre configuração de rolagem; atalho rápido explícito e acessível. Preservar opções/visibilidade e guardas existentes F1-04/F1-R-FIX, sem modificar fórmulas aprovadas (maior par de atributos conforme F1-Q-01, naturais em resistências com CD etc.). Não aplicar bônus de Estamina fora do contexto validado.
- Grade 2 × 2: BBA (não nível nem ataque total); iniciativa (modificador, rolagem e integração futura ao Combat); deslocamento (valor efetivo, modalidades/penalidades quando suportadas); DV (quantidade e faces, não nível, agrupar concessões heterogêneas como 3d8 + 2d10 se conhecidas). Não fabricar faces quando não informadas. Inspetor preserva concessões persistidas; sem rolar DV ao abrir. Integração ao Combat só em ticket autorizado; iniciativa atual é rolagem sem alteração de Combat.

## 8. Condições e proteções especiais

Condições/efeitos: linha com ícone, nome, duração quando aplicável; detalhe por clique, origem e contribuições autorizadas. Estado de saúde já apresentado no relicário pode aparecer como referência ao mesmo estado, não segundo efeito aplicando penalidade. Condições derivadas, efeitos manuais e duração futura distinguíveis. Não inferir duração ausente nem duplicar expiração entre relógio e combate. Estados ocultos precisam de autorização real e view model filtrado, não CSS; jamais exibir contadores, descrições, IDs ou tooltips que revelem informação protegida. GM consulta dados autorizados. Proteções especiais recolhíveis: resistências por tipo, imunidades, RD e RM com detalhes; não confundir testes de resistência com resistências a dano. Estado vazio claro; valores e regras vindos do motor.

## 9. Favoritos

Referências estáveis a documentos/atividades/perícias/manobras originais (não cópias e não índices de arrays); rótulo, ícone, valor/quantidade pertinente; execução contextual separada de inspeção. Armas: atividade de ataque quando suportada; itens: uso; magias/habilidades: atividade apropriada; perícias: rolagem; manobras: ação quando disponível. Sem prometer automação antes do ticket. Reordenar por arrastar e soltar e alternativa de teclado proposta. Sem limite fixo de apresentação; rolagem/expansão, limites técnicos de segurança e performance ainda a definir. Se referência removida, mostrar indisponível sem executar ou apontar para outra entidade por nome; permitir retirar favorito autorizado. Não tornar favoritos uma cópia de dados nem permitir ignorar custos/permissões.

## 10. Interação, acessibilidade e estados

Painel permanece ao trocar aba; rolagem independente quando altura insuficiente. Seções recolhíveis e preferências lembradas, sem alterar mecânica; proposta técnica: preferências pessoais por ficha/usuário, não dados compartilhados do Actor, salvo decisão posterior. Em janela estreita, recolher/reabrir por controle acessível, sem perder estado ou rascunho. Usar layout adaptativo à largura da aplicação, não do navegador; partir dos breakpoints existentes 420/500/860/1100 e validar janelas reais. A geometria do mockup não é dimensão CSS; evitar reduzir tipografia até ilegibilidade. Manter contraste, foco, navegação por teclado, nomes acessíveis, alvos adequados (referência atual >=34 px campos, 40 px navegação). Não depender exclusivamente de cor/hover. Preservar rascunhos e salvamento explícito conforme F1-R-FIX; Observer não muta/rola sem autorização. Ações futuras não implementadas não se tornam botões operantes fictícios; quando não disponíveis, omitir ou informar estado pendente conforme contexto. Erros e conflitos não devem perder entradas.

## 11. Contratos conceituais e dependências (não schema aprovado)

- UI consome view model, motor puro calcula; adaptador autorizado efetiva operações. Não executar mutações em preparação ou render. Sem JS arbitrário de conteúdo.
- Fonte de temporários: identidade canônica de origem para política de não acúmulo (a definir com auditoria), ID estável da instância, valor concedido e restante, ordenação por antiguidade registrada, vínculo a efeito, duração e proveniência permitida. Cor é atributo visual persistente/derivado estável, não mecânica. Total e disponibilidade derivados, não segunda fonte de verdade. Não introduzir migração ou campos agora.
- Resultado de dano futuro: ID de operação, dano aplicável, absorções por fonte, perda real, gatilhos avaliados, mudanças e avisos; histórico com before/after autorizado. Ordem geral de mitigação, dano maciço, efeitos e exceções Q-001/Q-002/Q-006 permanecem pendentes.
- Eventos de Estamina: tipo, fonte, contexto, momento, contadores e ID de operação, para deduplicação; transição para zero avaliada em commit, não render. Relógio/expiração idempotentes. Não confiar em valor de custo enviado por cliente; autoridade, revisão, conflitos e sigilo conforme ARCHITECTURE.md.
- F1 existente fornece recursos numéricos, derivados e rolagens. F2 futura (não autorizada) sustenta modificadores, recursos/efeitos, inspetor e segurança; F3 dano, Combat/autoridade/histórico; F6 relógio/expiração e interações avançadas. Revisar ROADMAP vigente antes de ticket; não habilitar automações antecipadamente. Favoritos dependem dos documentos/atividades suportados.

## 12. Assets e referência visual

Mockup original anexado, aprovado como direção de composição, materiais e hierarquia. Não usar imagem inteira como UI, nem recortar números, textos, ícones de ações ou portrait fictício como asset oficial. Produzir assets independentes: moldura Nobre (reusar DESIGN-02), contornos do relicário, trilhos e divisores, dois escudos (geometria comum com variação discreta), ícones e ornamentos discretos. Preferir SVG para geometria escalável; WebP transparente para textura quando necessário, texturas suaves repetíveis. Controles, números, rótulos, barras proporcionais, estados e listas devem ser HTML/CSS/SVG dinâmicos. Usar ícones existentes permitidos quando adequados; sem copiar arte de outros RPGs, sem fontes redistribuídas sem licença. Arquivos finais e tamanhos/densidades a validar no Foundry; nenhuma arte independente de produção foi entregue neste lote.

Ressalvas da imagem aprovada: barras e marcadores não estão geometricamente exatos (20/40 deve ocupar 50% da barra azul, 17/40 = 42,5% da vermelha, marcadores a 10/30/50%; 14/20 = 70% da Estamina). Escudos grandes e ornamentos centrais devem adaptar-se à densidade real. A posição do retrato no mockup isolado não autoriza duplicá-lo ou deslocar o cabeçalho; conservar organização Heráldica. Números, efeitos, fontes e ações são demonstrações. Nome completo de resistência deve estar acessível; menu, ícone de expansão e ação principal têm alvos distintos. Não assumir que todas as ações ilustradas existem em 0.1.2.

## 13. Critérios de aceite futuros (não executados)

| ID | Caso | Resultado esperado |
|---|---|---|
| T01 | 40/40 PV +20 temp.; 1/40 PV +20 temp. | Ambos válidos; estado de saúde considera somente real. |
| T02 | 17/40 real, 20 temp. em 5/7/8 | Barra real 42,5%; azul 50%, três fontes legíveis; Machucado. |
| T03 | 35 temp. de 40, nova fonte distinta 8 | Rejeição total, fontes preservadas, nenhum excedente latente. |
| T04 | Fonte 3 restante, renovação mesma fonte 8 | Substitui por 8 se couber; não soma 11. Valor menor preserva; igual renova duração. |
| T05 | Dano 6 contra 5/7/8 | Consome 5 e 1 da de 7, restam 6/8; PV reais intactos. |
| T06 | Dano exatamente igual à soma temporária | PV reais intactos; não aciona consequência condicionada à perda real. |
| T07 | Dano supera temporários ou efeito ignora proteção | Excedente ou dano direto chega ao real conforme fonte; avaliar gatilhos. |
| T08 | Fontes com saldo igual; expiração | Mais antiga consumida primeiro; expiração remove só sua fonte. |
| T09 | Cura com temporários ativos | Recupera somente PV reais conforme regra; temp. preservados. |
| T10 | 21 PE max, 11 e 10 atuais | Penalidades só em 10 ou menos. |
| T11 | PE 1→0, rerender, recuperação, 1→0 | +4 na primeira transição, nada no render/recuperação, +4 na segunda, conforme regras próprias. |
| T12 | Esforço condicionado ao estado ferido em 50%/51% dos reais | Aplica requisito em 50%, não em 51%; demais requisitos do evento também avaliados. |
| T13 | Estamina por menu e rolagem | Mesma ação descontada uma vez, limites/custos/contexto validados. |
| T14 | CA/toque e Fort/Ref/Vont | Valores do mesmo motor; inspeção e rolagem com permissões e privacidade. |
| T15 | DV heterogêneos, PV negativos, máximo desconhecido | Sem perda de dados, sem inferência de faces/zero ou clamp do dado. |
| T16 | Condições, proteções e favorito removido/oculto | Sem vazamento nem execução inválida; detalhes autorizados. |
| T17 | Trocar abas, recolher/reabrir, janela 600/940/1200 e mínima vigente | Painel utilizável, preferências preservadas conforme política, sem overflow horizontal indevido. |
| T18 | Teclado, contraste, zoom, muitas fontes/favoritos | Controles acessíveis; texto e separadores além da cor; rolagem/expansão. |
| T19 | Atualização concorrente, revogação de ownership, fechamento sujo | Regressões F1-R-FIX preservadas; sem mutação dupla, rascunho conforme política. |
| T20 | Falha/ausência de autoridade e expiração duplicada | Operação segura, sem escalada e sem repetição; teste multiplayer futuro. |

## 14. Pendências e limites

- Política de identidade da mesma fonte entre diferentes conjuradores/instâncias; duração na reaplicação superior/inferior quando a fonte não define; empate de timestamp exato; redução de PV máximo enquanto temporários excedem o novo limite; exceções expressas de concessões superiores, dano direto ou PV negativos. Não inventar, registrar e consultar autor na fase correspondente.
- Ordem de mitigação e gatilhos, acúmulo Q-002, exaustão detalhada, incapacidade/morte/estabilização, contadores de esforço, descanso em múltiplos intervalos, janela de uso dos 14 gastos e CON especial de tamanho F1-Q-03-T continuam dependentes de auditoria. Nenhuma implementação aprovada por este documento.
- Validação de contraste/tipografia, assets separados, dimensões/responsividade, testes no Foundry real e multiplayer não executados. Não declarar os critérios T01–T20 como passados.
- Não modificar repositório local, mundos, schemas, dados existentes, backups ou sistema instalado neste fechamento. Não iniciar F2/F3. Integrar decisões documentais com merge cuidadoso, preservando o histórico e status técnico real.

## 15. Encerramento do estúdio

DESIGN-03 aprovado por Lucas após as 25 escolhas de interface, M01–M04, esclarecimentos de PV e aprovação do mockup. Próxima etapa visual: DESIGN-04 — Atributos (seis brasões, hierarquia de modificador efetivo e pontuação, interações e estados). Esta etapa visual é independente da porta de aceite técnico F1. Atualizações propostas para DECISIONS, RULEBOOK, STATUS e CHANGELOG acompanham o pacote; não representam alterações já aplicadas ao checkout.



---

## Anexo — `DESIGN-04-ATRIBUTOS.md`

# D&D Concept — DESIGN-04 — Relicários Sacros de atributos

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada; mockup aprovado. Produção de assets independentes, implementação e validação no Foundry pendentes. Sistema `dnd-concept`, Foundry 14.371, PT-BR. Este documento não autoriza alterações de regras, schemas, código, instalação ou início da F2. O checkpoint técnico informado em STATUS.md (15/12/2026) é 0.1.2 instalada, aceite final F1 pendente; conferir o repositório local antes de integrar qualquer mudança.

## 1. Escopo e precedência

O Estúdio Visual cuida de direção artística, interface, experiência, assets, protótipos e especificação de apresentação. O chat de desenvolvimento é responsável por regras, cálculos, automação, arquitetura, persistência e segurança. A interface recebe resultados autorizados do motor, não os recalcula. Nenhuma questão mecânica nova é decidida aqui.

Referências: DESIGN-01-DIRECAO-ARTISTICA.md (composição geral), DESIGN-02-CABECALHO.md (Vitrais da Decadência, tipografia Nobreza Clássica), DESIGN-03-PAINEL-LATERAL.md (Relicário Gótico e escudos de defesa), DESIGN-SYSTEM.md (tokens e ergonomia da fundação), STATUS.md, ARCHITECTURE.md e DATA-SCHEMA.md (limites técnicos vigentes). A composição dos atributos aqui aprovada substitui as alternativas visuais anteriores incompatíveis, sem substituir decisões de regras ou a implementação vigente.

Referência aprovada: `referencias/04-relicarios-sacros-aprovados.png`, no pacote DESIGN-04, imagem original 1920 × 819 px. A imagem demonstra o acabamento, não é uma ficha executável nem um conjunto de sprites. A especificação textual prevalece em divergências de proporção, interação ou legibilidade. O mockup foi aprovado após a seleção das dez opções abaixo.

## 2. Decisões aprovadas (todas as dez)

| ID | Questão | Decisão |
|---|---|---|
| A01 | Estilo | C — Relicários Sacros; silhueta alongada inspirada em objetos religiosos medievais. |
| A02 | Famílias cromáticas | Uma cor para físicos e outra para mentais. Âmbar envelhecido e azul de chumbo, apresentados na consolidação aprovada. |
| A03 | Símbolos | Seis símbolos individuais: espadas, pena, coração, livro, olho, coroa. |
| A04 | Hierarquia | Modificador efetivo em destaque, pontuação efetiva abaixo. |
| A05 | Base | Pontuação base disponível no inspetor e no modo de edição, não como terceiro número permanente. |
| A06 | Alterações | Cor, seta e diferença numérica, com identificação textual acessível. |
| A07 | Rolagem | Clique no modificador abre configuração, com opção de rolagem rápida. |
| A08 | Inspetor | Pequeno botão independente de inspeção. |
| A09 | Layout | Seis em linha; duas linhas de três em janelas estreitas. |
| A10 | Ornamentação | Metal oxidado, vitral escuro e detalhes discretos. |

Alternativas Heráldica Antiga e Vitrais Heráldicos não foram escolhidas. O vitral permanece como acabamento interno do Relicário Sacro; não implica adoção do formato da alternativa B.

## 3. Composição e linguagem artística

A faixa de atributos fica na região central, abaixo do cabeçalho Heráldico e acima do conteúdo das abas, sem deslocar a coluna esquerda permanente nem duplicar navegação. Ordem de leitura e foco: FOR, DES, CON, INT, SAB, CAR. A forma é uniforme nos seis componentes, com topo ogival, moldura de bronze escurecido, base angular e vidro fosco envelhecido. Símbolo gravado na parte superior; placa de abreviação; modificador central; divisor discreto; pontuação; indicador de alteração quando aplicável; botão independente de lupa na base. Reservar espaço equivalente aos indicadores de alteração nos estados neutros para não mover números ou controles.

A estética é sacra, funerária e melancólica, não triunfal. Evitar neon, emissões luminosas, brilhos pulsantes, metal polido, filigranas grandes e texturas que prejudiquem números. O olho de SAB é um símbolo gravado, não um efeito luminoso. A imagem aprovada é mais ornamentada do que a versão funcional poderá comportar em escala pequena; simplificar traços finos e manter silhueta, famílias e símbolos.

| Ordem | Nome | Sigla | Grupo | Símbolo |
|---|---|---|---|---|
| 1 | Força | FOR | Físico | Espadas cruzadas |
| 2 | Destreza | DES | Físico | Pena |
| 3 | Constituição | CON | Físico | Coração (anatômico estilizado na referência) |
| 4 | Inteligência | INT | Mental | Livro aberto |
| 5 | Sabedoria | SAB | Mental | Olho |
| 6 | Carisma | CAR | Mental | Coroa |

As famílias são convenções visuais, não novos tipos mecânicos ou bônus. A cor não é a única identificação do grupo: ordem, sigla, nome acessível e símbolo permanecem.

## 4. Paleta de apresentação

Valores de referência do estudo cromático aprovado; não são um novo esquema de regras. A seleção de tons intermediários e tokens concretos deve preservar contraste e passar por inspeção na escala real.

| Token conceitual | Hex | Uso |
|---|---|---|
| bg | #171614 | Obsidiana |
| raised | #29231C | Couro/superfície |
| border | #716047 | Bronze ornamental |
| metal-aged | #B39A68 | Contornos e símbolos gravados |
| accent | #D5B681 | Abreviações e destaques |
| text | #E9DDC6 | Números principais e texto |
| muted | #C5B9A5 | Texto secundário |
| physical-shadow | #211C16 | Vidro físico em sombra |
| physical-glass | #3D3223 | Âmbar escuro |
| physical-mid | #695133 | Variação de vidro |
| physical-edge | #97723F | Âmbar envelhecido |
| mental-shadow | #181E24 | Vidro mental em sombra |
| mental-glass | #293440 | Azul de chumbo |
| mental-mid | #344352 | Variação de vidro |
| mental-edge | #586C80 | Contorno cromático |
| mental-light | #8796A5 | Variação clara discreta |
| change-positive | #91B69C | Seta e valor positivo |
| change-negative | #E49B92 | Seta e valor negativo |
| focus | #F0D6A6 | Foco visível, conforme design system vigente |

As famílias não mudam com alterações. Verde e vermelho servem aos indicadores de variação, não ao significado do vidro. Na consolidação final o modificador e a pontuação permanecem em marfim; as setas e diferenças recebem cor. A referência aprovada prevalece sobre o protótipo anterior que coloria também o modificador.

## 5. Tipografia e escala

Herdar a Nobreza Clássica do DESIGN-02: Cinzel para siglas/títulos cerimoniais, Cormorant Garamond para cabeçalhos e números de caráter ornamental quando legíveis, Source Sans 3 para detalhes funcionais. A escolha de tamanho e fallback deve manter numerais estáveis, sinais distinguíveis e leitura de números negativos ou com mais dígitos. Não condicionar o componente a fonte remota; fontes finais e suas licenças ficam na etapa DESIGN-15. A fundação vigente usa Georgia e Segoe UI locais; preservá-las como fallback compatível enquanto a integração tipográfica não for autorizada.

Referência dimensional proposta, não aprovada como medida fixa: em largura ampla, aproximadamente 90–120 px por relicário, altura funcional de 145–190 px e espaçamento de 6–10 px; modificador 28–36 px, pontuação 16–20 px, sigla 12–15 px, indicador 12–14 px. A imagem 1920 × 819 possui proporções muito mais alongadas e não deve ser simplesmente redimensionada como um todo. Em tela real, comprimir a zona decorativa antes de reduzir texto ou alvo de interação. Valores e símbolos devem continuar legíveis com zoom, nomes acessíveis e foco.

## 6. Estados visuais

| Estado recebido | Apresentação |
|---|---|
| Neutro | Vidro da família, números em marfim, sem seta de alteração. |
| Alteração positiva | Seta ascendente e magnitude em verde, legenda acessível que identifica a diferença. |
| Alteração negativa | Seta descendente e magnitude em vermelho, legenda acessível que identifica a diferença. |
| Valor ausente/pendente | Marcador textual de ausência (ex.: —), indicação consultável da pendência; não simular zero. |
| Hover/foco | Realce discreto do controle específico, contorno de foco visível, sem brilho épico. |
| Ação indisponível | Aparência desabilitada e motivo consultável; preservar leitura autorizada. |
| Edição | Campo base em área de edição própria ou detalhe, distinguindo entrada e resultado. |

O estado e a diferença vêm do desenvolvimento; não deduzir fórmula, acúmulo, duração, origem, penalidade, nem classificação de mudança a partir da cor. Quando o motor disponibilizar decomposição, o inspetor deve distinguir contribuições e resultados sem expor dados ocultos. A ausência de diferença líquida não significa ausência de fontes; a interface não deve afirmar que não há efeitos sem dados que sustentem isso.

## 7. Controles e inspetor

- O modificador é o alvo primário de interação para configurar o teste. A opção rápida deve estar disponível no fluxo de rolagem autorizado; não definir modificadores, CD, regras de naturais, custo ou momento de gasto de Estamina neste documento.
- A lupa é outro controle, com nome acessível próprio, que abre o detalhe do atributo sem iniciar rolagem. Não aninhar botões nem usar uma área clicável única ambígua. A pontuação e a sigla permanecem identificáveis independentemente de ações.
- Inspetor: nome e símbolo, pontuação base, contribuições disponibilizadas e permitidas, pontuação efetiva e modificador efetivo. Mostrar origem, estado e explicação conforme dados existentes; não gerar dados fictícios em produção. A comparação indicada pelas setas deve ser explicitamente rotulada como diferença na pontuação em relação à base, quando disponibilizada e autorizada.
- Modo de edição preserva o fluxo de rascunhos, salvamento explícito e validação já existente. O relicário não introduz outra fonte de verdade ou gravação direta de valores derivados.
- Usar Tab, foco visível e acionamento por teclado dos controles; nomes completos como “Rolar teste de Força” e “Inspecionar Força”. Tooltips complementam, não substituem rótulos. Respeitar permissões e controles nativos.

## 8. Responsividade e integração

Em espaço suficiente, seis colunas de largura uniforme na sequência física/mental; em espaço reduzido, grade 3 × 2, físicos na primeira linha e mentais na segunda. A mudança depende da largura útil do conteúdo da aplicação, não só da viewport. Os pontos de quebra e dimensões são propostas de implementação a validar com a ficha completa; não alterar breakpoints do design system sem testar o painel lateral e a navegação. Evitar rolagem horizontal, cortes de números, encolhimento extremo ou sobreposição de alvos. Preservar ordem de leitura e foco. O desenvolvimento deve validar no mínimo as larguras de referência da fundação 600/940/1200 px e a largura mínima suportada, inclusive com zoom e valores extensos. Não declarar testes no Foundry executados a partir do mockup.

## 9. Plano de assets (produção posterior)

Os nomes a seguir são sugestões de organização, não caminhos já existentes no repositório.

| Asset proposto | Formato sugerido | Conteúdo |
|---|---|---|
| `attribute-reliquary-frame.svg` | SVG ou WebP transparente | Moldura comum sem texto ou números |
| `attribute-glass-physical.webp` | WebP | Fundo âmbar, recortável |
| `attribute-glass-mental.webp` | WebP | Fundo azul de chumbo, recortável |
| `attribute-icon-{str,dex,con,int,wis,cha}.svg` | SVG | Seis símbolos com acabamento metálico comum |
| `attribute-inspect.svg` | SVG ou ícone nativo compatível | Lupa independente |

Produzir arte limpa, sem números, siglas, setas ou texto incorporado. Valores, divisórias funcionais, feedback e controles serão elementos da interface. Reutilizar moldura e fundos, sem seis imagens completas de estado fixo. Evitar copiar fontes ou arte de terceiros. Avaliar simplificação de moldura em tamanhos reduzidos; confirmar formatos, direitos e escala na etapa DESIGN-15. O ZIP atual contém apenas a referência visual original, não assets recortados ou prontos para runtime.

## 10. Dados ilustrativos do mockup

| Sigla | Modificador | Pontuação | Indicador |
|---|---|---|---|
| FOR | +4 | 18 | ↑ 2 |
| DES | +2 | 14 | — |
| CON | +3 | 16 | — |
| INT | +1 | 12 | — |
| SAB | +0 | 10 | ↓ 2 |
| CAR | +0 | 10 | — |

São valores demonstrativos da imagem, não dados oficiais de personagem ou vetores de cálculo. O texto no mockup deve ser substituído pelos resultados reais do motor. O formato de sinal do zero deve seguir o padrão de apresentação consolidado na ficha. Não inferir regras pela imagem.

## 11. Critérios de aceite visual e de interação

- [ ] Seis Relicários Sacros de silhueta uniforme, separados visualmente dos escudos de CA e do Selo Ancestral.
- [ ] Três físicos em âmbar; três mentais em azul de chumbo; símbolos e ordem corretos.
- [ ] Vidro fosco, metal oxidado, ornamentação contida e coerência com Vitrais da Decadência.
- [ ] Modificador dominante, pontuação abaixo e base fora da leitura permanente.
- [ ] Indicadores positivos/negativos com seta, diferença e cor; números legíveis e famílias fixas.
- [ ] Estados neutros não deslocam informações; ausências/pendências não parecem zero.
- [ ] Modificador abre configuração com opção rápida no fluxo suportado; lupa abre inspetor independente, sem rolar.
- [ ] Controles com foco, nomes acessíveis e acionamento por teclado; permissões respeitadas.
- [ ] Layout 6 × 1 / 3 × 2 sem cortar informações ou comprometer painel lateral e abas.
- [ ] Valores dinâmicos e arte separada; nenhuma imagem achatada usada como interface.
- [ ] Modos jogo/edição preservam comportamento vigente e não confundem base e derivado.
- [ ] Consistência com DESIGN-01/02/03, sem redefinição de regras ou autorização de fase técnica.

## 12. Encerramento e encaminhamento

DESIGN-04 encerrado quanto às decisões e à referência de arte em alta fidelidade. Nenhuma alteração no repositório local, documentação oficial técnica ou arquivos de produção. Não atualizar STATUS.md/CHANGELOG.md como se a funcionalidade estivesse implementada. Integração futura: registrar esta especificação como referência visual, revisar DESIGN-SYSTEM.md quando autorizada a implementação e manter os checkpoints técnicos separados. Próxima etapa do estúdio: DESIGN-05 — Navegação, exclusivamente visual e ergonômica. Progresso de definição visual: 4 de 16 etapas (25%).



---

## Anexo — `DESIGN-05-NAVEGACAO.md`

# D&D Concept — DESIGN-05 — Marcadores do Códice

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada, mockup aprovado. Assets independentes, implementação e validação no Foundry pendentes. Sistema `dnd-concept`, Foundry 14.371, interface PT-BR. Este documento não autoriza novas fases de desenvolvimento, mudanças de regras, código, schemas, permissões ou instalação.

## 1. Escopo, fontes e precedência

O Estúdio Visual define exclusivamente aparência, organização, legibilidade, interação e experiência do usuário. O chat de desenvolvimento responde por mecânicas, automações, arquitetura, persistência e segurança. Não derivar regras a partir dos mockups.

Referências: DESIGN-01-DIRECAO-ARTISTICA.md, DESIGN-02-CABECALHO.md, DESIGN-03-PAINEL-LATERAL.md, DESIGN-04-ATRIBUTOS.md; DESIGN-SYSTEM.md e STATUS.md da fundação técnica. O último checkpoint técnico fornecido informa versão 0.1.2 instalada, aceite final F1 pendente, F2 não autorizada. Conferir o checkout local antes de qualquer integração. Esta especificação é uma referência de design, não um registro de implementação.

Mockup aprovado: `referencias/05-marcadores-do-codice-aprovados.png` (1536 × 1024 px). Preservar a referência original. A especificação textual corrige inconsistências gráficas e prevalece sobre os detalhes acidentais da imagem. As regiões de retrato, recursos e atributos nela ilustradas são apenas contexto; não substituem as especificações DESIGN-02/03/04.

## 2. Dez decisões aprovadas

| ID | Questão | Decisão |
|---|---|---|
| N01 | Estilo | A — Marcadores do Códice. |
| N02 | Iconografia | Oito símbolos propostos, um por aba. |
| N03 | Acabamento | Vitrais coloridos. |
| N04 | Seleção | Contorno dourado envelhecido, símbolo em marfim e marcador lateral. |
| N05 | Identificação | Ícone e nome no formato expandido; ícone com tooltip no compacto. |
| N06 | Responsividade | Expandida, compacta e horizontal conforme largura disponível. |
| N07 | Expansão | Automática com opção manual. |
| N08 | Transições | Discretas e rápidas, sem brilho. |
| N09 | Atenção | Pequeno marcador somente quando houver informação relevante autorizada. |
| N10 | Rolagem | Navegação permanente, conteúdo com rolagem independente. |

Portais Góticos e Selos de Bronze não foram escolhidos. A silhueta principal permanece a de uma lingueta de índice de códice, não um relicário ou escudo.

## 3. Composição e linguagem artística

Uma única navegação para as oito abas, à direita da área de conteúdo em larguras que comportem o layout vertical. Na largura estreita, deslocar a mesma navegação para o topo da área de conteúdo, em linha horizontal. Não duplicar barras. A ordem de abas, seleção e identidade dos ícones permanecem em todos os modos. Preservar a coluna esquerda, o cabeçalho Heráldico e os seis Relicários Sacros conforme suas próprias especificações.

Cada marcador é uma superfície horizontal de couro escuro ou obsidiana, com contorno fino de bronze oxidado, cantos discretamente chanfrados e módulo de vitral à esquerda. O rótulo usa marfim/pergaminho em fundo liso. No compacto, manter apenas o módulo de ícone e sua moldura; no horizontal, reutilizar esse mesmo módulo. Os vitrais são pequenos objetos religiosos envelhecidos, com vidro fosco, divisórias escuras e motivos simples; não emitir luz, neon ou reflexos intensos. Evitar grandes filigranas e relevos que prejudiquem o contraste em tamanho de uso.

## 4. Ordem, símbolos e cores

Usar como referência cromática a seção **Iconografia das abas** do mockup final aprovado. Ela diverge da paleta preliminar e apresenta algumas inconsistências entre as variantes (por exemplo, Habilidades em âmbar no expandido, mas azul no compacto; Personagem em carmesim no mockup e âmbar na proposta inicial). Escolha editorial de consolidação: priorizar a prancha isolada dos oito ícones e reutilizar o mesmo asset em cada formato. Os códigos abaixo são aproximações propostas para produção, não amostras exatas de pixels nem uma aprovação adicional de tonalidades finais.

| Ordem | Rótulo PT-BR | Símbolo | Família cromática | Tom de referência |
|---|---|---|---|---|
| 1 | Personagem | Busto humano genérico | Carmesim escuro | #682F30 |
| 2 | Combate | Espadas cruzadas | Âmbar queimado | #795127 |
| 3 | Perícias | Pergaminho | Verde musgo | #465547 |
| 4 | Inventário | Mochila | Cobre envelhecido | #674C38 |
| 5 | Habilidades | Mão | Azul de chumbo | #344352 |
| 6 | Magias | Grimório aberto | Violeta fúnebre | #44384F |
| 7 | Efeitos | Chama | Laranja queimado | #83502F |
| 8 | Biografia | Pena | Verde petróleo | #315A59 |

Símbolos e rótulos identificam a aba mesmo sem cor. O busto é genérico, não uma miniatura dinâmica do retrato do jogador. A cor é decorativa e de identificação, sem efeito mecânico. Não mudar os IDs internos das abas existentes por causa de rótulos ou nomes de assets; conferir os IDs no repositório.

## 5. Tokens e tipografia

| Token conceitual | Hex | Uso |
|---|---|---|
| bg | #171614 | Obsidiana |
| raised | #29231C | Fundo dos marcadores |
| border | #716047 | Bronze ornamental |
| aged-metal | #B39A68 | Molduras, gravações |
| accent | #D5B681 | Contorno selecionado e destaques |
| text | #E9DDC6 | Marfim, símbolo selecionado, rótulo ativo |
| muted | #C5B9A5 | Rótulo normal e texto secundário |
| selected-bg | #48362B | Fundo selecionado, discreto |
| hover-bg | #3D3223 | Realce de cursor |
| focus | #F0D6A6 | Foco visível, distinto da seleção |
| attention | #B95149 | Marcador de atenção, com descrição acessível |

A paleta funcional da fundação permanece. Aplicar Nobreza Clássica (DESIGN-02): Source Sans 3 para rótulos funcionais, títulos cerimoniais reservados a cabeçalhos; fontes reais e licenças ainda precisam de validação. Manter fallback local do sistema enquanto necessário. O mockup usa rótulos serifados ornamentais: referência de atmosfera, não obrigação de replicar a tipografia pequena. Priorizar rótulos legíveis, sem truncamento silencioso.

## 6. Estados visuais e interação

| Estado | Aparência | Comportamento visual |
|---|---|---|
| Normal | Vidro colorido fosco, metal escuro, texto secundário legível | Disponível para seleção. |
| Hover | Realce moderado de fundo/contorno | Não altera aba ativa. |
| Selecionado | Contorno dourado envelhecido, símbolo marfim, rótulo claro, marcador na borda esquerda | Única aba selecionada. |
| Foco de teclado | Contorno de foco visível independente da seleção | Não depender do hover para identificar foco. |
| Pressionado | Realce breve e discreto | Sem animação que desloque os demais controles. |
| Indisponível | Aparência dessaturada e rótulo legível | Apenas quando estado real fornecido justificar; não inventar restrições. |
| Atenção | Pequeno marcador periférico | Só para informação relevante e autorizada fornecida pela aplicação. |

No horizontal, posicionar marcador da seleção na borda inferior, conforme proposta de consolidação. No compacto, manter marcador à esquerda e contorno selecionado, sem ampliar o botão nem deslocar ícones. O símbolo marfim do selecionado deve ser reconhecível mesmo com vitral colorido atrás; mockup ainda tem símbolos dourados/bronze, ajustar no asset/estado final. Não alterar a cor identificadora do vidro no hover ou seleção.

O marcador de atenção é distinto da seleção e não representa automaticamente número de efeitos, itens ou mensagens. Não criar gatilhos de regra, inferir notificações nem sinalizar informação oculta. Seu significado textual deve vir do estado autorizado e ser consultável; se não houver suporte real, omitir. Uma aba sem conteúdo não fica indisponível por convenção de design.

Transição sugerida: 100–150 ms para cor/contorno/opacidade, sem movimento brusco, sem pulsação ou brilho; respeitar preferência de movimento reduzido. Valores de tempo são parâmetros de acabamento propostos, ajustáveis durante validação.

## 7. Responsividade e dimensões

| Formato | Organização | Referência dimensional inicial (CSS px) |
|---|---|---|
| Expandido | Direita, ícone e nome por linha | Largura 130–150, altura por botão 40–44, ícone 24–28 |
| Compacto | Direita, ícones com tooltip | Largura 48–58, alvo 40–44, ícone 24–28 |
| Horizontal | Acima do conteúdo, ícones com tooltip | Alvo 40–44, ícone 24–28, espaçamento 4–6 |

Dimensões são propostas iniciais, não pixels extraídos do mockup. Usar a largura da janela da ficha, não a do monitor. Considerar os breakpoints atuais do DESIGN-SYSTEM.md como ponto de partida (acima de 1100 expandido; intermediário compacto; até 500 horizontal), não impor esses limites se o conteúdo aprovado não couber. Validar em 1200, 940, 600 e largura mínima suportada (420 px na fundação). Não diminuir texto ou alvos indefinidamente. Se a linha horizontal não couber, permitir rolagem horizontal localizada com acesso por teclado e visibilidade da aba ativa, sem overflow horizontal global.

Expansão automática com opção manual entre formatos verticais quando houver espaço. Sugestão de controle: discreto chevron com descrição de expandir/recolher, separado das oito abas, sem simular uma nona aba. Preferência manual não deve obrigar a janela a transbordar; a disposição horizontal necessária tem precedência. Ao retornar a uma largura compatível, restaurar preferência. Persistência/localidade da preferência será definida pelo desenvolvimento; não adicionar campo de Actor ou flag neste documento.

## 8. Rolagem, acesso e acessibilidade

Manter a navegação visível ao alternar ou rolar o conteúdo. Se altura insuficiente, a barra pode rolar internamente de forma independente para tornar todas as oito abas alcançáveis; não esconder permanentemente as últimas. A seleção atual deve permanecer acessível e ser trazida à área visível quando necessário. A posição de rolagem do conteúdo é uma questão de UX a validar, não uma mudança automática do motor.

Usar controles reais de interface, não áreas clicáveis em uma imagem achatada. Preservar comportamento de navegação nativo aprovado na fundação, sem novo controlador concorrente. Nomes acessíveis completos, estado selecionado comunicado semanticamente, foco visível, teclado (Tab, setas adequadas à orientação, Home/End conforme padrão vigente), tooltips no compacto e horizontal, incluindo acesso por foco. Não depender apenas de cor, ícone ou tooltip. Modo indisponível só aparece quando justificado por estado real, não por falta de implementação presumida.

Respeitar modo jogo/edição, rascunhos, permissões e estados do sistema vigentes. Este design não redefine esses contratos. Navegar não deve descartar edições, rolar dados ou alterar recursos. A apresentação de indicadores de atenção não pode revelar dados não autorizados.

## 9. Assets a produzir (fase de assets)

| Asset sugerido | Formato | Observação |
|---|---|---|
| `nav-marker-frame.svg` | SVG ou WebP transparente | Contorno comum, sem rótulo, escalável. |
| `nav-marker-texture.webp` | WebP | Couro/obsidiana sutil e reutilizável. |
| `nav-icon-{character,combat,skills,inventory,abilities,spells,effects,biography}.svg` | SVG ou WebP transparente | Oito ícones de vitral, sem texto. |
| `nav-selection-marker.svg` | SVG ou CSS | Marcador lateral/inferior rotacionável. |
| `nav-attention-marker.svg` | SVG ou CSS | Pequeno marcador, sem número fixo. |
| `nav-expand.svg` | SVG ou ícone nativo | Chevron de expansão/recolhimento. |

Nomes são sugestões de arquivos gráficos, não identificadores de API. Preferir geometria vetorial ou assets de 128/256 px com transparência quando a textura exigir raster. Separar símbolo e vidro, ou produzir variante de símbolo marfim quando necessário, reutilizando a mesma arte de base. Não criar imagens completas para cada aba/estado com texto incorporado. Rótulos, seleção, foco, avisos e controles devem ser elementos dinâmicos da interface. Não recortar a prancha como se fosse uma coleção de assets finais. A referência é ilustrativa, não sprite sheet. Direitos, formatos definitivos e contraste serão validados na DESIGN-15.

## 10. Ressalvas do mockup aprovado

- A prancha mostra áreas de outras etapas apenas para contexto; preservar layout e regras visuais anteriores.
- Normalizar as cores dos oito ícones usando a seção de iconografia como referência, em todos os modos. A paleta inicial foi substituída como referência artística pela prancha aprovada; hex aproximados acima ainda são propostas de produção.
- A aba ativa deve ter símbolo em marfim, contorno e marcador; reduzir brilho e ornamentação exagerada da borda do detalhe ampliado.
- A versão horizontal deve ter marcador inferior, sem copiar o marcador lateral desenhado em algumas partes da prancha.
- O exemplo de aviso vermelho não define um gatilho funcional. Não implementar notificações fictícias ou revelar informações ocultas.
- Não copiar a composição inteira ou os textos de demonstração para a ficha real. Tipografia, medidas e acessibilidade devem ser avaliadas em tamanho de uso.

## 11. Critérios de aceite visual e de interação

- [ ] Uma única navegação, oito abas, ordem e símbolos corretos.
- [ ] Identidade Marcadores do Códice, couro escuro, bronze oxidado e vitral fosco colorido.
- [ ] Mesmos ícones e cores nos formatos expandido, compacto e horizontal.
- [ ] Aba ativa com contorno dourado, símbolo marfim, marcador lateral/inferior e distinção sem depender de cor.
- [ ] Rótulos completos no expandido; tooltips e nomes acessíveis nos modos de ícone.
- [ ] Foco, hover, pressionado, seleção e indisponível distinguíveis sem brilho excessivo.
- [ ] Marcador de atenção discreto, distinto da seleção, apenas para informação autorizada real.
- [ ] Expansão automática e opção manual sem duplicar abas ou provocar overflow global.
- [ ] Navegação permanece acessível ao rolar; todas as oito abas alcançáveis em altura reduzida.
- [ ] Testar layout em 1200/940/600/420 px e zoom; preservar áreas permanentes e legibilidade.
- [ ] Teclado e movimento reduzido respeitados; controles e valores dinâmicos, arte separada.
- [ ] Sem regressões de modo jogo/edição, rascunhos ou navegação vigente; nenhuma nova regra, mutação ou automação deduzida do design.

## 12. Encerramento

DESIGN-05 encerrado quanto à direção visual e referência aprovada. Assets finais e implementação ainda não realizados. Não atualizar STATUS.md ou CHANGELOG.md como se esta entrega estivesse implementada; o repositório local e documentos técnicos oficiais não foram alterados. Quando houver autorização de integração, atualizar referências visuais do DESIGN-SYSTEM.md preservando o histórico e as fronteiras de fase. Próxima etapa do estúdio: DESIGN-06 — Aba Personagem. Progresso de definição visual: 5 de 16 etapas (31,25%).



---

## Anexo — `DESIGN-06-PERSONAGEM.md`

# D&D Concept — DESIGN-06 — Arquivo da Catedral

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada, mockup integrado revisado aprovado. Assets independentes, implementação e validação no Foundry pendentes. Sistema `dnd-concept`, Foundry 14.371, interface PT-BR. Este documento não autoriza alterações mecânicas, código, schema, instalação ou início de fase técnica.

## 1. Escopo e precedência

O Estúdio Visual define exclusivamente composição, identidade gráfica, legibilidade e experiência do usuário. O chat de desenvolvimento determina regras, cálculos, automações, contratos, segurança e persistência. A UI apresenta dados e estados fornecidos pela aplicação; não infere valores, permissões ou efeitos a partir dos exemplos.

Referências: DESIGN-01 a DESIGN-05, DESIGN-SYSTEM.md, STATUS.md e ARCHITECTURE.md. O checkpoint técnico fornecido indica 0.1.2 instalada, aceite final F1 pendente e F2 não autorizada. Conferir o checkout local antes de qualquer integração. A aprovação visual não constitui aceite técnico.

Referência final: `referencias/06-arquivo-da-catedral-aprovado.png` (1585 × 992 px), revisão posterior à solicitação de remoção dos cartões de raça/classe. Imagem original preservada. A especificação textual e as decisões anteriores de cada componente prevalecem sobre inconsistências da geração gráfica. Não usar a imagem como template estático nem como fonte de dados ou regras.

## 2. Decisões aprovadas

| ID | Tema | Decisão |
|---|---|---|
| C01 | Estilo | C — Arquivo da Catedral: superfícies escuras, cabeçalhos/divisórias com pergaminho envelhecido e ornamentos contidos. |
| C02 | Layout | Cartões modulares em duas colunas adaptáveis à largura. |
| C03 | Identidade | Grade compacta de campos. |
| C04 | Posição social | Cartão destacado com selo ilustrado e quatro características. |
| C05 | Selos sociais | Dez selos individuais em vitral. |
| C06 | Tendência | Bússola moral e nome completo. |
| C07 | Divindade | Miniatura de vitral religioso e nome. |
| C08 | Antecedente | Resumo compacto, acesso à descrição completa. |
| C09 | Raça e classe | Características detalhadas na aba Habilidades; usar as informações existentes como atalhos, sem cartões separados. Refinado após o primeiro mockup. |
| C10 | Idiomas e proficiências | Etiquetas textuais compactas. |
| C11 | Desenvolvimento | Resumo de nível, Inspiração e acesso à progressão. |
| C12 | Sobrevivência | Não criar aba, cartão, quadro ou subaba de Sobrevivência; somente alertas relevantes no painel lateral, quando fornecidos. |
| C13 | Enciclopédia | Links discretos contextuais em raça, classe, divindade e demais conteúdos pertinentes. |
| C14 | Recolhimento | Seções recolhíveis com conservação das preferências de apresentação. |
| C15 | Ornamentação | Divisórias medievais, vitrais pequenos, superfícies de leitura sóbrias. |

**Refinamento posterior aprovado:** os campos de raça e classe existentes podem servir como atalhos; não criar cartões próprios para repeti-los. O cabeçalho mantém raça/classe como links discretos, e os campos de Identidade permitem consulta. O detalhamento de características permanece em Habilidades. Como consolidação editorial, o cartão genérico “Características e Habilidades” presente na imagem revisada também pode ser suprimido em favor dos atalhos existentes; não é requisito de uma nova seção. Usar o espaço para redistribuir os cartões, sem inventar outros dados. Não duplicar os oito destinos de navegação.

## 3. Fontes de conteúdo (somente para apresentação)

Livro do Jogador R95: pp. 15–16 (nível e subtipo), p. 37 (antecedentes), capítulos III–IV (raças e classes, características e idiomas), pp. 295–298 (posição social), p. 299 em diante (divindades), capítulo X, p. 387 em diante (tendências e Inspiração), seção Consequências Biológicas, p. 374 (apenas contexto para alertas). Consultar páginas impressas e revisões antes de importar conteúdo. Não é auditoria de regras nem autorização de transcrição integral dos livros.

Os campos idade, altura, peso e origem são informações de identidade propostas para apresentação; não pressupõem campos persistidos já disponíveis ou regras novas. Não inventar região, brasão, divindade, idioma ou proficiência padrão. Nomes, valores e exemplos do personagem demonstrativo são fixtures de design e não estatísticas oficiais.

## 4. Integração com os componentes permanentes

- Coluna esquerda permanente: retrato original do jogador com Moldura Nobre, Relicário Gótico de PV reais/temporários e Estamina, CA e toque, três resistências, grade 2 × 2 de BBA/iniciativa/deslocamento/DV, condições, proteções especiais e favoritos (DESIGN-03).
- Cabeçalho central Heráldico: nome, raça/classe, arte de vitral por função e Selo Ancestral do nível. Sem brasão regional ou escudo central adicional. Preservar controles nativos da janela (DESIGN-02).
- Abaixo do cabeçalho: seis Relicários Sacros na ordem FOR, DES, CON, INT, SAB, CAR, âmbar para físicos e azul de chumbo para mentais; modificador dominante, pontuação secundária, indicadores de alteração e lupa independente (DESIGN-04).
- Direita: única barra de Marcadores do Códice, oito abas na ordem aprovada, com Personagem selecionada. Reutilizar os mesmos ícones/cores e estados de DESIGN-05.
- Centro: título Personagem e cartões Arquivo da Catedral. Não substituir o painel lateral por cartões centrais nem inserir subabas para raça/classe. Rolagem independente do conteúdo.

O vitral do cabeçalho na referência é a Última Fortaleza, demonstração estética; não classifica automaticamente a classe Guerreiro. Não estilizar o retrato do jogador como vitral.

## 5. Cartões e hierarquia

| Cartão | Conteúdo visível | Acesso secundário |
|---|---|---|
| Identidade | Raça, classe, subtipo, tamanho, idade, altura, peso corporal, origem | Raça/classe com link discreto e destino claramente indicado; campos de edição no modo apropriado. |
| Posição social | Selo, nome da posição, custo de vida mensal, bônus social, recursos, morada | Descrição na enciclopédia; desdobrar recursos mundanos/mágicos quando fornecidos. |
| Tendência | Bússola moral e nome por extenso | Descrição e consulta; escolha/edição somente no fluxo autorizado. |
| Divindade | Miniatura religiosa e nome, epíteto se disponível | Consultar divindade/panteão. Estado neutro sem associação definida. |
| Antecedente | Nome e descrição curta | Descrição integral vinculada à origem; não duplicar listagem de perícias. |
| Idiomas e proficiências | Etiquetas textuais, grupos distintos | Detalhes e fonte quando disponíveis; permitir quebra de linha. |
| Desenvolvimento | Nível atual, Pontos de Inspiração | Consultar progressão; nenhum novo fluxo mecânico definido. |

Distribuição inicial em duas colunas: Identidade e Posição social primeiro; Tendência e Divindade em seguida; Antecedente e Desenvolvimento, Idiomas e proficiências acomodados conforme altura. A distribuição exata é proposta de layout, não uma ordem mecânica rígida. Evitar vazios decorrentes de cartões de raça/classe removidos. Não duplicar a lista de Habilidades. O nível em Desenvolvimento é um resumo informativo aprovado, não um segundo medalhão no cabeçalho.

### Identidade e atalhos

Raça e classe são informações clicáveis em seus locais naturais. Indicar o destino com ícone de livro/tooltip ou rótulo acessível; o detalhe enciclopédico e as características efetivamente possuídas são distintos. Usar a aba Habilidades para as características do personagem, sem abrir uma nona aba. A organização precisa comportar nomes longos e conteúdo personalizado. Não usar “Humano”, “Guerreiro” ou qualquer valor fictício como fallback real.

### Posição social

Quatro características: custo de vida, bônus em perícia social, recursos e morada. Mostrar valores com unidades, qualificadores e distinção de categorias quando aplicável. Ausência de valor não equivale automaticamente a zero. Não criar barra de status, reputação, raridade ou hierarquia de brilho. A consulta à descrição não executa alterações.

## 6. Selos da Sociedade

Dez selos em vitral, com a mesma linguagem de moldura circular e vidro fosco, sem hierarquia de brilho. A proposta iconográfica abaixo foi apresentada no estudo; a aprovação refere-se à família dos dez selos, não à aprovação de dez artes finais já existentes. Os motivos não são brasões canônicos.

| Posição | Motivo proposto | Tom de estudo |
|---|---|---|
| Miserável | Mão e moedas | #504A40 |
| Escravo | Elo de corrente | #474348 |
| Artista / Prestador de Serviço | Martelo | #695139 |
| Aventureiro | Bússola | #465547 |
| Vassalo | Estandarte | #344352 |
| Clero | Templo | #5E5745 |
| Militar | Escudo | #682F30 |
| Nobre | Gema | #44384F |
| Lorde | Castelo | #344352 |
| Monarca | Coroa | #796342 |

Aventureiro é o selo demonstrado no mockup aprovado. Produzir os demais separadamente e validar a iconografia na etapa de assets. Representar decadência social sem glamourizar opressão ou tratar classes sociais como raridades de loot. Não usar selos para inferir privilégios ou efeitos.

## 7. Tendência e divindade

Bússola moral: mostrar a posição fornecida pelo sistema em uma representação dos dois eixos, com nove posições identificáveis e nome completo fora do símbolo. O estudo original apresenta grade 3 × 3 dentro da bússola; o mockup simplificou para rosa dos ventos. Preservar indicação inequívoca da posição selecionada, sem depender de cor ou da direção de uma agulha sem legenda. Consulta não altera tendência. Não inventar modificadores ou graus intermediários.

Divindade: miniatura de vitral com símbolo aprovado da entidade, nome e epíteto quando existente. Sem definição, usar rosácea ou nicho neutro e texto “Não definida”, sem símbolo de uma divindade identificável. A imagem revisada mantém um sol junto de “Não definida”; corrigir para evitar associação indevida. Arte de divindades e símbolos canônicos exigem validação de conteúdo/arte; não usar símbolos reais como confirmação de cânone. Campo deve acomodar conteúdo personalizado.

## 8. Estilo, tipografia e dimensões iniciais

Herdar Nobreza Clássica: Cinzel para cabeçalhos cerimoniais, Cormorant Garamond para títulos de seção, Source Sans 3 para campos e controles; fallbacks locais vigentes enquanto fontes/licenças não forem validadas. A arte não substitui o texto HTML. Alinhar numerais e unidades, preservar acentos PT-BR.

| Token conceitual | Hex de referência | Uso |
|---|---|---|
| bg | #171614 | Obsidiana |
| raised | #29231C | Couro e cartões |
| border | #716047 | Bronze ornamental |
| aged-metal | #B39A68 | Gravações e divisórias |
| accent | #D5B681 | Títulos e links sobre fundo escuro |
| text | #E9DDC6 | Texto principal |
| muted | #C5B9A5 | Rótulos secundários |
| parchment | #B6A481 | Pergaminho fosco dos cabeçalhos |
| parchment-ink | #30251B | Texto sobre pergaminho |
| focus | #F0D6A6 | Foco visível |

Propostas de acabamento: cartões com padding de 10–14 CSS px, intervalos 8–12 px, títulos 16–20 px, corpo 14 px, secundário 12 px, etiquetas com quebra de linha. Miniaturas/selo 48–80 px conforme espaço. Alvos de interação legíveis e utilizáveis por teclado, preferencialmente 34–44 px conforme função. São parâmetros iniciais a validar na ficha, não dimensões fixas aprovadas. Usar contraste apropriado; não reduzir fontes para caber numa composição decorativa. Pergaminho em faixas de títulos, nunca atrás de todos os campos. O mockup usa títulos predominantemente escuros; a proposta híbrida aprovada prevalece, podendo reservar pergaminho a títulos/aberturas de seção em vez de fundos extensos. Vidro e metal opacos, sem brilhos intensos.

## 9. Responsividade, estados e UX

- Duas colunas quando houver largura suficiente no conteúdo central; uma coluna quando os campos/cartões não couberem. Não medir só a largura do monitor. Preservar ordem coerente de leitura e foco.
- Cabeçalhos recolhíveis com indicador explícito e estado expandido/recolhido acessível. Lembrar preferências de apresentação conforme política técnica; não alterar dados de personagem ao recolher.
- Etiquetas com nomes completos, quebra de linha, detalhes acessíveis; não representar perícias como proficiências de armas sem dado de origem correspondente. Separar categorias conforme dados existentes.
- Links de consulta discretos, hover e foco distintos; tooltip não substitui nome acessível. Sem animações luminosas. Modo de jogo apresenta dados; modo de edição segue DESIGN-14 e fluxos vigentes.
- Estados sem dado: texto neutro (ex.: “Não definida”/“—”), sem inventar zero ou conteúdo. Conteúdo indisponível/pendente não gera controles falsamente funcionais.
- Não exibir quadro ou aba de sobrevivência, nem reservar espaço permanente para ela. Alertas biológicos relevantes, se fornecidos/autorizados, integram a área de condições/alertas do painel lateral, sem criar temporizadores, regras ou barras próprias nesta etapa.
- Respeitar dados autorizados; nunca tornar informações ocultas acessíveis por links, tooltips ou marcadores. Segurança e implementação são responsabilidade técnica.

## 10. Divergências do mockup e correções obrigatórias

A referência aprovada valida composição, materiais, estilo e hierarquia, não a exatidão da imagem. Na integração funcional:

| Divergência visível | Correção |
|---|---|
| Barra vermelha de PV reais ausente | Restaurar as duas barras independentes, azul sobre vermelho, e limiares da especificação DESIGN-03. |
| Lista de fontes e menu de Estamina omitidos | Restaurar acessos contextuais previstos em DESIGN-03. |
| BBA, iniciativa, deslocamento e DV misturados em três caixas | Restaurar quatro campos distintos em grade 2 × 2; valores fornecidos pelo sistema. |
| “Nenhuma condição ativa” com fixture de PV baixos | Usar estado fornecido pelo motor, não os exemplos incoerentes da imagem. |
| Proteções especiais omitidas | Restaurar seção recolhível definida em DESIGN-03. |
| Indicadores de alteração dos atributos omitidos | Restaurar estados e indicadores previstos em DESIGN-04 quando fornecidos. |
| Contorno ativo muito luminoso e cores variáveis de ícones | Uniformizar assets e estados DESIGN-05; reduzir brilho. |
| Campo Tamanho e Altura com texto corrompido | Renderizar rótulos e valores distintos em HTML. |
| Símbolo solar associado a divindade não definida | Utilizar representação religiosa neutra. |
| Cartão genérico Características e Habilidades | Preferir atalhos nos campos existentes, conforme refinamento; nenhum cartão dedicado a raça/classe. |
| Ornamentos volumosos nas laterais dos atributos | Simplificar elementos não essenciais para preservar espaço e legibilidade. |

Não copiar números de ataque, idiomas, proficiências, bônus sociais, estatísticas ou textos do mockup como dados oficiais. O retrato e a arte ilustrativa não são assets de produção aprovados para uso compulsório. Preservar o modo de edição, controles reais do Foundry e fontes funcionais das etapas anteriores.

## 11. Assets previstos (produção posterior)

- Dez selos sociais individuais: SVG quando vetorial; WebP/PNG transparente quando textura pictórica for essencial. Referência de master: 512 × 512 px, sem nomes/valores incorporados.
- Bússola moral: base gráfica e marcador de posição independentes, com rótulos dinâmicos; SVG preferencial.
- Miniaturas de divindades: vitral individual somente após validação iconográfica; fallback neutro reutilizável. Não presumir quantidade final de entidades.
- Faixa de pergaminho e ornamentos de divisória/cantos: componentes escaláveis, sem texto fixo; texturas discretas reutilizadas do design system.
- Ícones pequenos de consulta/expansão, reutilizando linguagem existente. Separar imagem decorativa de botão e área clicável.

Nomes, dimensões, formato e otimização finais dependem de DESIGN-15. Este ZIP inclui o mockup aprovado, não um conjunto recortado de sprites nem assets finais. Não enviar fontes junto ao pacote.

## 12. Critérios de aceite visual

1. Ficha larga integra cabeçalho, painel esquerdo, seis atributos, área central e navegação direita sem duplicação.
2. Arquivo da Catedral apresenta cartões escuros, ornamentação contida e detalhes em pergaminho.
3. Cartões adaptam-se de duas colunas para uma sem cortar campos ou criar overflow global.
4. Identidade compacta, raça e classe consultáveis em seus locais existentes; sem cartões dedicados duplicados.
5. Características detalhadas pertencem à aba Habilidades.
6. Posição social apresenta selo, nome e os quatro grupos de informação previstos.
7. Os dez selos previstos mantêm acabamento consistente e sem escala de raridade.
8. Tendência é legível por nome e posição indicada; divindade sem definição não exibe símbolo específico.
9. Antecedente tem resumo e consulta; idiomas/proficiências possuem etiquetas legíveis e separadas.
10. Desenvolvimento apresenta nível, Inspiração e acesso à progressão, sem segundo medalhão de identidade.
11. Não existe aba/cartão de Sobrevivência; somente alertas relevantes no painel lateral.
12. Recolhimento, links, foco e estados de ausência são reconhecíveis e preservam acessibilidade.
13. Componentes permanentes obedecem DESIGN-02 a DESIGN-05, incluindo as duas barras de vitalidade e grade 2 × 2.
14. Números, textos, ícones e estados são renderizados dinamicamente; não usar o mockup como imagem de fundo completa.
15. Nenhum cálculo, conteúdo oficial, ação automática ou dado persistido é introduzido por inferência visual.
16. Validar a aparência em larguras representativas (1200, 940, 600 e mínimo suportado), zoom e janela real quando a implementação for autorizada.

## 13. Checkpoint e continuidade

DESIGN-01 a DESIGN-06 encerrados quanto às definições visuais: 6/16 (37,5%). Assets de produção e integração continuam pendentes; não representa percentual de código concluído. Próxima etapa: DESIGN-07 — Aba Combate, exclusivamente apresentação de ações, ataques, manobras e demais resultados fornecidos pelas regras. Não alterar as fórmulas ou decidir mecânicas nesta etapa.

Documentação oficial do repositório não foi sobrescrita. Este documento e seu ZIP constituem a entrega visual para integração futura autorizada. As decisões de aparência aqui aprovadas podem ser referenciadas em DESIGN-SYSTEM.md e STATUS.md sem declarar implementação ou aceite técnico. CHANGELOG.md de produção só deve registrar mudanças efetivamente realizadas.



---

## Anexo — `DESIGN-07-COMBATE.md`

# D&D Concept — DESIGN-07 — Mesa de Guerra

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada; aba Combate, janela de ataque e cartões de chat aprovados. Assets finais, implementação e validação em Foundry pendentes. Sistema `dnd-concept`, Foundry 14.371, PT-BR.

## 1. Escopo, precedência e referências

O Estúdio Visual é responsável exclusivamente por UI, UX, composição e assets. O outro chat determina regras, cálculos, automações, dados, autorização, persistência e código. A interface apresenta os valores e estados entregues pelo motor; não cria regras a partir de mockups.

Referências permanentes: DESIGN-01 a DESIGN-06, DESIGN-SYSTEM.md, STATUS.md e ARCHITECTURE.md. STATUS.md registra a versão 0.1.2 instalada, aceite final F1 pendente e F2 não autorizada. Verificar o repositório local antes de qualquer integração. Este pacote não autoriza iniciar uma fase técnica.

Referências gráficas aprovadas no ZIP:

- `referencias/01-mesa-de-guerra.png` — 1585 × 992 px; primeira referência integrada da aba Combate.
- `referencias/02-configuracao-ataque.png` — 1140 × 1332 px; diálogo de ataque independente.
- `referencias/03-cartao-chat.png` — 880 × 1300 px; cartão de resultado e prancha cromática de comparação.
- `referencias/02-configuracao-ataque.svg` e `referencias/03-cartao-chat.svg` — originais vetoriais dos dois estudos estáticos. Podem conter imagens de referência incorporadas; não são componentes de produção.

A primeira imagem integrada foi selecionada como referência principal; as duas gerações repetidas da ficha não integram o pacote, pois não constituem os diálogos e cartões solicitados. A especificação textual prevalece sobre omissões ou incoerências das imagens. O mockup não é uma interface funcional nem fonte de valores oficiais.

## 2. Decisões aprovadas

| ID | Tema | Decisão |
|---|---|---|
| C01 | Composição | C — Mesa de Guerra; cartões compactos de armas e listas auxiliares. |
| C02 | Ações do turno | Indicadores individuais com disponibilidade. |
| C03 | Armas | Equipadas e ataques naturais disponíveis; filtro para demais armas. |
| C04 | Miniaturas | Reutilizar imagem do item em tamanho compacto. |
| C05 | Informações | Acerto, dano, tipo, alcance, brutal e crítico. |
| C06 | Modalidade | Padrão, total e oportunidade no cartão, quando aplicáveis. |
| C07 | Ataque total | Mostrar individualmente cada ataque da sequência. |
| C08 | Resultados | Acerto verde, erro cinza, brutal âmbar, crítico carmesim. |
| C09 | Manobras | Lista compacta de manobras, não grade de botões. |
| C10 | Habilidades | Atalhos vinculados à aba Habilidades. |
| C11 | Estamina | Opções pertinentes dentro da configuração de ataques e manobras. |
| C12 | Rolagens | Janela de configuração e opção de rolagem rápida. |
| C13 | Alvos | Exibir selecionados e permitir revisão na janela. |
| C14 | Chat | Cartões góticos compactos com resultados e detalhes recolhíveis. |
| C15 | Dano e efeitos | Separar componentes, resultado e ações autorizadas. |
| C16 | Seções | Recolhíveis, conservando preferências. |
| C17 | Ornamentação | Metal oxidado, couro escuro e símbolos de vitral discretos. |

Validação final: aba Combate aprovada; janela de ataque aprovada; cartões de chat aprovados; sem observações adicionais.

## 3. Conteúdo de referência (não normativo)

Livro do Jogador R95: capítulo I, p. 13 (opções de Estamina); capítulo de Combate, seções de ataques de oportunidade, tipos de ações, manobras e ataques brutais; seção de equipamentos e armas. A consulta realizada na definição visual identificou as categorias padrão, movimento, rodada completa/total, livre e rápida, além do ataque de oportunidade como contexto distinto. Os elementos críticos e brutais merecem representação própria. Conferir a edição e as decisões autorais no repositório antes da implementação; não usar este documento para resolver divergências de regras. Não importar conteúdo de outros RPGs.

## 4. Estrutura da ficha integrada

Preservar integralmente os componentes dos DESIGN-02 a DESIGN-05:

- Cabeçalho Heráldico com arte de vitral por função, nome, raça/classe, Selo Ancestral e controles da janela; sem brasão regional.
- Coluna esquerda permanente: retrato original do jogador, Relicário Gótico, PV temporários acima dos PV reais em escalas independentes, Estamina, CA e CA de toque, três resistências, grade 2 × 2 de BBA/iniciativa/deslocamento/DV, condições, proteções e favoritos.
- Seis Relicários Sacros na ordem FOR, DES, CON, INT, SAB, CAR, físicos âmbar e mentais azul de chumbo, modificador dominante, pontuação secundária, indicador de alteração quando fornecido e lupa independente.
- Única navegação à direita, com Combate ativo e os oito ícones de vitral aprovados. Preservar modos compactos e horizontal conforme DESIGN-05.
- Centro: título Combate em pergaminho fosco, régua de ações, cartões de armas, lista de manobras e atalhos de habilidades.

Distribuição larga proposta: régua na largura total; aproximadamente 65–70% para armas e 30–35% para manobras e habilidades. Em espaço reduzido, empilhar as seções sem ocultar controles ou cortar texto. Proporções são ponto de partida, não dimensões imutáveis. Conteúdo central rola independentemente dos componentes permanentes conforme etapas anteriores.

## 5. Régua de ações

Cinco tipos de ação: Padrão, Movimento, Total, Livre, Rápida. Oportunidade aparece em indicador separado, com divisor ou espaçamento claro, sem equipará-la a um sexto tipo de ação. Ícones de estudo: espada, passos, ampulheta, pena, raio e escudo. Molduras pequenas, fundo escuro, vidro fosco e símbolos claros.

Estados de apresentação: disponível (ícone de confirmação e texto), utilizada (marca distinta, tom reduzido), indisponível (cadeado ou símbolo de bloqueio e texto), estado desconhecido/fora de combate (rótulo neutro, quando pertinente). Não representar o conjunto como seis cargas independentes; a relação entre estados será fornecida pelo motor. Não inferir custos, limites ou disponibilidade pela cor ou sequência de mockup. O clique de consulta não consome recurso. Se houver edição manual autorizada, seguir a UX estabelecida pelo desenvolvimento, sem novos controles presumidos.

## 6. Cartões de armas e ataques

Cada cartão contém miniatura do item, nome, indicação de equipamento quando pertinente, categoria/tipo de ataque, tipo de dano, acerto efetivo, dano apresentado, alcance, margem brutal e informação de dano adicional quando disponível, margem crítica e multiplicador quando aplicáveis. Oferecer consulta ao item original e controle de favorito coerente com DESIGN-03. Ataques naturais ou outros ataques sem item associado usam a imagem correspondente quando existente ou ícone neutro; não inventar armas ou ataques.

O filtro inicial mostra equipadas e ataques naturais disponíveis. Demais armas podem ser consultadas por filtro. Não assumir que mostrar uma arma autoriza empunhá-la ou atacar. Usar estados claros para itens indisponíveis e valores ausentes, sem substituir por zero fictício. Nomes longos e dados personalizados devem permanecer legíveis.

Modalidades: Padrão, Total e Oportunidade somente quando fornecidas como pertinentes. Exibir seleção atual de forma inequívoca. Ao selecionar Total, mostrar a sequência fornecida pelo motor, uma linha por ataque, com identificação, acerto, dano e controles pertinentes. Não fixar quantidade de ataques, penalidades, modificadores ou ordem de consumo. Ataques individuais e execução do conjunto somente conforme ações efetivamente oferecidas. Não exibir oportunidade para uma arma por simples reprodução do mockup.

Botão principal Atacar abre configuração; opção rápida fica separada e acessível, com identificação explícita e comportamento definido pelo desenvolvimento. Distinguir rolar acerto, rolar dano e aplicar dano, quando essas etapas existirem. Não transformar o clique em efeito automático por pressuposição de design.

Dimensões de estudo (CSS px, ajustáveis): miniaturas 40–56, espaçamento entre cartões 8–12, texto comum 14, metadados 12–13, valores de acerto/dano 18–24. Garantir áreas de interação suficientes, foco visível e contraste. Usar fontes aprovadas no DESIGN-02; nenhuma fonte acompanha o pacote.

## 7. Manobras e habilidades

Manobras em lista compacta, com ícone pequeno, nome, acesso a detalhes e ação contextual quando disponível. Agrupamento editorial opcional: posturas, manobras físicas e movimentação, sem constituir categorias mecânicas oficiais. Exemplos visuais: Lutar na Defensiva, Defesa Total, Lutar na Ofensiva, Agarrar, Derrubar, Encontrão, Desarmar, Investida, Desengajar e Levantar-se. Catálogo, descrições, custos, requisitos e disponibilidade vêm do conteúdo validado. Não transcrever os textos breves do mockup como regras.

Atalhos de habilidades de combate apontam para documentos existentes, sem duplicação de cadastro ou suposição de que o personagem possui determinada habilidade. Exibir apenas as pertinentes que o sistema fornecer. Link para a aba Habilidades. Separar consulta de execução. Preservar expansão/recolhimento das seções e preferências de apresentação.

## 8. Janela de configuração de ataque

Diálogo independente de aparência mais sóbria que a ficha principal, com borda de bronze oxidado, fundo escuro e hierarquia objetiva. Referência `02-configuracao-ataque.png`.

Ordem visual: título e fechar; miniatura/nome/modalidade; modificador efetivo em destaque; alvo(s) selecionado(s) com revisão; modo de rolagem; opções de Estamina aplicáveis e saldo; ajuste circunstancial; acesso ao inspetor; visibilidade; cancelar e rolar ataque.

- Mostrar alvo por nome/imagem quando autorizado e lidar com nenhum, um ou vários alvos sem expor informações ocultas.
- Exibir Normal, Vantagem e Desvantagem quando pertinentes ao contrato da rolagem; não criar regras de combinação.
- Estamina: saldo atual/máximo e opções de gasto apresentadas pelo motor, com seleção clara, rótulos e indisponibilidade explicada. O exemplo 0–5 PE serve apenas à composição da janela de ataque demonstrada; não é escala universal para manobras ou outros gastos.
- Ajuste circunstancial e inspetor respeitam o fluxo de autorização; distinguir entrada solicitada e resultado efetivo. Não calcular o resultado a partir dos campos deste mockup.
- Visibilidade: representar as opções disponibilizadas pelo Foundry/sistema. A interface não altera a política de privacidade.
- Cancelar fecha a configuração sem solicitar execução. Rolar solicita a ação ao motor; processamento, consumo, validação e erros dependem da implementação autorizada. Controles desabilitados devem ter explicação acessível quando possível.

Referência de largura: aproximadamente 440–570 px em janela ampla, ajustável à janela real. Em janela estreita, empilhar campos; preservar ações finais acessíveis e rolagem interna. A prévia gráfica é estática, não um formulário funcional.

## 9. Identidade dos resultados

| Resultado | Símbolo | Texto/contorno | Fundo |
|---|---|---|---|
| Acerto | Espada | #91B69C | #25352B |
| Erro | X | #B8AA92 | #29231C |
| Brutal | Espadas cruzadas | #C7AD73 | #40301D |
| Crítico | Caveira | #D9877F | #402321 |

Cores, texto e símbolo identificam o estado; não depender somente de cor. Preservar legibilidade em escala reduzida. Sem sangue animado, flashes, pulsação contínua, neon ou brilho triunfante. Resultados pendentes/ocultos não devem receber uma classificação que ainda não foi fornecida.

## 10. Cartões de resultados no chat

Referência `03-cartao-chat.png`. Usar cartão compacto compatível com a coluna real do chat, sem depender da ficha aberta. Cabeçalho com retrato original e identificação autorizada de personagem e ação. Mostrar alvo(s) autorizado(s), dado apresentado, modificador e resultado, estado identificado em faixa discreta, detalhamento recolhível e componentes de dano por tipo/origem quando fornecidos. Total recebe destaque numérico. Distinguir dano rolado, absorvido, aplicado e efeitos quando essas informações estiverem disponíveis e autorizadas; não confundi-los nem inferir consequência. Manter ações como Consultar efeitos e Aplicar dano somente quando autorizadas e pertinentes. Se já executada, representar estado com clareza, sem sugerir nova aplicação inadvertida. O histórico e a reversão seguem a arquitetura do desenvolvimento.

A faixa de quatro variações na parte inferior da prancha é apenas comparação artística: não incluir em cada cartão individual. O exemplo 18 + 8 = 26, dano 10 + 6 = 16 e alvo Mercenário são dados fictícios de design. Não pressupor acerto, dano, crítico, brutal ou resultado de resistência a partir deles. Não revelar CA oculta, resistências, origens secretas ou outros dados não autorizados, inclusive em tooltips, conteúdo recolhido e atributos de acessibilidade.

Para ataque total ou múltiplos alvos, apresentar seções/linhas identificadas, evitando cartões enormes ou perda de associação entre ação e alvo; organização exata pode ser refinada com fixtures reais. Texto e botões devem refluír em chat estreito. Largura de estudo: 280–440 px; validar no Foundry quando autorizado.

## 11. Linguagem gráfica e assets

Base #171614, couro #29231C, contornos #716047, ouro envelhecido #B39A68, texto #E9DDC6, títulos #D5B681, secundário #B8AA92. Metal oxidado, pergaminho fosco e símbolos de vitral com saturação moderada. Reutilizar componentes existentes; não gerar novos cabeçalhos por arma, classe ou aba. Paleta de resultados conforme seção 9.

Assets futuros: moldura reutilizável dos cartões, faixa de seção, ícones de ação/manobra/resultado e variantes de estado, miniaturas de fallback. Reutilizar ícones e imagens dos itens originais. SVG ou imagens com transparência conforme DESIGN-15; manter conteúdo dinâmico em elementos de interface, não incorporado ao fundo. PNGs e SVGs deste ZIP são referências, não assets independentes finais. Não recortar a ficha como template de produção. Produção e licenciamento final de imagens, fontes e ícones permanecem pendentes.

## 12. Correções obrigatórias do mockup e limites

A primeira imagem integrada aprovada mostra PV reais acima dos temporários, organização de estatísticas secundárias incompleta, estados de ações ilustrativos, modalidades de ataque exibidas indiscriminadamente e exemplos de habilidades/manobras não validados. Corrigir a barra azul acima da vermelha, manter escalas independentes, restaurar a grade 2 × 2 e o restante dos componentes permanentes. Separar Oportunidade dos cinco tipos de ação, preservar os indicadores de alteração dos atributos, corrigir inconsistências de ícones e reduzir brilho excessivo. Não copiar a condição “Nenhuma condição ativa” ou outros estados em conflito com dados reais. Nenhuma modalidade, habilidade, custo, dano, alcance ou regra é autorizada pela imagem. As duas gerações alternativas de ficha foram descartadas como referências finais por repetirem a composição em vez dos componentes solicitados.

O diálogo e o chat foram produzidos como estudos vetoriais/PNG separados para controle de textos e proporções. Nenhum dos três mockups foi executado no Foundry. As medidas são propostas, não testes de responsividade.

## 13. Critérios de aceite visual e de interação

1. A aba Combate mantém todos os componentes permanentes aprovados e a navegação única.
2. Régua identifica os cinco tipos de ação e separa Oportunidade; estados têm texto e símbolo.
3. A régua representa estados fornecidos, sem pressupor economia de ações independente.
4. Filtro inicial exibe equipadas e ataques naturais disponíveis; demais consultáveis.
5. Cartões apresentam miniatura, nome e os seis grupos de informação ofensiva aprovados.
6. Brutal e crítico são distintos, inclusive quando a cor não é percebida.
7. Modalidades só aparecem quando pertinentes e seleção é inequívoca.
8. Sequências de ataque total mostram cada ataque fornecido individualmente.
9. Atacar abre configuração e opção rápida é identificável separadamente.
10. Manobras aparecem em lista compacta com acesso a descrição e ação pertinente.
11. Habilidades e favoritos reutilizam documentos originais, sem duplicação.
12. Diálogo apresenta alvos revisáveis, opções pertinentes de rolagem e Estamina, ajuste, inspetor, visibilidade e ações finais.
13. Cartão de chat diferencia dado, modificador, resultado, componentes de dano, total e ações autorizadas.
14. Detalhes são recolhíveis; a faixa de comparação cromática não aparece em cartões individuais.
15. Ausência, indisponibilidade e pendência são representadas sem números inventados.
16. Informações ocultas permanecem ocultas em todas as superfícies.
17. Seções recolhíveis conservam preferências e layout se adapta sem overflow global.
18. Validar foco, teclado, contraste, quebra de nomes, escala, estados desabilitados e larguras representativas (1200, 940, 600 px e mínimo suportado; chat estreito), quando houver implementação autorizada.
19. Usar UI dinâmica e assets reutilizáveis; nenhuma regra ou cálculo é inferido dos mockups.
20. Preservar direção melancólica, discreta, religiosa e decadente, sem ornamentação que prejudique o uso.

## 14. Checkpoint e continuidade

DESIGN-01 a DESIGN-07 encerrados quanto à definição visual: 7/16 = 43,75%. Próxima etapa: DESIGN-08 — Perícias. A aprovação visual não constitui aceite técnico nem autorização de F2. Nenhum arquivo oficial ou código de produção foi modificado. O Codex poderá referenciar estas decisões em DESIGN-SYSTEM.md e STATUS.md, mediante integração autorizada, sem declarar funcionalidades implementadas; CHANGELOG.md de produção deve refletir alterações efetivamente realizadas.



---

## Anexo — `DESIGN-08-PERICIAS.md`

# D&D Concept — DESIGN-08 — Arquivo dos Saberes

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada. Aba Perícias, janela de perícia e cartão de Forçar aprovados sem observações adicionais. Assets finais, implementação e validação no Foundry pendentes.

## 1. Escopo e precedência

Estúdio Visual: UI, UX, composição, iconografia e referências gráficas. O desenvolvimento em outro chat é responsável por regras, fórmulas, dados, permissões, execução e automações. O design recebe estados e valores fornecidos pelo sistema; não estabelece fórmulas nem interpretações mecânicas. Sistema `dnd-concept`, Foundry 14.371, interface PT-BR.

Referências permanentes: DESIGN-01 a DESIGN-07, DESIGN-SYSTEM.md, PROJECT.md, AGENTS.md, ARCHITECTURE.md, DATA-SCHEMA.md, STATUS.md. O STATUS.md disponível, de 15/12/2026, registra 0.1.2 instalada, aceite final F1 pendente e F2 não autorizada. Conferir o repositório local antes de integrar. Esta aprovação visual não é autorização para implementação de fase técnica.

A especificação textual prevalece sobre divergências de composição nos mockups; os componentes permanentes continuam subordinados às suas especificações aprovadas. Não utilizar as imagens completas como fundos interativos nem copiar seus números como conteúdo oficial.

## 2. Decisões aprovadas

| ID | Tema | Decisão |
|---|---|---|
| P01 | Composição | C — Arquivo dos Saberes. |
| P02 | Categorias | Âmbar para físicas, azul para mentais, violeta para sociais. |
| P03 | Responsividade | Grupos lado a lado quando houver espaço; empilhados em janelas estreitas. |
| P04 | Densidade | Apresentação compacta e detalhada selecionáveis. |
| P05 | Treinamento | Símbolo e identificação textual. |
| P06 | Inepto | Indicador independente de penalidade. |
| P07 | Ofícios e Conhecimentos | Grupos recolhíveis com especializações individuais. |
| P08 | Busca | Por nome em tempo real. |
| P09 | Filtros | Categoria, treinamento, favoritos e Inepto. |
| P10 | Ordenação | Somente alfabética. |
| P11 | Favoritos | Sem controle de favoritos na aba. |
| P12 | Rolagens | Clique no total abre configuração, com opção rápida. |
| P13 | Inspetor | Pequena lupa independente em cada linha. |
| P14 | Estamina | Opções pertinentes na janela de configuração. |
| P15 | Forçar | Controle contextual no cartão de chat. |
| P16 | Confirmação | Apresentar risco e possível condição antes de confirmar. |
| P17 | Edição | Resumo no modo Jogo; controles de distribuição no modo Edição. |
| P18 | Ornamentação | Selos de categoria em vitral e linhas de leitura sóbrias. |

Validação final: Aba Perícias — Aprovado; Janela de perícia — Aprovado; Cartão de Forçar — Aprovado. Observações: nenhuma.

## 3. Referências de conteúdo (não normativas)

Livro do Jogador R95, capítulo II: p. 21 (treinamento, graduação, Inepto e pontuação máxima); pp. 22–26 (perícias físicas, Atletismo e Ofícios); pp. 27–29 (mentais); pp. 30 em diante (sociais); p. 36 (Forçar); capítulo I, p. 13 (Estamina). As condições Exaurido, Estressado e Frustrado também são descritas na p. 372. O catálogo, as fontes de treinamento, os atributos aplicáveis, os limites, as opções de rolagem e as consequências dependem da revisão validada pelo desenvolvimento. Exemplos do mockup não constituem catálogo integral. Não importar categorias de outros RPGs.

## 4. Layout integrado

Preservar DESIGN-02 a DESIGN-05: cabeçalho Heráldico por função, retrato convencional do jogador, Selo Ancestral, painel lateral permanente, seis Relicários Sacros e navegação única com Perícias selecionada. Não acrescentar brasão regional, aba Sobrevivência ou navegação redundante.

Área central: título Perícias em pergaminho fosco; faixa de pesquisa e filtros; seletor Compacta/Detalhada; três grupos com cabeçalho, selo e lista. Em largura suficiente, três colunas com alinhamento dos números; em largura intermediária, permitir duas colunas ou empilhamento conforme espaço útil; em janela estreita, uma coluna. O arranjo intermediário é proposta de implementação visual, não decisão dimensional final. Nunca truncar nomes essenciais, controles ou indicadores. Evitar colunas excessivamente estreitas para forçar três grupos simultâneos. Conteúdo central com rolagem independente conforme DESIGN-05; conservar acesso aos componentes permanentes conforme regras responsivas já aprovadas.

## 5. Paleta e iconografia

| Elemento | Fundo | Acento | Símbolo conceitual |
|---|---|---|---|
| Físicas | `#3D3223` | `#C7AD73` | Braço flexionado |
| Mentais | `#293440` | `#91B0CB` | Livro aberto |
| Sociais | `#44313E` | `#B99AB9` | Diálogo |
| Superfície geral | `#171614` / `#211D18` | `#716047` | — |
| Linhas e cartões | `#29231C` | `#514536` | — |
| Texto principal | — | `#E9DDC6` | — |
| Texto secundário | — | `#B8AA92` | — |
| Moldura e ornamento | — | `#B39A68` / `#D5B681` | Bronze oxidado |
| Treinada / benefício | — | `#91B69C` | Confirmação / seta ascendente |
| Não treinada | — | `#B8AA92` | Círculo vazio |
| Inepto / penalidade | — | `#D9877F` | Alerta / seta descendente |
| Forçar | `#30201E` | `#96463E` / `#D9877F` | Corrente tensionada |

Os três selos têm silhueta comum e vidro fosco, com diferenças cromáticas apenas no preenchimento. Não produzir uma ilustração por perícia. A cor do grupo não expressa treinamento, vantagem ou resultado. Não usar brilho, neon, metal excessivamente polido ou decoração atrás dos textos. Preservar a direção Vitrais da Decadência. Cores são referências de design; validar contraste no Foundry e ajustar sem perder a identidade.

## 6. Lista de perícias

Modo Compacta: nome, treinamento (símbolo e texto), graduação, total efetivo como ação principal e lupa independente. Inepto aparece como marcador adicional, não substitui treinamento. Valores ausentes não se confundem com zero. Nomes extensos podem quebrar linha. Manter cabeçalhos alinhados e números tabulares. O total é visualmente dominante sem ocupar um cartão separado para cada perícia.

Modo Detalhada: acrescentar atributo(s) aplicável(is), modificadores e fontes adicionais autorizadas conforme dados disponíveis. Não fixar colunas de cálculo que o sistema não ofereça. Permitir leitura em linhas auxiliares quando necessário. A lupa consulta a composição do valor; o total abre a configuração da rolagem, não o inspetor. A opção rápida deve ser identificável e acessível por controle ou gesto documentado pelo desenvolvimento; não disparar testes ao expandir um grupo.

Treinamento e Inepto são indicadores independentes. Mostrar simultaneamente quando pertinente. Alterações positivas/negativas fornecidas pelo sistema podem usar seta, sinal, valor e cor; um total negativo não demonstra por si só a existência de um efeito temporário. Não derivar um estado de treinamento apenas do valor de graduação nem presumir a possibilidade de rolar uma especialização. Somente ações pertinentes devem aparecer.

Dimensões de estudo ajustáveis (CSS px): texto de linha 13–14, metadados 12–13, total 16–20, selo de categoria 32–44, espaçamento entre linhas 4–8, altura de linha compatível com controles acessíveis. Usar Cinzel em títulos cerimoniais, Cormorant Garamond em cabeçalhos e Source Sans 3 na leitura funcional, conforme DESIGN-02. Nenhuma fonte acompanha o ZIP.

## 7. Pesquisa, filtros, ordenação e favoritos

Busca por nome em tempo real, incluindo nomes de especializações. Recomenda-se busca tolerante a maiúsculas e acentos. Filtros: categoria, treinamento, favoritos e Inepto; manter identificação clara dos filtros ativos, permitir limpá-los e exibir estado vazio útil. Em busca, apresentar correspondências dentro dos respectivos grupos, sem ocultar o contexto. A combinação exata dos filtros é proposta de UX; conservar critérios simultâneos de forma previsível.

Ordenação exclusivamente alfabética PT-BR dentro de cada categoria, inclusive especializações; não incluir seletor de ordenação, opção por total ou ordenação manual. O filtro Favoritos consulta os atalhos existentes no painel lateral. Não exibir estrela, botão de adicionar/remover favorito ou gestão de favoritos nesta aba. A gestão continua no painel lateral conforme DESIGN-03. Não criar uma segunda lista persistente de favoritos.

## 8. Especializações e edição

Ofícios e Conhecimentos aparecem como grupos recolhíveis, com contagem informativa quando útil. Cada especialização mantém sua própria identificação, graduação, treinamento, total e controles pertinentes. Não tratar o cabeçalho do grupo como uma perícia com valor compartilhado. Ordem alfabética das especializações; incluir personalizadas quando fornecidas pelo sistema. Não inferir que todos os Ofícios possuem rolagem: apresentar apenas ações autorizadas.

Modo Jogo: valores de consulta, rolagens pertinentes e inspeção. Modo Edição: mostrar campos autorizados de graduação, treinamento e resumo dos pontos/limites fornecidos pelo sistema. Não oferecer edição direta de totais derivados. Preservar distinção entre edição, consulta e rolagem. O fluxo de salvar, cancelar, validar e persistir será definido pela arquitetura existente; não criar novas regras de progressão. O mockup aprovado ilustra o modo Jogo; a aparência final dos campos de edição ainda será detalhada no DESIGN-14.

## 9. Configuração de teste

Reutilizar a linguagem de diálogo do DESIGN-07: janela compacta, couro escuro, contorno discreto, título da perícia e categoria, modificador apresentado, estado de treinamento, lupa e opções pertinentes.

- Atributo aplicável: seletor somente quando o sistema oferecer alternativas; exemplo visual Atletismo, Força/Destreza.
- Modo da rolagem: opções pertinentes, com seleção visível e textos completos.
- Estamina: saldo e opções autorizadas para aquele teste. A faixa de 0 a 3 PE do estudo é demonstrativa; não codificar limites pelo desenho.
- Ajuste circunstancial e visibilidade: controles coerentes com as opções fornecidas e permissões existentes.
- Rodapé: Cancelar e Rolar teste. Cancelar não executa nem consome recursos. A rolagem rápida é alternativa de interface, com comportamento definido pelo desenvolvimento.

Não revelar CD, modificadores ocultos, resultados cegos ou informações do mestre por conveniência gráfica. Não pressupor que todo teste oferece as mesmas opções. Atualizar valores apresentados de acordo com dados do sistema, sem implementar cálculo no componente de visualização.

## 10. Chat e Forçar

Cartão compacto consistente com DESIGN-07: identificação do personagem e da perícia, dado(s), modificador(es) e resultado quando autorizados; detalhes recolhíveis. CD somente quando autorizada. Estado de sucesso/falha fornecido pelo motor, sem inferência a partir de 1 ou 20 naturais. Quando resultado não puder ser conhecido pelo jogador, utilizar estado neutro autorizado.

Forçar é controle contextual no cartão do teste original, não botão global na lista. Mostrar a opção somente se o sistema a disponibilizar, respeitando permissões e visibilidade. Usar símbolo de corrente tensionada e rótulo explícito `Forçar teste`. A confirmação deve apresentar o nome da perícia, a nova rolagem conforme informação do sistema, o risco e a possível condição negativa antes da execução. Oferecer Cancelar e Confirmar Forçar, além de consulta à condição. Cancelar fecha o diálogo sem executar. Após confirmação, exibir o resultado vinculado ao teste original e o estado atualizado fornecido pelo sistema. Não duplicar ações nem inferir disponibilidade a partir da imagem.

| Grupo | Condição indicada no R95 | Símbolo de estudo |
|---|---|---|
| Físicas | Exaurido | Vigor reduzido |
| Mentais | Estressado | Mente |
| Sociais | Frustrado | Expressão abatida |

Reutilizar a iconografia das condições na aba Efeitos e no painel lateral; harmonização final na etapa DESIGN-12. Não confundir Exaurido com Exaustão. Os textos da confirmação não definem duração, acumulação ou aplicação de penalidades: consultar as descrições autorizadas. O exemplo `+1d6` é referência do R95, não uma implementação nesta etapa.

## 11. Arquivos gráficos e produção futura

| Arquivo no ZIP | Dimensões / finalidade |
|---|---|
| `referencias/01-arquivo-dos-saberes.png` | 1586 × 992; ficha integrada aprovada. |
| `referencias/02-configuracao-pericia.png` | 1040 × 1280; diálogo aprovado. |
| `referencias/02-configuracao-pericia.svg` | ViewBox 520 × 640; referência vetorial estática. |
| `referencias/03-cartao-forcar.png` | 1520 × 1040; cartão e confirmação lado a lado. |
| `referencias/03-cartao-forcar.svg` | ViewBox 760 × 520; referência vetorial estática. |

Produzir posteriormente três selos independentes com fundo transparente, ícone de Forçar e símbolos de estados em SVG ou WebP transparente, conforme DESIGN-15. Utilizar controles HTML/CSS e dados dinâmicos, não rasterizar textos, números, filtros, botões ou linhas inteiras. Reutilizar molduras, divisórias, ícones de lupa e padrões de diálogo existentes. Os SVGs anexados são pranchas de referência, não componentes prontos para produção. Não há código funcional neste pacote.

## 12. Ressalvas dos mockups

- A barra azul segmentada deve estar acima da barra vermelha de PV reais, com escalas independentes conforme DESIGN-03. A legenda numérica não substitui a barra real.
- Restaurar BBA, iniciativa, deslocamento e DV na grade 2 × 2; não copiar valores e rótulos inconsistentes do painel gerado.
- Remover o seletor `Ordenação: Alfabética` da imagem: não existe outro modo aprovado.
- Ordenar as especializações alfabeticamente (Carpintaria antes de Forjaria, por exemplo).
- Usar o símbolo de Perícias aprovado no DESIGN-05 no título, evitando as espadas residuais da aba Combate.
- Reduzir o brilho dos contornos e a ornamentação excessiva; preservar as cores e formas dos componentes anteriores.
- A imagem mostra somente um recorte da lista; não omitir perícias ou inventar graduações, totais ou treinamento.
- A prancha de Forçar mostra cartão e diálogo lado a lado para comparação; durante o jogo o diálogo é contextual, não uma coluna permanente do chat.
- A opção de rolagem rápida e o modo Detalhada/Edição não são demonstrados integralmente na imagem estática; seguir os requisitos textuais. Dimensões definitivas, contraste e funcionamento dependem de validação no Foundry.

## 13. Critérios de aceite visual e UX

1. Perícias é a única aba ativa, sem navegação duplicada.
2. Cabeçalho, retrato, atributos, painel lateral e navegação preservam os DESIGN-02 a DESIGN-05.
3. Os três grupos têm selos próprios e cores âmbar, azul e violeta, com texto legível.
4. Grupos se reorganizam sem sobreposição ou corte de controles em largura reduzida.
5. Alternar Compacta/Detalhada modifica densidade sem perder informações essenciais.
6. Nomes longos, especializações e totais permanecem legíveis e alinhados.
7. Treinada/não treinada são distinguíveis por símbolo e texto.
8. Inepto permanece um indicador independente, coexistindo com outros estados quando fornecidos.
9. Ofícios e Conhecimentos expandem/recolhem sem mesclar especializações.
10. Busca em tempo real encontra nomes e especializações; estado vazio permite limpar filtros.
11. Filtros aprovados estão presentes, com estados selecionados claros.
12. Ordem alfabética fixa por grupo e especialização; nenhum seletor de ordenação.
13. Filtro Favoritos usa atalhos existentes; não há controle de edição de favoritos na aba.
14. Clique no total abre configuração; opção rápida acessível e identificável.
15. Lupa independente abre o inspetor, sem executar rolagem.
16. Diálogo mostra seleção de atributo apenas quando pertinente e opções de Estamina fornecidas pelo sistema.
17. Ajuste circunstancial, visibilidade e ações do diálogo são legíveis e consistentes com DESIGN-07.
18. Modo Jogo não expõe campos de distribuição; modo Edição apresenta somente controles autorizados.
19. Cartão de chat é compacto, com detalhes recolhíveis e informações permitidas.
20. Forçar aparece no cartão original apenas quando disponibilizado; confirmação exibe risco, possível condição e ações claras.
21. Cancelar, consultar condição e inspeção não se confundem visualmente com executar.
22. Cor não é o único meio de expressar estado; foco, tooltips e contraste são verificados.
23. Nenhuma regra, valor ou disponibilidade é inferida do mockup; os componentes representam dados do sistema.

## 14. Encerramento e continuidade

DESIGN-08 concluído quanto à definição visual: 8 de 16 etapas (50%). Próxima etapa: DESIGN-09 — Inventário. Este documento e os arquivos gráficos são referências aprovadas para o futuro handoff. Não modifica os arquivos oficiais do repositório local, regras nem código. A atualização de documentação técnica e status de implementação depende do chat de desenvolvimento. Assets definitivos, testes de responsividade, acessibilidade e validação em Foundry permanecem pendentes.



---

## Anexo — `DESIGN-09-INVENTARIO.md`

# D&D Concept — DESIGN-09 — Acervo do Viajante

**Revisão:** 1.0 | **Data:** 16/12/2026 | **Aprovação visual:** Lucas

**Estado:** definição visual encerrada; 22 decisões aprovadas, composição da imagem 3 escolhida, referências complementares aceitas em princípio. Assets independentes definitivos, implementação e validação no Foundry pendentes. As pranchas complementares deste pacote são extrações e esquemas derivados da composição e das decisões aprovadas, não novas imagens individualmente validadas.

## 1. Escopo e precedência

Estúdio Visual: UI, UX, composição, iconografia e referências gráficas. O outro chat é responsável por regras, cálculos, estrutura de dados, segurança, permissões e automações. Não alterar código ou documentos oficiais por força deste design. Sistema `dnd-concept`, Foundry 14.371, PT-BR. Conferir STATUS.md e o repositório local antes de integrar. Aprovação visual não autoriza iniciar F2 nem declara a ficha implementada.

Preservar DESIGN-01 a DESIGN-08, em especial a composição Heráldica, painel permanente, Relicário Gótico de camada dupla, seis Relicários Sacros, navegação única e atalhos de favoritos. A especificação escrita prevalece sobre divergências dos mockups. Nenhuma imagem de ficha inteira deverá ser utilizada como fundo funcional.

## 2. Decisões aprovadas

| ID | Tema | Decisão |
|---|---|---|
| I01 | Composição | C — Acervo do Viajante. |
| I02 | Equipamentos | Efígie central com espaços de equipamento. |
| I03 | Efígie | Gravura anatômica medieval neutra. |
| I04 | Empunhadura | Seção própria vinculada aos equipamentos existentes. |
| I05 | Espaços vazios | Visíveis com símbolos discretos. |
| I06 | Carga | Relicário horizontal com limiares e inspetor. |
| I07 | Moedas | Quatro moedas ilustradas e janela de gerenciamento. |
| I08 | Lingotes | Itens transportáveis na lista de pertences. |
| I09 | Pertences | Recipientes expansíveis com itens individuais. |
| I10 | Capacidade de recipientes | Ocupação e capacidade quando pertinentes. |
| I11 | Movimentação | Arrastar e soltar, com alternativa por menu. |
| I12 | Linhas de item | Miniatura, nome, quantidade, peso e estado. |
| I13 | Raridades | Molduras discretas, cores e identificação textual. |
| I14 | Identificação | Desconhecido, aura conhecida, identificado. |
| I15 | Durabilidade | Barra de PV e dureza nos detalhes, alerta na lista. |
| I16 | Sintonização | Selo circular de progresso e estado resumido. |
| I17 | Consumíveis/cargas | Quantidade e cargas distintas, controle contextual. |
| I18 | Pesquisa | Busca por nome, categorias e estados autorizados. |
| I19 | Arte | Pintura semirrealista medieval, desgastada e melancólica. |
| I20 | Favoritos | Administrados pelo painel lateral, sem estrelas nas linhas. |
| I21 | Responsividade | Equipamentos e pertences lado a lado; empilhados em janelas estreitas. |
| I22 | Seções | Recolhíveis, conservar preferências do jogador. |

Composição da imagem 3 aprovada sem observações. Confirmação posterior: “aprovados”.

## 3. Fontes de conteúdo

Livro do Jogador R95: p. 270 (moedas, lingotes e armas); pp. 275–280 (equipamentos, armaduras, escudos, minérios, bens e serviços); seção de itens para viagens (mochilas e recipientes); pp. 375–376 (capacidade de carga, materiais, dureza e PV de objetos). Livro dos Itens Mágicos R09: pp. 3–4 (sintonização, raridades, identificação, locais corporais); capítulo X (Mochila Extra-planar). DATA-SCHEMA.md registra conceitos de equipamento, cargas, durabilidade, visibilidade e referências. Essas fontes orientam o conteúdo exibido; não recalcular nem criar regras na camada visual. Exemplos são demonstrativos.

## 4. Layout integrado

- Cabeçalho Heráldico por função, retrato convencional, selo de nível e seis Relicários Sacros em linha, conforme etapas anteriores.
- Painel esquerdo: manter PV temporários segmentados acima de PV reais, Estamina, CA/toque, resistências, grade BBA/iniciativa/deslocamento/DV, condições, proteções e favoritos. Não substituir por widgets de inventário.
- Centro: título Inventário/Acervo do Viajante, faixa superior com Relicário de Carga à esquerda e Bolsa do Mercador à direita. Abaixo, equipamentos à esquerda, pertences à direita. Empunhadura abaixo da efígie. Detalhes do item selecionado abaixo ou em painel contextual, sem deslocar a navegação. Em janelas menores, empilhar e permitir abrir detalhes em janela própria. Não criar nova aba global de detalhes.
- Navegação direita única, Inventário selecionado, rolagem independente do conteúdo. Preservar modo Jogo/Edição definido no projeto.

## 5. Paleta e tipografia

| Uso | Referência |
|---|---|
| Fundo obsidiana | `#171614` |
| Couro elevado / cartões | `#29231C` |
| Superfície secundária | `#211D18` |
| Bronze de contorno | `#716047`, `#B39A68` |
| Títulos / ações | `#D5B681` |
| Texto principal / secundário | `#E9DDC6`, `#B8AA92` |
| Benefício / estado íntegro | `#668D73`, `#91B69C` |
| Atenção | `#BC9A45`, `#C7AD73` |
| Danificado / alerta | `#B95149`, `#D9877F` |
| Sintonização | `#7297B7`, `#91B0CB` |

Cinzel para títulos cerimoniais, Cormorant Garamond para seções, Source Sans 3 para dados e controles, respeitando os fallbacks das etapas anteriores. Números tabulares, linhas de leitura claras, contraste verificado na implementação. Sem fontes remotas obrigatórias, brilho excessivo, partículas ou ornamentação atrás do texto. Dimensões sugeridas, não fixas: miniaturas 32–44 px; alvo de interação confortável (aprox. 34–44 px); espaçamento 6–12 px. Ajustar no Foundry real.

## 6. Efígie do Viajante

Gravura anatômica neutra, corpo inteiro, pergaminho envelhecido fosco, não retrato nem renderização de armadura dinâmica. Usar os espaços abaixo como representação das localizações do R09 (13 categorias, expandidas em 16 posições visuais):

| Coluna esquerda | Coluna direita |
|---|---|
| Cabeça | Dedo I |
| Face | Dedo II |
| Pescoço | Cintura |
| Ombros | Pés |
| Corpo (dorso) | Vestimenta |
| Antebraço | Bijuteria I |
| Pulso | Bijuteria II |
| Mão (luvas/manoplas) | Bijuteria III |

Cada espaço mostra nome e miniatura do item ou símbolo neutro e “Vazio”. Seleção com borda de bronze clara e foco visível. Nome/tooltip identifica o espaço; abrir detalhes ou menu pertinente ao clicar. A efígie pode ter marcações anatômicas, mas não duplicar controles/itens ou criar novas posições mecânicas. A ocupação é fornecida pelo sistema. Adaptar a lista e a efígie quando houver menos largura; não esconder espaços vazios.

Empunhadura: painel separado, exemplificado por mão principal e secundária; apresentar itens empunhados, opções de troca e estados autorizados. Escudo e arma devem remeter aos mesmos registros de inventário, não gerar instâncias duplicadas. Compatibilidade, número de mãos e ações de equipar são fornecidos pelo desenvolvimento. Não inferir ocupação por ilustração.

## 7. Relicário de Carga

Peso atual / referência máxima em kg; barra proporcional, limiares anotados e estado textual fornecidos pelo sistema. Inspetor apresenta fontes do peso, incluindo moedas, equipamentos e recipientes conforme regras implementadas. Não deduzir limites ou consequências pela imagem; apresentar excesso sem recortar o valor numérico. Alertas associados a efeitos relevantes podem surgir no painel lateral, sem duplicar a barra permanentemente. As cores propostas são verde envelhecido, âmbar e carmesim; não substituem texto ou marcas de limiar. Exemplo 42,5 / 150 kg não é regra.

## 8. Bolsa do Mercador

Quatro moedas ilustradas (PL platina, PO ouro, PP prata, PC cobre), com nomes e números dinâmicos. Referências cromáticas: platina `#B0B9C0`, ouro `#C7AD73`, prata `#B8B4AC`, cobre `#BD835F`. Gravuras abstratas, sem brasões regionais não definidos. Abrir janela de gerenciamento com recebimento, pagamento, conversão e revisão das operações quando disponíveis; exibir peso das moedas e valores autorizados. Não presumir conversões, custos ou transações. Lingotes ficam como itens em Pertences, não como quinta moeda ou área de patrimônio duplicada.

## 9. Pertences e recipientes

Lista com agrupamentos por localização: no personagem, mochila, aljava e demais recipientes existentes. Cabeçalho de recipiente com miniatura, nome, ocupação/capacidade (kg, unidades ou outra medida adequada), contador quando útil e expansão/recolhimento. Preservar hierarquia visual em recipientes aninhados, quando suportados. Espaço livre e capacidade são dados do sistema, inclusive recipientes mágicos; não somar automaticamente subtotais na UI. Busca por nome, filtros por categoria e estados autorizados; apresentar estado vazio e limpar filtros. Busca tolerante a acentos é recomendação de UX, não requisito mecânico.

Cada linha: miniatura, nome visível, quantidade, peso com unidade e indicação clara se unitário ou total, estado(s) pertinente(s), alerta de dano quando aplicável, controle contextual. Quantidade e cargas/usos são informações independentes. Sem estrelas de favoritos. Menu “Mover para…” é alternativa ao arrastar e soltar; indicar destino, quantidade quando pertinente, estados de sucesso/erro e opções de cancelamento. Evitar mudanças apenas por arrastar sem confirmação visual de destino. Ações de equipar, remover, usar, dividir, descartar ou transferir aparecem somente quando autorizadas; confirmação para operações destrutivas conforme política do projeto. Não implementar operações nesta etapa.

## 10. Raridade, identificação e aura

| Raridade/estado visual | Moldura | Fundo |
|---|---|---|
| Mundano (visual, não raridade mágica) | `#817665` | `#29231C` |
| Incomum | `#88A68E` | `#26342A` |
| Raro | `#7297B7` | `#253442` |
| Muito Raro | `#A38CB5` | `#352B40` |
| Lendário | `#C7AD73` | `#3D3223` |
| Artefato Lendário | `#BC837A` | `#392725` |

Molduras sóbrias, rótulos e pequenos símbolos, sem depender só da cor. Reutilizar padrão em inventário, combate, detalhes e biblioteca. Identificação em três estados visuais: desconhecido (nome/aparência públicos e moldura neutra); aura conhecida (mesma aparência, mostrar somente aura autorizada); identificado (mostrar identidade e propriedades autorizadas). Não deduzir raridade a partir da aura. Não vazar dados ocultos por cor, ícone, miniatura, nome de arquivo, tooltip, busca, ordenação, filtro, inspetor, preço ou outros metadados. Mestre consulta dados conforme permissão. A UI deve receber somente informações autorizadas; ocultação puramente visual não substitui controles de acesso. Símbolos de aura são distintos de raridade; nenhuma associação mecânica por cor.

## 11. Detalhes do item

Painel ou janela contextual: miniatura, nome autorizado, categoria, descrição, peso, quantidade, material/minério, valor e propriedades quando conhecidos. Exibir referência ao documento original e enciclopédia quando pertinente. Armas e armaduras apresentam informações pertinentes em seus respectivos detalhes, sem repetir o cartão de combate inteiro. Durabilidade: PV atual/máximo, barra proporcional, dureza e alerta textual se danificado; não confundir com PV do personagem. Sintonização: selo circular com tempo/progresso e estado fornecido pelo motor, apenas se pertinente e autorizado. Consumíveis e itens com cargas mostram quantidade e usos separadamente. Não mostrar campos vazios não pertinentes nem custos ou ações presumidos. Controles contextuais no modo Jogo quando permitidos; edição estrutural segue modo Edição e o projeto.

## 12. Arte dos itens e assets

Pintura semirrealista medieval, metal desgastado, couro costurado, madeira antiga, vidro opaco, luz difusa e paleta dessaturada. Objetos isolados, escala e silhuetas legíveis em tamanho pequeno. Vitral reservado aos símbolos de categoria e interface, não imposto à arte física dos objetos. Evitar estilos cartunescos, brilho épico, fundos coloridos por raridade incorporados à imagem, textos ou números fixos. Produzir miniaturas independentes (preferencialmente WebP com transparência quando adequada; 256–512 px sugeridos), molduras SVG separadas, moedas independentes e efígie em WebP/SVG conforme técnica. Valores e textos dinâmicos em HTML/CSS. Reutilizar a mesma arte de um objeto nas diferentes abas. A prancha inclusa apresenta recortes conceituais e não assets finais; criar arte original consistente na etapa de design system e assets.

## 13. Responsividade e acessibilidade

Em largura suficiente, carga/moedas e equipamentos/pertences em pares de colunas. Empilhar conforme espaço útil; não reduzir fonte indefinidamente. A efígie pode permanecer compacta ao lado da lista de espaços ou acima dela. Detalhes em painel contextual ou janela independente quando necessário; conteúdo com rolagem própria. Conservar preferências de seções conforme política do projeto. Todos os controles com nomes acessíveis, foco de teclado, rótulos e tooltips quando apropriado. A alternativa por menu deve permitir movimentação sem arrastar. Não adicionar navegação paralela nem reintroduzir sobrevivência. Preferir movimentos breves e discretos; respeitar redução de movimento.

## 14. Referências e correções obrigatórias

`01-acervo-do-viajante.png`: imagem 3 original, composição aprovada. `02-efigie-recorte.png`: recorte da referência, não asset isolado. `03-detalhes-item.svg/png`: esquema complementar derivado das decisões, com nome identificado ilustrativo para demonstrar raridade, durabilidade e sintonização sem vazar informações de um item desconhecido. `04-prancha-objetos.svg/png`: recortes de moedas e objetos da referência original mais paleta de molduras; não arte definitiva. `assets-referencia/` contém os pequenos recortes usados pela prancha (somente referência).

Corrigir no mockup integrado: (a) restaurar seis atributos e grade 2 × 2 lateral; (b) barra azul segmentada antes da barra vermelha; (c) efígie não repete posições/contagem incorreta; (d) não exibir o mesmo anel como equipado e guardado sem indicação válida; (e) remover raridade do item desconhecido e não presumir aura; (f) corrigir os limiares/classificação da carga conforme dados reais; (g) lingotes permanecem na lista; (h) estados de sintonização/durabilidade somente pertinentes; (i) reduzir brilho, ornamentação e saturação; (j) não usar dados ou nomes inventados como conteúdo oficial. Imagem 4 anterior é estudo de organização vertical, não padrão obrigatório. Não usar ilustração raster integral como interface.

## 15. Critérios de aceite visual

- [ ] Componentes permanentes preservados conforme DESIGN-02 a DESIGN-05.
- [ ] Inventário é a única aba global selecionada; sem navegação redundante.
- [ ] Carga e moedas no topo, equipamentos e pertences em colunas adaptáveis.
- [ ] Efígie neutra, 16 posições visuais conforme tabela, vazios visíveis.
- [ ] Empunhadura referencia os itens existentes sem duplicá-los.
- [ ] Peso, unidade, limiares e estado de carga legíveis, inspetor acessível.
- [ ] Quatro moedas com nomes, abreviações e valores; lingotes nos pertences.
- [ ] Recipientes expansíveis com capacidade pertinente e conteúdo individualizado.
- [ ] Linhas exibem miniatura, nome, quantidade, peso e estado.
- [ ] Quantidade e cargas visualmente distintas.
- [ ] Pesquisa e filtros operam sobre dados autorizados; estado vazio claro.
- [ ] Movimentação tem indicação de destino e alternativa por menu.
- [ ] Nenhuma estrela de favorito nas linhas; atalhos administrados no painel lateral.
- [ ] Cinco raridades mágicas e moldura mundana distinguíveis também por texto.
- [ ] Estados de identificação não revelam raridade/identidade não autorizadas.
- [ ] Aura conhecida não equivale a identidade conhecida.
- [ ] Durabilidade apresenta PV e dureza, com alerta quando pertinente.
- [ ] Sintonização apresenta progresso e estado somente quando pertinente.
- [ ] Detalhes preservam a arte e o vínculo do item original.
- [ ] Seções recolhíveis, preferências preservadas conforme política.
- [ ] Layout estreito mantém acesso aos espaços, controles e conteúdo.
- [ ] Interface navegável por teclado, com contraste, foco e rótulos.
- [ ] Assets independentes, sem texto/valores rasterizados; estilo semirrealista e melancólico.
- [ ] Nenhuma fórmula ou regra criada pela UI, dados de exemplo substituídos por dados do motor.

## 16. Checkpoint

DESIGN-01 a DESIGN-09 encerrados quanto às definições visuais: 9/16 (56,25%). Próxima etapa: DESIGN-10 — Habilidades. Assets finais, integração e validação técnica continuam pendentes. Atualizações de STATUS.md, DESIGN-SYSTEM.md e CHANGELOG.md do repositório devem ser coordenadas pelo desenvolvimento, distinguindo aceite visual de versão instalada. Nenhum arquivo oficial de regras ou código modificado por este pacote.



---

## Anexo — `DESIGN-10-HABILIDADES.md`

# DESIGN-10 — Habilidades: Códice dos Legados

**Revisão:** 1.0 — 16/12/2026  
**Estado:** definições visuais aprovadas por Lucas; implementação e validação no Foundry pendentes.  
**Escopo:** UI/UX do sistema `dnd-concept`, Foundry VTT 14.371. Este documento não autoriza Fase 2, migrações, novas regras ou automações. A versão 0.1.2 consta instalada em STATUS.md, aguardando aceite final F1.

## 1. Referências e precedência

- Direção artística: Códice de Obsidiana — Vitrais da Decadência (DESIGN-01).
- Cabeçalho Heráldico (02), painel lateral (03), Relicários Sacros (04), Marcadores do Códice (05), Arquivo da Catedral (06), Mesa de Guerra (07), Arquivo dos Saberes (08), Acervo do Viajante (09).
- A **segunda imagem gerada** é a referência principal por preferência expressa na validação final; arquivo `01-codice-dos-legados.png`. Sua divisão lista/detalhes é prioritária. A imagem 1 é referência secundária para expansão individual (`alternativas/01-expansao-individual.png`); a terceira é estudo auxiliar (`alternativas/03-composicao-alternativa.png`). Não mesclar automaticamente os layouts.
- `02-detalhes-habilidade.png/.svg`, `03-recursos-estados.png/.svg` e `04-familias-vitrais.png/.svg`: pranchas complementares aprovadas, estáticas, não componentes finais.
- Precedência: decisões expressas e este texto > especificações anteriores para componentes permanentes > mockups ilustrativos. Livros e decisões do desenvolvimento prevalecem em matéria de regras.
- R95: TAGs pp. 8–9, habilidades incomuns pp. 17–18 e seguintes, antecedentes p. 37, Guerreiro pp. 156–157, capítulos de raças/classes/talentos. DATA-SCHEMA.md e RULE-ELEMENTS.md orientam limites conceituais. Não inferir contratos técnicos novos deste design.

## 2. Registro das 19 decisões aprovadas

| ID | Decisão |
|---|---|
| 01 | C — Códice dos Legados. |
| 02 | Agrupar por origem: raça, classe, talentos, antecedentes e demais origens. |
| 03 | Selos em vitral com tonalidades individuais. |
| 04 | Indicadores distintos de ativa, passiva, condicional e alternável, quando pertinentes. |
| 05 | Visualização compacta e detalhada selecionáveis. |
| 06 | Expansão individual e acesso ao documento completo. |
| 07 | Pequenos selos preenchidos para poucos usos e barra para reservas maiores. |
| 08 | Indicar vínculo entre habilidades e reserva compartilhada. |
| 09 | Botão contextual nas habilidades que possuem utilização disponível. |
| 10 | Passivas com indicador discreto, sem botão de execução desnecessário. |
| 11 | TAGs consultáveis com acesso ao glossário. |
| 12 | Estados dos requisitos nos detalhes, quando fornecidos pelo sistema. |
| 13 | Busca por nome e origem; filtros por categoria, utilização e disponibilidade. |
| 14 | Ordenação alfabética dentro de cada categoria. |
| 15 | Miniaturas em vitral por função, permitindo imagens específicas. |
| 16 | Favoritos administrados pelo painel lateral, sem estrelas nas linhas. |
| 17 | Conteúdo personalizado com mesmo padrão e identificação discreta de origem. |
| 18 | Seções recolhíveis conservando preferências do jogador. |
| 19 | Lista compacta e detalhes adaptáveis à largura. |

Validação final: todos os quatro conjuntos aprovados; observação de Lucas: “Eu gostei mais da segunda imagem”. Portanto a segunda imagem substitui a primeira como layout principal; a expansão individual continua aprovada.

## 3. Composição principal e hierarquia

Preservar cabeçalho Heráldico, retrato original do jogador, painel lateral completo e navegação direita de oito abas. Habilidades selecionada com símbolo em marfim, contorno dourado discreto, marcador lateral; respeitar variantes do DESIGN-05. Os seis atributos continuam em linha própria na área central, sem serem omitidos ou reduzidos a números soltos. O conteúdo central possui rolagem independente.

Na largura suficiente, a área de Habilidades apresenta título compacto, barra de busca/filtros/densidade e dois painéis: lista de grupos à esquerda e detalhe da seleção à direita. Proporção inicial sugerida 56:44, ajustável após medir a ficha. Não é uma segunda aba nem uma lista duplicada. Cabeçalhos recolhíveis exibem selo, nome da origem/classe e quantidade de entradas visíveis, sem contagens indevidas. Uma linha selecionada tem borda/indicador discreto; expandir detalhes inline é uma interação distinta da seleção do painel. Evitar repetir integralmente a mesma descrição em ambos os lugares ao mesmo tempo; expansão inline pode ser o resumo e painel a consulta extensa. Ao abrir a ficha sem seleção, o painel detalhado mostra instrução neutra ou permanece recolhido. Não presumir que a primeira habilidade deva ser executada.

No modo compacto priorizar nome, miniatura, origem, forma de utilização, usos/estado e controle de expansão. No detalhado ampliar informações relevantes, sem repetir o cabeçalho ou tornar campos vazios obrigatórios. O documento completo permanece acessível. O controle de execução é separado dos controles de seleção/expansão/consulta.

## 4. Busca, grupos e origem

Busca por nome e origem; filtros de categoria, utilização e disponibilidade. Filtros combináveis, feedback de resultados e opção de limpar quando vazio. Recomenda-se tolerância a acentos e caixa (UX, não requisito de regra). Ordem fixa alfabética pt-BR dentro de cada grupo; sem seletor de ordenação. Cabeçalhos e origens podem acomodar multiclasse e fontes adicionais, sem duplicar uma habilidade por associação. Categorias vazias podem ser ocultadas ou recolhidas conforme escolha de UX na implementação; não ocultar conteúdo autorizado por erro de classificação.

Categorias de apresentação: Raça, Classe, Talentos, Antecedente, Habilidades incomuns, Outras origens. Talentos exibem as categorias efetivamente registradas pelo conteúdo, por exemplo geral, metamágico, combate ou específico de raça/classe. Não criar categorias mecânicas presumidas. Habilidades personalizadas mantêm a identidade visual, com texto/ícone discreto de origem personalizada. Não transformar essa indicação em raridade.

## 5. Tokens e selos de categorias

Paleta-base: obsidiana #171614; superfícies #211D18 e #29231C; borda #716047; títulos #D5B681; texto #E9DDC6; texto secundário #B8AA92 ou #C5B9A5 conforme contraste. Estado positivo #91B69C; aviso #C7AD73; negativo #D9877F (contraste a verificar). Focus conforme DESIGN-SYSTEM.md. Evitar brilho, partículas e dourado polido.

| Categoria | Símbolo | Fundo | Destaque |
|---|---|---|---|
| Raça | Árvore | #34463A | #91AD92 |
| Classe | Espadas | #443321 | #C7AD73 |
| Talentos | Pergaminho | #44313E | #B99AB9 |
| Antecedente | Pena | #42372C | #C5B092 |
| Habilidades incomuns | Olho | #293440 | #91B0CB |
| Outras origens | Livro | #39342D | #B8AA92 |

Selos circulares de vitral, borda de bronze fino, símbolo legível em escala pequena. Cor identifica origem, não força. Tipografia proposta já aprovada: Cinzel para títulos cerimoniais, Cormorant Garamond para cabeçalhos editoriais, Source Sans 3 para corpo/controles; manter fontes locais atuais como fallback até licenciamento e validação. Nenhuma fonte remota ou arquivo de fonte é incluído. Tamanho de referência: texto 14 px, legendas 12 px, título 22–26 px; miniaturas 36–44 px e controles 34 px ou maiores. Valores dimensionais são propostas ajustáveis, não medidas confirmadas em Foundry.

## 6. Linha de habilidade e estados de utilização

A linha exibe miniatura do conteúdo (ou arte de família), nome, origem, identificação textual da utilização e respectivos ícones, recurso disponível quando conhecido e seta de expansão. Não acrescentar estrelas: favoritos são geridos pelo painel lateral conforme DESIGN-03. Atalhos em Combate e Personagem referenciam o mesmo conteúdo, sem recriação de documento.

| Tipo visual | Ícone sugerido | Destaque | Apresentação |
|---|---|---|---|
| Ativa | Mão | #C7AD73 | Controle de utilização pertinente |
| Passiva | Escudo | #91B69C | Indicador sem executar |
| Condicional | Ampulheta | #91B0CB | Contexto e disponibilidade |
| Alternável | Alternador | #B99AB9 | Estado ativo/inativo, quando fornecido |

Tipos são padrões de interface, não taxonomia fechada do motor. Podem coexistir com tipos de ação oficiais. Se a utilização depender de circunstância, mostrar motivo autorizado quando indisponível, sem habilitar execução inexistente. Diferenciar não aplicável, desconhecido, esgotado e indisponível. Não inferir disponibilidade a partir do contador isolado. Recursos, ações e condições são dados fornecidos pelo desenvolvimento.

## 7. Detalhes e utilização

O painel/diálogo exibe nome, miniatura, origem, descrição, estado, usos/custos, ação, alvos, alcance, duração, requisitos, escolhas, dano, efeitos e vínculos apenas quando pertinentes e fornecidos. Inclui link para documento completo e fonte/revisão/página quando conhecidos. Não mostrar campos vazios como zero ou informação falsa. Não inventar regras de recuperação ou termos oficiais. Texto longo precisa quebrar e rolar; não truncar descrição de forma irrecuperável.

A utilização contextual deve abrir os controles pertinentes à ação, seguindo a linguagem visual das janelas de DESIGN-07/08, ou direcionar para evento elegível. Preservar confirmação, visibilidade e seleção de alvos quando autorizadas e suportadas. O painel não consome recursos por mero clique de leitura. Nenhuma execução simulada é parte deste pacote.

Requisitos: ícone e texto de atendido, não atendido ou sujeito a verificação, quando fornecidos pelo motor. TAGs oficiais consultáveis via glossário; etiquetas organizacionais devem ser distintas. Não inventar TAGs para Surto de ataque ou Indomável. Respeitar informações ocultas inclusive em tooltip, filtros, contagens, conteúdo expandido e atalhos.

## 8. Recursos e contadores

Selos pequenos em losango de metal/vidro, preenchidos para utilizações disponíveis, vazios/riscados para consumidas, com contador textual atual/máximo. Recurso esgotado identificado explicitamente. Para reservas maiores, barra horizontal âmbar com valores numéricos; não renderizar centenas de selos. O ponto de troca entre selos e barra é decisão visual a ajustar à largura. Não arredondar números ou impor limites mecânicos. Sem máximo válido, não desenhar proporção falsa.

Reserva compartilhada: nome da reserva, ícone de elo, valor atual/máximo, link para inspeção e habilidades vinculadas quando autorizadas. O mesmo recurso pode ser consultado em diferentes lugares, mas a UI não sugere reservas independentes. Exemplo genérico nas pranchas (3/5) não é recurso oficial do Guerreiro. Recuperação e consumo são responsabilidade do motor. No modo Jogo mostrar resumo; alterações administrativas seguem modo de edição, permissões e contratos existentes.

## 9. Famílias artísticas das miniaturas

Miniaturas de cenas religiosas e medievais em vitral envelhecido; vidro escurecido, chumbo oxidado, composição legível em 32–48 px. Sem heroísmo luminoso, partículas, saturação excessiva ou símbolos religiosos reais obrigatórios. A arte específica do conteúdo pode substituir a família genérica. Não atribuir automaticamente função mecânica a partir da imagem.

| Família | Cena/símbolo de referência | Fundo | Destaque |
|---|---|---|---|
| Ofensivas | Confronto, espadas | #442927 | #B57669 |
| Defensivas | Proteção, escudo | #443321 | #C7AD73 |
| Suporte | Auxílio a peregrino, mão | #34463A | #91AD92 |
| Conhecimento | Estudioso e manuscrito | #293440 | #91B0CB |
| Mobilidade | Viajante, passos | #42372C | #B8AA92 |
| Controle | Contenção, correntes | #44313E | #B99AB9 |

As seis famílias são aprovadas como direção visual e reutilização, não catálogo fechado nem taxonomia de regras. A prancha 04 é vetorial esquemática; acabamento pictórico definitivo fica para a etapa de assets. Separar moldura, ilustração e texto. As imagens de objetos semirrealistas do DESIGN-09 continuam distintas das miniaturas de habilidades.

## 10. Responsividade, estados vazios e acessibilidade

Painéis lado a lado apenas quando o texto e os controles permanecerem legíveis; em largura menor, empilhar ou apresentar detalhes em diálogo/recolhível. Respeitar navegação compacta/horizontal e painel lateral recolhível já aprovados. Recomenda-se largura mínima útil de cada coluna aferida no Foundry, não breakpoint global inventado. Não duplicar navegação, cortar informações ou reduzir fonte indefinidamente. Grupos e densidade conservam preferências conforme mecanismo autorizado; nenhuma alteração de regra ou estado de personagem por escolha de layout.

Teclado: foco visível, ordem coerente, nomes acessíveis, expansão com estado anunciado, ativação separada de leitura; tooltip também acessível por foco. Não depender exclusivamente de cor, forma ou hover. Controle indisponível explica estado autorizado. Estados de busca vazia, nenhum conteúdo, carregamento e falha devem ser claros e não oferecer ações inexistentes. Preservar permissões; esconder um elemento visual não substitui autorização.

## 11. Correções obrigatórias nas referências geradas

- Imagem 2 principal: restaurar seis Relicários Sacros completos (modificador, pontuação e inspetor); não substituir por cabeçalho de Habilidades. Restabelecer painel lateral com grade 2×2 BBA/iniciativa/deslocamento/DV e PV temporários segmentados acima dos PV reais, sem duplicar barra ou valores; seguir DESIGN-03/04.
- Ordenar habilidades alfabeticamente, inclusive dentro de Classe; eliminar seletor de ordenação onde aparece nas alternativas. Manter controle explícito Compacta/Detalhada, mesmo ausente em uma imagem.
- Remover brilho forte de contornos e seleção, reduzir ornamentos e banner da aba para recuperar área útil.
- Não importar “Ação especial”, “Curto descanso”, requisitos de nível, TAGs como “Combate”/“Ação adicional”, reserva “Esforço Marcial”, contadores, estatísticas e descrições geradas como regras. Consultar fonte autorizada; exemplos servem apenas ao layout. O painel de Surto de ataque na imagem 2 não é transcrição do R95.
- Não disponibilizar execução de passivas ou condicionais inelegíveis. Não repetir a ação em dois controles simultâneos sem necessidade.
- Manter expansão individual aprovada (imagem 1 como referência auxiliar), documento completo e reserva compartilhada quando real, sem copiar a lista para o painel de detalhes.
- Pranchas SVG/PNG aprovadas como referência estática, não assets finais. Não incorporar imagem inteira como interface.

## 12. Orientações de handoff ao Codex

Ler AGENTS.md, PROJECT.md, ARCHITECTURE.md, STATUS.md, DESIGN-SYSTEM.md e os designs anteriores relevantes. Conferir escopo autorizado antes de tocar o código. Utilizar componentes reutilizáveis para cabeçalho de categoria, linha de habilidade, estado de utilização, contador, detalhe, TAG, requisito e origem. Separar arte de valores dinâmicos e motor de regras; aproveitar padrões de itens e janelas já aprovados. Reusar dados do documento original e respeitar permissões e persistência existentes. Sem inventar API, schema ou classes CSS obrigatórias com base nos mockups. A eventual implementação deve ser incremental e testável.

Assets futuros: seis selos de origem e seis famílias de miniaturas, variantes de selos cheios/vazios, ícones de estados, texturas discretas; preferir SVG para símbolos/ornamentos e WebP/PNG para arte; produzir individualmente, sem texto/contadores incorporados. Arquivos originais no pacote são referência visual. Verificar direitos de uso e contraste antes de distribuir.

## 13. Critérios de aceite visual e UX (futuros)

- [ ] 01. Imagem 2 orienta a divisão lista/detalhes; imagem 1 orienta expansão inline.
- [ ] 02. Componentes permanentes 01–05 permanecem completos e consistentes.
- [ ] 03. Habilidades tem seleção e iconografia corretas na navegação.
- [ ] 04. Agrupamento por origem e nomes de classes identificáveis.
- [ ] 05. Ordem alfabética dentro dos grupos sem ordenação alternativa.
- [ ] 06. Busca por nome/origem e filtros combináveis funcionam na UI implementada.
- [ ] 07. Visualizações compacta/detalhada acessíveis.
- [ ] 08. Seleção, expansão individual e documento completo são distinguíveis.
- [ ] 09. Ícones, texto e contraste distinguem ativa/passiva/condicional/alternável.
- [ ] 10. Passivas não exibem execução desnecessária; condicionais respeitam estado recebido.
- [ ] 11. Contadores e selos coincidem visualmente com valores fornecidos.
- [ ] 12. Reservas maiores têm barra/valor; esgotamento é legível.
- [ ] 13. Recursos compartilhados mostram vínculos sem duplicação conceitual.
- [ ] 14. Detalhes exibem somente campos pertinentes e autorizados.
- [ ] 15. TAGs oficiais possuem consulta e distinguem-se de etiquetas de UI.
- [ ] 16. Requisitos exibem estados informados sem inferências.
- [ ] 17. Favoritos sem estrelas nas linhas; atalhos apontam ao conteúdo original.
- [ ] 18. Conteúdo personalizado segue o mesmo padrão e indicação de origem.
- [ ] 19. Grupos recolhíveis preservam preferências conforme contrato.
- [ ] 20. Miniaturas em vitral por função e arte específica respeitam a direção melancólica.
- [ ] 21. Layout estreito e amplo legíveis, sem navegação duplicada ou corte de texto.
- [ ] 22. Foco, nomes acessíveis e controles de teclado validados no Foundry.
- [ ] 23. Nenhum dado oculto revelado por UI, inclusive filtros e contagens.
- [ ] 24. Nenhum valor fictício, TAG ou regra dos mockups é incorporado ao motor.

## 14. Checkpoint e limites

DESIGN-10 encerrado quanto às definições visuais: 10 de 16 etapas (62,5%). Próxima: DESIGN-11 — Magias (tradições arcana, divina, silvestre e sombria), com consulta aos livros R23 e R95 apenas para apresentação. Este pacote não altera o repositório local, STATUS.md, CHANGELOG.md, DESIGN-SYSTEM.md ou regras. Integração documental futura deve registrar aprovação visual separadamente do estado de implementação. Não há aceite técnico, testes no Foundry nem autorização de Fase 2. Assets independentes definitivos pendentes.



---

## Anexo — `DESIGN-11-MAGIAS.md`

# DESIGN-11 — Magias: Grimório dos Quatro Caminhos

**Revisão:** 1.0 — 16/12/2026  
**Estado:** definições visuais aprovadas por Lucas; implementação e validação no Foundry pendentes.  
**Escopo:** UI/UX de `dnd-concept`, Foundry VTT 14.371. Não autoriza mudanças de regras, schema, automações, migrações ou avanço de fase técnica.

## 1. Referências e precedência

- Direção artística: Códice de Obsidiana — Vitrais da Decadência (DESIGN-01); componentes permanentes DESIGN-02 a 05; conteúdo DESIGN-06 a 10. A divisão lista/detalhes compartilha o padrão do Códice dos Legados (DESIGN-10).
- `01-grimorio-compacto.png`: primeira imagem integrada, escolhida expressamente na validação final. Referência principal de composição.
- `alternativas/02-grimorio-selos-ampliados.png`: segunda imagem, apenas referência auxiliar dos selos de tradição. Não substituir a composição principal por ela.
- `02-tradicoes`, `03-circulos-preparacao`, `04-configuracao-conjuracao`, `05-chat-miniaturas` (PNG e SVG): pranchas complementares aprovadas. São referências gráficas estáticas, não componentes funcionais nem arte final.
- Fontes de conteúdo: Livro do Jogador R95 (TAGs pp. 8–9, Mago pp. 179–180, capítulo de Magia pp. 380 em diante, talentos metamágicos); livros das Magias Arcanas, Divinas, Silvestres e Sombrias R23. Consultar regras e decisões registradas no desenvolvimento antes de implementar qualquer comportamento mecânico.
- Precedência: decisões expressas e este documento > especificações anteriores para componentes permanentes > imagens ilustrativas. Em matéria de regras, prevalecem os livros e decisões técnicas registradas. Não inferir fórmulas, valores ou contratos de dados dos mockups.

## 2. Registro das 24 decisões aprovadas

| ID | Decisão |
|---|---|
| 01 | C — Grimório dos Quatro Caminhos. |
| 02 | Arcana azul, divina âmbar, silvestre verde e sombria violeta. |
| 03 | Selos de vitral exibidos conforme acesso do personagem. |
| 04 | Sete símbolos arcanos em família cromática compartilhada. |
| 05 | Indicadores distintos de especialização e escolas banidas, quando aplicáveis. |
| 06 | Magias agrupadas por círculo e ordenadas alfabeticamente. |
| 07 | Medalhões numerados e indicadores de disponibilidade dos espaços. |
| 08 | Círculos inacessíveis ocultos por padrão. |
| 09 | Seletor de classe ou origem quando houver múltiplas fontes. |
| 10 | Apresentações adaptadas às formas de conjuração preparadas e espontâneas. |
| 11 | Gerenciamento contextual de preparação diária independente do modo Edição. |
| 12 | Visualizações compacta e detalhada selecionáveis. |
| 13 | Painel lateral interno de detalhes e acesso ao documento completo. |
| 14 | Símbolos V, S e M, descrição e estado contextual. |
| 15 | Diagrama de área e acesso ao posicionamento no mapa. |
| 16 | Metamagia na janela de conjuração, com prévia das alterações. |
| 17 | Janela de configuração e opção rápida quando disponível. |
| 18 | Indicadores de concentração e duração com acesso a efeitos relacionados. |
| 19 | Pesquisa por nome e TAGs; filtros de tradição, círculo, escola e disponibilidade, quando pertinentes. |
| 20 | Cartões compactos de chat com identidade de tradição e resultados individuais. |
| 21 | Miniaturas reutilizáveis em vitral por natureza, elemento e função. |
| 22 | Favoritos administrados pelo painel lateral, sem estrelas nas linhas. |
| 23 | Lista e detalhes lado a lado, adaptáveis à largura. |
| 24 | Seções recolhíveis conservando preferências do jogador. |

Validação final: Imagem 1 selecionada; quatro pranchas complementares aprovadas; nenhuma observação adicional.

## 3. Composição e hierarquia

Manter o Cabeçalho Heráldico, retrato escolhido pelo jogador (sem filtro de vitral obrigatório), selo de nível, seis Relicários Sacros completos e painel lateral permanente. Navegação de oito abas à direita com Magias selecionada conforme DESIGN-05. Não duplicar a navegação. Não adicionar brasão regional ainda indefinido. Preservar PV temporários segmentados acima dos PV reais, Estamina, CA e CA de toque, resistências, grade 2 × 2 de BBA/iniciativa/deslocamento/DV, condições, proteções especiais e favoritos conforme DESIGN-03. O conteúdo central rola independentemente.

Ordem da área central: título compacto; selos de tradição e fonte/preparação quando pertinentes; faixa de círculos e espaços; busca/filtros/densidade; lista agrupada à esquerda e detalhes da seleção à direita. Em larguras reduzidas, quebrar a faixa de controles e empilhar ou abrir o detalhe contextual; não esconder acesso ao documento nem à conjuração. Como recomendação inicial, lista/detalhe entre 45:55 e 55:45 conforme conteúdo e largura, não copiar proporções da imagem rigidamente. Validar dimensões reais no Foundry.

Seleção da linha distinta de execução; destacar a seleção com contorno discreto e contraste. Sem seleção, mostrar instrução neutra ou recolher o painel. Não executar ações por selecionar magia, tradição ou círculo. Não ocupar espaço com campos vazios. Cabeçalhos dos círculos recolhíveis com contadores coerentes com o escopo exibido.

## 4. Paleta, tradições e escolas

| Token | Valor |
|---|---|
| Fundo obsidiana | #171614 |
| Superfícies | #211D18 / #29231C |
| Borda bronze | #716047 |
| Título ouro antigo | #D5B681 |
| Texto marfim | #E9DDC6 |
| Texto secundário | #B8AA92 |
| Estado positivo | #91B69C |
| Aviso | #C7AD73 |
| Estado negativo | #D9877F |

| Tradição | Símbolo de referência | Fundo | Destaque | Direção de arte |
|---|---|---|---|---|
| Arcana | Trama/estrela geométrica | #293440 | #91B0CB | Erudição, manipulação da realidade, vidro azul de chumbo |
| Divina | Sol | #443321 | #C7AD73 | Devoção, martírio, âmbar envelhecido |
| Silvestre | Árvore/folha | #34463A | #91AD92 | Natureza ancestral, ciclos e decomposição, verde musgo |
| Sombria | Lua | #44313E | #B99AB9 | Oculto, mistérios, violeta fúnebre |

Selos de mesma família de moldura, vidro escuro fosco, chumbo/bronze envelhecido. Cores não indicam alinhamento, raridade, poder ou disponibilidade. Evitar símbolos canônicos presumidos, magia divina necessariamente benevolente e representação sombria necessariamente demoníaca. Nome acessível e estado de seleção distinguível sem cor.

Sete escolas exclusivamente arcanas: Abjuração (escudo), Adivinhação (olho), Encantamento (mente), Evocação (chama), Ilusão (máscara), Necromancia (crânio), Transmutação (transformação). Mesma família azul, símbolos próprios. Especialização: medalha/identificação em âmbar; disponível: livro/azul; banida: símbolo de proibição/carmesim. Estado textual e tooltip. A condição de banimento e sua consequência vêm do sistema; não presumir uma única escola especializada, nem impor escolas arcanas a outras tradições.

## 5. Fontes, círculos e espaços

Mostrar apenas tradições acessíveis e fontes pertinentes ao contexto; seletor de classe/origem quando houver mais de uma. Não mesclar reservas de classes mesmo quando a tradição for a mesma, salvo vínculo fornecido pelo motor. A seleção preserva identidade da fonte e permite distinguir a mesma magia proveniente de fontes diferentes.

Medalhões numerados do 0º ao 9º conforme círculos acessíveis, com número e disponível/máximo legíveis. Anel de progresso opcional associado aos valores reais; espaços consumidos com estado vazio/traço, esgotados com texto e contraste adequado. Clique filtra ou consulta o círculo, sem consumir recurso. Círculos inacessíveis ocultos por padrão; círculo acessível mas esgotado permanece consultável. Não pressupor comportamento de 0º círculo. Para capacidade maior, usar contador/barra compacta sem gerar dezenas de selos.

## 6. Preparação e formas de acesso

Apresentar visualizações apropriadas aos modelos efetivamente disponibilizados pelo motor de regras. Preparação: indicar cópias preparadas e disponíveis individualmente, distinguindo não preparada de preparada e esgotada. Reserva espontânea: lista conhecida e contador da reserva por fonte/círculo, sem atribuir espaços individuais a cada magia. Outras modalidades, recursos adicionais e conjuração por item só aparecem se pertinentes. Não impor preparação diária a todos.

Gerenciamento de preparação acessível em modo Jogo por janela contextual; mostrar seleção, cópias, capacidade, estado e confirmação conforme permissões e operações existentes. A duração, condições, custo e recuperação não são definidos neste documento. Distinguir consulta à biblioteca de aquisição, preparação e execução. Não conceder magias pela simples consulta.

## 7. Lista, filtros e detalhes

Busca por nome e TAGs, filtros combináveis por tradição, círculo, escola e disponibilidade conforme contexto. Recomenda-se busca tolerante a acentos/caixa; feedback de resultados e limpar filtros. Ordenação alfabética pt-BR dentro de cada círculo, sem seletor de ordenação. Não vazar conteúdo oculto via resultados, contagens, tooltips ou filtros. Favoritos vinculados ao painel lateral, sem estrela ou controle de inclusão nesta aba.

Compacta: miniatura, nome, círculo/grupo, escola quando pertinente, estado de preparação/disponibilidade e controle de seleção. Detalhada: acrescentar execução, alcance, duração, componentes ou TAGs pertinentes sem duplicar tudo. Permitir acesso separado à configuração/rolagem rápida quando autorizado.

Painel interno: nome, tradição, círculo, escola quando pertinente, miniatura, TAGs oficiais, resumo, execução, alcance, alvos/área, duração, resistência, componentes, condições e custos pertinentes, vínculos de concentração/efeitos e fonte original. Documento completo acessível. Distinguir TAGs oficiais de etiquetas de UX e natureza artística; não atribuir TAGs com base na imagem. Não mostrar um campo “não” quando não existe informação confiável; omitir ou indicar consulta/pendência.

## 8. Componentes, áreas e efeitos

V = Verbal (fala); S = Semântico (gestos, nomenclatura do Concept); M = Material (objeto/requisito). Mostrar legenda e descrição, inclusive material específico e eventual custo quando fornecidos. Estados disponíveis/impedidos/não verificados são dados do sistema, não deduções visuais. Não indicar disponibilidade por padrão sem evidência.

Ícones funcionais de execução, alcance, alvo, área, duração, resistência e concentração seguem bronze/marfim. Diagrama de cone, linha, círculo ou outra geometria conforme informação disponível; rótulos de medidas e ponto de origem. Diagramas ilustrativos não definem cobertura de quadrados, ângulos, alcance ou regras de alvos. Controle de posicionamento chama a operação existente se autorizada; não confundir alcance de seleção com tamanho da área. Não inventar valores por geometria.

Concentração e duração: indicadores próprios no detalhe e, quando pertinente, vínculo para a aba Efeitos/painel lateral. Apresentar duração e estado conforme relógio/combate; sem temporizador independente concorrente. Não presumir regras de concentração ou cancelamento.

## 9. Janela de conjuração e metamagia

Padrão visual compartilhado com DESIGN-07/08: cabeçalho com miniatura, nome e tradição; fonte/círculo, CD e/ou ataque quando pertinente, inspetor, recursos e componentes, alvos/área, configuração contextual, visibilidade e ações de cancelar/conjurar. Acesso à opção rápida apenas quando disponibilizada pelo sistema. Não obrigar rolagem em magias sem rolagem. Exibir versões alternativas, Estamina e conjuração na defensiva apenas se pertinentes.

Metamagia na janela de conjuração: opções vinculadas a talentos reais; identificar compatibilidade/impedimento quando fornecido, explicar indisponibilidade e apresentar círculo original/efetivo, custo e alterações antes da confirmação. Nenhuma alteração de recurso na mera prévia. Não calcular ou assumir combinação, aumento de círculo, aplicação a uma preparação ou recuperação sem o motor. Se valores não forem conhecidos, indicar necessidade de verificação em vez de fingir validação. A janela permite rever alvos e área; não expõe dados ocultos. Ações de execução respeitam permissões e feedback de resultado. Cancelar fecha sem execução.

## 10. Cartões de chat

Cartões compactos, adequados à barra de chat: autor, miniatura, nome, tradição/escola/círculo pertinentes, resultado e detalhes recolhíveis. Separar rolagem, modificadores, CD ou ataque quando aplicáveis, componentes de dano/cura e resultados autorizados de cada alvo. Não apresentar sempre um total de dano: acomodar cura, efeitos, invocações e conjurações sem teste. Indicar estado de sucesso/falha textual e visual; reutilizar padrão de DESIGN-07 quando aplicável. Controles de aplicação/consulta somente quando autorizados, distinguindo resultado calculado de aplicação efetiva. Evitar exposição de resistência, identidade, rolagem ou resultado oculto em qualquer elemento renderizado para jogador sem permissão. Preservar modos nativos de visibilidade conforme integração existente.

## 11. Miniaturas e assets

Reutilizar miniaturas em vitral por natureza, elemento ou função; moldura da tradição separada da cena. Famílias artísticas iniciais (não taxonomia de regras): fogo, frio, eletricidade, ácido, cura, proteção, negatividade, invocação, controle mental, teletransporte, bonificação, modificação. Permitir expansão e imagens específicas/personalizadas. Não atribuir automaticamente uma família de regra à arte. Magias com múltiplos elementos podem usar arte escolhida pelo conteúdo sem omitir os elementos textuais reais.

Assets independentes recomendados: quatro selos de tradição, sete símbolos de escola, molduras reutilizáveis, medalhão de círculo sem número fixo, estados de espaço, V/S/M e demais ícones funcionais, diagramas genéricos, miniaturas artísticas. SVG para símbolos e molduras geométricas; WebP/PNG para vitrais pictóricos, com proporções consistentes, legíveis em miniatura e sem texto ou valores dinâmicos embutidos. Dimensões iniciais sugeridas: 256×256 para selos, 256–512 px quadrados para miniaturas; validar compressão e contraste. Não usar a ficha inteira como fundo. Não recortar mockup para produção sem avaliação de qualidade e separação de controles. Arte final permanece pendente do DESIGN-15.

Tipografia: Cinzel para títulos cerimoniais, Cormorant Garamond para subtítulos, Source Sans 3 para leitura/controles, conforme decisões anteriores. Números tabulares e contraste adequado; reservar ornamentação para molduras e cabeçalhos, sem competir com nomes e contadores.

## 12. Responsividade, acessibilidade e estados

Em janela larga, lista/detalhes lado a lado; em estreita, detalhe empilhado ou contextual com retorno claro, sem perder seleção e filtros. Respeitar navegação responsiva DESIGN-05. Seções recolhíveis com preferências por jogador, sem alterar dados do personagem. Controles distinguíveis em repouso, hover, foco, seleção, indisponibilidade e carregamento; transições discretas sem brilho. Suporte a teclado e nomes acessíveis para ícones e controles, tooltip complementar ao texto; não depender exclusivamente de cor. Alvos de clique confortáveis, truncamento com nome completo consultável. Estados vazios: nenhuma magia, fonte não disponível, nenhum resultado de filtros, recurso esgotado, detalhes sem seleção e dados ainda não verificados. Não revelar informação não autorizada, inclusive nos estados vazios.

## 13. Correções obrigatórias dos mockups

- Imagem 1 prevalece como composição; imagem 2 apenas referência auxiliar dos selos ampliados. Ambas são estudos, não telas funcionais.
- Restaurar painel permanente conforme DESIGN-03: segmentação por fonte dos PV temporários acima dos reais, grade 2 × 2 de estatísticas secundárias, apresentação correta de DV e detalhes de proteções. Preservar seis relicários com modificador e pontuação; não usar exemplos de valores como dados do personagem.
- Ordenar alfabeticamente as magias: por exemplo, Arma Mágica antes de Armadura Arcana. Não apresentar números inconsistentes entre medalhões, cabeçalhos, cópias e reservas. A imagem 1 mostra contadores/preparações incompatíveis; usar valores reais fornecidos pelo motor.
- Corrigir nome truncado “Bola Fogo” e outros erros de geração. Não copiar raio, alcance, componente, CD, resistência, especialização, custos, recuperação, TAGs ou dano sem consultar a fonte. O personagem Mago de nível 5 e seus espaços são demonstrativos, não validação de progressão.
- Não mostrar quatro tradições indiscriminadamente nem conjurações incompatíveis com a fonte. Remover seletor de fonte quando desnecessário. Sem estrelas de favoritos na aba, inclusive painel de detalhes da imagem alternativa. Metamagia executável apenas na janela de conjuração.
- Diminuir brilho dos contornos dourados, manter vidro fosco e metal oxidado. As quatro pranchas complementares são referências vetoriais, não ilustrações pictóricas finais. Não reproduzir controles desenhados como se estivessem implementados.

## 14. Critérios de aceite visual e UX

1. Composição principal reconhecível como Imagem 1 e coerente com DESIGN-10.
2. Componentes permanentes preservados integralmente, sem duplicações.
3. Magias selecionada na navegação, com marcador e contraste corretos.
4. Selos das quatro tradições com paletas e símbolos distintos; somente acessos pertinentes exibidos.
5. Sete símbolos de escola arcana; nenhuma escola arcana presumida para outras tradições.
6. Especialização e banimento distinguíveis por texto e símbolo quando pertinentes.
7. Fonte de conjuração explícita quando múltipla; reservas independentes visualmente corretas.
8. Círculos ordenados e inacessíveis ocultos; acessíveis esgotados consultáveis.
9. Medalhões com números e espaços coerentes, sem consumo por seleção.
10. Preparações individuais distintas de reservas espontâneas.
11. Gerenciamento de preparação acessível no modo Jogo sem pressupor elegibilidade.
12. Grupos por círculo e ordenação alfabética fixa pt-BR.
13. Busca e filtros pertinentes combináveis, com estado vazio e limpeza.
14. Modos compacto/detalhado funcionais e legíveis.
15. Painel interno de detalhes e acesso ao documento completo, sem execução ao selecionar.
16. Componentes V/S/M com texto e estados reais ou não verificados.
17. Diagrama de área e posicionamento contextual sem confundir alcance e geometria.
18. Conjuração com configuração e opção rápida quando autorizada; cancelamento sem execução.
19. Metamagia na janela, mostrando prévia e impedimentos fornecidos pelo sistema.
20. Concentração e duração vinculadas aos efeitos e relógio existentes quando aplicáveis.
21. Cartões compactos de chat com tradição, resultado por alvo e detalhes recolhíveis.
22. Ausência de vazamento de informação em listas, chat, filtros, contadores e tooltips.
23. Miniaturas reutilizáveis em vitral com moldura independente e opção de arte específica.
24. Favoritos administrados pelo painel lateral, sem estrelas nas linhas ou detalhes.
25. Responsividade e recolhimento preservam seleção, filtros e preferências, sem alteração mecânica.
26. Acessibilidade: teclado, foco, contraste, identificação textual de estados e nomes acessíveis.
27. Nenhum valor, requisito ou regra inventada a partir de mockups; arte final não confundida com referência.

## 15. Handoff e estado

Entregar ao Codex este Markdown, as referências originais e vetoriais, e as especificações anteriores pertinentes. Antes de modificar produção, conferir versão local, AGENTS.md, STATUS.md, ARCHITECTURE.md, DATA-SCHEMA.md, RULE-ELEMENTS.md, dependências e decisões técnicas. A implementação precisa de autorização conforme fase e validação separada; este encerramento é apenas visual. Registrar eventuais divergências de regra ou lacunas de dados em documentação técnica, sem resolvê-las por design.

Checkpoint do Estúdio Visual: DESIGN-01 a DESIGN-11 aprovados (11/16 = 68,75% das definições). Próxima etapa: DESIGN-12 — Efeitos. Não equivale a percentual de implementação. STATUS.md e CHANGELOG.md do repositório de produção não foram modificados; este documento registra o avanço do estúdio, não do código.



---

## Anexo — `integracao/DECISOES-MECANICAS-DESIGN-03.md`

# Adendo autoral — decisões de regras DESIGN-03

Data: 16/12/2026. Aprovadas por Lucas nesta conversa. IDs abaixo são propostos para integração, não IDs já existentes no repositório. Validar colisões antes de inserir. Livro do Jogador R95 pp. 10–13. Este adendo resolve interpretações específicas; não é errata publicada nem autorização de implementar F2/F3.

| ID proposto | Regra aprovada | Fonte/impacto |
|---|---|---|
| D03-PV-01 | Limiares de saúde são exclusivamente PV reais / PV máximos. | R95 p. 10 e esclarecimento autoral. |
| D03-PV-02 | PV reais e PV temporários independentes; cada conjunto tem limite próprio igual aos PV máximos. Personagem pleno pode receber temporários. | Esclarecimento/revisão autoral da redação ambígua p. 11; substitui interpretação anterior de limite combinado. |
| D03-PV-03 | Fonte distinta que não cabe inteira no limite temporário é rejeitada integralmente; sem reserva/excedente. | Decisão autoral, não truncar nem deslocar fontes. |
| D03-PV-04 | Mesma fonte não soma. Nova quantidade superior ao restante substitui; inferior preserva; igual renova duração. | p. 11 + critérios autorais aprovados. Respeitar capacidade total e exceções; não decidir duração superior/inferior sem fonte. |
| D03-PV-05 | Dano atinge temp. antes de reais, salvo regra específica. Menor saldo restante primeiro; empate pela mais antiga. Expiração remove só seu saldo. | p. 11 + critérios autorais. |
| D03-PV-06 | Gatilhos dependentes de perda de PV reais não disparam quando dano integralmente absorvido por temp.; efeitos independentes seguem a regra específica. | Decisão autoral. Não imunidade genérica. |
| D03-PV-07 | Cura convencional afeta reais, não temp. | Critério autoral aprovado. |
| D03-M01 | Comparação exata com metade da Estamina máxima: 21 → 10 ou menos. | p. 12 + esclarecimento. |
| D03-M02 | Recuperar Estamina não remove exaustão adquirida automaticamente. | Decisão autoral. |
| D03-M03 | Nova transição positiva→zero gera +4 pontos de exaustão, não reaplicar em render/zero mantido. | p. 12 + esclarecimento. |
| D03-M04 | “Estando ferido” nas perdas condicionadas por esforço inclui Machucado, Ferido e Ferido Gravemente (<=50% PV reais nos estados aplicáveis). | p. 12 + esclarecimento. |

## Integração futura

Preservar texto dos livros e histórico de interpretações. Registrar distinção fonte/decisão; não modificar PDF. Vincular R-STA-003 às quatro decisões e manter R-STA-004 pendente de timing, limites, contexto e exceções detalhadas. Adicionar entradas PV ao RULEBOOK se IDs livres; ver roteiro no arquivo `INTEGRACAO-DOCUMENTAL.md`.

Questões não decididas: identidade canônica de mesma fonte (conjuradores/instâncias), duração de reaplicação superior/inferior, empate de antiguidade idêntica, diminuição de PV máximo com proteção acima do novo limite, exceções específicas, ordem completa de mitigação/dano maciço, acúmulo de penalidades, execução em estados de incapacidade, contadores de esforços, recuperação em intervalos múltiplos. Não extrapolar. Todas as automações novas permanecem futuras.



---

## Anexo — `integracao/INTEGRACAO-DOCUMENTAL.md`

# Roteiro de integração documental — DESIGN-03

**Natureza:** adendo/proposta de merge, não patch aplicado. Base consultada: documentos do checkpoint 0.1.2 (15/12/2026). Repositório local é fonte de verdade. Conferir versão/IDs antes de inserir; preservar entradas anteriores e mudanças locais. Sem autorização de código, F2, instalação, migração, push ou alteração de mundo.

## DECISIONS.md

Adicionar seção datada “DESIGN-03 — aprovação visual e decisões autorais”. Referenciar os 25 IDs P01–P25 na especificação e o adendo `DECISOES-MECANICAS-DESIGN-03.md`, incorporar todas as 11 decisões D03 ali descritas como aprovadas pelo responsável e explicitar o conflito resolvido de limite combinado de PV. Não alterar ADR-028/029 nem as políticas da F1. Registrar questões em aberto da seção 14, sem duplicar Q-001/Q-002/Q-005/Q-006; relacionar a elas. Usar IDs definitivos livres no repo.

## RULEBOOK.md

Inserir seção de esclarecimentos autorais com referência a R95 pp.10–13 e ao adendo. Novos IDs sugeridos (verificar disponibilidade): R-HP-001 (estado de saúde e separação de recursos D03-PV-01/02); R-HP-002 (admissão e renovação D03-PV-03/04); R-HP-003 (ordem de absorção, expiração e gatilhos D03-PV-05/06); R-HP-004 (cura D03-PV-07). Estado: decisão autoral aprovada, automação não implementada. Complementar R-STA-003 com M01–M04 e preservar pendências de contadores/descanso/acúmulo. R-STA-004 continua pendente de auditoria de execução, apesar da lista de modalidades da especificação. Não confundir decisão autoral com texto publicado; precedência explícita sobre interpretação anterior de limite combinado. Não substituir entradas históricas nem reescrever regras não relacionadas.

## DESIGN-SYSTEM.md

Adicionar referência ao DESIGN-03 como direção visual aprovada ainda não implementada. Relicário Gótico duplo, cores de fontes, escudos e demais componentes são requisitos futuros. Manter descrição factual de 0.1.2 e fallbacks de fonte. Nenhum botão futuro deve aparecer como disponível sem suporte. DESIGN-02 continua válido para cabeçalho.

## STATUS.md — bloco sugerido

> Estúdio visual (16/12/2026): DESIGN-01/02 concluídos quanto às decisões; DESIGN-03 aprovado por Lucas (Relicário Gótico, 25 escolhas, M01–M04, regras de PV temporários e mockup consolidado). Especificação e referência entregues; assets independentes, implementação e validação técnica pendentes. Próxima etapa visual DESIGN-04 — Atributos. Checkpoint técnico permanece F1-R-FIX 0.1.2 instalada, aceite final F1 pendente, F2 não autorizada. Não houve alteração de código ou mundo no estúdio.

## CHANGELOG.md — bloco sugerido, sem número de release

> Documentação/Design — 16/12/2026 (sem release): aprovação do painel lateral, especificação DESIGN-03 e adendo de decisões de PV/Estamina. Mockup de referência e critérios de teste planejados. Nenhuma implementação, schema, automação ou instalação alterada.

## Orientação ao Codex

Ler AGENTS/STATUS/ticket atual primeiro, depois a especificação e adendo. Integrar somente documentação se essa for a autorização. Em ticket futuro, comparar a estrutura real e as dependências, propor escopo pequeno, listar arquivos e testes, manter separação de UI/motor/adaptador, preservar comportamento 0.1.2 e autorização/permissões. Só usar APIs públicas verificadas da versão-alvo quando a implementação for autorizada. Não tratar mockup como código nem fazer OCR para capturar números fictícios. Não incluir ZIP de referências/PDFs no pacote de runtime. Confirmar licença, origem e dimensões dos assets finais. Não marcar critério planejado como testado.



---

## Anexo técnico histórico — `DESIGN-SYSTEM.md` (0.1.2; não substitui checkpoint 0.2.0)

# Design system — F1-R, estabilização 0.1.2

Direção aprovada em F1-R e conservada na 0.1.2 instalada, **sem aceite visual final**.
Referências PF2e/5e orientam organização e ergonomia, nunca regras ou cópia de
código, logotipos, ilustrações ou recursos gráficos. Actor demo continua fora da ficha própria.

## Identidade e tokens

Fantasia medieval sombria, obsidiana, couro e bronze. Títulos em Georgia/serif; corpo e
números em Segoe UI/sans-serif local. Numerais alinhados em recursos e modificadores.
Textura geométrica discreta e gradiente no cabeçalho, preparado para futura composição
ilustrada. Nenhuma fonte remota, dependência gráfica ou arte externa.

Todos os tokens ficam em `styles/dnd-concept.css`, sob `.dnd-concept`.

| Token `--concept-` | Valor | Uso |
|---|---|---|
| bg | #171614 | obsidiana, fundo |
| raised | #29231C | couro, superfícies |
| border | #716047 | bronze, ornamentos/divisórias |
| accent | #D5B681 | ouro envelhecido, títulos/ações |
| text | #E9DDC6 | pergaminho, texto |
| hp | #B95149 | barra de vitalidade |
| stamina | #BC9A45 | barra de Estamina |
| magic | #7297B7 | barras personalizadas, sem significado mecânico automático |
| benefit | #668D73 | reservado a benefícios futuros |
| muted | #C5B9A5 | informação secundária |
| control-border | #968062 | contornos de campos, separados do bronze ornamental |
| danger | #EEA29B | texto de aviso/validação; nunca somente cor |
| focus | #F0D6A6 | foco visível |

Escala: espaçamento principal 12 px, intervalos 6–18 px, campos de pelo menos 34 px,
ações de navegação 40 px. Título 27 px, modificador 29 px, corpo 14 px, legendas 11–12 px.
Contraste e teclado foram inspecionados em prévia; não se declara conformidade WCAG
integral. Zoom, tema do cliente, tecnologias assistivas e janela real exigem avaliação.

## Composição de personagem e criatura

- Cabeçalho compacto: nome, raça/classe, subtipo/tamanho, nível em escudo, edição e d20.
  Controles de token, menu e fechar são os nativos da janela, fora do escopo dos botões próprios.
- Coluna esquerda: retrato clicável, PV/Estamina numéricos e barras, dois escudos distintos
  para CA/toque, resistências clicáveis, BBA, iniciativa clicável, deslocamento, DV e recursos
  personalizados. Sem inventar estados vitais ou favoritos funcionais.
- Centro: seis brasões com abreviação, modificador e pontuação efetiva, botão de rolagem
  e detalhes (base/tamanho/limite). Em edição, o detalhe também contém o campo base.
- Direita: oito abas por ícones nativos, nome acessível e tooltip; seleção com fundo,
  borda e indicador lateral. Em janelas largas, nome também visível.
- Conteúdo e painel lateral possuem rolagem independente. A navegação entre abas conserva
  os recursos acessíveis. Em alturas menores ou com muitos recursos pode ser necessário
  rolar o painel; não reduzir fontes indefinidamente nem esconder estatísticas.
- Criatura usa os mesmos contratos/componentes, identificação própria e retrato menor,
  priorizando leitura do mestre. Não há novo tipo NPC/companheiro/invocação.

## Jogo, edição e persistência

Jogo é o modo inicial. Permite ler, rolar e alterar recursos atuais; campos técnicos
ficam na edição. Modo é local à janela, sem alterar o documento ou criar flags.

Alternar modos muda somente a apresentação e conserva os campos no DOM. Entradas
pendentes ficam em memória para rerenders da mesma janela, com indicador explícito.
Resultados mecânicos continuam usando dados salvos; barras podem acompanhar a entrada
atual apenas como proporção visual. Na F1-R-FIX 0.1.2, fechar com rascunho abre confirmação:
salvar e fechar, descartar ou continuar. Falha/conflito mantém a ficha aberta. Campos
intactos acompanham atualizações externas; leitura e derivados usam o persistido atual.

Salvar é explícito. Rolar/adicionar/remover linhas mantêm o salvamento prévio validado
da F1-04. Durante a gravação, entradas e ações de mutação são bloqueadas para evitar
submissões duplicadas ou novas entradas sobrepostas. Erros preservam o rascunho.
O snapshot original e os IDs das linhas sustentam o mecanismo existente de conflitos;
não há nova garantia de transação distribuída.

Retrato abre FilePicker público da V14. Seleção muda o campo de imagem e a prévia local;
somente o submit autorizado grava. Retorno revalida permissão e conexão do campo.
Observer navega e consulta; não altera/rola. Esconder campos não constitui autorização.

F1-R-FIX: revogação descarta rascunhos e invalida callbacks antigos, sem reaplicar ao
recuperar ownership. Caminho e retrato sincronizados no render, seleção pendente
identificada. A paleta, o layout e a identidade não mudam nesta correção.

Recursos negativos, acima do máximo e máximos ausentes/zero continuam representáveis.
A barra desenha entre 0–100% sem alterar números. Sem proporção válida, mostra aviso
textual. PV não aplica morte/condições/clamp; CON especial de tamanho continua visível.

## Abas e Item

Geral contém identidade/antecedentes/TAGs e configurações de recursos/PV na edição.
Combate apresenta estatísticas e entradas técnicas recolhíveis na edição. Perícias
mostram nome, atributo/modificador, graduações, ajustes e rolagem; cadastro manual sem
classificações físicas/mentais/sociais não existentes no contrato.

Inventário usa imagem, nome, quantidade e edição; listagens de habilidades/talentos/magias
mantêm a categoria existente. Arrastar/soltar usa o comportamento nativo de ActorSheetV2.
Efeitos são apenas listados, incluindo estado desativado; biografia prioriza leitura com
quebras preservadas e edição de texto simples. Estados vazios não oferecem ações inexistentes.

Item compartilha tokens, cabeçalho, retrato e modos, mas usa corpo de leitura/edição em
coluna única. Categoria, quantidade, TAGs, descrição e observações conservam seus campos.

## Responsividade e interação

Breakpoints pela largura da própria aplicação, sem depender de maximizar o navegador:

| Largura | Organização |
|---|---|
| acima de 1100 px | painel 200 px, centro flexível, navegação 116 px com rótulos |
| 861–1099 px | painel 184 px, seis atributos, navegação 58 px por ícones |
| 501–860 px | painel 166 px, atributos 3×2, navegação 48 px |
| até 500 px (mínimo 420 px) | abas horizontais no topo, painel 140 px, centro flexível |

Teclado: Tab para controles; setas horizontais/verticais e Home/End nas abas. Foco
visível e `aria-selected` acompanham a seleção nativa. Tooltips usam o mecanismo nativo
`data-tooltip`; nomes acessíveis não dependem deles. Contornos claros distinguem campos;
hover/seleção/desabilitação permanecem consistentes. Ícones Font Awesome vêm do Foundry,
sem copiar fontes para o pacote. CSS de botões exige `.concept-shell`, protegendo o frame.

## Extensões futuras, sem implementação nesta etapa

Favoritos, estados vitais, resistências a dano, fraquezas/imunidades, motor de condições,
inspetor completo, ações/ataques, habilidades utilizáveis, conjuração e cabeçalho configurável.
Sem espaços permanentes ou botões inoperantes para demonstrá-los. Cartão/diálogo de
rolagem preserva regras e privacidade da F1-04; Creator/Library e progressão não foram iniciados.

Aceite e evidências: `docs/tickets/F1-R.md`, `tests/F1-R-VALIDATION.md` e
`docs/VALIDATION-F1-MANUAL.md`. Novo tema claro não é entrega desta revisão escura.



---

## Anexo técnico histórico — `ROADMAP.md` (0.1.2; não substitui checkpoint 0.2.0)

# Roadmap — entregas e backlog

Sem estimativas de prazo fixas: depende de acesso ao ambiente, auditoria dos livros, decisões de regra e ciclos de teste. Cada fase tem uma porta de aceite, não um prazo prometido. IDs estáveis para retomar em outro chat.

Checkpoint atual (15/12/2026): F1-01 aceita, F1-02/03/04, F1-R e F1-R-FIX implementadas;
0.1.2 instalada com autorização/backups verificados. Aceite final da Fase 1 pendente.
**F2 não autorizada.** O planejamento inicial abaixo não substitui esse estado.

| Fase | Tickets iniciais | Dependências | Porta de aceite |
|---|---|---|---|
| F0 Preparação | F0-01 diagnóstico; F0-02 ambiente isolado/backup/Git; F0-03 inventário completo e direitos; F0-04 auditoria lote A/C e ADRs | nenhuma | Foundry alvo e ferramentas definidos; fontes e prioridades documentadas |
| F1 Fundação | F1-01 manifesto/build instalável; F1-02 Actor/Item DataModels e fichas mínimas; F1-03 atributos, CA toque, PV e recursos básicos após auditoria; F1-04 Roll adapter e i18n | F0-01/02, regras pertinentes F0-04 | sistema aparece no Setup, mundo teste abre, ficha persiste e cálculo é reproduzível |
| F1-R Revisão | redesign híbrido de personagem/criatura/Item, modos de jogo/edição, acessibilidade e refinamento da fundação; versão 0.1.1 | F1-02 a F1-04 | testes preservados, instalação autorizada com backup e aceite visual, funcional e arquitetural do responsável e ChatGPT |
| F1-R-FIX Estabilização | AUD-F1-01 a 05: rascunhos, permissões, perícias, retratos e concorrência; AUD-06/07/08 documentados; 0.1.2 | F1-R e auditoria independente | regressões, instalação autorizada e aceite final F1; demo investigado somente mediante escopo/autorização própria |
| F2 Motor | F2-01 modificadores e predicados; F2-02 fórmulas/seletores; F2-03 eventos/efeitos/recursos; F2-04 inspetor; F2-05 teste de segurança | F1 e regras auditadas | caso passivo e contextual explicados, validação de dados, sem duplicação |
| F3 Combate | F3-01 targeting/token; F3-02 ataque simples; F3-03 mitigação e PV; F3-04 brutal/crítico; F3-05 autoridade/ledger/undo; F3-06 teste multiplayer | F2, lote C | combate ponta a ponta com registro, autorização e recuperação |
| F4 Creator | F4-01 editor item; F4-02 editor de atividades; F4-03 editor de componentes e predicados; F4-04 validação e conteúdo local | F2/F3 | criar arma com regra condicional e item passivo sem script |
| F5 Progressão | F5-01 raça/classe; F5-02 perícias e Forçar; F5-03 assistente criação; F5-04 level up/concessões; F5-05 talentos e classes novas | F2/F4, lotes B/D | Guerreiro, Mago e Ladino de amostra progridem conforme tabelas validadas |
| F6 Magias e avançado | F6-01 magias ataque/save; F6-02 áreas e especializações; F6-03 reações/manobras; F6-04 relógio/expiração; F6-05 sintonização e inventário avançado; F6-06 auras/invocações; F6-07 segredos em toda operação | F3/F5, lotes E/F/G | campanha piloto com casos complexos, efeitos e segredos testados |
| F7 Library | F7-01 pipeline/compêndios; F7-02 enciclopédia; F7-03 importação por lotes; F7-04 revisões/migrações; F7-05 cobertura | schemas estáveis, autorização e fontes | dados auditados, busca, compêndios e atualização preservam homebrew |
| F8 Polimento | F8-01 simulador; F8-02 UX/a11y; F8-03 performance; F8-04 segurança e migração; F8-05 documentação/instalação; F8-06 candidato 1.0 | fases anteriores | critérios 1.0 de PROJECT.md, sem falha crítica |

Segurança, testes, histórico mínimo, estrutura de origem de modificadores e proteção de segredos são transversais e começam antes das entregas finais. Não implementar todas as classes antes de validar o motor. Cada ticket terá tarefas menores e testes na sua abertura.

## Corte vertical inicial
Uma raça (Humano ou Leonino), uma classe (Guerreiro), uma arma (espada longa), armadura/escudo, criatura de teste e uma condição; depois anel de proteção, Forçar, Mago com Ataque Certeiro e Brilho, Absorção Cinética. Ladino e Bola de Fogo entram assim que as respectivas regras estiverem auditadas. Não criar estatísticas oficiais fictícias: fixtures `demo` explícitas, dados reais só após verificação.

## Primeiros três checkpoints — planejamento inicial histórico
**F0-01 (agora):** ambiente. **F0-02:** backup e pasta isolada, Git local e definição de ferramentas. **F1-01:** mínimo instalável, sem cálculos complexos, criação de mundo e Actor de teste. Antes de F1-03, auditar as páginas exatas das fórmulas. Se F0-03/04 exigirem livros faltantes, trabalhar apenas com partes verificadas, sem bloquear desnecessariamente instalação mínima.



---

# CHECKPOINT DE RETOMADA

- **Fase visual:** DESIGN-12 em definição, 11/16 etapas encerradas visualmente. **Fase técnica informada:** 0.2.0, F1 concluída, F2 experimental tecnicamente concluída, F3 não iniciada.
- **Última entrega validada:** DESIGN-11 Grimório dos Quatro Caminhos, imagem 1, todas as pranchas complementares aprovadas, sem observações. DESIGN-10: imagem 2 é a preferência final; DESIGN-09: imagem 3.
- **Próxima ação recomendada:** reconciliar estado do repositório sem alterações, retomar as 24 escolhas DESIGN-12 com Lucas; somente depois produzir referências e especificação. Não iniciar implementação por este documento.
- **Pendências:** DESIGN-12 integral, Biografia, edição/responsividade final, design system/assets de produção, protótipo integrado, ficha específica de criatura/Item, progressão detalhada, brasão regional/mapa, defaults cosméticos, licenças/fontes, contraste/zoom e testes reais. Ver questões mecânicas do adendo DESIGN-03 e lacunas de cada especificação. Não resolver por analogia.
- **Indispensáveis:** este Markdown, dez ZIPs DESIGN-01–11 (01–02 juntos), adendo mecânico e roteiro de integração no ZIP 03, livros/revisões e documentos técnicos atuais, código local 0.2.0 e testes. Imagens não estão embutidas neste Markdown; transferir ZIPs separadamente. Protótipos inline não foram exportados como código; sua intenção está documentada. Não há ZIP DESIGN-12.
- **Riscos:** divergência entre mockups e regras, versões antigas de STATUS, dependências da ficha existente, perda de dados/homebrew, duplicação de derivados, vazamento de segredos, concorrência/undo, confundir validação visual com implementação, reescrever UI antes de estabilizar contratos, arte ilegível em tamanho real. Não usar valores fictícios como conteúdo oficial.
- **Limites desta transferência:** repositório atual não inspecionado, imagens soltas não revalidadas individualmente, histórico de protótipos inline não integralmente recuperado; as especificações e arquivos empacotados foram recuperados e preservados. Nenhum arquivo existente, regra, design ou código foi alterado; apenas este relatório novo foi criado.
