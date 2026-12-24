# 17 — UI, visual e acessibilidade

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditor: código e segurança (só leitura). Contraste foi **calculado** a partir dos tokens de cor do CSS (fórmula WCAG); fundo real de vitral e vidro **não** foi medido (precisa do navegador). Nada foi visto no Foundry real. Regra de Lucas (README item 14): todo teste vale só no Foundry real, como Mestre **e** Jogador.

## 1. Escopo
Contraste, tamanho mínimo de fonte, foco visível, teclado, rótulos (`aria`, `label`, `alt`), responsividade, regras do CSS vigiadas por teste (`.header-control` e `.dnd-concept button {` proibidos), modo edição/jogo, chaves de idioma `DNDCONCEPT.*` faltando ou sobrando. O desenho «Catedral de Vitral» em si (ADR-084) e as imagens ficam em [15](15-imagens-e-icones.md); textos do livro em [16](16-textos-e-tabelas.md).

Base examinada: `styles/dnd-concept.css` (2.641 linhas, ~314 mil caracteres), `templates/ui/*.hbs` (`actor.hbs` 244 linhas), `lang/pt-BR.json` (2.115 chaves), `src/applications/hud.ts`, `actor-sheet.ts`, `party-sheet.ts`, `calendar-app.ts`, `clock-ui.ts`.

## 2. Regras do livro e veredito
Aqui as «regras» são as do projeto ([DESIGN-SYSTEM.md](../DESIGN-SYSTEM.md), [FICHA-ESTILO-VITRAL.md](../FICHA-ESTILO-VITRAL.md), ADR-038/082/084, `tests/sheets.test.mjs`) e boas práticas WCAG 2.2 AA.

