# 12 — Combate

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Cobre: iniciativa (só o rolar e o bônus), rodada surpresa, ações (padrão, movimento, total, rápida, livre), posturas (Lutar na Defensiva, Lutar na Ofensiva, Defesa Total), ataque de oportunidade e flanquear (geometria), morrendo (PV 0, PV negativo, teste de morte, estabilizar, morte), início de turno, grupos de cena (Ferramentas do Mestre) e visão do token.
Fica de fora (classe F): **ordem de iniciativa** (desempate, rodada surpresa na ordem, «Iniciativa Presunçosa»), teleporte e crafting. Acerto e crítico: [04](04-ataque-e-acerto.md). Dano: [05](05-dano.md). Números das condições: [09](09-efeitos-e-condicoes.md).

Páginas: numeração impressa no rodapé do livro (sumário e PDF ~3 números adiante).

**Ficha-teste:** Atacante A (BBA +5, For +3, Des 14 → iniciativa +2, CA 22, PV 60, estamina 20). Alvo B (CA 22, PV 60, Des 14). Aliado C (para flanquear). Mestre ativo conectado (ADR-037: sem Mestre, o início de turno automático não roda).

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-CMB-01 | Iniciativa = 1d20 + modificador de Destreza (mais bônus de ficha); o sistema lê o valor derivado da ficha. | 344 | A | `dnd-concept.ts:59` (`1d20 + @derived.initiative.value`), `engine/checks.ts:49-50` | CONFERE |
| RV-CMB-02 | Botão «Iniciativa dos inimigos»: rola de uma vez a iniciativa dos tokens inimigos (públicos; os ocultos em sussurro). | — | A | `applications/combat-tools.ts:13-27` | CONFERE (ferramenta; conferir no Foundry) |
| RV-CMB-03 | Ordem, desempate (maior Des, Int, Con), «ímpeto», «alternância»: fora de escopo. | 344, 293, 315 | F | fora de escopo | NÃO AUTOMATIZADO (F) |
| RV-CMB-04 | Rodada surpresa: o surpreso não rola iniciativa, não age na 1ª rodada, não usa ação rápida e perde Des na CA (não é indefeso). | 344, 347 | A | `condition-rules.ts:62` (só perde Des e sem ação rápida) | NÃO AUTOMATIZADO (parcial: só a CA e a ação rápida) |
| RV-CMB-05 | Em cada rodada: 1 ação padrão + 1 de movimento; ação total (ataque total) ocupa a rodada; rápida 1× por rodada, nunca provoca; livre sem limite. | 346 | A | `engine/combat/actions.ts:15-23` (`spendAction` — **sem uso** em `foundry/`) | NÃO AUTOMATIZADO |
| RV-CMB-06 | Ação total e correr bloqueados por condições (Zonzo, Carga, Exausto IV, Exausto III, Trauma II/III, Ferido Gravemente). | 346, 370–375 | A | `condition-rules.ts` (noFull/noRun), `sheet-data.ts:76-128` | CONFERE |
| RV-CMB-07 | Correr = 2× o deslocamento; carga de movimento por quadrado. | 345 | A | não encontrado (o sistema só bloqueia o correr; não mede distância) | NÃO AUTOMATIZADO |
| RV-CMB-08 | Diagonal vale 2 quadrados a cada 2 (o texto do livro é ambíguo: «2 quadrados para 1 sim/não»). | 345 | [?] | não encontrado (régua do Foundry) | AMBÍGUO |
| RV-CMB-09 | Investida precisa de ≥ 3 m em linha reta antes do golpe; o sistema só confere a condição de ação total. | 354 | A | `actions.ts:44-67` (sem medir distância) | NÃO AUTOMATIZADO |
| RV-CMB-10 | Ataque de oportunidade: o oponente ameaça os quadrados adjacentes; desarmado não ameaça (exceto Monge/talento); arma de haste a 1,5 m, arma à distância a 1,5 m. | 344–345 | A | `engine/combat/unarmed.ts:threatOf`, `engine/combat/opportunity.ts:30` | CONFERE (ameaça); alcance por tamanho AMBÍGUO (ver 04) |
| RV-CMB-11 | Provocam: sair da área sem Desengajar, conjurar, pegar poção, derrubar, encontrão, desarmar, agarrar, estourada, levantar-se, misericórdia, veneno na arma, montar, esconder. | 344–345 | A | `engine/combat/opportunity.ts` (PROVOKING), `foundry/opportunity.ts:15-68,89-99` | CONFERE (aviso por sussurro) |
| RV-CMB-12 | O aviso não é feito contra quem não ameaça (Atordoado, Paralisado, Petrificado, Indefeso, Cego, Defesa Total, Caído). | 344, 361 | A | `foundry/opportunity.ts:15-20` | CONFERE |
| RV-CMB-13 | Só 1 ataque de oportunidade por rodada (Reflexos em Combate soma Des); o ataque em si é feito pelo dono, não pelo sistema (ADR-081). | 344–345 | P | `foundry/opportunity.ts` (só avisa) | NÃO AUTOMATIZADO |
| RV-CMB-14 | Desengajar: ação padrão que não provoca. | 356 | A | não encontrado (nenhuma ação própria) | NÃO AUTOMATIZADO |
| RV-CMB-15 | Flanquear: dois aliados em quadrados opostos do alvo (+2 moral para ambos). | 354–355 | A | `engine/combat/opportunity.ts:22` (isFlanking: segmento passa a ≤ 0,5 do centro do alvo) | CONFERE |
| RV-CMB-16 | Lutar na Defensiva: ação livre, +1 sorte CA, −1 ataque, +1 Reflexo, −1,5 m; vale até sair dela no fim de um turno; limite de horas por dia. | 361 | A | `engine/combat/stances.ts:9-28`, `foundry/stances.ts:15-45`, `item-automation.ts:~265` | CONFERE (números); limite diário NÃO AUTOMATIZADO |
| RV-CMB-17 | Lutar na Ofensiva: ação livre, +1 sorte ataque e dano, −1 CA, −2 manobras físicas. | 361 | A | `item-automation.ts:~266`, `stances.ts` | CONFERE (números); −2 manobras NÃO AUTOMATIZADO |
| RV-CMB-18 | Defesa Total: ação padrão, +4 sorte CA até o início do próximo turno, −2 Percepção/Concentração, metade do movimento, sem ataque de oportunidade. | 361 | A | `stances.ts:expiringAtTurnStart`, `foundry/condition-turns.ts:50-54` (expira no início do turno, Mestre ativo executa) | CONFERE |
| RV-CMB-19 | As três posturas se excluem mutuamente. | 361, ADR-081 | A | `engine/combat/stances.ts:11-13,20-28` | CONFERE (decisão) |
| RV-CMB-20 | PV 0 = incapacitado: 1 ação (padrão ou movimento) e depois cai para −1. | 9 | A | `dying.ts:3` (comentário: não automatizado) | NÃO AUTOMATIZADO |
| RV-CMB-21 | PV abaixo de 0 = morrendo: Caído e Indefeso; «Morrendo» liga e desliga sozinho. | 9 | A | `foundry/vitals.ts:29-35`, `condition-rules.ts:76` | CONFERE (a condição Indefeso é incompleta, ver ACH-401) |
| RV-CMB-22 | Teste de morte no início do turno: 1d20; 18–20 estanca (não perde PV); senão perde 1 PV. | 9 | A | `engine/combat/dying.ts:9-21`, `foundry/condition-turns.ts:23-33` | CONFERE |
| RV-CMB-23 | Morte quando o PV chega a «−10 + valor total de estamina»; o sistema lê −(10 + estamina máxima). | 9 | [?] | `dying.ts:10` (`deathLimit`) | AMBÍGUO |
| RV-CMB-24 | Cair a PV negativo perde todos os bônus ativos; condições e efeitos de doença/veneno ficam. | 9 | A | `dying.ts:23`, `foundry/vitals.ts:29-35` | CONFERE |
| RV-CMB-25 | Estabilizar: Medicina CD 18 (primeiros socorros); estável não recupera PV, mas deixa de perder. | perícia Medicina | A | `dying.ts:9,17`, `applications/master-tools.ts:42-48` (flag `stabilized`) | CONFERE |
| RV-CMB-26 | O ritmo da perda de PV de quem não é estabilizado (1 por rodada, hora ou dia) depende da situação; o livro não escolhe. | perícia Medicina | [?] | `condition-turns.ts` (perde 1 por turno) | AMBÍGUO |
| RV-CMB-27 | Voltar a PV ≥ 0 desliga Morrendo e apaga a marca de estabilizado. | 9 | A | `foundry/vitals.ts:35` | CONFERE |
| RV-CMB-28 | Início do turno automático (Sangrando −1, Atordoado Fortitude CD 20, Morrendo, Confuso, avisos de perda de turno) só roda no Mestre ativo. | ADR-037, 074 | A | `foundry/condition-turns.ts:17-54` | CONFERE (decisão) |
| RV-CMB-29 | Ferimentos e Estamina Reduzida ligam sozinhos (ver [09](09-efeitos-e-condicoes.md)). | 10, 12 | A | `foundry/vitals.ts:161-181` | CONFERE |
| RV-CMB-30 | Combater cego, surdo, montado, dentro d'água e conjurar na defensiva (Concentração CD 15 + círculo). | 359–361 | P | números de Cego/Surdo em condições; montado/água/conjurar na defensiva não encontrados | NÃO AUTOMATIZADO (exceto Cego/Surdo) |
| RV-CMB-31 | Agarrar (Força + BBA, perde Des e −4 CA, testes de Reflexo −8 e desvantagem). | 14, 356 | A | `engine/combat/grapple.ts` (cálculo), condição Agarrado em `condition-rules.ts:39` | CONFERE (números); disputa e efeitos de manobra NÃO AUTOMATIZADO |
| RV-CMB-32 | Grupos de cena na aba Ferramentas do Mestre: pasta «Party» primeiro, demais pelas pastas do diretório de atores (decisão de interface de Lucas). | ADR-080 | I | `engine/scene/folder-groups.ts:6-29` | CONFERE (decisão; não é regra do livro) |
| RV-CMB-33 | Visão do token: visão básica 12 m; Visão no Escuro / Penumbra / Ver o Invisível / Sísmico / Ecolocalização viram modos do Foundry; distância da ficha manda. | ADR-055, ADR-080 | P | `engine/vision.ts:12-52` | AMBÍGUO (decisão de Lucas; regras de iluminação do livro não conferidas) |
| RV-CMB-34 | Rolagem de combate: o dono do token rola; quem tem permissão OWNER no alvo aplica o PV; sem alvo = só rolagens; sem Mestre não se elevam permissões. | ADR-041, ADR-037 | A | `foundry/combat-runtime.ts:133-337` | CONFERE (decisão) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
Os testes que usam rastreador exigem um Combate aberto com A, B e C. Registrar a mensagem do chat (sussurro ou público) e as fichas antes e depois.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-CMB-T01 | ★ | Rolar iniciativa de A (Des 14, +2) com d20 = 12; depois A com Carga Média (−4). | 12 + 2 = **14**. Com Carga Média: 12 + 2 − 4 = **10**; Carga Pesada: 12 + 2 − 8 = **6**. Valor aparece no rastreador (só o rolar; a ordem final é classe F). | pendente | pendente | E0 |
| RV-CMB-T02 | | Botão «Iniciativa dos inimigos» com 3 inimigos (um oculto). | 3 rolagens `1d20 + valor da ficha`; os 2 visíveis em público, o oculto em sussurro ao Mestre; quem já tem iniciativa é pulado. | pendente | — | E0 |
| RV-CMB-T03 | | Rodada surpresa: B marcado como Surpreso. A ataca com d20 = 12. | CA de B = 22 − 2 (Des) = **20**; 12 + 8 = **20 ≥ 20** acerta. «Não age na 1ª rodada» e «sem ação rápida» não são impostos (só a CA muda; ACH-1201). | pendente | pendente | E0 |
| RV-CMB-T04 | ★ | Morrendo: A com PV 3/60 sofre 6 de dano (PV −3). Começar o turno de A com d20 = 17, depois d20 = 18, depois d20 = 5. | PV **−3** → condição **Morrendo** liga (Caído e Indefeso), bônus de magia e de itens usados **somem**, condições ficam. Turno 1 (d20=17): perde 1 → **−4**. Turno 2 (d20=18): estanca → **−4** (sem perda). Turno 3 (d20=5): **−5**. | pendente | pendente | E0 |
| RV-CMB-T05 | ★ | Morte: A com estamina 20 e PV −29; teste d20 = 3. Depois A com estamina 0 e PV −9; d20 = 3. | Limite com estamina 20: −(10 + 20) = **−30**: −29 − 1 = **−30 → morto** (`system.combat.dead`). Com estamina 0: limite **−10**: −9 − 1 = **−10 → morto**. Com PV −28 e estamina 20: −29, ainda vivo. (Leitura do limite: ver ACH-1203.) | pendente | pendente | E0 |
| RV-CMB-T06 | ★ | Estabilizar: A em −4; outro personagem (Medicina +8) usa «Estabilizar» (botão do Mestre); d20 = 10 e depois d20 = 9. | 10 + 8 = **18 ≥ 18** → estável: A **não rola mais teste de morte**, PV continua **−4**. d20 = 9: 17 < 18 → falha, continua morrendo. Cura que leva A a PV ≥ 0: Morrendo **desliga** e a marca de estável é apagada. | pendente | pendente | E0 |
| RV-CMB-T07 | | PV exatamente 0. | Livro: incapacitado (1 ação e cai a −1). Sistema: nenhuma condição liga (só se negativo); o Mestre lembra o jogador (não automatizado). | pendente | pendente | E0 |
| RV-CMB-T08 | ★ | Posturas em A: ligar Lutar na Defensiva; depois Ofensiva; depois Defesa Total; depois avançar o turno de A. | Defensiva: CA 22 → **23** (conferir que não soma 2 vezes), ataque 15 + 8 − 1 = **22**, Reflexo +1, deslocamento −1,5 m. Ofensiva (desliga a Defensiva): ataque 15 + 8 + 1 = **24**, dano +1, CA **21**. Defesa Total (desliga a Ofensiva): CA **26**, Percepção −2, meio movimento; **acaba no início do próximo turno de A**. | pendente | pendente | E0 |
| RV-CMB-T09 | | Defesa Total e oportunidade: A em Defesa Total, B sai e A deveria provocar. | Defesa Total não ameaça: **nenhum aviso** de ataque de oportunidade de A. | pendente | pendente | E0 |
| RV-CMB-T10 | ★ | Ataque de oportunidade: A e B adjacentes (1,5 m); A se afasta 3 m sem Desengajar. Depois repetir com B Atordoado, e com B desarmado sem talento. | Aviso (sussurro) ao dono de B: «A provocou». B Atordoado: **sem aviso**. B desarmado sem talento (ou só com arco): **sem aviso** (não ameaça). Nenhum ataque é feito sozinho. | pendente | pendente | E0 |
| RV-CMB-T11 | | Flanquear: A e C em quadrados opostos de B; depois C em quadrado ao lado (não oposto). | Opostos: B recebe −2 na defesa contra os dois → d20 = 12: 12 + 8 = 20 ≥ 20 acerta. Não opostos: sem bônus (20 < 22 erra). Só corpo a corpo (ver 04). | pendente | pendente | E0 |
| RV-CMB-T12 | ★ | Economia de ações: A ataca duas vezes na mesma rodada (2 ataques padrão) e faz ataque total com Zonzo, depois com Carga Média. | Livro: só 1 ação padrão + 1 de movimento (ou 1 total). Sistema **permite** o 2º ataque (sem `spendAction`; ACH-1202). Zonzo, Carga Média, Exausto IV e Ferido Gravemente: **ataque total e investida são recusados**; correr recusado com Exausto III / Carga Pesada / Trauma II. | pendente | pendente | E0 |
| RV-CMB-T13 | | Investida a 1,5 m de distância. | Livro pede ≥ 3 m em linha reta; sistema **não mede** (permite). Anotar. | pendente | pendente | E0 |
| RV-CMB-T14 | ★ | Início de turno no rastreador (Mestre ativo): A Sangrando, depois A Atordoado (Fort +6, d20 = 13), depois A Confuso (d100 = 60). | Sangrando: PV 60 → **59**. Atordoado: 13 + 6 = 19 < 20 → **cai (Caído)** + aviso de perda de turno. Confuso 60 (51–75): **Caído**. Se o Mestre não está online: **nada acontece** (ADR-037) — o Jogador vê o chat vazio. | pendente | pendente | E0 |
| RV-CMB-T15 | | Fluxo do Jogador contra token do Mestre: Jogador ataca B e clica «Dano». | Dono do atacante rola; PV de B é aplicado por quem tem OWNER no alvo (Mestre online → aplica; senão cartão «aguardando o Mestre» com botão Aplicar). O jogador **não** edita a ficha de B. | — | pendente | E0 |
| RV-CMB-T16 | | Grupos de cena: abrir a aba Ferramentas do Mestre com tokens de pastas «Party», «Inimigos» e sem pasta. | «Party» primeiro (jogadores antes), depois pastas pela ordem do diretório, depois «Sem pasta». Jogador **não** vê a aba. | pendente | pendente | E0 |
| RV-CMB-T17 | | Visão: token com Visão no Escuro 18 m; token sem sentido especial. | Escuro 18 m: `sight.range` = **18**, modo `darkvision`. Sem sentido: **12 m**, modo básico. Botão «sincronizar visão» atualiza todos. | pendente | pendente | E0 |
| RV-CMB-T18 | | Desengajar e Reflexos em Combate (não automatizados). | Livro: Desengajar (ação padrão) não provoca; Reflexos em Combate permite 1 + Des ataques de oportunidade por rodada. Sistema: avisa sempre; sem limite. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Iniciativa rolada sem o bônus da ficha (só 1d20) | T01 | Conferir `CONFIG.Combat.initiative` | P1 |
| Teste de morte rola com o valor errado (17 estanca, 19 perde 1) | T04 | Conferir `STANCH_MIN = 18` | P0 |
| Morte no limite errado (−10 sem somar estamina, ou estamina atual em vez da máxima) | T05 | Decisão de Lucas e `deathLimit` | P1 |
| «Morrendo» não liga ao cair a PV negativo, ou continua depois da cura | T04, T06 | Revisar `syncVitals` | P1 |
| Cair a negativo apaga também as condições e venenos | T04 | Manter `keepsAfterFall` | P1 |
| Dois Mestres abertos fazem o teste de morte em dobro | Dois Mestres, avançar turno | Só o Mestre ativo roda (`activeGM`) | P1 |
| Sem Mestre online, ninguém roda o teste de morte nem o Sangrando | T14 | Documentar; avisar o jogador no chat | P2 |
| Posturas somam em vez de se excluir (Defensiva + Defesa Total) | T08 | Revisar `planStance` | P2 |
| Defesa Total não acaba no início do próximo turno | T08 | Hook `combatTurnChange` e `expireStances` | P1 |
| CA de Lutar na Defensiva contada duas vezes (condição + situação) | T08: CA 24 em vez de 23 | Tirar um dos dois lançamentos | P1 |
| Aviso de oportunidade feito contra quem não ameaça | T10 | Revisar `NOT_THREATENING` e `threatOf` | P2 |
| Sistema faz o ataque de oportunidade sozinho (escrevendo no alvo) | T10: PV do jogador mudou sem clique | Manter só aviso (ADR-081) | P0 |
| Flanquear conta aliado em quadrado vizinho ou aliado com alcance zero | T11 | Revisar `isFlanking` | P2 |
| Ataque total liberado com Zonzo / Carga | T12 | Conferir `noFull`/`noRun` | P1 |
| Jogador consegue ligar postura de outra ficha | Jogador tenta ligar postura no token de outro | `isOwner` | P1 |
| Economia de ações: jogador age duas vezes e ninguém percebe | T12 | Marcar ações gastas no rastreador (melhoria) | P3 |
| Cartão de ataque ainda aparece depois que o token foi apagado da cena | Apagar o token entre ataque e dano | Mensagem «alvo ausente» | P2 |

