# Diário da Bateria de Testes

Atualizar ao fim de cada lote. Método em [../BATERIA-DE-TESTES.md](../BATERIA-DE-TESTES.md); contagens em [RESUMO.md](RESUMO.md).

## Estado

- Situação: **B0, B1 e B2 concluídos em 20/12/2026**; próximo: B3 (Classes + Habilidades). Versão instalada 0.52.3.
- Versão do sistema instalada: 0.52.2 · commit base: 670755f · mundo: `dandd-concept-laboratorio` (direto, só `ZZ-*`)
- Catálogo conferido ao vivo no Foundry em 20/12/2026: 4145 itens + 46 modelos de invocação = 4191 linhas no livro-razão (1 item novo: Invocar Elemental Maior, que já tem automação)
- Harness v2: `scripts/bateria-harness.js` (servido por `node scripts/bateria-serve.cjs`, porta 30556). Carregar em cada aba com `(0,eval)(await (await fetch("http://localhost:30556/")).text())`; `BAT.verificarClasse("Nome")` faz 1→20 e desce 10/5/1.
- Duas sessões ao mesmo tempo: Mestre em `http://localhost:30000` (aba `seed`) e Player2 em `http://127.0.0.1:30000` (aba `tab-1`): origens diferentes = cookies separados. Claude in Chrome não estava conectado.
- Foundry certo: `C:\\Program Files\\Foundry Virtual Tabletop` (14.371, dados em `G:\\Foundry\\Foundry Game`, porta 30000). O de `G:\\Foundry\\Foundry Virtual Tabletop` é a v12: não usar. Iniciar o mundo: POST `/setup` `{action:"launchWorld",world:"dandd-concept-laboratorio"}`.
- Bloco atual: B0 · último item concluído: —
- Correções aguardando reinstalação: —

## Decisões de Lucas (preencher antes de começar)

| # | Pergunta | Resposta |
|---|---|---|
| 1 | Mundo de teste | Direto no Laboratório, só `ZZ-*` (20/12) |
| 2 | Multiclasse | Ignorar (20/12) |
| 3 | Pré-requisitos de talento | Só informar (20/12) |
| 4 | Descer de nível | Deve funcionar (20/12) |
| 5 | Claude in Chrome como jogador | Liberado (20/12) |
| 6 | Ordem dos blocos | Plano aceito por padrão |
| 7 | Nomes duplicados | Maioria é habilidade de classe com uma cópia por classe; livro-razão agora tem as 4144 linhas |

## Blocos