| ID | Regra (resumo com palavras próprias) | Fonte | Classe | Onde (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-UI-01 | CSS sem `.header-control` e sem seletor literal `.dnd-concept button {`; botões ficam sob `.dnd-concept .concept-shell button {` | `tests/sheets.test.mjs:76-80` | A | `styles/dnd-concept.css` (busca: zero ocorrências proibidas) | CONFERE (E1+E2) |
| RV-UI-02 | Texto normal com contraste ≥ 4,5:1 e elementos de interface ≥ 3:1 (WCAG AA) | WCAG 1.4.3/1.4.11 | A | tokens `--concept-*` (tabela 2.1) | CONFERE nos tokens de texto; PARCIAL nas bordas decorativas (bronze 2,56–2,98:1) |
| RV-UI-03 | Fonte mínima legível (referência: 12 px em texto de leitura) | boa prática | A | ~106 declarações abaixo de 12 px (7, 8, 8,5, 9, 9,5, 10, 11, 11,5 px); `.72em` | DIVERGE (ACH-172) |
| RV-UI-04 | Foco visível em tudo que se opera | WCAG 2.4.7 | A | `:focus-visible` em 7 regras (`.concept-shell`, janelas, Navegar, magias); **nenhuma** para `#concept-hud`, Ficha do Grupo, relógio, calendário, cartões de chat | DIVERGE (ACH-171) |
| RV-UI-05 | Todo campo tem rótulo; todo botão só-ícone tem `aria-label`/`title`; toda imagem tem `alt` | WCAG 1.1.1/4.1.2 | A | `actor.hbs:82-83` (altura e peso sem rótulo), `creature.hbs:59` (biografia sem rótulo); imagens e botões de ícone OK | DIVERGE (ACH-173) |
| RV-UI-06 | Abas com `role=tablist/tab/tabpanel`, `aria-selected`, setas/Home/End | WAI-ARIA | A | `actor-sheet.ts` `changeTab`; testes: 8 `role="tab"` | CONFERE (E1+E2) |
| RV-UI-07 | Respeitar `prefers-reduced-motion`; considerar `forced-colors`/`prefers-contrast` | WCAG 2.3.3 | A | `@media` ×2 (reduced-motion cobre 2 das 5 `animation:`); nenhum `forced-colors` | PARCIAL (ACH-175) |
| RV-UI-08 | Ficha somente-leitura: controles de edição desabilitados, **navegação e busca funcionam** | ADR-037 | A | `actor-sheet.ts:157` desabilita tudo menos `[data-action="tab"]` e `input[data-filter-target]` | DIVERGE (ACH-174): filtros de categoria do inventário (`button[data-inv-cat]`) também ficam desabilitados para observador |
| RV-UI-09 | Chaves de idioma: toda chave usada existe e não há chave morta | DESIGN-SYSTEM | A | script de varredura (seção 2.2) | DIVERGE (ACH-176, ACH-177) |
| RV-UI-10 | Layout responsivo sem rolagem horizontal da ficha em janelas estreitas | DESIGN-SYSTEM | A | 27 regras `@container` (pontos 500/620/640/700/860/900; mín. 820/900/1100/1150); 29 larguras fixas ≥ 400 px | NÃO VERIFICADO (precisa de navegador) |
| RV-UI-11 | UI em PT-BR com chaves estáveis e erros acionáveis | AGENTS.md | A | `lang/pt-BR.json`; avisos usam `game.i18n` | CONFERE na amostra (E1) |
| RV-UI-12 | HUD: macro solta na página ≥ 2 vai para o espaço certo | ADR-082 | A | `hud.ts:186` ternário com os dois lados iguais | **DIVERGE** (ACH-178, bug) |

### 2.1 Contraste calculado (WCAG 2.x, razão sobre `#171614` / `#29231C`)
| Token | Cor | Sobre fundo escuro | Sobre painel | Uso | Resultado |
|---|---|---|---|---|---|
| Texto | `#E9DDC6` | 13,45 | 11,56 | corpo | passa AA/AAA |
| Texto suave | `#C5B9A5` | 9,35 | 8,03 | rótulos | passa |
| Destaque | `#D5B681` | 9,33 | 8,02 | títulos | passa |
| Perigo | `#EEA29B` | 8,85 | 7,60 | avisos | passa |
| Foco | `#F0D6A6` | 12,81 | 11,01 | anel de foco | passa |
| Borda de controle | `#968062` | 4,79 | 4,11 | campos | passa 3:1 |
| Barra de PV | `#B95149` | 3,73 | 3,21 | preenchimento | passa 3:1 (no limite) |
| Bronze | `#716047` | 2,98 | 2,56 | moldura decorativa | **abaixo de 3:1** (aceitável só se decorativo) |

Não foi medido: texto sobre imagem/vitral/textura, estado desabilitado, estado `hover`, ícones do HUD sobre o mapa (fundo variável).

### 2.2 Chaves de idioma (varredura por script, E1)
- `lang/pt-BR.json`: 2.115 chaves. No código: 876 literais e 82 prefixos dinâmicos (todos os prefixos têm pelo menos uma chave).
- **Faltando (1):** `DNDCONCEPT.CoreModifiers` — usada em `src/engine/modifiers/integration.ts:100` (`labelKey`); apareceria como texto cru. (ACH-176)
- **Sobrando (~60), confirmadas por busca:** 32 de `DNDCONCEPT.Combat.*` do fluxo antigo de intenção/aprovação (anterior ao ADR-041): `StrikeMissing, FollowupMessage, RdExcept, ExtraAttacks, StateHelp, TempShort, WeaponTitle, IsWeapon, DiceCount, DiceSides, WeaponHelp, AutoApprove, AutoApproveHint, IntentMessage, IntentSent, IntentPendingNoGm, IntentInvalid, NotExecutor, UnknownSender, ApproveTitle, ApproveBody, Declined, CardTitle, AttackLine, AttackLinePublic, DamageLinePublic, DamageApplied, GmDetail, Fumble, ThreatNotConfirmed, DamageLine, NoChange`; e outras: `Race, Class, Subtype, AdjustmentShort, Modifier, Stage, PendingCalculations, Empty, NoCasting, CalculationHelp, EffectiveValue, HitDiceEditor, RollFortitude/Reflex/Will, PreparedBonus, RollModeLabel, RollHelp, ManualSkillRollHelp, Skill.Name/Ranks/Adj/Total, Check.Character, RollUi.KeepHigher/KeepLower, Effects.Conditional, Slots.Free/NoLevel`. As chaves `TYPES.*` são do núcleo do Foundry e não contam. (ACH-177)

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
| ID | ★ | Passos (curtos) | Valor esperado | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-UI-T01 | ★ | Só com teclado: abrir a ficha (Tab), percorrer as 8 abas com setas/Home/End, ir ao corpo da aba e voltar. | Todas as abas alcançáveis; ordem de Tab lógica; `aria-selected` muda; nenhum «beco» de foco. | pendente | pendente | E1 |
| RV-UI-T02 | ★ | Tab pela ficha inteira (aba Geral, Perícias, Inventário, Magias). Em cada controle, olhar o anel de foco. | Anel visível (cor `#F0D6A6`, ≥ 2 px) em todo controle, inclusive botões de ícone e ícones do inventário. | pendente | pendente | E1 |
| RV-UI-T03 | ★ | Tab no **HUD**: botões de ação, salvaguardas, perícias, atalhos. | Hoje esperado **sem anel** (ACH-171). Depois da correção: anel igual ao da ficha; alcançável por teclado; Enter/Espaço ativam. | pendente | pendente | E0 |
| RV-UI-T04 | ★ | Tab na Ficha do Grupo, no relógio, no calendário e nos cartões de chat (botões de aplicar dano, conjurar). | Mesmos critérios de T02/T03. | pendente | pendente | E0 |
| RV-UI-T05 | ★ | Leitor de tela (NVDA) na ficha: ouvir o rótulo de altura, peso, biografia, cada perícia, cada botão de ícone. | Cada controle anuncia nome e estado. Hoje altura, peso (`actor.hbs:82-83`) e biografia (`creature.hbs:59`) sem rótulo (ACH-173). | pendente | pendente | E1 |
| RV-UI-T06 | ★ | Verificar no DevTools o menor `font-size` **computado** em cada aba (script: percorrer `document.querySelectorAll('.dnd-concept *')`). | Nenhum texto de leitura abaixo de 12 px; rótulos auxiliares ≥ 10 px; lista dos que restam abaixo disso com localização. | pendente | pendente | E1 |
| RV-UI-T07 | ★ | Medir contraste real (DevTools, selecionando o fundo efetivo) em 12 pontos: título de aba, número da perícia, valor de PV, texto de cartão, texto sobre vitral, botão desabilitado, ícone do HUD sobre mapa claro e escuro. | ≥ 4,5:1 para texto; ≥ 3:1 para ícone/borda. | pendente | pendente | E0 |
| RV-UI-T08 | ★ | Redimensionar a janela da ficha para 500, 620, 700, 900 e 1150 px de largura. | Sem rolagem horizontal; nada sobreposto; abas legíveis; colunas mudam nos pontos esperados. | pendente | pendente | E0 |
| RV-UI-T09 | ★ | Ampliar a página do navegador para 200% e 400% (WCAG 1.4.4/1.4.10); aumentar `hudScale` para 2,0. | Ficha e HUD continuam operáveis (rolagem vertical, sem perder botão). | pendente | pendente | E0 |
| RV-UI-T10 | ★ | Jogador observador (sem posse): abrir a ficha; clicar filtros do inventário e abas. | Abas e busca funcionam; **filtros de categoria também devem funcionar**. Hoje ficam desabilitados (ACH-174). | pendente | pendente | E1 |
| RV-UI-T11 |  | Modo edição × modo jogo: alternar, editar um valor, voltar ao modo jogo e conferir que campos `concept-edit-only` somem/aparecem como esperado. | Só campos de edição visíveis em modo edição; valor persiste (F5). | pendente | pendente | E0 |
| RV-UI-T12 |  | Ativar «reduzir movimento» do sistema operacional. Abrir ficha, usar HUD, rolar dados. | Nenhuma animação contínua (hoje cobre 2 de 5 `animation:`, ACH-175). | pendente | pendente | E1 |
| RV-UI-T13 |  | Ativar modo de alto contraste do Windows (`forced-colors`). | Texto legível, bordas visíveis, foco visível. Hoje sem regras próprias (ACH-175). | pendente | pendente | E0 |
| RV-UI-T14 |  | Arrastar uma macro para o HUD na **página 2** e na página 1. | Cai no espaço clicado da página certa. Hoje vai sempre para os espaços 1–10 (ACH-178). | pendente | pendente | E1 |
| RV-UI-T15 |  | Procurar texto cru de chave (`DNDCONCEPT.`) em todas as abas, janelas e cartões do Navegar, magias e itens (script: varrer `innerText`). | Zero ocorrências, inclusive «DNDCONCEPT.CoreModifiers» ao rolar teste com modificadores (ACH-176). | pendente | pendente | E1 |
| RV-UI-T16 |  | `npm run check`: confirma testes de CSS (sem `.header-control`, sem `.dnd-concept button {`, 8 `role="tab"`, nomes de campo únicos). | Verde. | pendente | n/a | E2 |
| RV-UI-T17 | ★ | Ordem de leitura e foco ao abrir uma janela (Navegar, diálogos). Fechar com Esc. | Foco vai para dentro da janela e volta ao botão que abriu; Esc fecha. | pendente | pendente | E0 |
| RV-UI-T18 |  | Passar o mouse e depois usar Tab no HUD: rótulos (`title`) aparecem também por teclado? | Informação do `title` disponível sem mouse (aria-label). | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar). Para acessibilidade, ★ aqui significa «bloqueia o aceite da área», não «bloqueia GitHub» (README seção 4: P3 nunca bloqueia).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| HUD, Ficha do Grupo, relógio e cartões sem `:focus-visible` (ACH-171) | RV-UI-T03/T04 | Regra única `.dnd-concept :is(button,[role=button],a,input,select,textarea,summary):focus-visible { outline: 2px solid var(--concept-focus); outline-offset: 2px }` também para `#concept-hud` | P2 |
| ~106 declarações de `font-size` abaixo de 12 px, incluindo 7 px (`dnd-concept.css:~1163`) (ACH-172) | RV-UI-T06 | Piso de 11–12 px para texto; 10 px só para rótulos decorativos; usar `rem` | P2 |
| Altura, peso e biografia sem rótulo (ACH-173) | RV-UI-T05 | `aria-label` ou `<label>` ligado a cada um; teste Node: todo `<input>/<textarea>/<select>` do `.hbs` tem rótulo | P3 |
| Observador perde filtros do inventário (ACH-174) | RV-UI-T10 | Excluir `button[data-inv-cat]` da lista de desabilitados em `actor-sheet.ts:157` | P2 |
| Movimento reduzido e alto contraste só parciais (ACH-175) | RV-UI-T12/T13 | `@media (prefers-reduced-motion: reduce)` cobrindo todas as animações; `@media (forced-colors: active)` com bordas de sistema | P3 |
| Chave de idioma faltando (`CoreModifiers`) (ACH-176) | RV-UI-T15 | Adicionar a chave no `pt-BR.json` (texto «Modificadores do núcleo» ou o termo do livro); teste Node que cruza chaves usadas × existentes | P3 |
| ~60 chaves órfãs no `pt-BR.json` (ACH-177) | script da seção 2.2 | Remover as 32 do fluxo de intenção antigo e as demais; teste Node que lista órfãs (aviso, não falha) | P3 |
| Macro solta na página ≥ 2 do HUD vai para o espaço errado (ACH-178) | RV-UI-T14 | Em `hud.ts:186` usar `Number(slot.dataset.slot) + (page - 1) * 10` nos dois ramos (hoje ternário idêntico) | P3 |
| Bronze `#716047` (2,56–2,98:1) usado em borda que carrega informação | RV-UI-T07 | Subir para ≥ 3:1 quando a borda indicar estado/foco; deixar só em ornamento | P3 |
| 48 `!important` e 15 `pointer-events:none` tornam o CSS frágil | revisão | Reduzir em refatoração visual (ADR-038: só após ficha funcional) | P3 |
| 29 larguras fixas ≥ 400 px | RV-UI-T08 | Trocar por `min()`/`clamp()` | P3 |
| 7 `style=` inline em `actor.hbs` (barras e variáveis `--x/--y/--pct`) | revisão | Aceitável (valor dinâmico); documentar | P3 |
| Nenhum `tabindex`: depender do foco natural | RV-UI-T01 | Conferir que todo elemento clicável é `<button>`/`<a>`; `hero` de magia já usa `tabIndex=0` | P3 |

