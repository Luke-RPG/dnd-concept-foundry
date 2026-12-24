# 11 — Descanso, tempo e perigos

> Versão em revisão 0.87.2 · Foundry 14.371 · Método: [README](README.md). Classificação: **A** automatizável · **P** parcial · **I** interpretativo (só texto) · **F** fora de escopo (teleporte, ordem de iniciativa, crafting) · **[?]** ambíguo (decisão de Lucas). Evidência: E0 hipótese · E1 código · E2 teste Node · E3 usou no Foundry sem conferir número · E4 número conferido contra o livro no Foundry real · E5 E4 + recarrega + desfaz + Mestre e Jogador.

## 1. Escopo
Cobre: descanso (curto/longo, recuperação de PV e estamina), consequências biológicas (Fome/Sede, Privação do Sono, Cansaço Corporal, Intempéries, Trauma Emocional), relógio e calendário do mundo, venenos e doenças (contágio, testes de hora em hora, Medicina, veneno em arma), materiais e dureza dos itens (p.376) e recuperação de dano permanente de atributo.
Fica de fora: a condição Exausto em si e as demais condições ([09](09-efeitos-e-condicoes.md)); criar veneno (crafting, classe F); iniciativa (F).

Páginas: numeração impressa no rodapé do livro (sumário e PDF ~3 números adiante). Observação importante: **o livro não tem regra de descanso curto nem de descanso longo**. Só fala de «descanso completo» (status exaurido, estressado e frustrado), de «1 ponto de estamina = 20 min de descanso» (p.12) e de habilidades de classe que pedem «descansar 1 hora». O descanso longo do sistema é decisão de Lucas (ADR-072).

**Ficha-teste:** Personagem P (Con 14 → mod +2, PV máx 60, Fort +6, estamina máx 20). Segunda ficha Q (Con 8 → mod −1). Tempo do mundo controlado pelas Ferramentas do Mestre (botões +1 h, +1 dia).