| Bloco | Estado | Versão | Commit | Observações |
|---|---|---|---|---|
| B0 Ambiente e smoke | **concluído** | 0.52.2 | ver git log | backup a quente em `G:\\Foundry\\Foundry Game\\Backups\\bateria-20261220` (121 arquivos conferidos); smoke ok nos dois papéis; Guerreiro 1→20 + descer: 0 divergências |
| B1 Regras + Personagem | **concluído** | 0.52.2 | ver git log | 296 referências abrem sem erro (Mestre); fórmulas-base: 13 casos de atributo/CA/toque/resistências/perícia, pela ficha e pelos botões reais: 0 divergências; PV (1º nível, subsequentes, Con) e descanso longo conferidos |
| B2 Raças | **concluído** | 0.52.3 | 1a8404c | 43 raças: 38 ok, 4 corrigidas (tamanho da raça não ia para a ficha), 1 pendência (Camazotz sem tamanho nos dados) |
| B3 Classes + Habilidades | **concluído (cobertura parcial, ver notas)** | 0.52.3 | | 42 classes 1→20 e descer: 0 divergências; 234 habilidades ativáveis de classe + 21 de raça usadas pelo botão real no Mestre sem erro (jogador: Guerreiro); 831 habilidades/talentos com efeito passivo registram o efeito na ficha. Não testado ainda: opções de cada escolha, números exatos de cada habilidade ativa, jogador em todas as classes |
| B4 Equipamento | **concluído** | 0.52.4 | | 57 armas: ataque e dano pelo botão real (Mestre); 88 armaduras/escudos vestidos: CA exata, deslocamento e toque; 164 itens de uso (poções, bombas, alquímicos, aventura) usados pelo botão sem erro; 958 itens de equipamento abrem sem erro. 1 correção (dano de arma com tipo duplo, 0.52.4); 1 pendência de motor (soqueiras) |
| B5 Itens mágicos | **concluído (cobertura parcial)** | 0.52.4 | | 637 itens vestíveis abrem sem erro; 205 com efeito passivo registrados na ficha (restos conferidos à parte: defesas e resistências); 305 com uso/botão usados sem erro; 35 armas mágicas atacam e dão dano. Não conferido: o número exato de cada efeito, interações entre itens, jogador |
| B6 Talentos | **concluído (cobertura parcial)** | 0.52.5 | | 1196 talentos abrem sem erro; 251 com uso: botão usado (pedem alvo/magia quando precisam); 642 com efeito passivo registrados na ficha; 56 itens com escolha: 394 opções escolhidas pela janela real. 2 correções (0.52.5): escolha em equipamento e grupos repetidos. Não conferido: número exato de cada efeito, pré-requisitos, jogador |
| B7 Magias | **concluído (cobertura parcial)** | 0.52.5 | | 946 magias abrem sem erro; 945 lançadas pelo botão real (Mestre) com 0 erros e 0 avisos. Cura Leve conferida de ponta a ponta. Não conferido: dano/teste de cada magia depois da conjuração (áreas, resistência), preparo de Mago/Clérigo, jogador |
| B8 Perigos | **concluído** | 0.52.5 | | 45 doenças e venenos abrem sem erro (texto) |
| B8b Invocações (46 modelos) | **concluído (cobertura parcial)** | 0.52.5 | | 46 modelos abrem com PV, CA e arma; 46 tokens postos e atacados: 45 pedem o tipo de dano (o livro não informa), pendência [regra] |
| B9 Interações cruzadas | **parcial** | 0.52.5 | | Testado: armadura vestida + deslocamento, poção, habilidade com uso, magia com alvo, nível 5→8→3, tudo na mesma ficha. Não testado: combinações item×item×talento em massa |
| B10 Multiusuário | **concluído (amostra)** | 0.52.5 | | Mestre e Jogador ao mesmo tempo em duas abas: o jogador ataca, lança magia, usa poção e habilidade, veste armadura e muda de nível na própria ficha; o dano chega «aguardando o Mestre» e o Mestre aplica pelo botão (ADR-037). Jogador não altera a ficha do alvo |
| B11 Regressão e desempenho | **concluído** | 0.52.5 | | `npm run check`: 947 testes, 0 falhas; mundo limpo (0 fichas/itens ZZ-*); sem erros novos no console |

## Correções feitas (item → causa → solução → versão)

- Gnomo, Halfling, Nukuri, Pixie → o tamanho (`profile.size`) da raça não era aplicado à ficha (todas ficavam Médias) → `grants.ts` agora grava o tamanho ao colocar a raça e devolve Médio ao remover → 0.52.3 (retestado no Foundry: small; remover volta a medium).

## Notas de sessão

- B5: 8 itens têm «N/dia» na tabela mas nenhum efeito de uso (Arco do Impacto Profundo, Arco do Juramento, Bordão do Juízo Final, Cimitarra da Destruição, Espada Curta da Sorte, Espada Longa do Relâmpago, Martelo da Desconstrução, Maça Estrela da Eucaristia): ficam sem botão; o efeito é de texto (a revisar por Lucas se deve virar automação).
- B5: se uma ficha for apagada e o token ficar na cena, os itens com efeito automático dão «Personagem do token não encontrado» (artefato do teste; limpar tokens órfãos antes).
- B5: Capa da Resistência Única depende da escolha do teste de resistência (a testar junto das escolhas).

- B4: munição comum («Flecha comum») não desconta quantidade ao atirar; só as munições especiais têm efeito/uso. Lucas decide se contar munição deve ser automático (hoje é manual).
- B4: vestir é ligar o passivo do item (`passive.active = on`); sem isso a armadura não entra na CA (desenho ADR-057, não é falha).

- B3: 2 classes de falso positivo do harness (menus abertos e invocação que espera clique no mapa) foram conferidas à mão e funcionam. Efeitos que valem 0 numa ficha de teste (por exemplo, «+1 por talento cooperativo» com 0 talentos) não aparecem na lista de efeitos: é o esperado.
- B3: 113 itens com efeito «sumiam» da varredura de passivos até a ficha ter atributos 20 e nível 20; restaram só os que dependem de escolha (arma, escola, elemento, perícia) ou de outra estrutura (RD, resistência por tipo, arma natural: conferidos à parte, 0 sem efeito).