## 5. Melhorias sugeridas
- Marcar no rastreador a ação padrão/de movimento/rápida gasta por turno (hoje `spendAction` existe e não é ligado).
- Medir distância na investida (≥ 3 m em linha reta) e no correr (2× o deslocamento).
- Pular de fato o turno de quem perde o turno por condição (ver [09](09-efeitos-e-condicoes.md)).
- Botão «Ataque de oportunidade» que pré-preenche o cartão contra quem provocou, com limite de 1 por rodada (soma Des com Reflexos em Combate).
- Botão «Desengajar» (ação padrão) que impede o aviso naquele turno.
- Rodada surpresa guiada: marca quem está surpreso e libera a 2ª rodada (sem tocar na ordem de iniciativa, classe F).
- Limite diário de horas de Lutar na Defensiva/Ofensiva como contador na ficha.
- Mostrar no rastreador PV negativo e «teste de morte» do turno com cor.

## 6. Status e achados
Auditoria só de leitura (E1): nenhum teste de combate foi feito no Foundry real. 34 regras: 21 CONFERE, 0 DIVERGE, 9 NÃO AUTOMATIZADO, 4 AMBÍGUO. Achados:
- **ACH-1201 (P2)** Rodada surpresa: só a perda de Des na CA e a ação rápida existem; «não rola iniciativa» e «não age na 1ª rodada» não são impostos (RV-CMB-04).
- **ACH-1202 (P2)** A economia de ações (padrão, movimento, total, rápida) não é imposta; `spendAction` existe no motor mas não é usado no Foundry. Só noFull/noRun bloqueiam (RV-CMB-05/06). Investida não mede os 3 m (RV-CMB-09). Desengajar não existe (RV-CMB-14).
- **ACH-1203 (P2)** Limite de morte: o livro escreve «−10 + estamina total»; o código lê −(10 + estamina máxima) (RV-CMB-23). Ritmo de perda de quem não é estabilizado (1 por rodada, hora ou dia) não escolhido (RV-CMB-26). Lucas decide.
- **ACH-1204 (P2)** Ataque de oportunidade só avisa: sem limite de 1 por rodada nem Reflexos em Combate (RV-CMB-13), por decisão (ADR-081).
- **ACH-1205 (P3)** PV 0 (incapacitado) não gera efeito nenhum (RV-CMB-20).
- **ACH-1206 (P3)** Combater montado/dentro d'água/conjurar na defensiva (Concentração CD 15 + círculo), Agarrar completo e limite diário de horas das posturas não existem (RV-CMB-16/17/30/31).
- **ACH-1207 (P3)** Início de turno automático depende de um Mestre ativo (RV-CMB-28); sem Mestre, Sangrando e teste de morte não rodam (ADR-037, decisão).
- **ACH-1208 (P3)** Risco a conferir no Foundry: Lutar na Defensiva liga condição **e** situação; a CA deve subir só +1 (T08).
- **ACH-1209 (P3)** Diagonal (RV-CMB-08) e regras de visão/iluminação do livro (RV-CMB-33) não conferidas.
