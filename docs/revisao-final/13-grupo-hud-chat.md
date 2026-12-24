# 13 — Ficha do Grupo, HUD e chat/cartões

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.
>
> Auditor: código e segurança (só leitura). Tudo abaixo é E0/E1; nada foi aberto no Foundry real. Regra de Lucas (README item 14): cada teste vale só no Foundry real, como Mestre **e** Jogador, de preferência ao mesmo tempo (`localhost:30000` = Mestre, `127.0.0.1:30000` = Jogador). Teleporte, ordem de iniciativa e crafting ficam de fora; o botão «Iniciativa» do HUD **rola** o teste de iniciativa e não decide ordem (conferir na área 12).

## 1. Escopo
- **Ficha do Grupo** (`src/applications/party-sheet.ts`, `src/foundry/party.ts`): abas Visão geral, Explorar, Estoque e Benefícios; descanso do grupo, uso de itens do estoque, benefícios do grupo (pedido do jogador, escolha do Mestre).
- **HUD** (`src/applications/hud.ts`, ADR-082): barra inferior no lugar da hotbar; atalhos de ficha, atributos, salvaguardas, perícias, posturas, ações (atacar, conjurar, usar), efeitos ativos, 5 páginas de macros.
- **Chat e cartões**: cartões de ataque, confirmação, dano e crítico (`src/foundry/combat-card.ts`, `combat-runtime.ts`, `critical-tables.ts`), cartão de magia (`spell-runtime.ts`), «mostrar no chat» (`item-chat.ts`), dados (`chat-dice.ts`), pedidos de partilha (`damage-split.ts`) e de ajuste (`object-adjust.ts`), necessidades/perigos (`needs.ts`, `hazards.ts`).
- Fora: contas de regra (áreas 01–12), permissões gerais ([18](18-permissoes-seguranca.md)), foco/contraste ([17](17-ui-visual-acessibilidade.md)), desempenho ([19](19-dados-migracao-performance.md)).

### 1.1 Mapa de funções e ações
| Função | Quem usa | Ação | O que grava / quem aplica |
|---|---|---|---|
| Grupo = atores `character` na pasta «Party» (nome, sem diferenciar caixa) | todos veem | abrir ficha de membro | nada |
| Visão geral (cartões de PV/CA/salvaguardas/condições, idiomas do grupo) | todos | só leitura | nada |
| Explorar (melhor bônus de cada perícia, suprimentos e duração, necessidades) | todos; Mestre vê ferramentas | leitura | nada |
| Estoque (itens de todos, usar item) | todos veem; usa quem é dono ou Mestre | `useStock` | gasta usos do item do dono |
| Descanso do grupo | só Mestre (`groupRest`) | `longRest` em todos | fichas de todos |
| Benefícios do grupo | jogador pede (cartão sussurrado); Mestre escolhe/remove | `dropBenefit` / `applyRequest` | setting `partyBenefits` (mundo) |
| HUD: ficha, atributos, salvaguardas, iniciativa, perícias | dono (ou Mestre) | rola teste | mensagem de chat |
| HUD: posturas, estamina, descanso, atacar, conjurar, usar | dono (ou Mestre) | abre o fluxo normal | ficha/mensagem |
| HUD: efeitos ativos (botão direito remove) | dono | `endSpellEffect` | flag `spellFx` |
| HUD: trava (cadeado), páginas e macros | quem vê | `lockedId`, `page`, `getHotbarMacros` | só cliente + hotbar do usuário |
| Cartão de ataque/dano/crítico/magia | autor e Mestre veem botões | rolar, aplicar | ver [18](18-permissoes-seguranca.md) §1.1 |

## 2. Regras do livro e veredito
Áreas de interface: a regra vem de ADRs e do livro nos pontos em que o número aparece (PV, CA, salvaguardas, duração de suprimentos).