- B1 achado (decisão sua, não é falha): o **jogador não consegue abrir itens do mundo** (permissão padrão = nenhuma). Ele vê os itens só pelas próprias fichas. Se quiser que jogadores consultem a pasta de Regras/Talentos/Magias, a permissão padrão dessas pastas precisa subir para Observador.
- B1 achado (decisão sua): as **39 condições** (Agarrado, Caído, etc.) são só texto de referência: não existe motor que aplique uma condição pelo nome. Os números das condições entram por linhas de efeito de magias e habilidades (testadas nos blocos delas). Se quiser um botão «aplicar condição» na ficha, é motor novo.
- B1: tamanhos aceitos pelo sistema: small, medium, large, huge, gargantuan, colossal (ex.: ids `tiny`/`fine`/`diminutive` não existem). Tabela observada (CA/BBA/FOR/DES/CON com todos os atributos em 10/14 base) fica para conferir com o livro em B2.
- B1: PV de nível > 1 = maior entre metade do dado e o rolado (regra F1-R-HP); descanso longo recupera mod. de Con (ADR-072): ok.
- Harness v4: `BAT.modDe` lê o total no rótulo «Rolar (+N)» do botão real; `BAT.testarBase`, `BAT.varrerAbertura`, `BAT.bg`. Há um diálogo «Escolha: Estilo de Luta» a cada Guerreiro novo: o B3 precisa de um respondedor automático de escolhas.

- B0: jogador **não** cria atores (permissão do mundo); cria-se como Mestre e dá-se propriedade ao Player2. Jogador sobe o nível da própria ficha e o Mestre vê na hora. Ficha do jogador abre sem erro.
- Harness: sempre passar `tabId` explícito (a aba da frente é a do Player2). `pv` fica `null` até haver concessão de Dado de Vida (`hpMode: grants`): para testar PV, criar concessão (B3).
- Erros de console de módulos de outros mundos (`Metadata validation`, `cssTheme`) e aviso de janela pequena são ruído e são filtrados por `BAT.erros()`.

## Sessão de 21/12/2026 — decisões de Lucas, golpe desarmado e varredura de magias (0.53.0 / 0.53.1)
- Feito no Foundry real (mundo Laboratório, aba do Mestre; ficha ZZ-SF Feiticeiro 20, alvos ZZ-WK/ZZ-DA/ZZ-DM):
  - **Golpe Desarmado**: criado em toda ficha de personagem (1d6 + Força, concussivo). Ataque OK (acerto 12, dano 10 aplicado). Soqueira de Cravos na ficha soma +1 perfurante ao golpe. Linha «Ameaça» na aba de combate: mago sem arma = não ameaça; mago só com Arco Longo = não ameaça; com Adaga = ameaça; Monge = ameaça (golpe conta).
  - **Dano sem tipo = concussivo**: modelo de invocação «A Astúcia» (Garras sem tipo) atacou e causou dano, sem erro.
  - Camazotz: tamanho Médio preenchido.
  - **Magias com efeito mecânico (272 da tabela)**: 228 aplicaram o efeito direto no alvo (77 mudaram CA/resistências/atributos/PV); as outras 44 (as que têm teste de resistência) aplicaram depois que o alvo falhou no teste do cartão. 0 erros.
  - **Magias de área (33: 9 explosões, 23 cones, 1 linha)**: posicionar no mapa, atingir o alvo, rolar resistência por alvo e aplicar dano: 33/33 posicionam e atingem; dano aplicado confirmado (Mãos Flamejantes: PV 20→14, metade do dano pela resistência).
- Achados corrigidos: cartão de resistência mostrava «{list}» (frase com variável sem valor) → frase própria (0.53.1); Golpe Desarmado pedia proficiência → isento.
- Limites do teste (sem inventar): o dano das áreas foi conferido numa amostra com PV reduzido; as 33 só tiveram o «N de dano aplicado» lido no cartão (o alvo de teste morria no primeiro dano). Limite de 16 fontes de PV temporário por ficha (engine) só apareceu porque as varreduras empilharam 24 magias de PV temporário na mesma ficha.
- Ainda não testado como Jogador nesta sessão (aba do Jogador fechou); último teste como jogador: 0.52.5 (Guerreiro e Feiticeiro).

