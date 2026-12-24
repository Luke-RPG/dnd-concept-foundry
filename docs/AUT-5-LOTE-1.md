# AUT-5 — lote 1: efeitos de raças e de habilidades de classe (0.21.0)

Linguagem dos efeitos (ADR-061): `alvo valor tipo | quando`. Sem "quando" o efeito vale sempre (CA, ataque, iniciativa e resistências entram direto no cálculo; bônus de perícia entram no total da ficha e na rolagem, ligados). Com "quando" ele aparece **desligado** na janela de rolagem e o jogador liga quando a condição acontece.

**Revisão sua:** confira se a leitura do livro está certa; ajuste direto no campo *Efeitos* da habilidade. O que não entrou (por ser gatilho, manobra, escolha em jogo ou depender de outro número) continua só no texto da habilidade.

## Raças (57 habilidades)
| Habilidade | Efeitos |
|---|---|
| `raca.fauno.alma-excentrica` | `pericia:atuacao +2 racial`<br>`pericia:blefar +1 racial`<br>`pericia:diplomacia +1 racial` |
| `raca.kenku.alma-de-corvo` | `pericia:furtividade +2 racial`<br>`pericia:blefar +2 racial` |
| `raca.meio-orc.ameacador` | `pericia:intimidar +2 racial` |
| `raca.mokole.anatomia-de-crocodilo` | `ca +2 armadura-natural`<br>`fortitude +2 racial | contra venenos e doenças` |
| `raca.fauno.ancestralidade-faerica` | `vontade +2 racial | contra compulsão mental` |
| `raca.rinokh.baixa-visao` | `pericia:percepcao -2 | quando envolver visão` |
| `raca.halfling.bravura-incondicional` | `resistencia +5 moral | contra medo` |
| `raca.makuko.casco-de-tartaruga` | `ca +5 armadura-natural` |
| `raca.wukong.cauda-de-primata` | `reflexo +1 racial | só para evitar dano em área` |
| `raca.centauro.cavaleiro-por-natureza` | `pericia:cavalgar +9 racial` |
| `raca.selvio.conhecimento-natural-pleno` | `pericia:conhecimento-natureza +5 racial`<br>`pericia:conhecimento-herborismo +5 racial`<br>`pericia:conhecimento-natureza vantagem`<br>`pericia:conhecimento-herborismo vantagem` |
| `raca.nukuri.corpinho-de-sapo` | `pericia:atletismo +4 racial | quando envolver saltar`<br>`pericia:sobrevivencia +2 racial` |
| `raca.kenku.corpo-avino` | `pericia:percepcao +2 racial | quando envolver visão` |
| `raca.desalmado.corpo-cadaverico` | `resistencia +2 moral | contra compulsão mental` |
| `raca.centauro.corpo-equino` | `pericia:atletismo +2 racial | se não envolver escaladas` |
| `raca.thrall.corpo-magro` | `pericia:acrobacia +1 racial`<br>`pericia:atletismo +1 racial`<br>`reflexo +1 racial` |
| `raca.wukong.corpo-simio` | `pericia:atletismo +5 racial`<br>`pericia:acrobacia +3 racial`<br>`pericia:arte-da-fuga +2 racial` |
| `raca.selvio.corpo-de-folhagens` | `pericia:furtividade +4 racial | ao se esconder em florestas ou afins` |
| `raca.kitsune.discernimento-kitsune` | `pericia:sentir-motivacao +2 racial`<br>`pericia:sentir-motivacao vantagem | uma vez por dia` |
| `raca.camazotz.ecolocalizacao` | `pericia:percepcao +6 racial | quando envolver audição` |
| `raca.anao.especializacao-em-rochas` | `pericia:conhecimento-construcao +4 racial` |
| `raca.gnomo.esperteza-gnomica` | `pericia:artes-magicas +2 racial`<br>`pericia:usar-instrumentos-magicos +2 racial` |
| `raca.kor.espirito-peregrino` | `pericia:sobrevivencia +2 racial`<br>`pericia:sobrevivencia vantagem | uma vez por dia` |
| `raca.nezumi.esquivos-por-natureza` | `pericia:furtividade +3 racial`<br>`ca +1 sorte` |
| `raca.nezumi.habilidades-de-rato` | `pericia:percepcao +1 racial`<br>`pericia:atletismo +1 racial`<br>`pericia:arte-da-fuga +1 racial`<br>`pericia:atletismo +5 racial | em testes de escalada` |
| `raca.nezumi.imunidade-elevada` | `fortitude +5 racial | contra venenos naturais, infecção e doença` |
| `raca.leonino.instintos-de-cacador` | `pericia:intimidar +2 racial`<br>`pericia:sobrevivencia +1 racial` |
| `raca.pandarem.intuicao-pandarem` | `pericia:percepcao +1 racial`<br>`pericia:sentir-motivacao +1 racial` |
| `raca.tauren.logica-labirintica` | `pericia:sobrevivencia +2 racial` |
| `raca.vedalkeano.mente-analitica` | `pericia:conhecimento-ciencias +2 racial` |
| `raca.kor.movimento-kor` | `reflexo +2 sorte | após se mover 6 m com o deslocamento terrestre` |
| `raca.kor.nascido-nas-alturas` | `pericia:atletismo +3 racial` |
| `raca.tauren.olfato-perceptivo` | `pericia:percepcao +1 moral | quando envolver olfato` |
| `raca.draconato.parentesco-draconico` | `ca +1 armadura-natural`<br>`fortitude +1 racial`<br>`resistencia +2 moral | contra sono, paralisia e atordoamento` |
| `raca.kitsune.passos-silenciosos` | `pericia:furtividade +2 racial`<br>`pericia:acrobacia +2 racial`<br>`pericia:furtividade vantagem | com armadura leve ou nenhuma`<br>`pericia:acrobacia vantagem | com armadura leve ou nenhuma` |
| `raca.halfling.pequenino-sorrateiro` | `pericia:furtividade +2 racial` |
| `raca.pixie.pequeninos-alem-do-normal` | `ca +4 sorte` |
| `raca.elfo.percepcao-agucada` | `pericia:percepcao +2 racial` |
| `raca.drow.percepcao-agucada` | `pericia:percepcao +1 racial` |
| `raca.feral.percepcao-animal` | `pericia:percepcao +1 racial`<br>`pericia:sobrevivencia +1 racial`<br>`pericia:atletismo +2 racial` |
| `raca.camazotz.pes-de-ancoragem` | `pericia:atletismo +3 racial | para se manter preso com os pés` |
| `raca.vedalkeano.raciocinio-metodico` | `vontade +2 racial | contra compulsões mentais` |
| `raca.anao.resiliencia-ana` | `fortitude +2 racial | contra venenos que não sejam mágicos` |
| `raca.tiefling.resistencia-infernal` | `resistencia +3 racial | contra medo` |
| `raca.elfo.resistencia-sonifera` | `resistencia +4 racial | contra sono` |
| `raca.githyanki.sangue-astral` | `resistencia +2 racial | contra magias com o descritor Compulsão Mental` |
| `raca.pixie.sangue-faerico` | `resistencia +5 racial | contra compulsão mental, paralisia, sono e ilusão` |
| `raca.meio-gigante.sangue-gigante` | `ataque +1 racial`<br>`fortitude +1 racial` |
| `raca.orochi.sangue-ofidico` | `resistencia +5 racial | contra petrificação`<br>`fortitude +5 racial | contra venenos de origem não mágica` |
| `raca.tritao.sangue-aquatico` | `pericia:atletismo +9 racial | quando envolver natação`<br>`pericia:atletismo vantagem | quando envolver natação`<br>`resistencia +2 racial | contra efeitos da escola encantamento` |
| `raca.meio-elfo.sangue-elfico` | `pericia:percepcao +1 racial` |
| `raca.mokole.senhor-das-aguas-turvas` | `pericia:atletismo +6 racial | dentro d'água`<br>`pericia:furtividade +6 racial | dentro d'água` |
| `raca.loxodonte.sentido-elefante` | `pericia:percepcao +2 racial | quando envolver audição` |
| `raca.kitsune.sentidos-de-raposa` | `pericia:percepcao +2 racial | quando envolver audição ou olfato` |
| `raca.kitsune.tradicao-dos-santuarios` | `pericia:conhecimento-religiao +2 racial`<br>`vontade +1 racial | contra medo e compulsão mental` |
| `raca.fauno.traco-de-caprino` | `pericia:atletismo +1 racial` |
| `raca.draconato.visao-draconica` | `pericia:percepcao +1 racial | quando envolver visão` |