| ID | Regra (resumo com palavras próprias) | Fonte | Classe | Onde (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-GRP-01 | O grupo é formado só pelos personagens da pasta «Party» | ADR-081 | A | `foundry/party.ts` (`partyActors`), `master-tools.ts` `ensurePartyFolder` | CONFERE (E1); depende do nome da pasta |
| RV-GRP-02 | Descanso do grupo só pelo Mestre | ADR-037 | A | `party-sheet.ts:60-62` (`groupRest`) | CONFERE (E1) |
| RV-GRP-03 | Números mostrados na Ficha do Grupo = os da ficha de cada membro | RR-4 | A | `party-sheet.ts:82-93` | NÃO VERIFICADO (T01) |
| RV-GRP-04 | Duração de suprimentos = unidades ÷ membros, em dias | regra de necessidades (livro) | A | `engine/party/party.ts` `supplyTotals`; `party-sheet.ts:107-108` | NÃO VERIFICADO contra o livro (área 11) |
| RV-GRP-05 | Benefícios: nº de escolhas por nível do líder, pré-requisitos, sem repetir | livro (benefícios do grupo) | P | `party-sheet.ts:127-160` (`benefitState`, `checkDrop`) | NÃO VERIFICADO contra o livro (área 11/10) |
| RV-GRP-06 | Descrição do benefício aparece escapada | AGENTS.md | A | `party-sheet.ts:24,213,220` (`md()` sem `esc`) | **DIVERGE** ([18] ACH-183) |
| RV-HUD-01 | HUD mostra só ator que o usuário possui (Mestre: qualquer) | ADR-082 | A | `hud.ts:54-65` (`resolveActor`) | CONFERE (E1); exceção: fallback `currentId` (ACH-132) |
| RV-HUD-02 | Botões de ação só para dono | ADR-037 | A | `hud.ts:164` (`if (!a.isOwner) return`) | CONFERE (E1) |
| RV-HUD-03 | HUD substitui a hotbar sem perder macros; 5 páginas × 10 espaços | ADR-082 | A | `hud.ts:94-100,181-187` | **DIVERGE**: macro solta na página ≥ 2 vai para a página 1 ([17] ACH-178) |
| RV-HUD-04 | HUD desenha de novo só quando algo muda, sem custo contínuo | AGENTS.md | A | `hud.ts:195-197` (14 ganchos, debounce 60 ms) | PARCIAL ([19] ACH-197) |
| RV-HUD-05 | Rolar atributo/salvaguarda/perícia no HUD usa o mesmo cálculo da ficha | RR-4 | A | `hud.ts:158-162` (`rollActorCheck`) | CONFERE no código; T05 confere o número |
| RV-CHT-01 | Cartão de ataque mostra alvo, resultado, rolagem e tags; **não** mostra CA/PV ao jogador | ADR-041 | A | `combat-card.ts:36-45`; `combat-runtime.ts:359` `decorate` | CONFERE na tela; flags legíveis pelo console ([18] ACH-181) |
| RV-CHT-02 | Texto de usuário (nomes) escapado em todos os cartões | AGENTS.md | A | `combat-card.ts` (`esc`), `critical-tables.ts` (`esc`), `combat-runtime.ts:281` sem `esc` | PARCIAL ([18] ACH-182) |
| RV-CHT-03 | Cartão pendente só é aplicado pelo Mestre e uma única vez | ADR-041 | A | `combat-runtime.ts:339`; `critical-tables.ts` `applyPending`; `party-sheet.ts` `applyRequest` | CONFERE (idempotência por `status`); autor não conferido ([18] ACH-186) |
| RV-CHT-04 | Mensagem apagada = estado perdido, com aviso claro | ADR-041 | A | `StrikeBusy` | NÃO VERIFICADO (T13) |
| RV-CHT-05 | Pedidos de partilha/ajuste expiram (60 s / 120 s) e cancelam sem efeito | ADR-070 | A | `damage-split.ts:15`; `object-adjust.ts:14` | CONFERE (E1) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Dois navegadores abertos: Mestre (`localhost:30000`) e Jogador (`127.0.0.1:30000`, dono de `ZZ-Personagem`). Grupo = pasta «Party» com `ZZ-Personagem` e `ZZ-Companheiro`.

| ID | ★ | Passos (curtos) | Valor esperado | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-GRP-T01 | ★ | Abrir a Ficha do Grupo nos dois navegadores. Para cada membro, comparar PV, CA, CA de toque, salvaguardas e condições com a ficha aberta. | Números idênticos aos da ficha, nos dois navegadores; sem `NaN`/«—» indevido. | pendente | pendente | E0 |
| RV-GRP-T02 | ★ | Mestre muda PV de `ZZ-Companheiro` na ficha; olhar a Ficha do Grupo do Jogador **sem recarregar**. | Atualiza em ≤ 1 s (gancho `updateActor`); sem erro. | pendente | pendente | E0 |
| RV-GRP-T03 | ★ | Descanso do grupo: Jogador procura o botão; Mestre clica «Descanso do grupo», confirma. | Jogador **não** vê/aciona; Mestre: PV/estamina/espaços de todos voltam como em descanso longo individual; uma só vez; F5 mantém. | pendente | pendente | E0 |
| RV-GRP-T04 | ★ | Aba Explorar: conferir «melhor bônus por perícia» e a duração dos suprimentos com 4 membros e 20 rações (calcular à mão: 20 ÷ 4 = 5 dias). | Valores = cálculo à mão; mudam ao adicionar/remover item. | pendente | pendente | E0 |
| RV-GRP-T05 | ★ | HUD: rolar Força, Fortitude, Furtividade e Iniciativa pelo HUD e pela ficha; comparar rótulo, total e mensagem do chat. | Mesmo número nos três lugares (RR-4); dados fixos conferem com o cálculo à mão. | pendente | pendente | E0 |
| RV-GRP-T06 | ★ | HUD como Jogador: selecionar token de **outro** jogador (observador) e um NPC. | HUD continua no personagem do Jogador (ou vazio); **não** mostra PV/CA de ficha sem posse; botões de ação ausentes/desabilitados. | pendente | pendente | E1 |
| RV-GRP-T07 | ★ | HUD como Mestre: selecionar NPC, tirar seleção, iniciar combate com NPC no turno. | HUD segue o token/turno; cadeado fixa o ator; trocar de cena não derruba nem acumula. | pendente | pendente | E1 |
| RV-GRP-T08 |  | HUD: botão «Atacar» com arma sem proficiência; «Conjurar» de uma magia; «Usar» de poção. | Fluxo normal abre (aviso de proficiência se for o caso); HUD fecha o popup; gasta o que deve gastar. | pendente | pendente | E0 |
| RV-GRP-T09 |  | HUD: arrastar um **item** e uma **macro** para o espaço 3 da página 1 e para o espaço 3 da **página 2**; clicar; botão direito para limpar. | Item e macro caem no espaço e na página corretos. Hoje macro na página 2 vai para a página 1 (ACH-131). | pendente | pendente | E1 |
| RV-GRP-T10 |  | HUD: botão direito num efeito ativo (Jogador dono; depois observador). | Dono remove o efeito (some da ficha); observador não consegue. | pendente | pendente | E1 |
| RV-GRP-T11 | ★ | Ataque do Jogador contra token do Mestre: olhar o cartão nos dois navegadores. | Jogador vê alvo, d20, total, resultado (acerto/erro/crítico), **sem CA/PV**; Mestre vê também a CA. Nome do alvo = nome do **token** (hoje usa o do ator, [18] ACH-187). | pendente | pendente | E0 |
| RV-GRP-T12 | ★ | Crítico confirmado: Jogador rola «Tabela de crítico» contra NPC do Mestre. | Efeito entra como cartão pendente para o Mestre; Mestre aplica uma vez; efeito aparece na ficha do NPC; sem aplicar 2×. | pendente | pendente | E0 |
| RV-GRP-T13 |  | Apagar a mensagem de um ataque pendente e clicar nos botões do cartão de dano correspondente. | Aviso «cartão sem dados»; nada aplicado; sem exceção. | pendente | pendente | E0 |
| RV-GRP-T14 | ★ | Cartão de magia de área com 3 alvos: Jogador (autor) clica «Salvaguarda de todos» e «Dano de todos»; Mestre aplica o pendente. | Botões só para autor/Mestre; cada alvo uma vez; PV dos alvos próprios do Jogador gravados por ele; os do Mestre pendentes. | pendente | pendente | E0 |
| RV-GRP-T15 |  | «Mostrar no chat» de item e de magia com `<` e `&` no nome/descrição. | Texto aparece como texto; formatação do livro preservada (negrito/listas). | pendente | pendente | E1 |
| RV-GRP-T16 | ★ | Partilha de dano (ADR-070): Mestre causa dano ao Jogador com «Partilhar a Carne» e companheiro de outro dono. | Pergunta chega só ao dono do companheiro; aceitar aplica a parte dele na máquina dele; recusar ou 60 s sem resposta cancela nos dois; PV conferem com o cálculo (metade/metade arredondando como o livro). | pendente | pendente | E0 |
| RV-GRP-T17 |  | Ajuste Mecânico (Artífice) em objeto de outro jogador; aceitar, recusar e deixar expirar (120 s). | Aceitar: dono escolhe objeto, +3 dureza, +9 PV, +1 acerto (arma corpo a corpo); fim em 2 h + mod. de Int. (tempo do mundo) desfaz exatamente. | pendente | pendente | E0 |
| RV-GRP-T18 |  | Benefícios do grupo: Jogador arrasta um benefício válido para a Ficha do Grupo; Mestre vê o cartão e clica «Escolher»; repetir com benefício já escolhido e sem vaga. | Pedido chega ao Mestre; escolha grava uma vez; repetido/sem vaga/sem pré-requisito: aviso e nada grava. | pendente | pendente | E0 |
| RV-GRP-T19 | ★ | Chat com 100 cartões antigos: recarregar (F5) como Mestre e como Jogador. | Cada cartão reaparece no mesmo estado (aplicado/pendente/desfeito); sem erro no console; botões certos para cada papel. | pendente | pendente | E0 |
| RV-GRP-T20 |  | Perigos/necessidades: avançar o relógio 8 h com a exploração ligada; o Jogador vê o que? | Mensagem de necessidade só ao Mestre (sussurro); Jogador só vê condições aplicadas. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Macro solta na página ≥ 2 do HUD cai na página 1 (ACH-131) | RV-GRP-T09 | `hud.ts:186`: somar `(page-1)*10` nos dois ramos | P3 |
| HUD mostra ator já não pertencente ao jogador (`currentId`, `lockedId`) (ACH-132) | RV-GRP-T06 | Em `resolveActor`, confirmar `isOwner` também no ator travado e em `currentId` (Mestre exceto) | P2 |
| HUD redesenha em todo `updateActor/updateItem/updateToken` do mundo, não só do ator mostrado (ACH-133) | RV-DAD-T13 ([19]) | Filtrar por `doc.id === current().id` antes de agendar | P2 |
| Ficha do Grupo faz `prune` e refiltra todos os itens do mundo a cada 200 ms (ACH-134) | RV-DAD-T13 ([19]) | Cache de `worldBenefits()`; `prune` só quando muda a lista | P3 |
| Grupo depende do nome da pasta «Party» (ACH-135) | RV-GRP-T01 | Guardar o id da pasta em setting do mundo; avisar se não achar | P3 |
| Ficha do Grupo mostra PV/CA/salvaguardas de todos os membros a todos os jogadores (ACH-136) | RV-SEC-T15 | Decisão de Lucas: público (mesa) ou só dono/Mestre | P3 [?] |
| `md()` sem escape (ACH-183 em [18]) | RV-SEC-T18 | Escapar antes de formatar | P2 |
| `rerollAttack` sem escape no nome (ACH-182 em [18]) | RV-SEC-T20 | `esc(...)` | P2 |
| Pedido de benefício não confere o autor da mensagem (ACH-186 em [18]) | RV-SEC-T11 | Conferir `message.author` e a posse | P3 |
| Mensagem de chat guarda o estado: apagar ou limpar o chat perde cartões pendentes | RV-GRP-T13 | Aviso no cartão; opção de «refazer» a partir do ator | P2 |
| Botões de cartão dependem de `renderChatMessageHTML` (≥ 10 ganchos) rodando de novo a cada render | RV-GRP-T19 | Um despachante único | P3 |
| HUD sem foco visível e botões 30×28 px (alvo de toque pequeno) (ACH-137; [17] ACH-171) | RV-UI-T03 | Foco visível; alvo ≥ 32–44 px quando a tela for toque | P3 |
| Cartões pendentes forjáveis por jogador (ADR-041, risco aceito) | RV-SEC-T09 | Conferir autor e dono antes de aplicar | P2 |
| Texto de cartão enganoso: o `content` do cartão não reflete o `payload`/`rolls` real | RV-SEC-T10 | Recriar o texto a partir dos dados na hora de aplicar | P2 |

## 5. Melhorias sugeridas
1. Mostrar no cartão pendente, para o Mestre, a linha «autor: Fulano · dono do atacante: sim/não» (feito a partir dos dados, não do texto).
2. HUD: filtrar atualizações por ator mostrado; trocar o `lockedId` por checagem de posse a cada desenho.
3. Ficha do Grupo: opção do Mestre «mostrar PV dos companheiros aos jogadores: sim/não» (decisão [?]).
4. Um botão «Limpar cartões pendentes órfãos» na aba do Mestre (mensagens sem autor/alvo).
5. Gravar o id da pasta do grupo em vez de procurar pelo nome.
6. Teste Node que garante que todo `renderChatMessageHTML` ignora mensagens sem a sua flag em menos de 1 ms (já é o caso; manter).
7. HUD: modo «teclado» com atalhos visíveis (1–0 para as 10 posições da página).

## 6. Status e achados
Estado: **leitura concluída; nenhum caso aberto no Foundry real** (T01–T20 pendentes). Positivos (E1): HUD e Ficha do Grupo usam `esc` em quase tudo; botões de ação do HUD checam `isOwner`; descanso do grupo e ferramentas do Mestre checam `isGM`; pedidos de partilha e de ajuste expiram e cancelam sem efeito; cartões pendentes têm `status` (aplicar só uma vez).

| ID | Sev. | Achado | Onde | Evid. |
|---|---|---|---|---|
| ACH-131 | P3 | Macro solta na página ≥ 2 do HUD vai para a página 1 (ternário com ramos iguais). | `hud.ts:186` | E1 |
| ACH-132 | P2 | `resolveActor` pode mostrar ator travado/anterior sem rechecar posse; vazaria PV/CA se a posse mudar. | `hud.ts:54-65` | E1 |
| ACH-133 | P2 | HUD (14 ganchos) e Ficha do Grupo (~9) redesenham em qualquer atualização do mundo. | `hud.ts:195-197`; `party-sheet.ts` | E1 |
| ACH-134 | P3 | Ficha do Grupo refiltra todos os itens do mundo a cada atualização (200 ms). | `party-sheet.ts` (`worldBenefits`, `prune`) | E1 |
| ACH-135 | P3 | Grupo achado pelo nome da pasta «Party». | `foundry/party.ts` | E1 |
| ACH-136 | P3 [?] | Ficha do Grupo mostra PV/CA/salvaguardas/condições a todos os jogadores. | `party-sheet.ts:82-93` | E1 |
| ACH-137 | P3 | HUD sem `:focus-visible`; botões de 30×28 px. | `styles/dnd-concept.css`; `hud.ts:69-75` | E1 |
| ACH-138 | P2 | `md()` sem escape na Ficha do Grupo (mesmo que [18] ACH-183). | `party-sheet.ts:24,213,220` | E1 |
| ACH-139 | P2 | Estado de combate vive só em mensagens de chat: apagá-las perde cartões pendentes (documentar e avisar). | `combat-runtime.ts` | E1 |

Contagem desta área (sem repetir [18]/[19]): **P0 0 · P1 0 · P2 4 · P3 5** (ACH-138 repete [18] ACH-183).