## 2. Regras do livro e veredito
| ID | Regra (resumo com palavras próprias) | Livro (p.) | Classe | Onde está no código (arquivo:linha) | Veredito |
|---|---|---|---|---|---|
| RV-DSC-01 | Descanso longo devolve PV = modificador de Constituição (mínimo 1), sem passar do máximo (decisão de Lucas; o livro não define). | ADR-072 | A | `engine/hit-points.ts:71-75`, `foundry/hit-die.ts:83-95` | CONFERE (decisão) |
| RV-DSC-02 | Hibernar e Descanso de Urso dobram essa recuperação (não acumulam entre si). | ADR-072 | A | `engine/hit-points.ts:72`, `foundry/hit-die.ts:90-92` | CONFERE (decisão) |
| RV-DSC-03 | Não existe descanso curto nem dados de vida de cura (nem no livro nem no sistema). | ADR-072 | A | ausência confirmada em `foundry/hit-die.ts` | CONFERE (ausência igual ao livro) |
| RV-DSC-04 | Recuperar 1 ponto de estamina = 20 min de descanso. | 12 | A | não encontrado (sem contagem por tempo; PENDENCIAS.md linha 671) | NÃO AUTOMATIZADO |
| RV-DSC-05 | O botão de descanso longo restaura **toda** a estamina de uma vez. | 12 | [?] | `engine/combat/stamina-spend.ts:63`, `foundry/hit-die.ts:96-97` | AMBÍGUO |
| RV-DSC-06 | O botão restaura espaços de magia, usos e recursos de uma vez; o livro pede, por habilidade, «descansar 1 hora» (Bardo, Monge, Paladino) ou outros períodos. | habilidades de Bardo, Monge e Paladino | [?] | `foundry/hit-die.ts:83-95` | AMBÍGUO |
| RV-DSC-07 | Exaurido, Estressado e Frustrado duram até o descanso completo. | 372 | A | `foundry/hit-die.ts:98` (condições cuja nota diz «até o descanso completo») | CONFERE |
| RV-DSC-08 | Efeitos «Estamina: …» (gastos de estamina) saem no descanso longo. | 13, ADR-080 | A | `engine/combat/stamina-spend.ts:65`, `foundry/hit-die.ts:99-100` | CONFERE (decisão) |
| RV-DSC-09 | Exaustão (Exausto I–VI) e o descanso longo: o livro não diz se descansar tira pontos; hoje só comer, dormir ou voltar à cidade devolvem os pontos que vieram da necessidade. | 370, 374 | [?] | `foundry/needs.ts:28-41` (`relieve`) | AMBÍGUO |
| RV-DSC-10 | Dano permanente (atributo): metade se recupera em (60 − mod. Con) dias, ou com 3 testes de Medicina CD 24, 23, 22 feitos por terceiros, de 1 em 1 hora. | 364 | I | não encontrado (recuperação manual, ADR-083) | NÃO AUTOMATIZADO |
| RV-DSC-11 | Fome/Sede: a cada 4 h sem comer e beber, Fortitude CD 15, depois 16, 17…; falha = 1 ponto de exaustão. | 374 | A | `engine/needs/needs.ts:11,24-27`, `foundry/needs.ts:47-54` | CONFERE |
| RV-DSC-12 | O teste de Fome/Sede/Sono é de Fortitude **natural** (sem bônus mágicos). | 374 | A | `foundry/needs.ts:61-71` (`rollSaveOf` usa Fortitude total) | DIVERGE |
| RV-DSC-13 | 7 dias sem comer/beber (ou sem dormir) = morte. | 374 | I | não automatizado, por decisão de Lucas (`engine/needs/needs.ts:12` comentário) | NÃO AUTOMATIZADO |
| RV-DSC-14 | Privação do Sono: o livro pede ciclo de ≥ 6 h seguidas, mas não diz de quanto em quanto tempo testar; o sistema usa 24 h (hipótese). | 374 | [?] | `engine/needs/needs.ts:11` (`SLEEP_EVERY`) | AMBÍGUO |
| RV-DSC-15 | Sem dormir: −2 em Vontade, Fortitude e perícias; Fortitude natural CD 15, 16…; falha = 1 exaustão. | 374 | A | `item-automation.ts:~244` (Privação do Sono), `needs.ts:24-27` | CONFERE |
| RV-DSC-16 | Cansaço Corporal: passadas 10 h fora de uma cidade, 1 exaustão sem teste; os seguintes a cada 14, 15, 18 e 22 h (acumulados 10, 24, 39, 57, 79 h); 6 h de sono não contam. | 374 | A | `engine/needs/needs.ts:12,28,36-40` | CONFERE |
| RV-DSC-17 | Cansaço Corporal: a recuperação é «a proporção que o Mestre ditar»; o sistema zera tudo ao voltar a uma cidade. | 374 | [?] | `engine/needs/needs.ts:41`, `foundry/needs.ts:28-41` | AMBÍGUO |
| RV-DSC-18 | Intempéries Ambientais e Trauma Emocional (1d6 negativo nos d20): efeito definido pelo Mestre. | 374 | I | `item-automation.ts:~280` (só texto) | NÃO AUTOMATIZADO |
| RV-DSC-19 | Os avisos de necessidade só correm com o botão «Explorando» ligado; até 1 h de salto avisa cada horário, acima disso, um resumo. | ADR-081 | A | `foundry/needs.ts:20-35`, `engine/needs/needs.ts:54-58` | CONFERE (decisão) |
| RV-DSC-20 | 1 rodada = 6 segundos de mundo. | ADR-080 | A | `CONFIG.time.roundTime` (ADR-080) | CONFERE (decisão) |
| RV-DSC-21 | Calendário: nomes de meses do mundo, resto gregoriano, bissexto a partir do ano 8 (padrão do Foundry). | ADR-080 | A | `foundry/calendar.ts` (não lido a fundo) | CONFERE (decisão; conferir no mundo) |
| RV-DSC-22 | O relógio só é avançado pelo Mestre ativo e acompanha a pausa do Foundry nos dois sentidos. | ADR-080 (0.63.2) | A | `foundry/clock-run.ts` | CONFERE (decisão) |
| RV-DSC-23 | Efeitos com duração (condições, venenos, sequelas) acabam pelo relógio do mundo (`endsAt`). | 377–378 | P | `foundry/hazards.ts:28-34`, expiração geral não auditada | AMBÍGUO |
| RV-DSC-24 | Quatro formas de contágio: contato, ingestão, inalação, ferimento. | 377 | A | `engine/hazards/hazards.ts:17-22` (`delivery`) | CONFERE |
| RV-DSC-25 | Teste de Fortitude ao atingir e a cada 1 h com +2 na CD, até o fim da duração; doenças com mais de 24 h testam 1 vez por dia [?]. | 377 | A | `engine/hazards/hazards.ts:24,50-57` | CONFERE (1/dia para doença longa é hipótese) |
| RV-DSC-26 | Passou em um teste = livre daquele mal, mas mantém os efeitos já recebidos. | 377 | A | `engine/hazards/hazards.ts:50-57`, `foundry/hazards.ts:36-54` | CONFERE |
| RV-DSC-27 | Não se infecta duas vezes pela mesma doença/veneno (o código só impede **enquanto** a infecção está ativa). | 377 | [?] | `foundry/hazards.ts:57-62` | AMBÍGUO |
| RV-DSC-28 | Medicina antes do teste: 2 vezes ao dia por infectado, CD do estágio atual, −4 se for o próprio infectado, sucesso dá +3 em Fortitude, só uma pessoa ajuda. | 377 | A | `engine/hazards/hazards.ts:59-62`, `foundry/hazards.ts:71-80` | CONFERE |
| RV-DSC-29 | Dano de atributo do efeito vira linha «for −N» na ficha (se o texto for reconhecido; senão o Mestre aplica à mão). | 377 | P | `engine/hazards/hazards.ts:30-45`, `foundry/hazards.ts:28-34` | CONFERE (E1) |
| RV-DSC-30 | Sequelas: duração em horas ou permanentes. | 378 | A | `engine/hazards/hazards.ts:46-48` | CONFERE |
| RV-DSC-31 | Veneno em arma: ação padrão que provoca; some ao acertar ou em 12 h; flechas até 7. | 378 | A | `engine/hazards/hazards.ts:70`, `foundry/hazards.ts:87-100` | CONFERE |
| RV-DSC-32 | Criar veneno (Herborismo CD 15 + preço/100; Ofícios CD 18 + preço/100; 1 h; 1 unidade). | 378 | F | fora de escopo (crafting) | NÃO AUTOMATIZADO (F) |
| RV-DSC-33 | Todo golpe contra item perde a dureza antes de tirar PV. | 376 | A | `engine/items/durability.ts:18-22` | CONFERE |
| RV-DSC-34 | Material com propriedade mágica ganha +4 de dureza e +10 PV por propriedade. | 376 | A | valores digitados no item (`item-table.ts`; não verifiquei cada item) | AMBÍGUO |
| RV-DSC-35 | Item com metade dos PV ou menos dá metade do benefício (ou nada). | 376 | A | não encontrado | NÃO AUTOMATIZADO |
| RV-DSC-36 | Reparo devolve todos os PV, custa 1/3 do valor do item e pede ao menos 1 h com profissional. | 376 | I | não encontrado (`durability.ts:23` tem `repair`, usado só na ficha do item) | NÃO AUTOMATIZADO |
| RV-DSC-37 | Tabela de dureza e PV por material: o texto só tem a regra geral (valores aparecem em itens soltos, ex.: corda dureza 2 e 7 PV; corrente dureza 12 e 13 PV). | 376 e itens Corda e Corrente | [?] | `data/item-table.ts` | AMBÍGUO |
| RV-DSC-38 | Sem Mestre ativo, o sistema não eleva permissões nem roda os testes de hora em hora (ADR-037). | ADR-037 | A | `foundry/hazards.ts:105` (só `isActiveGM`) | CONFERE (decisão) |