## Classes, níveis 1 a 5 e afins (18 habilidades)
| Habilidade | Efeitos |
|---|---|
| `classe.magimodelador.armadura-modelada` | `ca +1 deflexao` |
| `classe.bruxo.burlar-item` | `pericia:usar-instrumentos-magicos +6 competencia` |
| `classe.alquimista.conhecimento-quimico` | `pericia:conhecimento-herborismo +2 competencia` |
| `classe.ladino.encontrar-armadilhas` | `pericia:investigacao +4 inerente | ao procurar armadilhas` |
| `classe.pirata.escalador-de-navios` | `pericia:atletismo +1 sorte`<br>`pericia:atletismo +3 sorte | ao escalar (total +4)` |
| `classe.mediador.extensao-linguistica` | `pericia:linguistica +2 competencia`<br>`pericia:conhecimento-historia +2 competencia` |
| `classe.monge.mente-tranquila` | `vontade +2 moral`<br>`pericia:concentracao +2 moral` |
| `classe.inquisidor.olhar-austero` | `pericia:intimidar +2 competencia`<br>`pericia:sentir-motivacao +2 competencia` |
| `classe.autocrata.estudo-oculto` | `pericia:conhecimento-ocultismo +3 competencia`<br>`pericia:conhecimento-ocultismo vantagem | com material de pesquisa` |
| `classe.ninja.passo-ninja` | `pericia:furtividade +1 sorte` |
| `classe.barbaro.irrefreavel` | `fortitude +3 moral | contra venenos e doenças não mágicos` |
| `classe.druida.sentido-da-natureza` | `pericia:adestrar-animais +2 competencia`<br>`pericia:conhecimento-natureza +2 competencia`<br>`pericia:sobrevivencia +2 competencia` |
| `classe.druida.resistir-a-tentacao-da-natureza` | `vontade +4 inerente | contra efeitos de criaturas dragão, fada, inseto, planta ou animal` |
| `classe.autocrata.resistir-ao-oculto` | `resistencia +2 moral | contra medo`<br>`resistencia +4 moral | contra dominação mental` |
| `classe.patrulheiro.rastrear` | `pericia:sobrevivencia +6 intuicao | para seguir pegadas` |
| `classe.cavaleiro.moral-de-cavaleiro` | `vontade +1 moral | enquanto um oponente sofre seu Desafio` |
| `classe.xama.intuicao-espiritual` | `pericia:conhecimento-religiao +1 competencia`<br>`pericia:conhecimento-natureza +1 competencia`<br>`pericia:conhecimento-ocultismo +1 competencia` |
| `classe.monge.acrobacia-do-louva-deus` | `pericia:atletismo +7 moral | ao gastar 1 ponto de chi (1 hora)`<br>`pericia:acrobacia +7 moral | ao gastar 1 ponto de chi (1 hora)`<br>`pericia:arte-da-fuga +7 moral | ao gastar 1 ponto de chi (1 hora)` |