## Sessão de 21/12/2026 (parte 2) — Jogador e áreas de efeito
- **Jogador (Player2, aba separada, ficha ZZ-P-Fei Feiticeiro 20)**: conjurou as **946 magias** pelo botão real da ficha: 946 ok, 0 erros, 0 avisos. O jogador não enxerga itens do mundo (permissão), então o Mestre exportou o catálogo para o servidor do harness (`pool.json`, git-ignorado).
- **Áreas cadastradas (só no mundo, não no Git)**: o motor já suportava explosão, emanação, dispersão, cone e linha, mas só 33 magias tinham forma. Pelo texto do livro (raio «a partir do ponto escolhido» = explosão; «a partir do conjurador» = emanação) cadastrei **54 magias** (28 explosões, 26 emanações) → **87 magias com área** (37 explosões, 26 emanações, 23 cones, 1 linha). Ficaram de fora, sem inventar: as de medida 4,5 m (campo guarda só inteiros: Convocar Morcegos, Pisada no Solo, Padrão Hipnótico), Labirinto de Espinhos, Espiral de Gelo e Morte, Armadura Pulsante de Gelo, Oratório Santificado, Magma Opus e as de detecção/luz (Detectar Aura Divina, Detectar Pensamentos, Iluminação, Orbes de Vida, Manto de Chamas).
- **Áreas, Jogador + Mestre ao mesmo tempo**: o Jogador conjurou e posicionou as 87 (87/87 posicionam, 0 erros; Raio Polar atingiu 0 porque a linha saiu na diagonal fora do alvo, geometria do teste). O Mestre rolou as resistências do alvo (PV 7505) e aplicou: dano aplicado em 23 magias; 6 efeitos pendentes foram aplicados pelo botão «Aplicar efeito» do Mestre (regra do ADR-037).
- Limites: as 54 áreas novas só têm forma e metragem; o **dano/resistência delas não está estruturado** (o texto do livro tem dano em vários tipos, testes especiais etc.), então o Mestre rola/aplica à mão. Valores exatos de dano e CD não foram comparados com o livro. Talentos, habilidades de classe e equipamentos como Jogador ainda não foram passados pela lista inteira.

## Sessão de 21/12/2026 (parte 3) — dano das áreas novas (0.54.0)
- Código: dano de magia agora aceita **dano fixo por nível com teto** (`flatPerLevel`/`flatCap`) e **até 4 danos extras** (`damageExtra`) para magias com vários tipos. Testes unitários novos (952 total, 0 falhas).
- Dados (só no mundo): cadastrados dano e teste de resistência de 18 magias de área pelo texto do livro (Chuva de Pedras, Crescer Espinhos, Erupção de Terra, Estática Sináptica, Explosão Solar, Expurgar Mortos-Vivos, Ira da Natureza, Juízo Final, Martelo de Impacto Revelador, Tempestade da Vingança, Tempestade de Fogo e Gelo, Onda Psíquica, Onda Trovejante, Onda de Choque Terrestre, Palma do Trovão, Ressecar a Vida, Cólera de Deus; Pacto da Sepultura teve o dano indevido removido).
- Teste real, Jogador + Mestre ao mesmo tempo (23 magias com dano: as 17 acima + Chuva de Esporos, Consagrar Terreno, Circuito Fechado, Tempestade de Granizo, Luz do Dia, Palavra do Esplendor): o Jogador conjurou e posicionou (2 criaturas atingidas em cada), o Mestre rolou as resistências e aplicou; **PV perdido dentro da faixa dos dados do livro em 23/23**, e exato nas de dano fixo (Palma do Trovão 31+4=35, Cólera de Deus 50+4=54, Expurgar Mortos-Vivos 5×20+4=104).
- Escolhas sem inventar: Juízo Final (petrificar), Tempestade da Vingança (atordoar) e Onda de Choque Terrestre (queda) têm teste que não reduz o dano; o dano é automático e o efeito do teste fica manual. Juízo Final usa 20d8 + 2d8 (campo de dados vai até 20). Onda Trovejante não soma o +1d6 de armadura de metal; Explosão Solar não triplica contra vampiros; Estática Sináptica não rola a surdez (efeitos condicionais, manuais).