## 3. Casos de teste (rodam no Foundry real, como Mestre **e** Jogador)
O avanço de tempo é sempre feito pelo Mestre. O Jogador confere o que chegou na ficha dele e rola o que lhe cabe.

| ID | ★ | Passos (curtos) | Valor esperado **calculado do livro** | Mestre | Jogador | Evidência |
|---|---|---|---|---|---|---|
| RV-DSC-T01 | ★ | Descanso longo em P com PV 40/60, depois com PV 59/60, e em Q (Con 8) com PV 10/60. | P: +2 → **42**. P com 59: +2 limitado ao máximo → **60** (+1 real). Q: mod −1 → mínimo **1** → 11. | pendente | pendente | E0 |
| RV-DSC-T02 | ★ | Descanso longo com a habilidade Hibernar (ou Descanso de Urso) em P, PV 40/60 e 58/60. | Dobra: 2 × 2 = +4 → **44**; de 58 → **60** (limite). Com as duas habilidades juntas, continua ×2 (não ×4). | pendente | pendente | E0 |
| RV-DSC-T03 | | Descanso longo em P com estamina 5/20 e efeito «Estamina: …» ativo. | Estamina **20/20** (livro: 15 pontos × 20 min = 300 min = 5 h de descanso; o botão vale 8 h ou mais). Efeito «Estamina: …» **sai**. Estamina máx maior que 24: o botão ainda enche tudo (ver ACH-1102). | pendente | pendente | E0 |
| RV-DSC-T04 | ★ | Descanso longo com Exaurido, Estressado, Frustrado e Exausto II ligados. | Exaurido, Estressado e Frustrado **saem**. Exausto II **continua** (hoje; livro sem regra, ver ACH-1103). | pendente | pendente | E0 |
| RV-DSC-T05 | ★ | Ligar «Explorando». Avançar 4 h, 4 h, 4 h seguidas (uma hora por vez). P tem Fort +6. | Avisos: 4 h → **CD 15**; 8 h → **CD 16**; 12 h → **CD 17**. d20 = 8: 8 + 6 = 14 < 15 → falha → **Exausto I**. d20 = 9: 15 ≥ 15 passa. Comer reinicia a contagem e devolve o ponto de exaustão que veio da fome. | pendente | pendente | E0 |
| RV-DSC-T06 | ★ | Fortitude «natural»: P com +2 mágico de Fortitude (base +4, total +6). Aviso CD 15, d20 = 10. | Livro: natural = 10 + 4 = **14** < 15 → **falha**. Sistema hoje: 10 + 6 = 16 → **passa** (ACH-1101). | pendente | pendente | E0 |
| RV-DSC-T07 | | Pular 1 dia de uma vez (acima de 1 h). | **Um resumo** («6 avisos de fome, CD 15 a 20; 1 de sono…»), não seis sussurros. Contadores avançam. Com «Explorando» desligado: nenhum aviso. | pendente | pendente | E0 |
| RV-DSC-T08 | ★ | Sono: 24 h sem ciclo de 6 h; depois dormir 6 h seguidas (Mestre marca «dormiu»). | 24 h: aviso **CD 15**; falha → 1 exaustão e condição Privação do Sono (−2 Vontade, −2 Fortitude, −2 perícias). Dormiu: contador zera; a condição sai. | pendente | pendente | E0 |
| RV-DSC-T09 | ★ | Cansaço de aventura: marcar «saiu da cidade» e avançar 10 h, 24 h, 39 h, 57 h, 79 h. | 1 exaustão **sem teste** em cada marco: 10 h → I; 24 h → II; 39 h → III; 57 h → IV; 79 h → V. Com 1 ciclo de sono (6 h) no meio, cada marco seguinte vem 6 h mais tarde (16 h, 30 h…). Voltar à cidade: contador zera e devolve os pontos. | pendente | pendente | E0 |
| RV-DSC-T10 | ★ | Veneno de teste: CD 14, duração 3 h, «1d2 de dano de Força», contato. P (Fort +6) é exposto. | 1º teste (na hora) **CD 14**; 2º (+1 h) **CD 16**; 3º (+2 h) **CD 18**. d20 = 5: 11 < 14 falha → d2 = 1 → **Força −1** (linha «for −1» na ficha). 1 h depois d20 = 10: 16 ≥ 16 **passa** → fim; Força −1 **continua** (efeitos já recebidos). | pendente | pendente | E0 |
| RV-DSC-T11 | | Todos os testes falham: d20 = 2 nos três, d2 = 2, 1, 2. | CDs 14, 16, 18, três falhas: Força −2, −1, −2 = **−5** no total. Acaba na duração (3 testes). | pendente | pendente | E0 |
| RV-DSC-T12 | | Medicina no 2º teste (CD do estágio = 16). Ajudante com Medicina +8, d20 = 10. Depois o próprio P (+8 e −4). Depois uma 3ª tentativa no mesmo dia. | Ajudante: 10 + 8 = 18 ≥ 16 → sucesso → **+3** em Fortitude: 10 + 6 + 3 = **19 ≥ 16**. Próprio: 10 + 8 − 4 = 14 < 16 → falha. 3ª tentativa no mesmo dia: **negada** (2 por dia). Só uma pessoa ajuda por teste. No dia seguinte do mundo volta a valer. | pendente | pendente | E0 |
| RV-DSC-T13 | | Expor P ao mesmo veneno ainda ativo; depois após acabar. | Ativo: aviso «já infectado», sem 2º teste. Depois de acabar: o sistema deixa expor de novo (livro: «nunca duas vezes», ver ACH-1104). | pendente | pendente | E0 |
| RV-DSC-T14 | | Veneno em arma (espada de A) e 2 acertos; depois 13 h depois; depois flechas. | Aplicar: ação padrão, aviso de provocação. 1º acerto que causa dano: expõe o alvo e **gasta** o veneno; 2º acerto: sem veneno. Se passaram **12 h** sem acertar: some. Flechas: até **7** acertos. | pendente | pendente | E0 |
| RV-DSC-T15 | | Sequela de 2 h (efeito de atributo). | Linha «for −N» some **2 h** de mundo depois; sequela «permanente» fica até cura manual. | pendente | pendente | E0 |
| RV-DSC-T16 | ★ | Relógio e rodada: avançar 1 rodada de combate; depois 1 h; depois 1 dia. | 1 rodada = **6 s** (combate); +1 h = 3 600 s; +1 dia = 86 400 s. Condição aplicada com duração de 10 min some **600 s** depois. Jogador clicando em avançar o relógio: **negado**. | pendente | pendente | E0 |
| RV-DSC-T17 | | Calendário: avançar 30 dias e olhar mês/dia; conferir ano bissexto. | Nomes de mês do mundo e calendário gregoriano (ADR-080); anotar divergências para Lucas. | pendente | pendente | E0 |
| RV-DSC-T18 | | Dureza (corda: dureza 2, 7 PV). Golpe de 6, depois golpe de 2, depois golpe de 8. | 6 − 2 = **4** → PV 3. 2 − 2 = **0** → PV 3. 8 − 2 = 6 → PV **−3** → aviso «destruído» (item não é apagado). Corrente (dureza 12, 13 PV): golpe de 11 → **0**. | pendente | pendente | E0 |
| RV-DSC-T19 | | Ajustes Mecânicos (Artífice) na corda: +3 dureza e +9 PV por 2 h + mod. Int. | Dureza **5**, PV máx **16**; golpe de 6 → 1 de dano. Fim do prazo: volta a 2 e 7 (PV atual nunca abaixo de 1 se o objeto estava inteiro). | pendente | pendente | E0 |
| RV-DSC-T20 | | Dano permanente (não automatizado): A perdeu 4 em Destreza por crítico (linha 1 da tabela). | Livro: (60 − Con mod 2) = **58 dias** de descanso para recuperar **metade = 2**; ou 3 testes de Medicina por terceiros, CD 24, 23, 22, de hora em hora. O sistema só avisa; o Mestre mexe na ficha. | pendente | pendente | E0 |