## Ficaram de fora de propósito
Gatilhos e reações, bônus em manobras (agarrar, derrubar…), bônus de ataque/dano condicionais (a janela de ataque ainda não tem linhas ligáveis), bônus por escolha do jogador (ofícios, segundo Conhecimento), habilidades que dependem do nível ou de atributo para o valor, efeitos de aura em aliados, imunidades e resistências a dano.

## Talentos (47 fichas, lote 1b)
Os 30 de padrão simples ("recebe um bônus … de +N em perícia") foram extraídos por regra estrita e conferidos; 17 foram escritos à mão. Revise principalmente **Voo do Corvo Silencioso** e **Sentir Presença** (extraídos automaticamente), e confirme se os pré-requisitos continuam só em texto (sim: a validação automática de pré-requisitos é a etapa seguinte).

| Talento | Efeitos |
|---|---|
| Acrobático | `pericia:acrobacia +2 inerente`<br>`pericia:atletismo +2 inerente` |
| Afinidade com Animais | `pericia:adestrar-animais +2 inerente`<br>`pericia:cavalgar +2 inerente` |
| Alma Cigana | `pericia:manipulacao +3 inerente`<br>`pericia:obter-informacao +3 inerente` |
| Alma Musical | `pericia:atuacao +2 sorte`<br>`pericia:atuacao vantagem` |
| Alma de Aço | `vontade +2 racial` |
| Amigo dos Animais | `pericia:adestrar-animais +2 sorte` |
| Aptidão Mágica | `pericia:artes-magicas +2 inerente`<br>`pericia:usar-instrumentos-magicos +2 inerente` |
| Artes Cênicas | `pericia:atuacao +4 inerente` |
| Atlético | `pericia:atletismo +4 inerente` |
| Atraente | `pericia:manipulacao +2 inerente` |
| Audição Extraordinária | `pericia:percepcao +2 competencia` |
| Autossuficiente | `pericia:medicina +2 inerente`<br>`pericia:sobrevivencia +2 inerente` |
| Avaliador Nato | `pericia:avaliacao +4 inerente` |
| Cair das Pétalas | `ca +3 sorte` |
| Cara Fechada | `pericia:intimidar +4 racial`<br>`pericia:diplomacia -4` |
| Cauda Ágil | `pericia:atletismo +1 competencia`<br>`pericia:acrobacia +1 competencia` |
| Charlatão | `pericia:blefar +2 moral`<br>`pericia:furto +2 moral` |
| Comportamento Ameaçador | `pericia:intimidar +4 competencia` |
| Conhecimento Astral Githyanki | `pericia:conhecimento-planos +2 racial` |
| Conhecimento de Exatas | `pericia:conhecimento-ciencias +2 inerente`<br>`pericia:conhecimento-construcao +2 inerente` |
| Conjurador Defensivo | `pericia:concentracao +4 moral \| com aliado do mesmo talento a 6 m ou mais` |
| Consciência Arcana | `pericia:conhecimento-arcano +2 racial`<br>`pericia:artes-magicas +2 racial` |
| Construtor Naval | `pericia:operar-mecanismos +2 inerente`<br>`pericia:navegacao +2 inerente` |
| Controlar Respiração | `fortitude +6 inerente \| contra afogamento` |
| Corpo Atlético | `reflexo +2 inerente`<br>`pericia:atletismo +2 inerente` |
| Corpo Robusto | `fortitude +2 inerente`<br>`pericia:concentracao +2 inerente` |
| Curandeiro Nato | `pericia:medicina +4 inerente` |
| Debaixo dos Pés | `pericia:acrobacia +4 competencia \| ao passar por quadrado com inimigo médio ou maior` |
| Defesa Coordenada | `resistencia +1 moral \| com aliado do mesmo talento a 1,5 m` |
| Discurso Convincente | `pericia:blefar +3 moral`<br>`pericia:diplomacia +3 moral` |
| Enganador | `pericia:blefar +2 inerente`<br>`pericia:disfarces +2 inerente` |
| Enganar Varinha | `pericia:usar-instrumentos-magicos +4 sorte \| ao manipular uma varinha` |
| Equitador | `pericia:cavalgar +4 inerente` |
| Furtivo | `pericia:furtividade +2 inerente`<br>`pericia:arte-da-fuga +2 inerente` |
| Intuição Aguçada | `pericia:percepcao +2 racial`<br>`pericia:sentir-motivacao +2 racial` |
| Memória do Rio Antigo | `pericia:conhecimento-historia +2 competencia`<br>`pericia:navegacao +2 competencia` |
| Mãos Hábeis | `pericia:operar-mecanismos +2 inerente`<br>`pericia:furto +2 inerente` |
| Nativo da Floresta | `pericia:conhecimento-natureza +2 racial`<br>`pericia:adestrar-animais +2 racial` |
| Passar Despercebido | `pericia:furtividade +4 inerente` |
| Persuasivo | `pericia:diplomacia +2 inerente`<br>`pericia:manipulacao +2 inerente` |
| Prontidão | `pericia:percepcao +4 inerente` |
| Semblante Amigável | `pericia:diplomacia +4 racial` |
| Sentir Presença | `pericia:percepcao +4 intuicao` |
| Tendência para o Arcanismo | `pericia:conhecimento-arcano +2 racial`<br>`pericia:artes-magicas +2 racial`<br>`pericia:usar-instrumentos-magicos +2 racial` |
| Tocado pelos Planos | `pericia:conhecimento-planos +4 inerente` |
| Virtudes Florestais | `pericia:percepcao +1 racial`<br>`pericia:sobrevivencia +1 racial` |
| Voo do Corvo Silencioso | `pericia:furtividade +7 sorte` |