## Sessão de 21/12/2026 (parte 4) — Jogador: talentos, habilidades, equipamentos e armas
Tudo pela aba do Jogador (Player2, ficha ZZ-P-Guer Guerreiro 20), botões reais da ficha, mundo Laboratório, 0.54.0:
- **1860 talentos e habilidades** (664 de classe/raça + 1196 talentos): criados na ficha e usados; **0 erros**; 515 com botão de uso acionado; 144 avisos legítimos («mire um alvo», «escolha uma opção»).
- **958 equipamentos e itens mágicos**: criados, vestidos (passivo ligado) e usados; **0 erros**; 357 botões de uso; **as 81 armaduras e escudos mudaram a CA ao vestir**; 125 itens no total mudaram a CA.
- **Armas**: 89 armas com dado atacaram o alvo (CA 5) pelo Jogador: 76 acertos/erros sem erro de sistema; Dano rolado fica «aguardando o Mestre» (ADR-037). Com 9 armas mantidas na ficha, o **dano que o Mestre aplicou foi exatamente o rolado pelo Jogador** (Adaga 14, Arco Longo 12, Lança 21, Espada Longa 16, Machado de Batalha 17, Martelo de Guerra Leve 18, Besta Leve 16, Espada Curta da Sorte 14, Espada Longa do Relâmpago 15).
- Observações (não são defeito): 7 armas rolaram ameaça de crítico e o Dano só aparece depois de «Confirmar crítico» (o crítico confirmado pelo Jogador não foi exercitado no mundo: 25 ataques de Katana não deram ameaça, e o Mestre só aplica dano se a arma ainda estiver na ficha do Jogador); aviso «há mais regras de arma do que espaços (4)» aparece com Guerreiro 20 (regra de espaços do sistema); aviso de proficiência nas armas exóticas é correto.
- Cuidado de teste: `BAT.dados([...])` espera números de 0 a 1 (não faces do dado); passar 20 deixa «Rolagem inválida» até `BAT.dados(null)`.

## Sessão de 21/12/2026 (parte 5) — 0.54.1: áreas de 4,5 m e classes pelo Jogador
- **Motor:** a área da magia aceita meios metros (4,5 m). Cadastradas no mundo Convocar Morcegos (explosão, 5d4 cortante + 2d4 sônico, reflexo metade), Pisada no Solo (emanação, reflexo metade) e Padrão Hipnótico (cone). Testadas Jogador + Mestre: as 3 posicionam e atingem; o Mestre rolou as resistências (Morcegos −10 PV, Pisada −8 PV, Padrão Hipnótico anulado).
- **Classes pelo Jogador:** as 42 classes foram colocadas na ficha do Jogador e levadas do nível 1 ao 20 e de volta (descida em passos): **0 erros**, todos os valores derivados finitos (BBA 8, PV 50/89/130 conforme o dado, CA 12–17 no 20).

## Sessão de 21/12/2026 (parte 6) — pendências resolvidas
- **Raças pelo Jogador:** as 43 raças trocadas na ficha do Jogador (Guerreiro 20): 0 erros, valores derivados finitos; tamanho Médio 39 / Pequeno 4; deslocamento 6, 9 ou 12 m.
- **Crítico confirmado pelo Jogador:** 20 natural forçado com a Espada Grande da Lâmina do Sol → «Acerto crítico · Crítico confirmado» → dano de crítico rolado (14, «aguardando o Mestre») → Mestre aplicou: −14 PV.
- **8 itens «N/dia»:** Jogador usou os 8: todos gastam o uso (restantes N−1), os 3 de conjuração lançam a magia (Juízo Final, Relâmpago, Eucaristia), o Arco do Juramento aplica o efeito (+4 ataque). Bônus condicionais dos itens só de nota (Arco do Impacto Profundo, Cimitarra da Destruição, Espada Curta da Sorte, Martelo da Desconstrução) continuam manuais por desenho.
- **Guardião Solar:** dano cadastrado (4d6 +1/nível, máx. +12, radiante); teste real: −31 PV (faixa 16–36). Teleporte e atordoamento continuam manuais.
- **Dados do mundo no Git:** `content/patches/magias-area-dano.json` (90 magias: área, resistência, dano; só números) + `scripts/aplicar-patch-magias.js` (macro de Mestre que reaplica). Reaplicação testada: 90/90, 0 erros.