## 5. Melhorias sugeridas
1. **Teste Node de acessibilidade estática**: para cada `.hbs`, todo `<input|select|textarea>` tem `<label>`/`aria-label`/`aria-labelledby`; todo `<img>` tem `alt`; todo botão sem texto tem `aria-label`.
2. **Teste Node de idioma**: cruzar chaves usadas × existentes (a varredura que fiz vira `tests/lang-keys.test.mjs`).
3. **Teste Node de CSS**: falhar se aparecer `font-size` < 9 px; avisar < 12 px; contar `!important`.
4. **Anel de foco único** em um bloco de CSS no fim, cobrindo HUD, Grupo, relógio e chat.
5. **Piso tipográfico** de 12 px para texto e 10 px para rótulo auxiliar; escala em variáveis.
6. **Modo alto contraste** (`forced-colors`) e **movimento reduzido** completos.
7. **Medir contraste real** com extensão/DevTools em fundo de vitral, e guardar tabela no [DESIGN-SYSTEM.md](../DESIGN-SYSTEM.md).
8. Remover as chaves do fluxo de intenção antigo (`DNDCONCEPT.Combat.Intent*`, `Approve*`…) junto de um teste que impeça novas órfãs.

## 6. Status e achados
Estado: **leitura e cálculo concluídos; nada visto no Foundry real**. Positivos (E1): CSS sem as classes proibidas (E2); todas as imagens com `alt`; nenhum botão só-ícone sem `aria-label`/`title`; abas com `role` e teclado completo; `aria-live` nos painéis de detalhes e no estado de salvamento; textos e títulos passam AA; sem `@import` ou `url(http…)` remotos.