★ = crítico (bloqueia publicação se falhar).

## 4. Erros possíveis
| Erro possível | Como detectar | Como corrigir | Gravidade |
|---|---|---|---|
| Descanso longo cura todos os PV (regra antiga) | T01: PV sobe só +2 | Conferir `restHealing` | P1 |
| Mínimo 1 de PV ausente com Con negativo | T01 com Q | `Math.max(1, …)` | P2 |
| Hibernar + Descanso de Urso somando ×4 | T02 | Dobrar uma vez só | P2 |
| Condição «até o descanso completo» não sai (ou Exausto sai junto sem querer) | T04 | Revisar o filtro por nota | P1 |
| CD da fome começa em 14 ou não sobe a cada aviso | T05: 15, 16, 17 | Revisar `cd: 14 + n` | P1 |
| Avisos de necessidade disparam em cidade (sem «Explorando») | Avançar tempo desligado | Conferir `exploring` | P2 |
| Tempo avançado várias horas gera dezenas de sussurros | T07 | Ajustar limite de 1 h | P3 |
| Cansaço de aventura conta as 6 h de sono | T09 com sono | Manter `slept` fora da conta | P2 |
| Pontos de exaustão devolvidos além do que a necessidade deu | Comer após exaustão de outra origem (veneno) | Controlar pelo flag `needsExhaust` | P1 |
| Veneno testa a cada rodada (6 s) em vez de a cada hora | Rodar combate de 5 rodadas com veneno | Usar só `updateWorldTime` | P1 |
| CD do veneno sem +2 por hora | T10: 14, 16, 18 | `stageDc` | P1 |
| Medicina usada mais de 2 vezes por dia, ou ajuda empilhada | T12 | Contador por dia e flag `aided` | P2 |
| Veneno em arma não expira em 12 h | T14 | Conferir `expiresAt` | P2 |
| Testes de veneno rodam em dobro com dois Mestres conectados | Dois Mestres abertos, avançar 1 h | Só o Mestre ativo (`isActiveGM`) | P1 |
| Relógio avança sozinho com jogo em pausa | Pausar o Foundry e esperar | Sincronia com pausa (ADR-080) | P2 |
| Efeito de atributo permanente (sequela) apagado ao recarregar | Recarregar a página | Efeito mora em `spellFx` (persistido) | P1 |
| Dureza ignorada em golpe contra item | T18 | Usar `damage(…, exact=false)` | P2 |