## Sessão de 21/12/2026 (parte 7) — 0.55.0: dano e cura por atributo total
- **Motor novo:** `flatAttr` no dano da magia (soma o valor TOTAL do atributo) e `wisScore` na regra de cura. Pulso de Chamas Divinas: dano fogo = Sabedoria total (fortitude reduz à metade) + cura do mesmo valor nos alvos marcados.
- **Teste real (Jogador conjura, Mestre aplica):** Sabedoria 18 → «Dano fixo = WIS total (18)»; alvo perdeu 10 PV com save de metade (18 + mod. do atributo-chave, ÷2); «Curar os alvos (18)» curou o aliado de 5 para 23. 954 testes passam.
- **Decisão (simples):** o dano do Pulso é cadastrado só como fogo; o tipo radiante simultâneo e a regra «sem dano a nenhum oponente = sem cura» ficam à mão (nota no cartão).
- **Não automatizado (precisa de decisão ou de sistema grande):** dano por turno em área (exige gancho de turno do combate + regiões), condição «caído» (não existe estado de caído no sistema), bônus de item condicionais com uso limitado por dia (Cimitarra, Arco do Impacto Profundo, Espada Curta da Sorte, Martelo).

## Sessão de 21/12/2026 (parte 8) — 0.56.0: condições, dano por turno, metal, itens por dia
Testado no Foundry real (Mestre + Jogador):
- **Condições no HUD:** o HUD do token lista as 39 condições do sistema + «dead» (40 entradas; ícone genérico, trocar em `CONDITION_ICONS`). Ligar «Caído» → CA 11→7 e Reflexo 3→−5; desligar limpa tudo; o Jogador liga/desliga na própria ficha (Atordoado: CA 12→4). Condição vira etiqueta de alvo (`alvo=caido`).
- **Dano extra por armadura de metal:** Onda Trovejante com dois alvos que passaram na resistência (metade): sem armadura −6 PV; com Cota de Malha (etiqueta `metal`) −11 PV = 6 + 1d6 (5) sem teste. Nota no cartão: «Dano extra sem teste de resistência». Vampiro: não criado, a pedido.
- **Dano por turno em área:** Crescer Espinhos (`areaTurn`): ao começar o turno dentro da área, a linha da criatura é reaberta; rolei de novo e o dano foi aplicado (27). Aviso no chat.
- **Cimitarra da Destruição:** uso gasta 1 das 2, arma as regras; o dano contra alvo Caído rolou 2d6 + 3d4. **Martelo da Desconstrução:** uso aplica «ignora-armadura» por 1 min.
- **Cuidado de teste:** com alvo marcado, o botão de uso de item tenta aplicar no alvo e o Jogador não pode alterar ficha alheia; desmarque o alvo para usar itens de si mesmo.
- **Dados só no mundo, agora versionados:** `content/patches/magias-area-dano.json` (93 magias), `armaduras-metal.json` (26), `itens-auto.json` (2); reaplicar com `scripts/aplicar-patch-magias.js`.

## Sessão de 21/12/2026 (parte 9) — 0.57.0: efeitos automáticos das condições
Testado no Foundry real (0.57.0), Mestre e Jogador:
- **Ficha derivada (24 condições, Destreza +5, 120 PV):** todas as variações de CA, CA de toque, ataque, Fortitude, Reflexo, Vontade, deslocamento e PV máximos bateram com o livro (Agarrado −9 CA = −4 e perde Destreza; Atordoado −13; Paralisado −15; Petrificado +10; Exausto II/V metade/zero; Exausto IV PV pela metade; Trauma I/II/III somados). Desligar volta ao valor original.
- **Rolagens (Jogador):** Atordoado: Vontade com desvantagem, Reflexo falha sem rolar (mensagem no chat); Exausto I/III, Enfraquecido (só For/Des/Con), Fascinado (só Percepção), Confuso; Medo II mostra −2 nos testes de atributo; Cego/Surdo avisam sobre visão/audição.
- **Ataques:** vantagem, desvantagem (se as duas, normal) e bônus moral conforme as condições de quem ataca e do alvo; Indefeso sempre acerta; bloqueio de ataque total (Zonzo) e de investida (Exausto III) com aviso.
- **Dano:** Trauma I no alvo: 6 → 10 (+4); Trauma II no atacante: 6 → 2 (−1d8).
- **Início do turno (Mestre):** Sangrando −1 PV; Atordoado Fortitude CD 20 (falhou: Caído) e perde o turno; Confuso d100; Medo I d100 vs 20%.
- **Conjuração:** Trauma sugere 10% / 30% de falha; Desajeitado CD 14 e Estupefato CD 14 + círculo (falha: magia perdida, espaço gasto).
- Não testado: Medo IV/Paralisado/Petrificado/Indefeso no início do turno (mesma regra do teste feito), dano recebido de Trauma por magia.