| ID | Sev. | Achado | Onde | Evid. |
|---|---|---|---|---|
| ACH-171 | P2 | Sem `:focus-visible` no HUD, Ficha do Grupo, relógio, calendário e cartões de chat. | `styles/dnd-concept.css` (só 7 regras); `hud.ts` | E1 |
| ACH-172 | P2 | ~106 `font-size` abaixo de 12 px (até 7 px). | `styles/dnd-concept.css` (ex.: ~1163) | E1 |
| ACH-173 | P3 | Campos sem rótulo: altura, peso (`actor.hbs:82-83`) e biografia (`creature.hbs:59`). | templates | E1 |
| ACH-174 | P2 | Observador tem filtros de categoria do inventário desabilitados. | `actor-sheet.ts:157` | E1 |
| ACH-175 | P3 | `prefers-reduced-motion` cobre 2 de 5 animações; sem `forced-colors`/`prefers-contrast`. | `styles/dnd-concept.css` | E1 |
| ACH-176 | P3 | Chave `DNDCONCEPT.CoreModifiers` não existe no `pt-BR.json`. | `engine/modifiers/integration.ts:100` | E1 |
| ACH-177 | P3 | ~60 chaves órfãs (32 do fluxo antigo de intenção de combate). | `lang/pt-BR.json` | E1 |
| ACH-178 | P3 | Macro solta na página ≥ 2 do HUD vai para os espaços 1–10: ternário com os dois ramos iguais. | `applications/hud.ts:186` | E1 |
| ACH-179 | P3 | Bronze (2,56–2,98:1) abaixo de 3:1 quando carrega informação; 48 `!important`; 29 larguras fixas. | `styles/dnd-concept.css` | E1 |

Contagem desta área: **P0 0 · P1 0 · P2 3 · P3 6**.