## 5. Melhorias sugeridas
- Passar o teste de Fome/Sede/Sono para Fortitude **natural** (ACH-1101).
- Contar estamina por tempo de descanso (1 ponto a cada 20 min) como alternativa ao botão único.
- Separar «descanso de 1 hora» (habilidades de Bardo/Monge/Paladino) do descanso longo; hoje o botão trata tudo igual.
- Perguntar ao Mestre quanto da exaustão de Cansaço Corporal se recupera ao voltar à cidade (livro: «proporção do Mestre»).
- Botão «Recuperar dano permanente» com os dois caminhos do livro (60 − Con dias ou Medicina CD 24/23/22).
- Marcar «metade dos PV do item» na ficha do item (metade do benefício), conforme a p.376.
- Decidir com Lucas: intervalo da Privação do Sono (hoje 24 h), reinfecção, e se o descanso longo tira pontos de Exaustão.

## 6. Status e achados
Auditoria só de leitura (E1); nada foi aplicado no Foundry. 38 regras: 21 CONFERE, 1 DIVERGE, 7 NÃO AUTOMATIZADO (inclui crafting de veneno, classe F), 9 AMBÍGUO. Achados:
- **ACH-1101 (P2)** Fome/Sede e Sono rolam Fortitude **total** (`rollSaveOf`); o livro pede Fortitude **natural**, sem bônus mágicos (RV-DSC-12).
- **ACH-1102 (P3)** Estamina: sem recuperação por tempo (1 ponto a cada 20 min); o botão de descanso longo enche tudo (RV-DSC-04/05).
- **ACH-1103 (P3)** Exaustão por Cansaço/necessidade não sai com descanso longo; só comer, dormir ou voltar à cidade devolvem o que veio da necessidade (RV-DSC-09/17).
- **ACH-1104 (P3)** Reinfecção: só bloqueia durante a infecção; o livro diz «mais de uma vez» (RV-DSC-27). Intervalo de 24 h do sono e doenças de mais de 24 h testadas 1 vez por dia são hipóteses [?] (RV-DSC-14/25).
- **ACH-1105 (P3)** O botão de descanso longo não diferencia «1 hora de descanso» (habilidades de classe) de 8 h; recupera espaços, usos e recursos de uma vez (RV-DSC-06).
- **ACH-1106 (P3)** Faltam: recuperar dano permanente (RV-DSC-10), item na metade dos PV (RV-DSC-35), reparo por 1/3 do valor (RV-DSC-36), 7 dias sem comer/dormir (RV-DSC-13, decisão de Lucas).
- **ACH-1107 (P3)** Tabela de dureza/PV por material e «+4 dureza / +10 PV por propriedade mágica» não foram conferidas item a item (RV-DSC-34/37).