## Sessão de 21/12/2026 (parte 10) — 0.58.0: metal, itens diários, efeitos secundários, áreas especiais
Testado no Foundry real (0.58.0), Mestre e Jogador (Jogador atacando com aprovação automática do Mestre):
- **Cimitarra:** armar + atacar alvo em pé: dano 7 (sem o +3d4) e o armado é gasto; armar de novo + alvo Caído: 13 (7 + 3d4 com dado 2) e vantagem/defesa −4 pelo Caído.
- **Arco do Impacto Profundo:** ataque normal 4; armado: 8 (+4 = Força); o ataque seguinte volta a 4.
- **Espada Curta da Sorte:** ataque errado (d20 2) mostra o botão; refeito: d20 12 → acerto, uso gasto, botão some e o dano rola em cima do novo ataque.
- **Investida:** funciona normal e é bloqueada por Zonzo, junto com o ataque total.
- **Metal:** regra de dano extra «alvo=armadura-metal»: armadura completa vestida 7 → 10; Camisão de Cota de Malha (sem metal) 7; escudo leve vestido não ativa armadura-metal, ativa escudo-metal.
- **2º teste:** Pisada no Solo (Atordoado 1 rodada = 6 s), Estática Sináptica (Surdo 5 rodadas só para quem falhou no 1º teste), Estilhaçar (Surdo direto da falha), Labirinto de Espinhos (Paralisado direto da falha), sucesso não aplica nada.
- **Área espalhada:** Labirinto de Espinhos — centro + quadrados escolhidos (um fora do raio foi recusado, Esc terminou): só quem está nos quadrados entra na lista.
- **Oratório Santificado:** vira cartão de cura (4d10 + Sabedoria); alvo com 50 PV subiu para 70 (dado 5×4).
- **Ficha:** a caixa «Possui metal» aparece na armadura e a ficha de magia mostra os campos do 2º teste, área espalhada e «dano por turno» (corrigido: a lista do 2º teste vinha marcada com o teste principal).
- Dados do mundo: `content/patches/armaduras-metal.json` (v2, lista de bases), `magias-efeitos-secundarios.json` (15 magias), `itens-auto.json` (v2); `scripts/aplicar-patch-magias.js` partes 2 e 3.


## 21/12/2026 — 0.59.0 e 0.60.0 (subtipos, antecedentes, idiomas, magias)
- **Mestre (Foundry real):** botão de cadastro criou 60 subtipos, 23 antecedentes, 51 idiomas e as duas magias de raio da Magma Opus; Leão (leonino) com Humanoide + Aberração + Corruptor Morto-Vivo somou atributos, rolou 7d8 por nível (mínimo = metade) e o texto de subtipo acompanhou; diálogos de subtipo/antecedente/idioma; aviso em 10 graduações de Linguística e botão piscando em 20.
- **Jogador (Player2):** vê os itens da biblioteca (60/23/51), soltar subtipo, antecedente e idioma na ficha cai nos lugares certos, atributos e idiomas atualizam; o diálogo de idioma abre.
- **Magias (Mestre):** Leque Cromático (falha → 2º teste → Surdo pelo 1d4), Rajada Prismática (1d6 sorteia dano fixo e aplica: 15 → 5 PV), Espiral (zumbi fora, vivo leva o dano, condição Abalado, PV máx. −29), Atração Chocante (+3 contra metal), Vida Procurando Passagem (1 com metal, 9 sem), Oratório (2º conjurador escolhido, cura bloqueada até o aceite), Magma Opus (6 rodadas → cartão de custo → 3 espaços sacrificados).
- Atores ZZ-* removidos; item de teste «Teste» preservado.

## 0.61.0 (21/12/2026) — ficha: identidade, apagar talento/magia, mochila, idiomas, scroll do grimório
Testado no Foundry real (Mestre e Jogador Player2): seção Identidade logo abaixo dos atributos (sem tags/notas/duplicados), escolha de Tendência (9 do livro), idiomas com grupo (71 itens, Eldarin → «alto elfos, elfos, drows»), apagar talento (confirmação), apagar magias pelo Grimório (lista com caixas, rola, botão sempre visível), Mochila Extra-planar tipo I (60/125 kg; 100 kg a mais é recusado; carga 177,5 → 117,5 kg e volta ao tirar). Não testado: arrastar item para a mochila com o mouse (o botão de caixa foi testado), mochilas dos tipos II–IV e lixeira nas magias da lista sem preparo (classe que não prepara).

## 0.62.0 (21/12/2026) — ferimentos, estamina, espaços por atributo, ficha compacta
Testado no Foundry real (Mestre e Player2): Machucado/Ferido/Grave/Estamina Reduzida ligam e desligam sozinhos com PV e estamina (CA 10→8 no Ferido, deslocamento 6→4,5, falha de conjuração 10% já na janela), estamina 0 liga Exausto IV uma vez, avisos no chat; espaços adicionais do Mago INT+6 nível 5 (1º +2, 2º +2, 3º +1 = tabela p.5); janela de idiomas em 3 colunas; Altura/Peso; tendência no cabeçalho; abas compactas (capturas conferidas). Não testado: sincronização com token não vinculado em combate real, gasto de estamina (p.13, não implementado).

## 0.63.0 (21/12/2026) — calendário, Ferramentas do Mestre, gasto de estamina, visão do token
Testado no Foundry real (Mestre; Player2 em gasto de estamina e descanso longo): aba «Ferramentas do Mestre» (relógio, resumo da cena, descanso do grupo, calendário); calendário em ano 9 (datas e dias da semana conferidos com o Foundry em 192 datas), avanço por botões, eventos avisados no chat (secreto só para o Mestre), combate soma 6 s por rodada e 0 s por turno; gasto de estamina (CA +2, perícia mental +3, saldo insuficiente recusado, efeitos somem após 6 s); descanso longo devolve estamina, tira Estressado e efeitos de estamina; visão: 26 m por padrão, alcance da ficha no token, detecção sísmica/ver o invisível; espaços adicionais para Paladino e Clérigo. Não testado ao vivo: o bloqueio de renderização da aba para jogadores (ajuste final), jogador vendo o calendário (agora só o Mestre), iluminação real do mapa com o alcance de visão.

## 0.63.1 (21/12/2026) — relógio rodando, calendário por estação, pastas na aba do Mestre
Testado no Foundry real (Mestre e Player2): faixa do relógio no chat (hora com segundos, em tempo real para os dois); rodar/pausar, «pausar com o Foundry» (parado com o jogo pausado, anda ao despausar), velocidade 10× (31 s em 3,5 s); em combate o relógio fica parado e a rodada soma 6 s; calendário com cores de estação (inverno azul visto), hoje e dias com evento; jogador abre o calendário pelo relógio sem controles de Mestre nem eventos secretos e não consegue mudar as configurações; resumo da cena separado em Party / Invocações / Sem pasta com jogadores em destaque; pasta «Party» criada. Não testado ao vivo: as cores de primavera, verão e outono (só inverno visto), pastas aninhadas (só no teste automático) e relógio rodando por horas seguidas.

## 0.63.2 (21/12/2026) — iniciativa dos inimigos, lembretes de evento, visão 12 m, relógio 1×
Testado no Foundry real (Mestre): iniciativa em lote (inimigo hostil e neutro rolaram; jogador e aliado ficaram de fora; combate criado e não iniciado; segundo clique não rola de novo; fórmula d20 + iniciativa da ficha); botão do chat liga/desliga o relógio e despausa/pausa o jogo, e a pausa do Foundry liga/desliga o relógio; velocidade removida; lembrete de evento em sussurro só para o Mestre com o som de notificação; visão padrão 12 m e distância da ficha mandando (18 m). Não testado: o som no ouvido (só a chamada ao som foi conferida), iniciativa como jogador, e o rastreador de combate rolando a iniciativa dos jogadores.
