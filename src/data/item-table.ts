/** AUT-10 (ADR-070) — tabela de curadoria (texto). Formato em src/engine/items/spec.ts: Nome :: usos :: efeitos :: uso(JSON) :: nota :: regras. Só mecânica; não reproduz texto dos livros. */
export const ITEM_TABLE_TEXT = String.raw`
# ==== tbl-a1.txt
# acessórios lote 1
Amuleto da Ascensão Mágica :: 3/dia ::  ::  :: Sacrifique uma magia preparada: a próxima magia conta com nível de conjurador maior (veja o item).
Amuleto da Caveira Negra :: 2/dia ::  ::  :: Imune a medo. Ativo por 1 min: oponentes que iniciem o turno a 9 m ou mais fazem Vontade (CD 13 + mod. Sab + metade do nível) ou sofrem 4d6 necrótico + 1d8 de energia.
Amuleto da Cura Emergencial :: mod:sab/dia ::  :: {"heal":"1d4+5","note":"Alvo de tendência boa: cura 1d6+5."} ::
Amuleto da Fortuna Prevalecente :: 1/dia ::  ::  :: Refaça uma resistência falha com +1 de sorte e fique com o novo resultado.
Amuleto da Resistência Duradoura :: 3/dia :: resistencia-dano fogo 2 ; resistencia-dano frio 2 ; resistencia-dano acido 2 ; resistencia-dano eletrico 2 ; resistencia-dano sonico 2 :: {"fx":{"lines":"resistencia-dano fogo 10\nresistencia-dano frio 10\nresistencia-dano acido 10\nresistencia-dano eletrico 10\nresistencia-dano sonico 10","seconds":60}} ::
Amuleto das Lágrimas :: 3/dia ::  :: {"temp":11,"note":"Cada carga dá 11 PV temporários por 1 min; para gastar 2 ou 3 cargas, ative de novo e ajuste os PV temporários à mão."} ::
Amuleto do Colapso Mental :: 3/dia :: vontade +1 sorte ::  :: Ataque à distância contra a CA de toque (alvo Enorme ou menor, 9 m+): se acertar, o alvo falha no próximo teste de Vontade.
Amuleto do Colapso Físico :: 3/dia ::  ::  :: +1 de sorte em Fortitude ou Reflexo (escolha ao adquirir). Ataque à distância contra a CA de toque: se acertar, o alvo falha no próximo teste escolhido.
Amuleto do Sol da Igreja :: mod:sab/dia ::  ::  :: Luz plena em 12 m por 1 hora. Há um segundo uso por dia (mod. de Carisma): conte à parte.
Amuleto do Vigor do Dragão :: 1/dia ::  :: {"temp":46,"fx":{"lines":"fortitude +5 sagrado\nca +5 armadura-natural","seconds":18000},"note":"Exige a reza de 3 h antes. Também RM 19 por 5 h (RM ainda não é automática)."} ::
Anel Contra Gigantes ::  :: ca +4 sorte | contra criaturas Grandes ou maiores ::  ::
Anel da Amizade Animal :: 1/dia :: pericia:adestrar-animais +2 competencia :: {"cast":"Falar com os Animais"} ::
Anel da Defesa Divina :: 3/dia ::  :: {"temp":12,"fx":{"lines":"resistencia +1 sagrado","seconds":60}} ::
Anel da Estratégia Conjunta :: 1/dia :: ataque +2 | ao flanquear ::  :: Uma vez por dia: +3d4 de dano em um ataque ao flanquear.
Anel da Fuga Rápida :: 2/dia ::  ::  :: Ao precisar de Reflexo contra dano em área, pule para um quadrado livre a até 12 m sem rolar o teste.
Anel da Invisibilidade :: 3/dia ::  :: {"cast":"Invisibilidade","note":"Dura só 1 hora."} ::
# ==== tbl-a10.txt
# acessórios lote 10
Robe do Dracolich ::  :: resistencia-dano frio 13 ; resistencia-dano necrotico 13 ; rm +11 ; rd 5 contundente ::  :: A RM soma também o modificador de Carisma (ajuste à mão).
Robe do Diabo ::  :: atributo:car +5 sorte ; rd 9 prata ::  :: Cancela 9 de dano por ataque de criatura de tendência maligna (aplique à mão).
Terceiro Olho Jubiloso :: mod:sab/dia ::  ::  :: Ação padrão: PV temporários para vários aliados (veja o item).
Tiara da Autoridade ::  :: pericia:diplomacia +1 moral ; pericia:intimidar +1 moral ; pericia:manipulacao +1 moral ::  ::
Tiara da Vontade Plena :: 4/dia ::  ::  :: Passa automaticamente em um teste de Vontade.
Tiara do Futuro Próximo :: 3/dia ::  :: {"cast":"Vislumbre do Futuro"} ::
Tiara Suga Resistência :: 3/dia ::  ::  :: Ação rápida: muda o tipo do teste de resistência a fazer.
Tornozeleira da Translocação :: 2/dia ::  ::  :: Ação rápida: escapa de um ataque (veja o item).
Vestimenta da Cura ::  :: cura-recebida +1d4 | descritor:cura ::  ::
Vestimenta da Integridade ::  :: pv-max +11 ; cura-recebida +1 | descritor:cura ::  ::
Vestimenta da Lua ::  :: rd 3 prata ::  ::
Vestimenta da Pele de Ferro ::  :: rd 3 magica ::  ::
Vestimenta da Vida Absoluta ::  :: pv-max +39 | sem nenhum status negativo ::  ::
Vestimenta das 13 Irmãs ::  :: resistencia-dano necrotico 13 ::  :: 1x/dia: ação padrão para ganhar um bônus (veja o item).
Vestimenta de Alquimista ::  :: pericia:oficios +1 moral | ofício (alquimia) ; resistencia-dano acido 3 ::  ::
Vestimenta de Correntes ::  :: rd 9 perfurante ::  ::
Vestimenta de Pano Reforçado ::  :: rd 5 cortante ::  ::
Vestimenta de Pele de Troll :: mod:con/dia ::  ::  :: Ao chegar a 50% dos PV totais recupera PV (veja o item; cure à mão).
Vestimenta Divina ::  :: rd 5 mal ::  ::
Vestimenta do Mestre da Evocação ::  :: nc +2 | escola:evocacao ::  ::
# ==== tbl-a2.txt
# acessórios lote 2
Anel da Queda Suave :: 5/dia ::  :: {"cast":"Queda Suave"} ::
Anel da Resistência Mágica Aprimorada ::  :: rm +9 ::  ::
Anel da Telecinese :: 1+mod:des/dia ::  :: {"cast":"Telecinese"} ::
Anel da Troca Amigável :: 3/dia ::  ::  :: Troque sua CA natural pela de um aliado a até 6 m por 1 min (ajuste a CA natural à mão e desfaça depois).
Anel das Estrelas Cadentes ::  :: dano-magia +1d10 | descritor:fogo,descritor:frio,descritor:eletricidade ::  :: Também lança uma magia pela palavra de comando (veja o item).
Anel das Invocações Potentes :: 1/dia ::  :: {"fx":{"lines":"pv-max +24","seconds":3600},"note":"Por 1 h, criaturas que você invocar ganham +24 PV e +4 de CA de sorte (aplique ao modelo da invocação)."} ::
Anel das Lágrimas Divinas ::  :: resistencia +1 moral | com metade dos PV ou menos ; ca +3 sorte | com metade dos PV ou menos ::  ::
Anel das Nove Vidas :: 9/dia ::  ::  :: Ao cair a 0 PV ou menos gasta 1 carga e recupera 10 PV (use Ativar a cada vez e cure à mão).
Anel de Batalha Vital ::  :: ataque +1 sorte | corpo a corpo com PV máximos ; dano +1 sorte | corpo a corpo com PV máximos ::  ::
Anel de Convocar Golens :: 3/carga ::  ::  :: Uma vez por dia por carga: conjure Golem de Sangue, de Cadáver ou Elemental.
Anel do Alívio ::  :: cura +2 | descritor:cura ::  :: Vale ao curar OUTRA criatura com magia divina.
Anel do Ataque Mágico :: 2/dia ::  :: {"fx":{"lines":"ataque +1 sorte","seconds":6},"note":"Ataques viram mágicos até o fim do turno."} ::
Anel do Ataque Mágico Único :: 3/dia :: dano-magia +2d4 | alvo-unico ::  ::
Anel do Camaleão :: 3/dia :: pericia:furtividade +3 circunstancia ::  :: {"cast":"Véu"} ::
Anel do Escudo Ilusório :: 1+mod:int/dia ::  ::  :: Escudo de energia que não atrapalha (veja o item para o bônus).
Anel do Fogo Místico :: 3/dia :: nc +1 | descritor:fogo ::  :: Cargas: gaste com ação rápida para o efeito do item.
Anel do Frio Místico :: 3/dia :: nc +1 | descritor:frio ::  :: Cargas: gaste com ação rápida para o efeito do item.
Anel do Relâmpago Místico :: 3/dia :: nc +1 | descritor:eletricidade ::  :: Cargas: gaste com ação rápida para o efeito do item.
Anel do Poder Arcano ::  :: nc +1 | tradicao:arcana ; cd +1 | tradicao:arcana ::  ::
Anel do Poder Divino ::  :: nc +1 | tradicao:divina ; cd +1 | tradicao:divina ::  ::
Anel do Poder Silvestre ::  :: nc +1 | tradicao:silvestre ; cd +1 | tradicao:silvestre ::  ::
Anel do Poder Sombrio ::  :: nc +1 | tradicao:sombria ; cd +1 | tradicao:sombria ::  ::
Anel dos Ataques Ofensivos :: mod:for~max4/dia ::  :: {"fx":{"lines":"dano +1d4","seconds":60}} ::
# ==== tbl-a3.txt
# acessórios lote 3
Anel Polar :: 5/dia :: resistencia-dano frio 25 ; dano-magia +3d6 | descritor:frio :: {"cast":"Cone de Frio"} ::
Anel Vulcânico :: 5/dia :: resistencia-dano fogo 25 ; dano-magia +3d6 | descritor:fogo :: {"cast":"Bola de Fogo"} ::
Bandana do Escapista ::  :: iniciativa +1 ; reflexo +1 sorte | se for o primeiro a agir na rodada ::  ::
Bolsa de Truques Arcanos :: 10/dia ::  ::  :: Conjura as magias arcanas de nível 0 (conjure pela aba Magias marcando «sem espaço»).
Bota da Escaramuça ::  :: dano +1 | arco ou besta após andar 3 m ::  ::
Botão de Pânico :: 1/dia ::  ::  :: Ação rápida: a vestimenta infla e protege (veja o item para o bônus).
Botas da Rapidez :: 1/dia ::  :: {"cast":"Rapidez"} ::
Botas da Tática de Batalha :: 1+mod:int/dia ::  ::  :: Andar e fazer ataque total.
Botas da Terra ::  :: resistencia-dano eletrico 17 ::  :: Vale enquanto em contato com o solo (Geomante: 20).
Botas da Transpassagem :: mod:des/dia ::  ::  :: Ação livre: passa por quadrados ocupados por oponentes.
Botas da Travessia ::  :: deslocamento +3 ::  :: Sem penalidade em terreno natural.
Botas de Blinkar :: 3/dia ::  ::  :: Blinkar para um quadrado vazio (mova o token à mão).
Botas de Pirata ::  :: ca +2 sorte | após desengajar ::  ::
Botas de Tartaruga ::  :: resistencia-dano eletrico 8 ::  ::
Botas de Tigre ::  :: deslocamento +3 ::  ::
Botas de Zéfiro :: 1/dia :: atributo:des +2 sorte ::  :: Ação rápida: dobra o deslocamento por rodadas iguais ao mod. de Destreza.
Botas do Blink Furtivo :: mod:des/dia ::  ::  :: Blinka para posição de flanqueio quando um aliado ataca.
Botas do Reflexo Tático ::  :: ca +5 sorte | contra ataques de oportunidade ::  ::
Botas do Santuário :: 1/dia ::  :: {"cast":"Santuário de Proteção Menor"} ::
Botas do Terreno Acidentado :: mod:con/dia ::  ::  :: Ação de movimento: terreno irregular ao redor.
Botas do Tremor :: 2/dia ::  ::  :: Ação padrão: criaturas Médias ou menores próximas fazem teste ou caem (veja o item).
Braçadeiras da Ação Esquiva :: 3/dia ::  ::  :: Ação livre: evita um único ataque (veja o item).
Braçadeiras da Armadura ::  :: ca +{v} armadura
Braçadeiras do Arqueiro Maior ::  :: ataque +2 competencia | com arco ou besta ; dano +2 competencia | com arco ou besta ::  ::
Braçadeiras do Arqueiro Menor ::  :: ataque +1 competencia | com arco ou besta ; dano +1 competencia | com arco ou besta ::  ::
Braçadeiras do Poder da Força :: 4/dia :: atributo:for +2 competencia ; pericias:atr-for +2 moral ::  :: Uso diário: veja o item.
Braçadeiras dos Grandes Primatas ::  :: ataque +1 moral | corpo a corpo ::  ::
Bracelete da Bravura ::  :: ataque +1 sorte | corpo a corpo ; dano +1 | corpo a corpo, tendência leal ::  ::
Bracelete da Condução Elétrica ::  :: ataque +3 sorte | magias com descritor eletricidade ::  ::
# ==== tbl-a4.txt
# acessórios lote 4
Bracelete do Dano Concussivo ::  :: dano +1 | corpo a corpo concussivo ::  ::
Bracelete do Dano Cortante ::  :: dano +1 | corpo a corpo cortante ::  ::
Bracelete do Dano Perfurante ::  :: dano +1 | corpo a corpo perfurante ::  ::
Bracelete do Reflexo Pleno :: 1/dia ::  ::  :: Passa automaticamente em um teste de Reflexo.
Braceletes da Adivinhação Arcana ::  :: atributo:int +1 sorte ; ca +1 sorte | por oponente a 1,5 m ::  ::
Braceletes da Cooperação Grupal :: 2/dia ::  ::  :: Ação rápida: bônus de CA conforme os aliados ao redor (veja o item).
Braceletes da Covardia ::  :: ataque +2 moral | contra criatura caída ou flanqueada ; dano +2 moral | contra criatura caída ou flanqueada ::  ::
Braceletes da Serpente :: 3/dia ::  ::  :: Cada ativação dura 1 min (veja o item).
Braceletes da Sorte Celeste ::  :: atributo:sab +1 sagrado ::  ::
Brasão Solar :: 5/dia :: resistencia-dano fogo 27 ; ca +3 armadura-natural ::  :: Ação padrão: reduz a armadura de um oponente (veja o item).
Brinco da Constituição Robusta :: 1/carga :: pv-max +9 ; pericia:concentracao +2 sorte :: {"fx":{"lines":"pv-max +24","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Brinco da Destreza Sagaz :: 1/carga :: atributo:des +1 sorte ; pericia:arte-da-fuga +2 sorte :: {"fx":{"lines":"atributo:des +4 sorte","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Brinco da Força Bruta :: 1/carga :: atributo:for +1 sorte ; pericia:atletismo +2 sorte :: {"fx":{"lines":"atributo:for +4 sorte","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Brinco da Inteligência Vasta :: 1/carga :: atributo:int +1 sorte ; pericia:artes-magicas +2 sorte :: {"fx":{"lines":"atributo:int +4 sorte","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Brinco da Sabedoria Plena :: 1/carga :: atributo:sab +1 sorte ; pericia:percepcao +2 sorte :: {"fx":{"lines":"atributo:sab +4 sorte","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Brinco do Carisma Empático :: 1/carga :: atributo:car +1 sorte ; pericia:diplomacia +2 sorte :: {"fx":{"lines":"atributo:car +4 sorte","seconds":86400},"note":"Ao quebrar os brincos eles se perdem."} ::
Broche de Papel :: 1/dia :: pv-max +2 ::  :: Ação livre: RD 4/corte por 4 rodadas (RD ainda é anotada à mão).
Cachimbo do Descanso :: 2/dia ::  :: {"heal":"4d4+4","note":"Fumar por 1 h sem perturbação; também recupera espaços de magia (veja o item e ajuste à mão)."} ::
Capa da Ação e Reação :: 3/dia ::  ::  :: Ação rápida: reflete metade de um dano corpo a corpo recebido ao agressor.
Capa de Desaparecer :: 5/dia ::  ::  :: Ação padrão: blinka (mova o token à mão).
Capa de Pedra ::  :: ca +1 armadura-natural ; ca +4 sorte | em defesa total ::  ::
Capa do Novo Posicionamento :: mod:des/dia ::  ::  :: Quando um ataque corpo a corpo erra você, reposicione-se (veja o item).
# ==== tbl-a5.txt
# acessórios lote 5
Capa do Saltimbanco :: 2/dia ::  :: {"cast":"Passo Nebuloso"} ::
Chapéu da Sorte Arcana ::  :: dano-magia +1 | tradicao:arcana+descritor:dano ::  ::
Chapéu da Sorte Divina ::  :: cura +3 | tradicao:divina+descritor:cura ::  ::
Chapéu da Vontade :: 1/dia :: vontade +1 sorte ::  :: Refaça um teste de Vontade que falhou.
Chapéu das Dificuldades ::  :: cd +1 ::  ::
Chapéu do Curandeiro :: 3/dia ::  ::  :: Ação livre: maximiza uma magia [Cura] de até 6º círculo.
Chapéu do Falcão :: mod:des/dia ::  ::  :: Ação de movimento: melhora o próximo ataque com arco (veja o item).
Chapéu Extravagante de Atenção :: mod:car/dia ::  ::  :: Atrapalha oponentes próximos (veja o item).
Chave Ajustável ::  :: pericia:operar-mecanismos +2 sorte | ao destrancar portas, baús e similares ::  ::
Cinto da Constituição Poderosa ::  :: atributo:con +{v} aprimoramento ::  ::
Cinto da Destreza Incrível ::  :: atributo:des +{v} aprimoramento ::  ::
Cinto da Força de Gigante ::  :: atributo:for +{v} aprimoramento ::  ::
Cinto da Força Animal ::  :: atributo:for +2 sorte | em forma selvagem ::  ::
Cinto da Fortitude Plena :: 1/dia ::  ::  :: Passa automaticamente em um teste de Fortitude.
Cinto da Igreja ::  :: cura-recebida +1 ::  ::
Cinto da Recuperação Vital Maior :: mod:con/dia ::  ::  :: Ao chegar a 10% dos PV totais recupera PV automaticamente (veja o item; cure à mão).
Cinto da Recuperação Vital Menor :: mod:con/dia ::  ::  :: Ao chegar a 30% dos PV totais recupera PV automaticamente (veja o item; cure à mão).
Cinto da Regeneração Maior :: 2/dia ::  :: {"cast":"Regeneração Maior"} ::
Cinto da Regeneração Menor :: 2/dia ::  :: {"cast":"Regeneração Menor"} ::
Cinto de Batalha :: 4/carga :: ataque +1 sorte ::  :: Cargas diárias para ações extras (veja o item).
Cinto do Golpe Poderoso :: 1/dia ::  :: {"fx":{"lines":"dano +2d6","seconds":6},"note":"+2d6 em UMA jogada de ataque."} ::
Colar da Boa Saúde ::  :: pv-max +10 ; fortitude +1 sagrado ; fortitude +6 moral | contra venenos e doenças não mágicos ::  ::
Colar da Constituição ::  :: atributo:con +{v} aprimoramento ::  ::
# ==== tbl-a6.txt
# acessórios lote 6
Colar da Santidade Divina ::  :: nc +1 | tradicao:divina ::  ::
Colar do Coração de Urso ::  :: pv-max +11 ::  :: Só vale sem nenhum ponto de exaustão.
Coração do Tarrasque ::  :: pv-max +350 ; fortitude +9 sorte ::  :: Também: imune a crítico (marque na ficha) e regeneração 15 (aplique à mão).
Corda da Escalada Perfeita ::  :: pericia:atletismo +6 | ao escalar ::  ::
Coroa da Fênix ::  :: resistencia-dano fogo 13 ::  :: +4 de moral para evitar morte; conjura Raio Ardente (veja o item).
Elmo da Luz Quente :: 3/dia ::  ::  :: Ação padrão: luz forte, dano de fogo e cegueira (veja o item).
Elmo da Proteção Lateral ::  :: ca +4 sorte | contra quem está flanqueando você ::  ::
Elmo da Recuperação Gloriosa :: 2/dia ::  :: {"heal":"4d6+7"} ::
Elmo do Caçador ::  :: ataque +1 competencia | contra animais ; dano +1 competencia | contra animais ::  ::
Elmo dos Heróis ::  :: ataque +1 sorte ; dano +1 sorte ::  :: Aliados a até 9 m: +2 moral em ataque e dano (aplique pela aba Efeitos).
Elmo Galhado ::  :: dano +1d6 | em investida ::  ::
Grevas Guardiã ::  :: vontade +1 sorte ; deslocamento +3 ::  :: Regeneração 1 e cura em grupo 5x/dia (veja o item).
Luva de Atos :: 3/dia :: pericia:conhecimento-planos +1 intuicao ::  :: Ação rápida: prende um oponente no quadrado (veja o item).
Luvas da Batalha Aérea ::  :: ataque +1 sorte | contra alvos voando ::  ::
Luvas da Destreza ::  :: atributo:des +{v} aprimoramento ::  ::
Luvas da Perfuração Interminável :: 3/dia ::  ::  :: Ação rápida: repete o último dano perfurante.
Luvas de Socar ::  :: dano +1d3 | ataque desarmado ::  ::
# ==== tbl-a7.txt
# acessórios lote 7
Luvas do Conjurador Arcano ::  :: dano-magia +6 | tradicao:arcana ::  ::
Luvas do Conjurador Divino ::  :: cura +3 | descritor:cura ::  ::
Luvas Exóticas ::  :: ataque +1 sorte | com armas exóticas ; dano +1 sorte | com armas exóticas ::  ::
Luvas para Conjurador :: 2/dia ::  ::  :: Ação rápida: +1 no nível efetivo de conjurador (veja o item para o limite de círculo).
Manopla Assassina de Conjurador ::  :: dano +2d8 | corpo a corpo contra conjuradores ::  ::
Manopla contra Corruptores ::  :: dano +1d4 | corpo a corpo contra corruptores (radiante) ::  ::
Manopla da Força ::  :: atributo:for +{v} aprimoramento ::  ::
Manopla da Longa Distância ::  :: dano +1 | armas a distância ::  ::
Manopla das Duas Mãos ::  :: ataque +1 moral | corpo a corpo de duas mãos ::  ::
Manopla do Relâmpago ::  :: dano-magia +1d4 | descritor:eletricidade ; dano-magia +4 | descritor:eletricidade ::  ::
Manoplas da Guerra ::  :: dano +1 | corpo a corpo ::  ::
Manoplas Devastadoras :: 3/dia ::  :: {"fx":{"lines":"dano +5d4","seconds":6},"note":"+5d4 em UM ataque (1 carga por turno)."} ::
Manto da Bruma Astuta :: 3/dia :: ca +1 sorte ::  :: Ao desengajar: fumaça por 6 rodadas.
Manto da Fé ::  :: vontade +1 sagrado ; cura-recebida +1d6 | descritor:cura ::  ::
Manto da Forma Etérea :: 3/dia ::  ::  :: Ação rápida: forma etérea contra ataques físicos (mais dano de magias; veja o item).
Manto da Resistência a Magia Maior ::  :: rm +29 ::  ::
Manto da Resistência a Magia Menor ::  :: rm +21 ::  ::
Manto do Predador ::  :: ataque +2 moral | contra criaturas do seu tamanho ou menores ::  ::
Manto Élfico ::  :: pericia:percepcao +1 sorte ; pericia:sobrevivencia +1 sorte ; pericia:furtividade +1 sorte ::  ::
Manto Temporal :: 6/dia :: iniciativa +6 sorte ::  :: Ação rápida: ganha mais uma ação padrão (veja o item).
Manual da Constituição ::  ::  :: {"fx":{"lines":"atributo:con +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
Manual da Destreza ::  ::  :: {"fx":{"lines":"atributo:des +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
Manual da Força ::  ::  :: {"fx":{"lines":"atributo:for +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
Manual da Inteligência ::  ::  :: {"fx":{"lines":"atributo:int +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
Manual da Sabedoria ::  ::  :: {"fx":{"lines":"atributo:sab +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
Manual do Carisma ::  ::  :: {"fx":{"lines":"atributo:car +{v} inerente","seconds":null},"note":"Só se lê um manual por vida; o livro se desfaz."} ::
# ==== tbl-a8.txt
# acessórios lote 8
Máscara Cheiro de Sangue ::  :: ataque +2 profano | contra criaturas sem os PV intactos ::  ::
Medalhão de Coragem :: 5/dia :: resistencia +3 moral | contra efeitos de medo ; ca +1 armadura-natural ::  :: Ação padrão: aponta para uma criatura Enorme ou menor a 12 m ou mais: -7 na armadura e armadura natural dela até o fim do próximo turno do alvo.
Mekans :: 4/dia :: resistencia +1 sagrado :: {"heal":"4d12+4","all":true,"cure":["Paralisado","Atordoado","Cego"],"note":"Cura você e os aliados mirados (a 12 m ou mais de você, veja o item). Também cancela «mudo»."} ::
Monóculo Mágico :: 4/dia ::  :: {"cast":"Detectar Magia"} ::
Óculos do Artífice :: 2/dia :: pericia:avaliacao +1 intuicao | usa 1 uso ; pericia:operar-mecanismos +1 intuicao | usa 1 uso ; pericia:artes-magicas +1 intuicao | usa 1 uso ::  ::
Ombreiras Anti-Flanqueio ::  :: ca +3 sorte | ao ser flanqueado ::  ::
Ornato de Esmeralda :: 3/dia :: cd +1 | tradicao:silvestre ::  :: As 3 primeiras magias silvestres do dia não gastam espaço (marque «sem espaço» ao conjurar).
Ornato de Ônix :: 3/dia :: cd +1 | tradicao:sombria ::  :: As 3 primeiras magias sombrias do dia não gastam espaço (marque «sem espaço» ao conjurar).
Ornato de Pérola :: 3/dia :: cd +1 | tradicao:divina ::  :: As 3 primeiras magias divinas do dia não gastam espaço (marque «sem espaço» ao conjurar).
Ornato de Rubi :: 3/dia :: cd +1 | tradicao:arcana ::  :: As 3 primeiras magias arcanas do dia não gastam espaço (marque «sem espaço» ao conjurar).
Robe da Camuflagem Noturna ::  :: pericia:furtividade +4 sorte ::  ::
Robe da Evasão Tórrida :: 3/dia ::  :: {"cast":"Escudo de Evasão Tórrida"} ::
Robe da Translocação Elétrica :: mod:des/dia ::  ::  :: Ação livre: translocação elétrica (veja o item).
Robe da Vida Extra :: mod:con/dia :: pv-max +6 ::  :: Ação livre: efeito extra (veja o item).
Robe das Cores Cintilantes :: 4/dia ::  ::  :: Ação padrão: cores cintilantes ao redor (veja o item).
Robe das Estrelas Cadentes :: 2/dia :: resistencia +2 competencia :: {"cast":"Mísseis Mágicos"} :: Também 2x/dia: blinka a 18 m (mova o token à mão).
Robe do Arquimago ::  :: rm +18 ; resistencia +4 sorte ; dano-magia +9 | tradicao:arcana ; ca +5 armadura ::  ::
Pérola do Poder (1° círculo) :: 1/dia ::  :: {"slot":1} ::
Pérola do Poder (2° círculo) :: 1/dia ::  :: {"slot":2} ::
Pérola do Poder (3° círculo) :: 1/dia ::  :: {"slot":3} ::
Pérola do Poder (4° círculo) :: 1/dia ::  :: {"slot":4} ::
Pérola do Poder (5° círculo) :: 1/dia ::  :: {"slot":5} ::
Pérola do Poder (6° círculo) :: 1/dia ::  :: {"slot":6} ::
Pérola do Poder (7° círculo) :: 1/dia ::  :: {"slot":7} ::
Pérola do Poder (8° círculo) :: 1/dia ::  :: {"slot":8} ::
Pérola do Poder (9° círculo) :: 1/dia ::  :: {"slot":9} ::
# ==== tbl-a9.txt
# acessórios lote 9
Robe do Dracolich ::  :: resistencia-dano frio 13 ; resistencia-dano necrotico 13 ; rm +11 ::  :: Também RM somada ao mod. de Carisma e RD 5/contundente (RD e o mod. de Carisma à mão).
Robe do Escudo Arcano :: 3/dia ::  :: {"cast":"Escudo Arcano"} ::
Robe do Especialista ::  :: cd +1 | circulo:<=4 ::  ::
Robe do Santuário Verdadeiro ::  :: vontade +1 sagrado ; cura-recebida +1d10 | descritor:cura ::  ::
Robe Dourado ::  :: pericia:oficios +1 intuicao ; resistencia-dano fogo 5 ; resistencia-dano radiante 5 ::  ::
Robe Fixador :: 2/dia :: pericia:concentracao +1 inerente ::  :: Passa automaticamente em «Conjurar na Defensiva» (veja o item).
Robe Místico ::  :: cd +1 | tradicao:arcana ; dano-magia +1 | tradicao:arcana ::  ::
Robe Tagarela :: mod:car/dia ::  ::  :: Conjura um pergaminho guardado (veja o item).
Rosário de Cura Maior ::  :: cura +3 | descritor:cura ::  ::
Rosário de Cura Menor ::  :: cura +1 | descritor:cura ::  ::
Saco de Dormir Encantado :: 1/dia ::  ::  :: Dormir 1 h no saco: acorda revigorado (veja o item).
Sandálias de Aranha :: 3/dia :: pericia:atletismo +1 sorte | ao escalar :: {"cast":"Patas de Aranha"} ::
Tapa-olho :: mod:int/dia ::  :: {"cast":"Visão no Escuro"} ::
Terceiro Olho da Clareza :: 1/dia ::  :: {"cure":["Atordoado","Cego"],"note":"Ação rápida: livra de um efeito (atordoado, cego ou outro do item)."} ::
Terceiro Olho da Dissipação :: 1/dia ::  :: {"cast":"Dissipar Magia"} ::
Terceiro Olho da Distância Defensiva ::  :: ca +3 sorte | contra atacantes a mais de 6 m ::  ::
Terceiro Olho da Estamina ::  :: estamina-max +2 ::  :: Soma também o modificador de Constituição (ajuste à mão).
Terceiro Olho da Fúria ::  :: ataque +3 sorte | corpo a corpo com 35 ou mais de dano recebido ; dano +3 sorte | corpo a corpo com 35 ou mais de dano recebido ::  ::
Terceiro Olho das Manobras Físicas ::  :: pericias:atr-for +1 moral ; pericias:atr-des +1 moral ; pericia:concentracao +1 sorte ::  ::
Terceiro Olho do Amortecimento :: 2/dia ::  ::  :: Ação rápida: reduz o dano que mataria você (veja o item).
Terceiro Olho do Arcanista ::  :: pericia:conhecimento-arcano +3 sorte ; ca +3 sorte | contra bestas mágicas ::  ::
Terceiro Olho do Arquiteto ::  :: pericia:conhecimento-construcao +3 sorte ; ca +3 sorte | contra constructos ::  ::
Terceiro Olho do Bispo ::  :: pericia:conhecimento-religiao +3 sorte ; ca +3 sorte | contra mortos-vivos ::  ::
Terceiro Olho do Domador ::  :: pericia:conhecimento-natureza +3 sorte ; ca +3 sorte | contra animais ::  ::
Terceiro Olho do Ocultista ::  :: pericia:conhecimento-ocultismo +3 sorte ; ca +3 sorte | contra aberrações ::  ::
Terceiro Olho do Malogro :: mod:car/dia ::  ::  :: Ação de movimento: aura de azar (veja o item).
# ==== tbl-ar1.txt
# armaduras e escudos mágicos
Armadura Acolchoada da Coragem ::  :: pericia:concentracao +2 competencia ::  ::
Armadura Acolchoada da Essência Mágica :: 3/dia :: cd +1 :: {"fx":{"lines":"ca +1 sorte","seconds":3600}} ::
Armadura Acolchoada da Fortitude Robusta ::  :: fortitude +1 competencia ::  :: Dano de magia de evocação reduzido em 5 (aplique à mão).
Armadura Acolchoada da Regeneração :: 2/dia ::  :: {"cast":"Regeneração Maior"} ::
Armadura Acolchoada da Reutilização :: 2/dia ::  :: {"slot":4,"slotUpTo":true} ::
Armadura Acolchoada da Sobrevivência ::  :: pericia:sobrevivencia +2 competencia ::  ::
Armadura Acolchoada da Vontade Sublime ::  :: vontade +1 competencia ::  :: Dano de magia de necromancia reduzido em 5 (aplique à mão).
Armadura Acolchoada do Reflexo Sagaz ::  :: reflexo +1 competencia ::  :: Dano de magia de ilusão reduzido em 5 (aplique à mão).
Armadura Completa de Batalha Celestial ::  :: ataque +5 ; dano +1d8 ::  ::
Armadura Completa de Batalha Divina ::  :: atributo:for +6 sagrado ; atributo:con +6 sagrado ; atributo:sab +6 sagrado ; atributo:car +6 sagrado ; pv-max +89 ::  :: Também +CA de deflexão igual ao mod. de Sabedoria + mod. de Carisma (anote em CA, bônus de deflexão, à mão).
Armadura Completa do Selamento :: 5/dia ::  :: {"cast":"Selar o Corpo"} ::
Batina da Compreensão Divina ::  :: cura +1d8 | descritor:cura ::  ::
Brunea de Proteção contra o Mal :: 3/dia ::  :: {"cast":"Proteção contra o Mal Maior"} ::
Camisão de Cota de Malha da Rapidez :: 3/dia ::  :: {"cast":"Rapidez"} ::
Camisão de Cota de Malha do Sátiro ::  :: pericia:arte-da-fuga +4 competencia ; pericia:furtividade +4 competencia ::  ::
Camisão de Cota de Malha Élfica ::  :: deslocamento +3 ::  ::
Corselete de Couro Batido do Degelo ::  :: resistencia-dano fogo 10 ::  :: Dano de frio recebido cura 1d6 depois (à mão).
Corselete de Couro Batido dos Enfermos ::  :: cura-recebida +1 ::  ::
Corselete de Couro Harmônico ::  :: pericia:atuacao +4 moral ::  ::
Cota de Talas do Devoto :: 3/dia ::  :: {"cast":"Força do Devoto"} ::
Gibão de Peles do Rinoceronte ::  :: dano +1d6 | em investida ::  ::
Loriga Segmentada AntiEncantamento ::  :: vontade +3 moral | contra magias de encantamento ::  :: Anula o primeiro efeito de encantamento.
Loriga Segmentada da Sorte :: 3/dia ::  ::  :: Ação rápida: +4 de intuição em Fortitude, Reflexo ou Vontade (escolha) por um tempo (veja o item).
Meia Armadura da Chama Ardente :: 3/dia :: resistencia-dano fogo 10 ::  :: Palavra de comando: a armadura ascende (veja o item).
Peitoral de Aço da Liderança ::  :: pericias:atr-car +1 sorte ::  :: Aliados a 1,5 m recebem bônus (veja o item).
Peitoral de Aço da Segunda Chance :: 2/dia ::  ::  :: Ação rápida: refaz Fortitude ou Reflexo que falhou.
Escudo contra Explosões ::  :: reflexo +2 sorte | contra dano em área ::  ::
Escudo da Fé Absoluta ::  :: resistencia-dano necrotico 10 ::  :: 3x/dia ação padrão: magia do item (veja o item).
Escudo da Igreja Sagrada :: mod:sab/dia ::  ::  :: Conjura Bênção e Curar Ferimentos Moderados (pela aba Magias, «sem espaço»).
Escudo da Luz Protetora :: mod:sab/dia ::  :: {"cast":"Luz Protetora Menor"} ::
Escudo da Repreensão Titânica :: mod:for/dia ::  ::  :: Ação livre: ativa o escudo (veja o item).
Escudo da Retribuição :: 4+mod:con/dia ::  ::  :: Ao sofrer um ataque corpo a corpo, derruba o agressor (veja o item).
Escudo de Adamante Corporal :: 3/dia ::  ::  :: Ação padrão: o escudo se abre cobrindo o corpo (veja o item).
Escudo de Destruir Mortos Vivos :: 3/dia ::  ::  :: Ação padrão: Destruir Mortos-vivos com dano 4d6 + modificador (veja o item).
Escudo do Desvio Amigável :: mod:car/dia ::  ::  :: Desvia um ataque contra aliado adjacente (veja o item).
Escudo Doador de Proteção :: mod:des/dia ::  ::  :: Ação rápida: doa a CA de escudo a um aliado a 9 m ou mais (veja o item).
Escudo Guardião Espiritual :: mod:sab/dia ::  :: {"cast":"Guardiões Espirituais"} ::
Escudo Provedor de Vida :: mod:con/dia ::  ::  :: Ao chegar a 50% dos PV: pulso de cura (veja o item; aplique à mão).
Escudo Sentinela ::  :: iniciativa +3 sorte ; pericia:percepcao +2 intuicao ::  ::
Escudo Tambor :: 3/dia ::  ::  :: Ação padrão: tom musical em 12 m (veja o item).
Escudo Troca-Troca :: 3/dia ::  ::  :: Ação rápida: barreira que transforma o dano recebido (veja o item).
Escudo Coração de Dragão :: mod:con/dia ::  ::  :: Ação de movimento: PV temporários (veja o item e use «PV temporários» na aba Combate).
Escudo Coração de Urso :: mod:con/dia ::  ::  :: Ação de movimento: PV temporários (veja o item e use «PV temporários» na aba Combate).
# ==== tbl-b1.txt
# AUT-12 rodada B1 — talentos (lote 1)
Ataque Poderoso ::  ::  :: {"menu":[{"n":"Converter 1 de ataque em dano","u":{"fx":{"lines":"ataque -1 sem-tipo\ndano +1 sem-tipo","seconds":null,"rounds":"1"}}},{"n":"Converter 2 de ataque em dano","u":{"fx":{"lines":"ataque -2 sem-tipo\ndano +2 sem-tipo","seconds":null,"rounds":"1"}}},{"n":"Converter 3 de ataque em dano","u":{"fx":{"lines":"ataque -3 sem-tipo\ndano +3 sem-tipo","seconds":null,"rounds":"1"}}},{"n":"Converter 4 de ataque em dano","u":{"fx":{"lines":"ataque -4 sem-tipo\ndano +4 sem-tipo","seconds":null,"rounds":"1"}}},{"n":"Converter 5 de ataque em dano","u":{"fx":{"lines":"ataque -5 sem-tipo\ndano +5 sem-tipo","seconds":null,"rounds":"1"}}}],"note":"Antes de atacar; vale para UM ataque corpo a corpo; máximo +5 e não mais que o seu BBA."}
Especialização em Combate ::  ::  :: {"menu":[{"n":"Converter 1 de ataque em CA","u":{"fx":{"lines":"ataque -1 sem-tipo\nca +1 sorte","seconds":null,"rounds":"1"}}},{"n":"Converter 2 de ataque em CA","u":{"fx":{"lines":"ataque -2 sem-tipo\nca +2 sorte","seconds":null,"rounds":"1"}}},{"n":"Converter 3 de ataque em CA","u":{"fx":{"lines":"ataque -3 sem-tipo\nca +3 sorte","seconds":null,"rounds":"1"}}},{"n":"Converter 4 de ataque em CA","u":{"fx":{"lines":"ataque -4 sem-tipo\nca +4 sorte","seconds":null,"rounds":"1"}}}],"note":"Ação livre no início do seu turno; dura até o fim dele; máximo +4."}
Defesa Arcana ::  ::  :: {"menu":[{"n":"Sacrificar magia de 1º círculo","u":{"fx":{"lines":"ca +1 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 2º círculo","u":{"fx":{"lines":"ca +2 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 3º círculo","u":{"fx":{"lines":"ca +3 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 4º círculo","u":{"fx":{"lines":"ca +4 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 5º círculo","u":{"fx":{"lines":"ca +5 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 6º círculo","u":{"fx":{"lines":"ca +6 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 7º círculo","u":{"fx":{"lines":"ca +7 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 8º círculo","u":{"fx":{"lines":"ca +8 deflexao","seconds":28800}}},{"n":"Sacrificar magia de 9º círculo","u":{"fx":{"lines":"ca +9 deflexao","seconds":28800}}}],"note":"Ação de rodada completa: descarte à mão a magia preparada (ou conhecida) do círculo escolhido."}
Ajuste Perspicaz ::  :: ataque +4 sorte | agarrar, encontrão e derrubar contra agressor Grande ; ataque +6 sorte | agarrar, encontrão e derrubar contra agressor Enorme ; ataque +8 sorte | agarrar, encontrão e derrubar contra agressor Imenso ; ataque +10 sorte | agarrar, encontrão e derrubar contra agressor Colossal ::  ::  ::
Auréola ::  :: ca +4 sorte | contra ataque corpo a corpo de corruptor ::  ::  ::
Canibalismo Tribal ::  ::  :: {"heal":"1d8+mod:con","note":"Ação padrão (provoca): criatura grande ou menor, orgânica, não morta-viva, com 0 PV ou menos; no máximo 2 vezes por criatura."} ::  ::
Constituição de Panda Aprimorada ::  :: pericia:atletismo +1 racial ; pericia:acrobacia +1 racial ; pericia:arte-da-fuga +1 racial ::  :: Dado de redução do dano de queda passa de 1d4 para 1d6 (à mão).
Duelista dos Sete Mares Aprimorado ::  :: dano +1d6 | em duelo (no lugar do 1d4 do Duelista dos Sete Mares: desligue aquele) ; dano +1 | em duelo ::  ::  ::
Fintar Aprimorado ::  :: pericia:blefar +2 sorte | ao fintar ::  ::  ::
Giro da Morte ::  ::  :: {"dmg":"4d12+mod:for+mod:for concussivo","note":"Ação rápida após agarrar com a mordida; sem teste do dano. A vítima faz Fortitude CD 13+mod. de Força+meio nível ou perde 1d8 de Força e 2d6 de Destreza permanentes (à mão)."} ::  ::
Glândulas Super Venenosas ::  ::  :: {"save":{"kind":"fortitude","cd":"17+mod:con+meio-nivel","effect":"negates"},"note":"Ao acertar mordida com as presas: se falhar, perde 2d6 de Força permanente e, após 1 h, 1d8 de Força e Destreza (à mão)."} ::  ::
Estilo da Tribo Mokolé ::  ::  :: {"save":{"kind":"reflex","cd":"11+mod:des","effect":"negates"},"note":"Ação rápida após acertar corpo a corpo em criatura do seu tamanho ou menor: a CD soma ainda 1/3 do dano total (à mão). Falhou: cai no chão."} ::  ::
Investida no Torso ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"dmg":"1d8+1 concussivo","note":"Investida com arma de haste em criatura de tamanho igual ou menor: se falhar, cai (criatura caída) e sofre o dano."} ::  ::
Golpe de Herói :: maior:car:sab/dia ::  :: {"fx":{"lines":"ignora-rd 99","seconds":null,"rounds":"1"},"note":"Ignora toda Redução de Dano do oponente em um ataque com arma."} ::  ::
Determinação Humana :: meio-maior:for:des:con:int:sab:car/dia :: pericias:todas vantagem | gasta 1 uso ; resistencia vantagem | gasta 1 uso ::  :: Vale para qualquer d20 (ataques e testes de atributo: role com vantagem à mão).
Conjurador Sortudo ::  ::  :: {"note":"Automático: todo 1 nos dados de uma magia é rolado de novo (uma vez), no cartão da magia."} ::  ::
Magia Acolhedora ::  ::  :: {"note":"Metamagia automática: imbua na Preparação de Magias; a cura remove assustado, abalado, apavorado, paralisado e confuso."} ::  ::
Magia Corrompida ::  ::  :: {"note":"Metamagia automática: +1 necrótico por círculo (o +1d8 de caótico é à mão)."} ::  ::
Magia Ecoante ::  ::  :: {"note":"Metamagia automática: 4d6 de energia ao fim de rodada para quem continuar na área."} ::  ::
Magia Envenenada ::  ::  :: {"note":"Metamagia automática: Fortitude CD 22 ou 3 de ácido; o veneno aleatório é à mão."} ::  ::
Magia Explosiva ::  ::  :: {"note":"Metamagia automática: +1d10 de dano; o empurrão (Força CD 22) é à mão."} ::  ::
Magia Guardiã ::  ::  :: {"note":"Metamagia automática: alvos de bônus numérico ganham CA +2, resistências +2 e RD 7/- por 5 rodadas."} ::  ::
Magia Perturbadora ::  ::  :: {"note":"Metamagia automática: CD +3 nos testes de resistência da magia."} ::  ::
Magia Temporária Vital ::  ::  :: {"note":"Metamagia automática: a cura vira PV temporários por 5 rodadas."} ::  ::
Magia de Antidefesa ::  ::  :: {"note":"Metamagia automática: 10+ de dano = CA -2 por 3 rodadas (acumula)."} ::  ::
Magia de Enredamento ::  ::  :: {"note":"Metamagia automática: Reflexo ou perde o deslocamento até o fim do próximo turno."} ::  ::
Magia de Lentidão ::  ::  :: {"note":"Metamagia automática: 10+ de dano = -3 m de deslocamento por 3 rodadas (acumula)."} ::  ::
Cura Assegurada ::  ::  :: {"note":"Metamagia automática: metade dos dados da cura divina rola o máximo."} ::  ::
Necromântico ::  ::  :: {"note":"Metamagia: veja a lista de metamagias na Preparação de Magias."} ::  ::
# ==== tbl-b2.txt
# AUT-12 rodada B2 — talentos (lote 2)
Membros de Adamante ::  :: ataque +2 moral | contra agarrar, encontrão e afins ::  :: Não perde estamina ao correr (à mão).
Mestre do Broquel ::  :: ataque +1 circunstancia | portando broquel (anula o -1 do broquel) ::  ::  ::
Mestre em Alquimia ::  ::  :: {"menu":[{"n":"Herborismo 8+ (mutagênico)","u":{"fx":{"lines":"atributo:int +4 moral","seconds":60}}},{"n":"Ciências 8+ (mutagênico)","u":{"fx":{"lines":"pv-temp 22","seconds":60}}}],"note":"Ao usar um mutagênico em si mesmo; vale a opção cuja graduação você tem (8 ou mais)."} ::  ::
Médico Terapeuta :: grad:medicina/dia ::  :: {"note":"Ação de rodada completa com kit de primeiros socorros: Medicina CD 20 + nível da exaustão do alvo remove 1 ponto de exaustão (à mão)."} ::  ::
Na Mosca ::  ::  :: {"save":{"kind":"fortitude","cd":"10+meio-nivel+mod:des","effect":"negates"},"note":"Arma à distância perfurante com dano total igual ou maior que o seu valor de Destreza: se falhar, efeito aleatório da tabela de crítico perfurante (à mão)."} ::  ::
Passos Cautelosos :: 6/dia ::  :: {"note":"Cada uso cancela o custo dobrado de um quadrado na diagonal."} ::  ::
Pisotear ::  ::  :: {"dmg":"1d8+3 concussivo","note":"Após o dano de uma investida montada; dano da montaria padrão (ajuste à sua montaria). Pode ser reduzido pela RD do alvo."} ::  ::
Pisotear Inimigo Caído ::  ::  :: {"dmg":"2d6+mod:for+mod:con concussivo","note":"Metade da ação de movimento, contra criatura caída do seu tamanho ou menor. Dano 20 ou mais: Fortitude do alvo (veja o livro)."} ::  ::
Pixie Tagarela ::  :: pericias:atr-car +7 moral ::  ::  ::
Reputação a Cima de Tudo ::  :: pericias:sociais +4 moral | na cidade, após Obter Informação CD 17 ::  ::  ::
Tiro Preparado ::  ::  :: {"fx":{"lines":"ataque +2 competencia\ndano +1d10","seconds":null,"rounds":"1"},"note":"Você abdica de todas as ações no início do turno, escolhe um alvo a 9 m ou mais; se ele se mover, ataque a distância como ação livre."} ::  ::
Tiro de Imobilização ::  ::  :: {"save":{"kind":"reflex","cd":"10+mod:des+meio-nivel","effect":"negates"},"note":"Um ataque à distância com dano reduzido em 20% (à mão). Alvo médio ou menor que falhar fica preso à superfície."} ::  ::
Tolerante ao Clima ::  :: resistencia +5 circunstancia | contra clima extremo escolhido (frio ou calor) ::  :: Cancela também 1 ponto de exaustão imposto pelo clima escolhido (à mão).
Travar Escudo ::  ::  :: {"all":true,"fx":{"lines":"ataque -5 sem-tipo","seconds":null,"rounds":"1"},"note":"Ação padrão: oponente do seu tamanho ou menor a 1,5 m tem -5 contra você; outros têm +2 de circunstância contra ele; se sair da ameaça, sofre 2d4 cortante (à mão)."} ::  ::
# ==== tbl-b3.txt
# AUT-12 rodada B3 — habilidades (lote 1)
Evasão ::  ::  :: {"note":"Automático nas magias de área: Reflexo bem-sucedido = nenhum dano (carga leve e armadura leve ou nenhuma: confira à mão)."} ::  ::
Evasão Aprimorada ::  ::  :: {"note":"Automático nas magias de área: Reflexo falho = metade do dano (carga leve e armadura leve ou nenhuma: confira à mão)."} ::  ::
Resoluto ::  ::  :: {"note":"Automático nas magias: Fortitude ou Vontade bem-sucedidos anulam também o dano de «metade»."} ::  ::
Memória dos Ofícios ::  :: pericia:oficios +4 racial | em até 4 ofícios escolhidos ; pericia:avaliacao +5 competencia | após examinar o objeto do ofício por meia hora ::  ::  ::
Máquina ::  :: ca +2 armadura-natural ; rd 4 concussivo ::  :: Fortificação leve, sem fome, sono, respiração ou exaustão (à mão).
Benção Plena do Oculto ::  :: dado:inspirar-dano +1d10 ::  :: As auras ofensivas sobem para +5 e +7 e a Potência Ofensiva soma a Carisma (ajuste à mão).
Sobrecarregar Arma Modelada ::  ::  :: {"fx":{"lines":"ataque +5 sorte\ndano +7 energia\ndano +4d4 energia\ndano +4 energia","seconds":60},"note":"Depois de 3 turnos imóvel concentrando: Atropelar e Golpe Duplo em ataques do ataque total (à mão)."} ::  ::
Especialidade em Ferramentas ::  :: bonus:ferramentas-diferenciadas +1 ::  :: Uma vez a cada 40 dias: 15% de desconto em um item (à mão).
# ==== tbl-b4.txt
# AUT-12 rodada B4 — equipamento (lote 1)
Bracelete do Sopro Dracônico :: 2/dia ::  :: {"menu":[{"n":"Cone de Fogo","u":{"all":true,"save":{"kind":"reflex","cd":"23","effect":"half"},"dmg":"10d6+6 fogo"}},{"n":"Cone de Frio","u":{"all":true,"save":{"kind":"reflex","cd":"23","effect":"half"},"dmg":"10d6+6 frio"}},{"n":"Cone de Elétrico","u":{"all":true,"save":{"kind":"reflex","cd":"23","effect":"half"},"dmg":"10d6+6 eletrico"}},{"n":"Cone de Ácido","u":{"all":true,"save":{"kind":"reflex","cd":"23","effect":"half"},"dmg":"10d6+6 acido"}}],"note":"Cone de 18 m do elemento escolhido uma vez e para sempre (mire os alvos)."}
Manto da Resistência Duvidosa ::  ::  :: {"menu":[{"n":"Resistência a Fogo","u":{"fx":{"lines":"resistencia-dano fogo 6","seconds":21600}}},{"n":"Resistência a Frio","u":{"fx":{"lines":"resistencia-dano frio 6","seconds":21600}}},{"n":"Resistência a Elétrico","u":{"fx":{"lines":"resistencia-dano eletrico 6","seconds":21600}}},{"n":"Resistência a Ácido","u":{"fx":{"lines":"resistencia-dano acido 6","seconds":21600}}},{"n":"Resistência a Sônico","u":{"fx":{"lines":"resistencia-dano sonico 6","seconds":21600}}}],"note":"Soma também o modificador de Constituição à resistência (ajuste à mão); ativa ao receber dano elemental, não reativa até acabar."}
Manto do Ferro Arcano :: 3/dia ::  :: {"menu":[{"n":"Magia de 3º círculo","u":{"fx":{"lines":"ca +3 sorte","seconds":3600}}},{"n":"Magia de 4º círculo","u":{"fx":{"lines":"ca +4 sorte","seconds":3600}}},{"n":"Magia de 5º círculo","u":{"fx":{"lines":"ca +5 sorte","seconds":3600}}},{"n":"Magia de 6º círculo","u":{"fx":{"lines":"ca +6 sorte","seconds":3600}}},{"n":"Magia de 7º círculo","u":{"fx":{"lines":"ca +7 sorte","seconds":3600}}},{"n":"Magia de 8º círculo","u":{"fx":{"lines":"ca +8 sorte","seconds":3600}}},{"n":"Magia de 9º círculo","u":{"fx":{"lines":"ca +9 sorte","seconds":3600}}}],"note":"Soma também metade do modificador de conjuração (à mão). Ação livre ao conjurar magia de 3º círculo ou maior."}
Terceiro Olho da Cura Elemental ::  ::  :: {"menu":[{"n":"Fogo","u":{"fx":{"lines":"dano +2 fogo","seconds":null,"rounds":"3"}}},{"n":"Frio","u":{"fx":{"lines":"dano +2 frio","seconds":null,"rounds":"3"}}},{"n":"Elétrico","u":{"fx":{"lines":"dano +2 eletrico","seconds":null,"rounds":"3"}}},{"n":"Ácido","u":{"fx":{"lines":"dano +2 acido","seconds":null,"rounds":"3"}}},{"n":"Sônico","u":{"fx":{"lines":"dano +2 sonico","seconds":null,"rounds":"3"}}}],"note":"Ao ser alvo de magia de [Cura]; não se acumula."}
Anel dos Três Desejos ::  ::  :: {"menu":[{"n":"Força","u":{"fx":{"lines":"atributo:for +10 inerente","seconds":60}}},{"n":"Destreza","u":{"fx":{"lines":"atributo:des +10 inerente","seconds":60}}},{"n":"Constituição","u":{"fx":{"lines":"atributo:con +10 inerente","seconds":60}}},{"n":"Inteligência","u":{"fx":{"lines":"atributo:int +10 inerente","seconds":60}}},{"n":"Sabedoria","u":{"fx":{"lines":"atributo:sab +10 inerente","seconds":60}}},{"n":"Carisma","u":{"fx":{"lines":"atributo:car +10 inerente","seconds":60}}}],"note":"3 cargas, uma recarga a cada 30 dias (controle à mão)."}
Recobrir com Lítio ::  ::  :: {"menu":[{"n":"Fogo","u":{"fx":{"lines":"resistencia-dano fogo 3","seconds":60}}},{"n":"Frio","u":{"fx":{"lines":"resistencia-dano frio 3","seconds":60}}},{"n":"Elétrico","u":{"fx":{"lines":"resistencia-dano eletrico 3","seconds":60}}}]}
Recobrir com Titânio ::  ::  :: {"fx":{"lines":"ca +1 alquimico","seconds":60},"note":"Só armadura com metal; também fortificação leve (à mão)."}
Recobrir com Ástato ::  ::  :: {"fx":{"lines":"rd 2","seconds":60},"note":"Só armadura com metal; soma com RD que você já tenha."}
Anel do Amigo Mágico ::  ::  :: {"fx":{"lines":"ataque +10 sorte\npericia:artes-magicas +10 sorte","seconds":null,"rounds":"2"},"note":"Cargas (conte à mão): +1 por magia sua ou de aliado conjurador a 9 m; ativa com 10 cargas, ação livre."} ::  ::
Anel do Crescimento Vital ::  :: pv-max +{n:1=8,7=19,11=24,19=36} ::  ::  ::
Bandolim da Morte ::  :: dadoextra:cancao-da-dor +2d12 ::  :: Só para o bardo com 13 graduações em Atuação.
Harpa Harmônica ::  :: dadoextra:cancao-de-recuperacao +1d10 ::  :: Só para o bardo com 9 graduações em Atuação.
Tambor de Guerra ::  :: bonus:cancao-da-guerra@dano +1 ::  :: Só para o bardo com 11 graduações em Atuação.
Braçadeira dos Ataques Brutais ::  :: dano +1d6 | em acerto brutal (ação rápida antes do dano) ; dano +1d4 | em acerto brutal (ação rápida antes do dano) ::  ::  ::
Capa do Lobo Solitário ::  :: ca +1xtalentos-cooperativo deflexao ::  ::  ::
Cobertor de Inverno ::  :: resistencia +2 moral | exaustão climática por frio, ao dormir ou descansar ::  ::  ::
Robe Pulo de Gato :: mod:des~max4/dia ::  :: {"note":"Ao sofrer dano: ação livre, salta 1,5 m para um quadrado livre e cancela o dano (aplique à mão)."} ::  ::
Rosário de Orações :: 1/dia ::  :: {"note":"Refaz um teste de Vontade falho (com PV intactos). Benção +1 e Oração Curativa +2 são à mão."} ::  ::
Vestimenta da Simbiose ::  :: ataque +2 melhoria | se Força for 21 ou mais ::  :: Com Destreza 20 ou mais há um ataque extra de 4d6+4 ácido ao fim do ataque total (à mão).
# ==== tbl-c1.txt
# consumíveis: bombas e arremessáveis, curativos
Ácido ::  ::  :: {"dmg":"1d6 acido"} :: Arremesse a 4,5 m ou mais com ataque à distância.
Fogo Alquímico ::  ::  :: {"dmg":"1d6+1 fogo"} :: Arremesse a 4,5 m ou mais com ataque à distância; veja o efeito de continuar queimando no item.
Bomba ácida ::  ::  :: {"dmg":"1d8 acido"} :: Ataque à distância (alcance 9 m).
Bomba congelante ::  ::  :: {"dmg":"1d8 frio"} :: Ataque à distância (alcance 9 m).
Bomba corrosiva ::  ::  :: {"dmg":"1d4 acido","note":"Alvo até Grande: Fortitude ou -4 na CA de armadura e natural até o fim do próximo turno dele."} :: Ataque à distância (alcance 9 m).
Bomba de cola ::  ::  :: {"dmg":"1d4 acido","note":"Alvo até Grande: Fortitude ou perde o deslocamento até o fim do próximo turno dele."} :: Ataque à distância (alcance 9 m).
Bomba de fumaça ::  ::  :: {"dmg":"1d6 acido","note":"Alvo até Grande: Fortitude ou fica cego até o fim do próximo turno dele."} :: Ataque à distância (alcance 9 m).
Bomba elétrica ::  ::  :: {"dmg":"1d8 eletrico"} :: Ataque à distância (alcance 9 m).
Bomba estilhaçante ::  ::  :: {"dmg":"1d8 perfurante","note":"50% de chance de +1d8 cortante."} :: Ataque à distância (alcance 9 m).
Bomba flamejante ::  ::  :: {"dmg":"1d8 fogo"} :: Ataque à distância (alcance 9 m).
Bomba inteligente ::  ::  :: {"dmg":"1d6 energia","note":"Some o modificador de Inteligência do atacante ao dano."} :: Ataque à distância (alcance 9 m).
Bomba magnética ::  ::  :: {"dmg":"1d4 eletrico","note":"Alvo até Grande: Fortitude ou é empurrado 1,5 m."} :: Ataque à distância (alcance 9 m).
Bomba necrótica ::  ::  :: {"dmg":"1d8 necrotico"} :: Ataque à distância (alcance 9 m).
Bomba radiante ::  ::  :: {"dmg":"1d8 radiante"} :: Ataque à distância (alcance 9 m).
Bomba sônica ::  ::  :: {"dmg":"1d6 sonico","note":"Alvo até Grande: Fortitude ou fica surdo até o fim do próximo turno dele."} :: Ataque à distância (alcance 9 m).
Bala curativa ::  ::  :: {"heal":"1d8+1"} :: Cura o alvo atingido (não causa dano).
Flecha curativa ::  ::  :: {"heal":"1d6+1"} :: Cura o alvo atingido (não causa dano).
# ==== tbl-cast.txt
# itens que conjuram a magia (usa a magia salva no mundo)
Brunea do Mártir :: 5/dia ::  :: {"cast":"Curar Ferimentos Críticos"} :: 
Capa dos Quatro Ventos :: 2/dia ::  :: {"cast":"Queda Suave"} :: 
Manopla do Arco Flamejante :: 3/dia ::  :: {"cast":"Mãos Flamejantes"} :: 
Manto Vivo :: 3/dia ::  :: {"cast":"Dissipar Magia Maior"} :: 
Penduricalhos Silvestres :: 6/dia ::  :: {"cast":"Cura Silvestre Leve"} ::
# ==== tbl-f1.txt
# usos por dia de talentos e habilidades (contador automatico)
A Profecia deve se Cumprir :: 1/dia
Absorver Vida :: 2/dia
Acelerar Engrenagens :: 1/dia
Acelerar Habilidade :: 1/dia
Adrenalina Concentrada :: mod:con/dia
Adrenalina Pura :: mod:con/dia
Agilidade Felina :: mod:des/dia
Ainda Não :: 1/dia
Ajudar Tendência :: 3/dia
Ajustes Mecânicos :: mod:int/dia
Alma da Mãe Natureza :: 1/dia
Alta Magia Drow :: 3/dia
Ama-no-Murakumo :: 3/dia
Ameaçar :: 4/dia
Amigo dos Animais :: 1/dia :: pericia:adestrar-animais +2 sorte
Amnésia Severa :: 1/dia
Amplificar Violência :: mod:con/dia
Andar na Prancha :: 1/dia
Anfíbio :: 1/dia
Aprendendo com o Erro :: 1/dia
Aprendizado Ilitide :: 3/dia
Aprendizagem Precoce :: 2/dia
Aprimorar Auras :: mod:car/dia
Aprimorar Inspiração :: mod:car/dia
Armamento Melhorado :: mod:int/dia
Arrancada Demolidora :: mod:con/dia
Arsenal Modelado :: 1/dia
Asas de Pássaro :: 1/dia
Ashura :: 3/dia
Assovio Provocante :: 2/dia
Ataque Mágico :: 1/dia
Atirar no Peito :: mod:des/dia
Audácia :: 1/dia
Aura Ofensiva Mágica :: mod:car/dia
Bicada Oportunista :: 3/dia
Biologia Arcana :: 1/dia
Bis :: 3/dia
Blinkar Guia Espiritual :: mod:car/dia
Caminho do Vento :: 3/dia
Canalizar Fé :: 1/dia
Canto Monástico :: mod:car/dia
Casco Giratório :: mod:des/dia
Casco de Cobertura :: mod:con/dia
Cauda Ágil :: mod:des/dia :: pericia:atletismo +1 competencia ; pericia:acrobacia +1 competencia
Cavaleiro e Montaria, Um Só :: mod:car/dia
Cegueira :: 2/dia
Chamado Enganador :: mod:car/dia
Chirijiraden :: 3/dia
Combustão Infernal :: 3/dia
Comida de Graça :: 1/dia
Concentrar :: mod:des/dia
Confabulador :: mod:car/dia
Controle de Marionetes :: 1/dia
Convergência Arcano-Divina :: 4/dia
Convergência Divino-Arcano :: 4/dia
Convidar :: mod:car/dia
Coro da Aldeia :: mod:con/dia
Corpinho de Sapo :: mod:des/dia :: pericia:atletismo +4 racial | quando envolver saltar ; pericia:sobrevivencia +2 racial
Corpo Gasoso :: 1/dia
Corrupção :: 2/dia
Couraça Espessa :: 1/dia
Criar Manuscritos Secretos :: 1/dia
Cuspe Ácido :: 1+mod:con/dia
Dança das Sombras :: 1/dia
Dedicação :: 3/dia
Defesa no Susto :: mod:con/dia
Delírio :: 3/dia
Desaparecer :: mod:des/dia
Desbravecer :: 2/dia
Descanso Mágico :: 1/dia
Desconcentrar :: 3/dia
Desejo Diabólico :: 3/dia
Desencantar :: 3/dia
Destino Favorável :: 1/dia
Destino da Balança :: 7/dia
Detectar o Mal :: 1/dia
Discernimento Kitsune :: 1/dia :: pericia:sentir-motivacao +2 racial ; pericia:sentir-motivacao vantagem | uma vez por dia
Dizer não para a Morte :: 1/dia
Domínio :: 1/dia
Drenar Vontade :: 2/dia
Duas Chances :: 2/dia
Duro de Ferir :: mod:con/dia
Dádiva do Pacto :: 3/dia
Ego Inflado :: 1+mod:car/dia
Elogiar :: 4/dia
Empurrar com Escudo :: 3/dia
Energizar Magia :: 3/dia
Escolhido do Destino :: 3/dia
Esconder Armas :: 3/dia
Escândalo :: 1/dia
Especialista em Mercado Negro :: 1/dia
Espreitar :: 3/dia
Espírito Peregrino :: 1/dia :: pericia:sobrevivencia +2 racial ; pericia:sobrevivencia vantagem | uma vez por dia
Essência Primal :: 1/dia
Estrategista Brilhante :: 1/dia
Ferocidade Imortal :: mod:con/dia
Ferramentas Diferenciadas :: 3/dia
Fervor Divino :: mod:car/dia
Filho da Magia :: 2/dia
Fim da Vida :: 1/dia
Fios Quânticos :: mod:sab/dia
Fonte de Energia Infinita :: 1/dia
Força Descomunal :: mod:con/dia
Força Violenta :: mod:con/dia
Força Violentíssima :: mod:con/dia
Fé Mística :: 3/dia
Fé Verdadeira :: 3/dia
Fórmula Secreta :: 1/dia
Glamour Faérico :: 1/dia
Glória Domini :: 1/dia
Grande Fortitude Maior :: 1/dia
Graça Real :: 3/dia
Grito Camazotz :: mod:con/dia
Guarda-Costas :: 1/dia
Habilidade Arcana (1° círculo) :: mod:car/dia
Habilidade Arcana (2° círculo) :: mod:car/dia
Habilidade Arcana (3° círculo) :: mod:car/dia
Habilidade Arcana (4° círculo) :: mod:car/dia
Habilidade Arcana (5° círculo) :: mod:car/dia
Habilidade Arcana (6° círculo) :: mod:car/dia
Habilidade Divina :: mod:car/dia
Habilidade Divina (5° círculo) :: mod:car/dia
Habilidade Sombria :: mod:car/dia
Halfling Sortudo :: 1/dia
Harmonizar :: 3/dia
Hesitar :: 1/dia
Hiper Golpe :: 1/dia
Homens Mortos Não Contam História :: mod:des/dia
Ideia Fixa :: 1/dia
Ignorar Magia :: 3/dia
Instante de Epifania :: 2/dia
Instruído em Segredos :: 1/dia
Insultar :: 4/dia
Interagir com as Summons :: mod:car/dia
Inverter Espíritos :: 5/dia
Investida Atroz :: 1/dia
Invocar Elemental Menor :: 2/dia
Invocar Elemental Superior :: 2/dia
Invocar o Totem :: mod:sab/dia
Jogar-se no Chão :: mod:des/dia
Juramento :: 1/dia
Já Presenciei Isso :: 2/dia
Kiku-Ichimonji :: 3/dia
Kiyomori :: 3/dia
Kotetsu :: 3/dia
Linhagem Sanguínea Divina :: 3/dia
Lutar Sujo :: 1/dia
Luz dos Memoriais :: mod:sab/dia
Líder Autoritário de Bando :: mod:car/dia
Lógica Vedalkeana :: 1/dia
Magia Perfeita :: 9/dia
Magia Sacrificadora :: mod:sab/dia
Magia Tritônica :: 3/dia
Magia de Pacto :: 1/dia
Manafonte :: 2/dia
Manipular Ar :: 2/dia
Manipular Eletricidade :: 2/dia
Manipular Fogo :: 3/dia
Manipular Madeira :: 2/dia
Manipular Metal :: 2/dia
Manipular Plantas :: 3/dia
Manipular Rochas :: 3/dia
Manipular Água :: 2/dia
Manusear Varinha Morta :: 1/dia
Materializar Guia :: mod:sab/dia
Meditar no Futuro :: 1/dia
Memória de Corvo :: 1/dia
Memória de Elefante :: mod:sab/dia
Mentalidade Ofensiva :: mod:int/dia
Mira Aguçada :: 3/dia
Mira Apurada :: 3/dia
Modelar Arma :: mod:int/dia
Modelar para Aniquilar :: mod:int/dia
Muramasa :: 3/dia
Murasame :: 3/dia
Murasamune :: 3/dia
Máscara dos Viajantes :: mod:car/dia
Músculos de Pedra :: 4/dia
Olhos de Oráculo :: mod:sab/dia
Opositar Tendência :: 3/dia
Os Outros :: mod:sab/dia
Osafune :: 3/dia
Ousadia :: mod:car/dia
Pacto Ritualístico :: 1/dia
Parem! :: mod:car/dia
Parente Famoso :: 1/dia
Passos entre as Folhas :: 1/dia
Pensamento Multidisciplinar :: 2/dia
Pensamento Profundo :: mod:int/dia
Persistência Divina :: 3/dia
Piada Infame :: 1/dia
Pirata Temível :: 3/dia
Pirueta Primata :: mod:des/dia
Poder Celeste :: 1/dia
Poder Oculto Adormecido :: 6/dia
Poderes Oratórios :: mod:int/dia
Poderes Psiônicos :: mod:sab/dia
Posição da Rocha Curativa :: 6/dia
Postura das Rochas :: mod:sab/dia
Potência Ofensiva :: mod:car/dia
Precisão Científica :: 1/dia
Pregar :: 4/dia
Prestígio Divino :: 3/dia
Profanar Item :: 6/dia
Proteger Terreno :: 3/dia
Proteção Elemental :: 2/dia
Proteção da Vanguarda :: mod:car/dia
Proteção do Guia :: 3/dia
Prototipagem Modular :: mod:int/dia
Provocar :: 2/dia
Pulinho de Susto :: mod:des/dia
Punho do Último Dragão :: 5/dia
Punhos Intensos :: 3/dia
Pólvora Modificada I :: 1/dia
Pólvora Modificada II :: 1/dia
Pólvora Modificada III :: 1/dia
Rajada de Flechas Abissal :: mod:des/dia
Rajada de Flechas Maior :: mod:des/dia
Rajada de Flechas Menor :: mod:des/dia
Rajada de Flechas Superior :: mod:des/dia
Rato Urbano :: 1/dia
Reação Mística :: 1/dia
Recorrer a Sorte Vazia :: 1/dia
Recuperar Matéria :: mod:sab/dia
Recurso Final :: 1/dia
Reflexos Rápidos Aprimorado :: 1/dia
Reinventar Varinha :: 1/dia
Religar Espírito :: 1/dia
Repousar :: 1/dia
Respirar e Mirar :: mod:con/dia
Resposta Empírica :: 1/dia
Rogar Profecia :: 3/dia
Rosnar e Atacar :: 3/dia
Rugido Dracônico :: mod:car/dia
Rugido do Rei :: mod:car/dia
Sacrificar-se :: 1/dia
Salto Etéreo :: 1/dia
Sangue de Pedra :: 1/dia
Se passar por Bruxo :: mod:car/dia
Sedução Provocante :: 2/dia
Senso de Inovação :: 1/dia
Senso do Perigo :: 3/dia
Sensores Aprimorados :: 1/dia
Sentinela Implacável :: mod:des/dia
Serenidade dos Anciões :: mod:sab/dia
Sobrecarga :: mod:int/dia
Solução :: 4/dia
Soprar como um Dragão :: 1/dia
Sorte Diária :: 2/dia
Super Golpe :: mod:des/dia
Talento Nato :: 1/dia
Tatuagem Mágica :: 1/dia
Tenacidade do Carvalho :: 1/dia
Tenho Certeza :: 3/dia
Tese Arcana :: 1/dia
Teste de Coragem :: mod:car/dia
Tiro Inesperado :: mod:des/dia
Tiro na Cabeça :: 1/dia
Tradição dos Santuários :: 1/dia :: pericia:conhecimento-religiao +2 racial ; vontade +1 racial | contra medo e compulsão mental
Travessia dos Santuários :: mod:sab/dia
Treinamento Militar :: 1/dia
Troca do Instante :: 1/dia
Truque do Tronco :: 1/dia
Três Chances :: 3/dia
Táticas de Guerra Secretas :: 3/dia
Varinha como Canal :: 5/dia
Veneno Entorpecente :: mod:con/dia
Vigor Renovado :: 1/dia
Vigor Renovado Maior :: 2/dia
Visão do Passado :: 4/dia
Vitalidade Impenetrável :: 3/dia
Vontade de Ferro Aprimorada :: 1/dia
Vontade de Viver :: 1/dia
persuadir :: 4/dia
Ágil como o Vento :: 3/dia
Ímpeto Orc :: mod:con/dia
# ==== tbl-f2.txt
# talentos/habilidades com bonus numerico incondicional em pericia/resistencia/iniciativa
Alma de Aço ::  :: vontade +2 racial
Comportamento Ameaçador ::  :: pericia:intimidar +4 competencia
Consciência Arcana ::  :: pericia:conhecimento-arcano +2 racial ; pericia:artes-magicas +2 racial
Intuição Aguçada ::  :: pericia:percepcao +2 racial ; pericia:sentir-motivacao +2 racial
Nativo da Floresta ::  :: pericia:conhecimento-natureza +2 racial ; pericia:adestrar-animais +2 racial
Semblante Amigável ::  :: pericia:diplomacia +4 racial
Tendência para o Arcanismo ::  :: pericia:conhecimento-arcano +2 racial ; pericia:artes-magicas +2 racial ; pericia:usar-instrumentos-magicos +2 racial
Voo do Corvo Silencioso ::  :: pericia:furtividade +7 sorte
# ==== tbl-f3.txt
# talentos com bonus fixo de pericia (gerado)
Acrobático ::  :: pericia:acrobacia +2 inerente ; pericia:atletismo +2 inerente ::  ::  ::
Afinidade com Animais ::  :: pericia:adestrar-animais +2 inerente ; pericia:cavalgar +2 inerente ::  ::  ::
Alma Cigana ::  :: pericia:manipulacao +3 inerente ; pericia:obter-informacao +3 inerente ::  ::  ::
Aptidão Mágica ::  :: pericia:artes-magicas +2 inerente ; pericia:usar-instrumentos-magicos +2 inerente ::  ::  ::
Artes Cênicas ::  :: pericia:atuacao +4 inerente ::  ::  ::
Atlético ::  :: pericia:atletismo +4 inerente ::  ::  ::
Autossuficiente ::  :: pericia:medicina +2 inerente ; pericia:sobrevivencia +2 inerente ::  ::  ::
Avaliador Nato ::  :: pericia:avaliacao +4 inerente ::  ::  ::
Construtor Naval ::  :: pericia:operar-mecanismos +2 inerente ; pericia:navegacao +2 inerente ::  ::  ::
Curandeiro Nato ::  :: pericia:medicina +4 inerente ::  ::  ::
Enganador ::  :: pericia:blefar +2 inerente ; pericia:disfarces +2 inerente ::  ::  ::
Equitador ::  :: pericia:cavalgar +4 inerente ::  ::  ::
Furtivo ::  :: pericia:furtividade +2 inerente ; pericia:arte-da-fuga +2 inerente ::  ::  ::
Mãos Hábeis ::  :: pericia:operar-mecanismos +2 inerente ; pericia:furto +2 inerente ::  ::  ::
Passar Despercebido ::  :: pericia:furtividade +4 inerente ::  ::  ::
Persuasivo ::  :: pericia:diplomacia +2 inerente ; pericia:manipulacao +2 inerente ::  ::  ::
Prontidão ::  :: pericia:percepcao +4 inerente ::  ::  ::
# ==== tbl-f4.txt
# talentos com bonus fixo (gerado, frases incondicionais)
Baixa Estatura ::  :: ca +1 sorte ::  ::  ::
Couraça Dura ::  :: ca +2 armadura-natural ::  ::  ::
Grande Fortitude ::  :: fortitude +2 inerente ::  ::  ::
Pequenino Sorrateiro ::  :: pericia:furtividade +2 racial ::  ::  ::
Reflexos Rápidos ::  :: reflexo +2 inerente ::  ::  ::
Vontade de Ferro ::  :: vontade +2 inerente ::  ::  ::
# ==== tbl-f5.txt
# talentos curados a mao (lote 1)
Adepto da Terra ::  :: ataque +2 competencia | corpo a corpo contra alvo que nao voa ::  ::  ::
Adepto do Ar ::  :: ataque +2 competencia | ataque a distancia contra alvo que voa ::  ::  ::
Adepto em Esgrima ::  :: ca +2 sorte | em duelo com arma leve ::  ::  ::
Adepto em Esgrima Aprimorado ::  :: ca +4 sorte | em duelo ::  ::  ::
Adepto em Esgrima Maior ::  :: ca +3 sorte | em duelo ; ataque +1 sorte | em duelo ::  ::  ::
Admirador de Armas Exóticas ::  :: dano +1d4 | arma exotica ; dano +2 | arma exotica ::  ::  ::
Alma Excêntrica ::  :: pericia:atuacao +2 racial ; pericia:blefar +1 racial ; pericia:diplomacia +1 racial ::  ::  ::
Alma de Corvo ::  :: pericia:furtividade +2 racial ; pericia:blefar +2 racial ::  ::  ::
Ambidestro ::  :: ca +1 sorte | combatendo com duas armas ::  ::  ::
Ambidestria Absoluta ::  :: ca +2 sorte | combatendo com duas armas ::  ::  ::
Ameaçador ::  :: pericia:intimidar +2 racial ::  ::  ::
Anatomia de Crocodilo ::  :: ca +2 armadura-natural ; fortitude +2 racial | contra veneno ou doenca ::  ::  ::
Antepassados Ancestrais ::  :: cura-recebida +2 | descritor:cura ::  ::  ::
Armadura Modelada ::  :: ca +1 deflexao ::  ::  ::
Armas Gêmeas ::  :: ataque +2 moral | lutando com duas armas ::  ::  ::
Arqueirismo Montado ::  :: ataque +2 moral | arco ou besta montado ::  ::  ::
Arqueiro de Linha de Frente ::  :: ataque +4 intuicao | primeira rodada, primeiro da iniciativa, arco ou besta ; dano +4 intuicao | primeira rodada, primeiro da iniciativa, arco ou besta ::  ::  ::
Ataque Cauteloso ::  :: ca +1 sorte | apos ataque regular ::  ::  ::
Ataque Surpresa ::  :: dano +4 | rodada surpresa ::  ::  ::
Ataque de Passagem ::  :: ataque +2 circunstancia | montado e andou 3m ::  ::  ::
Ataque em Movimento ::  :: ataque +2 moral | andou 3m antes de atacar ::  ::  ::
Ataques Santificados ::  :: dano +1 | corpo a corpo contra morto-vivo ::  ::  ::
Atento para Magias ::  :: ataque +4 circunstancia | oportunidade contra conjurador ::  ::  ::
Audição Extraordinária ::  :: pericia:percepcao +2 competencia ::  ::  ::
# lote 2
Brisa Leve Maior ::  :: dano +2 | arma com Brisa Leve ::  ::  ::
Burlar Item ::  :: pericia:usar-instrumentos-magicos +6 competencia ::  ::  ::
Cair das Pétalas ::  :: ca +3 sorte ::  ::  ::
Camuflagem Natural ::  :: pericia:furtividade +4 circunstancia | em florestas e bosques ::  ::  ::
Cara Fechada ::  :: pericia:intimidar +4 racial ; pericia:diplomacia -4 racial ::  ::  ::
Carapaça Enrijecida ::  :: ca +2 melhoria | em forma selvagem ::  ::  ::
Casco de Tartaruga ::  :: ca +5 armadura-natural ::  ::  ::
Cauda de Primata ::  :: reflexo +1 racial | somente contra dano em area ::  ::  ::
Cauda de Primata Aprimorada ::  :: reflexo +2 racial | somente contra dano em area ::  ::  ::
Cauda para Hastes ::  :: ataque +1 sorte | arma de haste ::  ::  ::
Caçador de Vampiros ::  :: ataque +1 sagrado | contra vampiro ; dano +1 sagrado | contra vampiro ::  ::  ::
Charlatão ::  :: pericia:blefar +2 moral ; pericia:furto +2 moral ::  ::  ::
Combate Gracioso ::  :: ca +3 sorte | armadura leve ou nenhuma ::  ::  ::
Combatendo Titãs ::  :: ataque +6 moral | contra criatura Enorme ou maior ; dano +6 moral | contra criatura Enorme ou maior ; ca +9 sorte | contra criatura Enorme ou maior ::  ::  ::
Combater Cercado ::  :: ataque +4 moral | cercado por 3 ou mais ::  ::  ::
Combater com Duas Armas Grandes ::  :: ataque +1 moral | uma arma grande em cada mao ::  ::  ::
Combater em Enxame ::  :: ataque +2 moral | aliado pequeno a 1,5m ; dano +2 moral | aliado pequeno a 1,5m ::  ::  ::
Confiar em seus Aliados ::  :: resistencia +1 moral | nenhum aliado caido ; ataque +1 moral | nenhum aliado caido ::  ::  ::
Conhecido em Todo Canto ::  :: pericia:obter-informacao +4 moral ; pericia:manipulacao +3 moral ; pericia:blefar +2 moral ::  ::  ::
Conhecimento Astral Githyanki ::  :: pericia:conhecimento-planos +2 racial ::  ::  ::
Conhecimento Bélico ::  :: pericia:oficios +2 competencia ::  ::  ::
Conhecimento Natural Pleno ::  :: pericia:conhecimento-natureza +5 racial ; pericia:conhecimento-herborismo +5 racial ; pericia:conhecimento-natureza vantagem ; pericia:conhecimento-herborismo vantagem ::  ::  ::
Conhecimento Químico ::  :: pericia:conhecimento-herborismo +2 competencia ; pericia:oficios +2 competencia ::  ::  ::
Conhecimento de Exatas ::  :: pericia:conhecimento-ciencias +2 inerente ; pericia:conhecimento-construcao +2 inerente ::  ::  ::
Conhecimento dos Antepassados ::  :: ataque +1 racial | com machado ::  ::  ::
Conjurador Aliado ::  :: cd +2 | aliado com o mesmo talento a 6m ::  ::  ::
Conjurador Defensivo ::  :: pericia:concentracao +4 moral | aliado com o mesmo talento a 6m ::  ::  ::
Controlar Respiração ::  :: resistencia +6 inerente | contra afogamento ::  ::  ::
Corpo Apto para Cura ::  :: cura-recebida +2 ::  ::  ::
Corpo Atlético ::  :: reflexo +2 inerente ; pericia:atletismo +2 inerente ::  ::  ::
Corpo Contaminado por Mecânica ::  :: ataque +2 competencia | arma com mineral ; dano +2 competencia | arma com mineral ::  ::  ::
Corpo Magro ::  :: pericia:acrobacia +1 racial ; pericia:atletismo +1 racial ; reflexo +1 racial ::  ::  ::
Corpo Robusto ::  :: fortitude +2 inerente ; pericia:concentracao +2 inerente ::  ::  ::
Corpo Símio ::  :: pericia:atletismo +5 racial ; pericia:acrobacia +3 racial ; pericia:arte-da-fuga +2 racial ::  ::  ::
Corpulentos feito Elefantes ::  :: ca +1 armadura-natural ::  ::  ::
Couro de Rinoceronte ::  :: ca +1 melhoria | em forma selvagem ::  ::  ::
Dança de Batalha ::  :: ataque +2 sorte | corpo a corpo contra oponente marcado ::  ::  ::
Debaixo dos Pés ::  :: pericia:acrobacia +4 competencia | passando por inimigo medio ou maior ::  ::  ::
Dedicação do Mártir ::  :: vontade +3 sagrado | durante Dedicacao ; fortitude +2 sagrado | durante Dedicacao ; reflexo +1 sagrado | durante Dedicacao ::  ::  ::
# lote 3
Escapar ::  :: reflexo +2 inerente ; ca +5 sorte | contra ataques de oportunidade ::  ::  ::
Especialista em Bugigangas ::  :: pericia:oficios +4 competencia ; pericia:operar-mecanismos +2 competencia ::  ::  ::
Especialista em Escudos ::  :: ca +1 sorte | escudo obra-prima ; fortitude +1 moral | escudo obra-prima ::  ::  ::
Especialista em Katanas ::  :: ataque +1 moral | com katana ; dano +1 moral | com katana ::  ::  ::
Especialista em Toque ::  :: ataque +2 sorte | ataque de toque ::  ::  ::
Especialização em Escudo ::  :: ca +2 sorte | contra confirmacao de critico, com escudo ::  ::  ::
Especialização em Escudo Maior ::  :: ca +4 sorte | contra confirmacao de critico, com escudo ::  ::  ::
Especialização em Rochas ::  :: pericia:conhecimento-construcao +4 racial ::  ::  ::
Esperteza Gnômica ::  :: pericia:artes-magicas +2 racial ; pericia:usar-instrumentos-magicos +2 racial ::  ::  ::
Esquiva ::  :: ca +1 sorte | contra o oponente escolhido ::  ::  ::
Esquiva Cuidadosa ::  :: ca +3 sorte | andou 6m no turno ::  ::  ::
Esquivo como um Lobo ::  :: pericia:furtividade +1 racial ; ca +1 sorte ::  ::  ::
Esquivos por Natureza ::  :: pericia:furtividade +3 racial ; ca +1 sorte ::  ::  ::
Estilo de Luta Drow ::  :: ataque +1 racial | arma marcial de uma mao ::  ::  ::
Estocada ::  :: dano +1 | arma de haste ::  ::  ::
Estudante Sacro ::  :: pericia:conhecimento-ocultismo +2 inerente ; pericia:conhecimento-religiao +2 inerente ::  ::  ::
Evasão contra Arqueiros ::  :: ca +3 sorte | contra ataque a distancia com arma ::  ::  ::
Extorquir ::  :: pericia:furto +2 competencia ::  ::  ::
Falsificador ::  :: pericia:linguistica +2 competencia ; pericia:falsificacao +2 competencia ::  ::  ::
Familiarizado com Armas de Duas Mãos ::  :: ataque +1 racial | arma de duas maos ; dano +1 racial | arma de duas maos ::  ::  ::
Familiarizado com Mineral Obra-prima ::  :: ataque +1 competencia | arma com mineral obra-prima ::  ::  ::
Ferocidade do Javali ::  :: atributo:for +4 moral | forma selvagem com 1/4 ou menos dos PV ::  ::  ::
Foco em Crítico ::  :: ataque +4 competencia | confirmar critico ::  ::  ::
Força da Alma ::  :: vontade +1 sagrado ; fortitude +1 sagrado ::  ::  ::
Franco Atirador ::  :: ataque +1 sorte | arco ou besta contra alvo isolado a 3m ::  ::  ::
Garras Potentes ::  :: dano +1 | ataque com garra ::  ::  ::
Golpe Arcano ::  :: dano-magia +3 | tradicao:arcana ::  ::  ::
Guerrilheiro Atento ::  :: iniciativa +1 competencia ::  ::  ::
Guiado Pela Fé ::  :: vontade +2 sagrado | julgamento ativo ::  ::  ::
Habilidades de Rato ::  :: pericia:percepcao +1 racial ; pericia:atletismo +1 racial ; pericia:arte-da-fuga +1 racial ; pericia:atletismo +5 racial | em testes de escalada ::  ::  ::
Haste Giratória ::  :: ca +4 sorte | apos ataque total com arma de haste ::  ::  ::
Impostor ::  :: pericia:atuacao +6 competencia ; pericia:blefar +6 competencia ; pericia:disfarces +6 competencia ::  ::  ::
# lote 4
Imunidade Elevada ::  :: fortitude +5 racial | contra veneno natural, infeccao ou doenca ::  ::  ::
Incitar a Raiva ::  :: ataque +3 moral | confirmar critico, aliado com o mesmo talento a 9m ::  ::  ::
Iniciativa Aprimorada ::  :: iniciativa +4 sorte ::  ::  ::
Inimigo Predileto Aprimorado ::  :: dano +3 | contra inimigo predileto ::  ::  ::
Inserido em Todo Canto ::  :: pericias:sociais +1 competencia ::  ::  ::
Instinto Selvagem ::  :: iniciativa +2 sorte ; pericia:percepcao +1 intuicao ::  ::  ::
Instintos de Caçador ::  :: pericia:intimidar +2 racial ; pericia:sobrevivencia +1 racial ::  ::  ::
Intelecto Superior ::  :: atributo:int +2 ::  ::  ::
Intuição Pandarem ::  :: pericia:percepcao +1 racial ; pericia:sentir-motivacao +1 racial ::  ::  ::
Investida Furiosa ::  :: ataque +2 moral | investida ; dano +2 moral | investida ::  ::  ::
Julgamento Potente ::  :: ataque +1 intuicao | por julgamento ativo, corpo a corpo ; dano +1 intuicao | por julgamento ativo, corpo a corpo ::  ::  ::
Lembrar de Infiéis ::  :: ataque +2 moral | contra criatura ja enfrentada ; dano +2 moral | contra criatura ja enfrentada ::  ::  ::
Linha de Frente ::  :: ca +5 sorte | contra investida ::  ::  ::
Lições Marciais ::  :: ataque +1 competencia | sem arma ; dano +1 competencia | sem arma ::  ::  ::
Lições Ninja ::  :: pericia:atletismo +2 competencia ; pericia:acrobacia +2 competencia ; pericia:arte-da-fuga +2 competencia ; pericia:furtividade +2 competencia ::  ::  ::
Lições de Cozinha ::  :: pericia:oficios +2 moral | culinaria ::  ::  ::
Lições de Cozinha Avançadas ::  :: pericia:oficios +2 moral | culinaria ::  ::  ::
Lutador Marinho ::  :: ataque +3 racial | dentro dagua ou agua na cintura ::  ::  ::
Lutar em Dupla ::  :: ataque +1 | aliado de mesmo tamanho a 1,5m ::  ::  ::
Lutar em Trio ::  :: ataque +2 | dois aliados de mesmo tamanho a 1,5m ; dano +1 | dois aliados de mesmo tamanho a 1,5m ::  ::  ::
Líder Abençoado ::  :: iniciativa +1 moral ::  ::  ::
Lógica Labiríntica ::  :: pericia:sobrevivencia +2 racial ::  ::  ::
Magia Penetrante ::  :: penetracao-rm +2 inerente ::  ::  ::
Magia Penetrante Maior ::  :: penetracao-rm +2 inerente ::  ::  ::
Magias em Combate ::  :: pericia:concentracao +4 competencia | conjurar na defensiva ::  ::  ::
Manipulador de Lâminas ::  :: dano +1 | arma corpo a corpo cortante ::  ::  ::
Melhorar Idiomas ::  :: pericia:linguistica +1 inerente ::  ::  ::
Memória da Criação ::  :: pericias:conhecimento +1 inerente ::  ::  ::
Memória do Rio Antigo ::  :: pericia:conhecimento-historia +2 competencia ; pericia:navegacao +2 competencia ::  ::  ::
Mente Alinhada ::  :: vontade +2 inerente ; pericia:investigacao +2 inerente ::  ::  ::
Mente Escorregadia ::  :: vontade +4 competencia ::  ::  ::
Mente Tranquila ::  :: vontade +2 moral ; pericia:concentracao +2 moral ::  ::  ::
Mente Vedalkeana ::  :: vontade +1 racial ::  ::  ::
Mentir como um Demônio ::  :: pericia:blefar +2 competencia ; pericia:usar-instrumentos-magicos +4 competencia ::  ::  ::
Mestre Artesão ::  :: pericia:oficios +5 inerente ; pericia:operar-mecanismos +1 inerente ::  ::  ::
Mestre da Escuridão ::  :: ataque +2 circunstancia | escuridao total ::  ::  ::
Mobilidade ::  :: ca +4 sorte | contra ataques de oportunidade ::  ::  ::
Pedra do Ímpeto ::  :: ataque-extra +1 ::  ::  ::
Terceiro Olho da Penetração ::  :: penetracao-rm +5 sorte ::  ::  ::
# lote 5
Alma para Druidismo ::  :: nc +1 | magia de druida ::  ::  ::
Alma para Magia ::  :: nc +1 | magia de mago ::  ::  ::
Alma para a Vida ::  :: nc +1 | magia de sacerdote, clerigo ou paladino ::  ::  ::
Alma Musical ::  :: pericia:atuacao +2 sorte ; pericia:atuacao vantagem ::  ::  ::
Amigo dos Mortos ::  :: ataque +1 profano | morto-vivo a 6m ::  ::  ::
Atraente ::  :: pericia:manipulacao +2 inerente ::  ::  ::
Bravura Incondicional ::  :: vontade +5 moral | contra medo ::  ::  ::
Corpo Avino ::  :: pericia:percepcao +2 racial | envolvendo visao ::  ::  ::
Cura Restrita ::  :: ataque +1 ::  ::  ::
Cascos Mágicos ::  :: dano +1 | ataque com cascos ::  ::  ::
Mandíbulas Esmagadoras ::  :: dano +4 | ataque de mordida ::  ::  ::
# lote 6
Dedo do Demônio ::  :: ataque +2 competencia | rajada mistica ; dano +1 | rajada mistica ::  ::  ::
Defesa Coordenada ::  :: resistencia +1 moral | aliado com o mesmo talento a 1,5m ::  ::  ::
Defesa Predileta ::  :: resistencia +2 competencia | contra inimigo predileto ::  ::  ::
Defesa com Haste ::  :: ca +1 sorte | arma de haste ::  ::  ::
Derrubar da Sela ::  :: ataque +3 sorte | corpo a corpo contra montado ::  ::  ::
Dilacerar com Duas Armas ::  :: dano +1 | arma de corte ::  ::  ::
Discernir Mentiras ::  :: pericia:sentir-motivacao +6 intuicao ::  ::  ::
Discurso Convincente ::  :: pericia:blefar +3 moral ; pericia:diplomacia +3 moral ::  ::  ::
Dom da Premonição ::  :: nc +1 | escola:adivinhacao ::  ::  ::
Eclesiástico ::  :: pericia:conhecimento-religiao +3 competencia ; vontade +1 sagrado ::  ::  ::
Ecolocalização ::  :: pericia:percepcao +6 racial | envolvendo audicao ::  ::  ::
Elusivo ::  :: ca +5 sorte ::  ::  ::
Encontrar Armadilhas ::  :: pericia:investigacao +4 inerente | procurando armadilhas ::  ::  ::
Equilibrista de Poleiro ::  :: reflexo +2 sorte | fixado pelas patas ::  ::  ::
Equilíbrio Espiritual ::  :: resistencia +3 sorte ::  ::  ::
Erudito da Natureza ::  :: pericia:conhecimento-natureza +3 inerente ; pericia:conhecimento-herborismo +3 inerente ; pericia:sobrevivencia +3 inerente ::  ::  ::
Escalador de Navios ::  :: pericia:atletismo +1 sorte ; pericia:atletismo +3 sorte | ao escalar (total +4) ::  ::  ::
# lote 7
Fé na Receita ::  :: vontade +1 divino | sob efeito de petisco ou coccao ::  ::  ::
Instruído ::  :: pericias:conhecimento +4 competencia | um conhecimento escolhido ::  ::  ::
Intuição Iluminada ::  :: ca +1 sorte ; vontade +1 intuicao | flanqueado ::  ::  ::
Investida Inconsequente ::  :: ataque +2 | investida (alem do +2 da manobra) ; ca -2 | investida ::  ::  ::
Montaria Esmagadora ::  :: dano +3 | investida montado ::  ::  ::
Mobilidade Montada ::  :: ca +1 sorte | montado, armadura leve, media ou nenhuma ::  ::  ::
Mobilidade Selvagem ::  :: deslocamento +3 | forma selvagem ; ca +4 sorte | contra ataques de oportunidade em forma selvagem ::  ::  ::
Movimento Excepcional ::  :: deslocamento +3 ::  ::  ::
Movimentos Ágeis ::  :: deslocamento +1,5 ::  ::  ::
Músculos de Thrall ::  :: deslocamento +1,5 ; ca +1 sorte ::  ::  ::
Modelagem de Retaliação ::  :: dano +1 | arma criada por Modelar Arma ::  ::  ::
Nascido dos Três Trovões ::  :: dano-magia +4 | descritor:eletricidade ::  ::  ::
Nascido entre Humanos ::  :: pericia:conhecimento-historia +2 inerente ; pericia:diplomacia +1 inerente ::  ::  ::
Nascido na Floresta ::  :: pericia:conhecimento-natureza +1 inerente ; pericia:conhecimento-herborismo +1 inerente ; pericia:adestrar-animais +1 inerente ; pericia:sobrevivencia +1 inerente ; pericia:percepcao +1 inerente ::  ::  ::
Nascido nas Alturas ::  :: pericia:atletismo +3 racial ::  ::  ::
Manuseador de Estilos Táticos ::  :: dano +1 | arma corpo a corpo cortante ::  ::  ::
Mente Analítica ::  :: pericia:conhecimento-ciencias +2 racial ::  ::  ::
# lote 8
Olhos de Coruja ::  :: ataque +1 sorte | ataque a distancia sem fonte de luz ::  ::  ::
Oportunista Atento ::  :: ataque +4 intuicao | ataque de oportunidade corpo a corpo ::  ::  ::
Oportunistas Emparelhados ::  :: ataque +4 circunstancia | ataque de oportunidade, aliado com o mesmo talento a 3m ::  ::  ::
Ossos Deslocáveis ::  :: reflexo +1 inerente ; ca +2 sorte | contra ataques de oportunidade ::  ::  ::
Olhar Austero ::  :: pericia:intimidar +2 competencia ; pericia:sentir-motivacao +2 competencia ::  ::  ::
Palma da Mão Aberta ::  :: dano +4 | ataque desarmado (energia) ::  ::  ::
Pancada com Escudo ::  :: ataque +4 moral | encontrao com escudo ::  ::  ::
Parede de Escudos ::  :: ca +2 sorte | aliado com o mesmo talento a 1,5m, ambos com escudo ::  ::  ::
Parentesco Dracônico ::  :: ca +1 armadura-natural ; fortitude +1 racial ; resistencia +2 moral | contra sono, paralisia e atordoamento ::  ::  ::
Passar por Elfo ::  :: pericia:disfarces +10 moral | para se passar por elfo ::  ::  ::
Passar por Humano ::  :: pericia:disfarces +10 moral | para se passar por humano ::  ::  ::
Passo Ninja ::  :: deslocamento +1,5 ; pericia:furtividade +1 sorte ::  ::  ::
Passo Ninja Aprimorado ::  :: deslocamento +3 ; pericia:furtividade +2 sorte ::  ::  ::
Passos Kor ::  :: deslocamento +1,5 ::  ::  ::
Passos Silenciosos ::  :: pericia:furtividade +2 racial ; pericia:acrobacia +2 racial ; pericia:furtividade vantagem | com armadura leve ou nenhuma ; pericia:acrobacia vantagem | com armadura leve ou nenhuma ::  ::  ::
Pegar Desprevenido ::  :: ataque +2 sorte | ataque de oportunidade ::  ::  ::
Pele Preciosa ::  :: ca +4 armadura-natural ::  ::  ::
Pequeninos além do normal ::  :: ca +4 sorte ::  ::  ::
Percepção Animal ::  :: pericia:percepcao +1 racial ; pericia:sobrevivencia +1 racial ; pericia:atletismo +2 racial ::  ::  ::
Performance Sagrada ::  :: vontade +2 intuicao | 9 ou mais performances ::  ::  ::
Perito com Armas Corpo a Corpo ::  :: ataque +1 sorte | arma corpo a corpo ::  ::  ::
Perito com Armas à Distância ::  :: ataque +1 sorte | arma a distancia ::  ::  ::
Perito em Dragões ::  :: resistencia +6 competencia | contra presenca aterradora de dragao ::  ::  ::
Persistente no Trabalho ::  :: pericia:oficios +2 racial ; pericia:profissao +2 racial ::  ::  ::
Pontaria Sombria ::  :: ataque +2 racial | ataque a distancia em escuridao plena ::  ::  ::
Posições de Resistência ::  :: resistencia +1 moral | mantendo Posicao de Protecao ::  ::  ::
Precisão Élfica ::  :: ataque +1 racial | com arco ::  ::  ::
Pés Grandes ::  :: deslocamento +1,5 ; pericia:atletismo +1 competencia ::  ::  ::
Pés Terrestres ::  :: resistencia-dano eletrico 10 ; resistencia-dano frio 5 ::  :: Só enquanto em contato com o solo. ::
Rancor Milenar ::  :: ataque +4 racial | contra gigante ou orc ::  ::  ::
Rato Sujo ::  :: ataque +1 sorte | flanqueando ::  ::  ::
Reconhecimento Arcano ::  :: pericia:artes-magicas +3 inerente ; pericia:conhecimento-arcano +3 inerente ::  ::  ::
Recuperação Veloz ::  :: cura-recebida +2 ::  ::  ::
Reflexo Elusivo ::  :: reflexo +1 sorte ; ca +1 sorte ::  ::  ::
Resiliência Anã ::  :: fortitude +2 racial | contra veneno nao magico ::  ::  ::
Resistir a Tentação da Natureza ::  :: vontade +4 inerente | contra efeitos de criaturas da natureza ::  ::  ::
Resistência Celeste ::  :: resistencia-dano acido 4 ; resistencia-dano eletrico 4 ::  ::  ::
Resistência Dracônica ::  :: resistencia-dano fogo 4 ; resistencia-dano frio 4 ; resistencia-dano eletrico 4 ; resistencia-dano acido 4 ::  ::  ::
Resistência do Oceano ::  :: resistencia-dano frio 10 ; resistencia-dano fogo 10 ; resistencia-dano acido 5 ::  ::  ::
Perito em Armaduras ::  :: ca +1 armadura ::  ::  ::
Perito em Armaduras Maior ::  :: ca +1 armadura ::  ::  ::
# lote 9
Senso Comum, Bruxo ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Clérigo ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Druida ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Feiticeiro ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Geomante ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Guardião ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Invocador ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Lâmina Maldita ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Mago ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Magus ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Mediador ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Místico ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Natiespírito ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Professor ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Ritualista ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Sacerdote ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Senso Comum, Xamã ::  :: vontade +2 moral | outro da mesma classe a 6m ::  ::  ::
Rituais da Resistência ::  :: resistencia +2 profano | durante Ritual Sombrio ::  ::  ::
Revidar ::  :: ataque +2 competencia | usando contra-atacar ::  ::  ::
Sangue Forte ::  :: ca +2 armadura-natural ; fortitude +2 inerente ::  ::  ::
Sangue Ofídico ::  :: resistencia +5 racial | contra petrificação ; fortitude +5 racial | contra venenos de origem não mágica ::  ::  ::
Sangue Potente de Troll ::  :: fortitude +1 inerente ::  ::  ::
Sangue Real ::  :: pericia:conhecimento-nobreza +4 inerente ; pericia:conhecimento-historia +4 inerente ; pericia:diplomacia +4 inerente ::  ::  ::
Sangue Troll Peçonhento ::  :: resistencia-dano acido 4 ::  ::  ::
Sangue Élfico ::  :: pericia:percepcao +1 racial ::  ::  ::
Saudável ::  :: fortitude +1 inerente ; pv-max +2 ::  ::  ::
Senso Tribal ::  :: iniciativa +6 moral | outro da mesma raca a 6m ::  ::  ::
Sentido Elefante ::  :: pericia:percepcao +2 racial | envolvendo audicao ::  ::  ::
Sentido da Natureza ::  :: pericia:adestrar-animais +2 competencia ; pericia:conhecimento-natureza +2 competencia ; pericia:sobrevivencia +2 competencia ::  ::  ::
Sentidos de Raposa ::  :: pericia:percepcao +2 racial | envolvendo audicao ou olfato ::  ::  ::
Sinceridade da Alma ::  :: pericia:sentir-motivacao +5 inerente ; pericia:blefar -2 inerente ::  ::  ::
Sociável ::  :: pericia:diplomacia +3 racial ; pericia:obter-informacao +1 racial ::  ::  ::
Tiro Longo ::  :: ataque +4 intuicao | alem da margem de alcance ::  ::  ::
Tiro à Queima-roupa ::  :: ataque +1 sorte | arma a distancia em 9m ; dano +1 sorte | arma a distancia em 9m ::  ::  ::
Tiros Devastadores ::  :: dano +5 | ataque com pistola ::  ::  ::
Tocado pelos Planos ::  :: pericia:conhecimento-planos +4 inerente ::  ::  ::
Trabalhador Nato ::  :: pericia:profissao +2 inerente ::  ::  ::
Treinado Pela Igreja ::  :: pericia:conhecimento-religiao +2 sagrado ; ataque +1 competencia ; dano +1 competencia ::  ::  ::
Treinado em Idiomas ::  :: pericia:linguistica +3 competencia ::  ::  ::
Treinado em Porões ::  :: pericia:furtividade +1 moral ::  ::  ::
Treinado no Oriente ::  :: ataque +1 competencia | arma exotica ::  ::  ::
Treinado por Humanos ::  :: pericia:conhecimento-historia +1 inerente ::  ::  ::
Treinamento de Cavaleiro ::  :: pericia:cavalgar +2 moral ; pericia:conhecimento-nobreza +1 inerente ::  ::  ::
Trespassar Maior ::  :: ataque +6 moral | ataque adicional de Trespassar ; dano +6 moral | ataque adicional de Trespassar ::  ::  ::
Táticas de Sobrevivência ::  :: pericia:sobrevivencia +2 competencia ; pericia:conhecimento-natureza +2 competencia ::  ::  ::
Veios de Diamante ::  :: ca +1 armadura-natural ::  ::  ::
Velocidade do Guepardo ::  :: deslocamento +6 | forma selvagem ::  ::  ::
Veloz ::  :: deslocamento +1,5 ; ca +1 sorte ; reflexo +1 sorte ::  ::  ::
Vigor Incomum ::  :: fortitude +2 inerente ; pv-max +4 ::  ::  ::
Virtudes Florestais ::  :: pericia:percepcao +1 racial | em ambiente florestal ; pericia:sobrevivencia +1 racial | em ambiente florestal ::  ::  ::
Visão Dracônica ::  :: pericia:percepcao +1 racial | envolvendo visao ::  ::  ::
Vitalidade ::  :: pv-max +3 ::  ::  ::
Vitalidade Aprimorada ::  :: pv-max +6 ::  ::  ::
Vitalidade Maior ::  :: pv-max +12 ::  ::  ::
Voz da Experiência ::  :: pericias:conhecimento +4 racial | um conhecimento escolhido ::  ::  ::
Ânimo no Desafio ::  :: ataque +1 moral | usando Desafio ::  ::  ::
Ânimo no Desafio Montado ::  :: ataque +1 sorte | Desafio montado ::  ::  ::
Ímpeto na Batalha ::  :: iniciativa +3 circunstancia | aliado com o mesmo talento a 6m ::  ::  ::
# lote 10
Alerta ::  :: iniciativa +2 intuicao ; pericia:percepcao +2 intuicao ::  ::  ::
Ameaça Fantasma ::  :: dano +1d6 | corpo a corpo em rodada surpresa ::  ::  ::
Apunhalar pelas Costas ::  :: dano +1d4 | corpo a corpo flanqueando ::  ::  ::
Armadura Modelada Maior ::  :: ca +2 deflexao ::  ::  ::
Assalto Rápido ::  :: dano +1d6 | corpo a corpo ate a segunda rodada ::  ::  ::
Baixa Visão ::  :: pericia:percepcao -2 racial | envolvendo visao ::  ::  ::
Aprimorar Resistência Celeste ::  :: resistencia-dano acido 6 ; resistencia-dano eletrico 6 ::  ::  ::
# lote 11
Chifres Surpreendentes ::  :: dano +1d4 | ataque com chifres ::  ::  ::
Curar Repetidamente ::  :: cura-recebida +3d4 ::  ::  ::
Duelista dos Sete Mares ::  :: dano +1d4 | em duelo ::  ::  ::
Dádiva Maior ::  :: resistencia-dano necrotico 7 ; resistencia-dano radiante 7 ::  ::  ::
Escolhido da Bondade ::  :: cura +1 | descritor:cura ::  ::  ::
Espadas Assassinas ::  :: dano +1d4 | ataque total com uma espada em cada mao ::  ::  ::
# lote 12
Estamina Elevada ::  :: estamina-max +3 ::  ::  ::
Estraçalhar Presa ::  :: dano +1d4 | ataque total com arma natural ::  ::  ::
Frio Mortal ::  :: dano-magia +1d6 | descritor:frio ::  ::  ::
Garras Potentes Maior ::  :: dano +1d4 | ataque com garra ::  ::  ::
Herança Venenosa ::  :: resistencia-dano acido 5 ::  ::  ::
Investida Implacável ::  :: dano +2d6 | investida ::  ::  ::
Golpe Preciso e Tático ::  :: dano +1d4 | aliado com o mesmo talento a 1,5m ::  ::  ::
Invocações Poderosas ::  :: dano +3d12 | invocacao do invocador que causa dano ::  ::  ::
# lote 13
Machados Assassinos ::  :: dano +1d4 | ataque total com um machado em cada mao ::  ::  ::
Manter a Consciência ::  :: fortitude +2 moral | contra paralisia ou atordoamento ::  ::  ::
Mente Zen ::  :: vontade +1 racial | contra medo ::  ::  ::
Nato para a Magia de Guerra ::  :: dano-magia +1d8 | escola:evocacao ::  ::  ::
Olfato Fudido ::  :: pericia:percepcao -1 | envolvendo olfato ::  ::  ::
Paladar Fudido ::  :: pericia:percepcao -1 | envolvendo paladar ::  ::  ::
Passos Pesados ::  :: ataque +1 ; deslocamento -1,5 ::  ::  ::
Pele Antitoxina ::  :: fortitude +3 racial | contra veneno ::  ::  ::
Pensamentos Secretos ::  :: resistencia +6 inerente | contra magia de adivinhacao ::  ::  ::
# lote 14
Punhos de Ferro ::  :: dano +1d4 | ataque desarmado ::  ::  ::
Raciocínio Metódico ::  :: vontade +2 racial | contra compulsões mentais ::  ::  ::
Reconhecer Impostor ::  :: pericia:sentir-motivacao +5 inerente ::  ::  ::
Resistência Infernal ::  :: resistencia-dano fogo 9 ; vontade +3 racial | contra medo ::  ::  ::
Resistência Infernal Aprimorada ::  :: resistencia-dano fogo 13 ::  ::  ::
Resistência Sonífera ::  :: vontade +4 racial | contra sono ::  ::  ::
Resistência do Oceano Aprimorada ::  :: resistencia-dano frio 14 ; resistencia-dano fogo 14 ; resistencia-dano acido 5 ::  ::  ::
Resistência Anã ::  :: rd 2 ::  ::  ::
Pés Terrestres Aprimorado ::  :: resistencia-dano eletrico 14 ; resistencia-dano frio 9 ::  :: Só em contato com o solo. ::
Rufar os Tambores ::  :: dano +1d4 | cancao da guerra ::  ::  ::
Sangue de Gnomo ::  :: cd +2 | escola:ilusao ::  ::  ::
Sanguinário ::  :: dano +4 | ataque brutal ::  ::  ::
Sentir Presença ::  :: iniciativa +4 ; pericia:percepcao +4 intuicao | quando criatura a espreita ou observando as escondidas ::  ::  ::
Trabalhar em Equipe ::  :: ataque +2 | flanqueando (total +4) ::  ::  ::
Tolerância ::  :: resistencia +2 competencia | contra exaustao ::  ::  ::
Vitalidade Furiosa ::  :: pv-max +12 | em furia ::  ::  ::
Voz Dolorosa ::  :: dano +3 | habilidade dissonancia ::  ::  ::
# ==== tbl-m1.txt
# munição, coberturas e consumíveis diversos
Flecha ácida ::  ::  :: {"arm":{"rules":"dano +1 acido","ammo":true},"note":"Munição: +1 de dano por acido; vale RD/acido. Gasta 1 por ataque."}
Flecha elétrica ::  ::  :: {"arm":{"rules":"dano +1 eletrico","ammo":true},"note":"Munição: +1 de dano por eletrico; vale RD/eletrico. Gasta 1 por ataque."}
Flecha energética ::  ::  :: {"arm":{"rules":"dano +1 energia","ammo":true},"note":"Munição: +1 de dano por energia; vale RD/energia. Gasta 1 por ataque."}
Flecha fogo ::  ::  :: {"arm":{"rules":"dano +1 fogo","ammo":true},"note":"Munição: +1 de dano por fogo; vale RD/fogo. Gasta 1 por ataque."}
Flecha necrótica ::  ::  :: {"arm":{"rules":"dano +1 necrotico","ammo":true},"note":"Munição: +1 de dano por necrotico; vale RD/necrotico. Gasta 1 por ataque."}
Flecha radiante ::  ::  :: {"arm":{"rules":"dano +1 radiante","ammo":true},"note":"Munição: +1 de dano por radiante; vale RD/radiante. Gasta 1 por ataque."}
Flecha sônica ::  ::  :: {"arm":{"rules":"dano +1 sonico","ammo":true},"note":"Munição: +1 de dano por sonico; vale RD/sonico. Gasta 1 por ataque."}
Flecha gelo ::  ::  :: {"arm":{"rules":"dano +1 frio","ammo":true},"note":"Munição: +1 de dano por frio; vale RD/frio. Gasta 1 por ataque."}
Flecha de prata ::  ::  :: {"arm":{"rules":"dano +3 alvo=vampiro ; dano +3 alvo=fada ; dano +3 alvo=lobisomem","ammo":true},"note":"Munição: +3 de dano contra vampiros, fadas e lobisomens; vale RD/prata. Gasta 1 por ataque."}
Flecha de adamante ::  ::  :: {"arm":{"rules":"dano +3 alvo=constructo","ammo":true},"note":"Munição: +3 de dano contra constructos; vale RD/adamante. Gasta 1 por ataque."}
Bala ácida ::  ::  :: {"arm":{"rules":"dano +1 acido","ammo":true},"note":"Munição: +1 de dano por acido; vale RD/acido. Gasta 1 por ataque."}
Bala elétrica ::  ::  :: {"arm":{"rules":"dano +1 eletrico","ammo":true},"note":"Munição: +1 de dano por eletrico; vale RD/eletrico. Gasta 1 por ataque."}
Bala energética ::  ::  :: {"arm":{"rules":"dano +1 energia","ammo":true},"note":"Munição: +1 de dano por energia; vale RD/energia. Gasta 1 por ataque."}
Bala fogo ::  ::  :: {"arm":{"rules":"dano +1 fogo","ammo":true},"note":"Munição: +1 de dano por fogo; vale RD/fogo. Gasta 1 por ataque."}
Bala necrótica ::  ::  :: {"arm":{"rules":"dano +1 necrotico","ammo":true},"note":"Munição: +1 de dano por necrotico; vale RD/necrotico. Gasta 1 por ataque."}
Bala radiante ::  ::  :: {"arm":{"rules":"dano +1 radiante","ammo":true},"note":"Munição: +1 de dano por radiante; vale RD/radiante. Gasta 1 por ataque."}
Bala sônica ::  ::  :: {"arm":{"rules":"dano +1 sonico","ammo":true},"note":"Munição: +1 de dano por sonico; vale RD/sonico. Gasta 1 por ataque."}
Bala gelo ::  ::  :: {"arm":{"rules":"dano +1 frio","ammo":true},"note":"Munição: +1 de dano por frio; vale RD/frio. Gasta 1 por ataque."}
Bala de prata ::  ::  :: {"arm":{"rules":"dano +3 alvo=vampiro ; dano +3 alvo=fada ; dano +3 alvo=lobisomem","ammo":true},"note":"Munição: +3 de dano contra vampiros, fadas e lobisomens; vale RD/prata. Gasta 1 por ataque."}
Bala de adamante ::  ::  :: {"arm":{"rules":"dano +3 alvo=constructo","ammo":true},"note":"Munição: +3 de dano contra constructos; vale RD/adamante. Gasta 1 por ataque."}
Bala potente ::  ::  :: {"arm":{"rules":"dano +1","ammo":true}}
Flecha navalha ::  ::  :: {"arm":{"rules":"dano +1","ammo":true}}
Flecha atordoante ::  ::  :: {"note":"Criatura Grande ou menor que sofrer dano: Fortitude CD 16 ou fica atordoada até o fim do próximo turno dela."}
Bala atordoante ::  ::  :: {"note":"Criatura Grande ou menor que sofrer dano: Fortitude CD 16 ou fica atordoada até o fim do próximo turno dela."}
Flecha boleada ::  ::  :: {"note":"O dano passa a ser concussivo em vez de perfurante."}
Bala boleada ::  ::  :: {"note":"O dano passa a ser concussivo em vez de perfurante."}
Flecha desconcertante ::  ::  :: {"note":"Alvo atingido que mantém concentração faz o teste de concentração com a penalidade do item (veja o item)."}
Bala desconcertante ::  ::  :: {"note":"Alvo atingido que mantém concentração faz o teste de concentração com a penalidade do item (veja o item)."}
Flecha estilhaçante ::  ::  :: {"note":"Explode em área ao acertar (dano perfurante e sangramento; veja o item)."}
Bala estilhaçante ::  ::  :: {"note":"Explode em área ao acertar (dano perfurante e sangramento; veja o item)."}
Flecha mata-magia ::  ::  :: {"arm":{"rules":"dados 2d6 alvo=conjurador","ammo":true},"note":"Contra quem conjura ou usa habilidades mágicas (marque a tag «conjurador» na ficha do alvo): +2d6 de dano; some o modificador de Inteligência à mão. Gasta 1 por ataque."}
Bala mata-magia ::  ::  :: {"arm":{"rules":"dados 2d6 alvo=conjurador","ammo":true},"note":"Contra quem conjura ou usa habilidades mágicas (marque a tag «conjurador» na ficha do alvo): +2d6 de dano; some o modificador de Inteligência à mão. Gasta 1 por ataque."}
Flecha nega-vida ::  ::  :: {"note":"Fortitude CD 14 ou a criatura não recupera PV por 3 turnos."}
Bala nega-vida ::  ::  :: {"note":"Fortitude CD 14 ou a criatura não recupera PV por 3 turnos."}
Flecha prego ::  ::  :: {"note":"Contra criatura agarrando: -4 nas próximas 3 tentativas do teste (veja o item)."}
Bala prego ::  ::  :: {"note":"Contra criatura agarrando: -4 nas próximas 3 tentativas do teste (veja o item)."}
Bala pegajosa ::  ::  :: {"note":"Alvo Grande ou menor e quadrados a 1,5 m: teste ou fica preso (veja o item)."}
Bala ricochete ::  ::  :: {"note":"Após o alvo principal, metade do dano em até 2 alvos a 9 m (aplique à mão)."}
Bala rompe-chão ::  ::  :: {"note":"Alvo e quadrados a 1,5 m viram terreno difícil por 5 rodadas."}
Bala de clarão ::  ::  :: {"note":"Domo de luz de 6 m: 90% de chance de cegar quem estiver dentro, por 3 rodadas."}
Bala de fumaça ::  ::  :: {"note":"Cortina de fumaça negra na área (veja o item)."}
Bala antitoxina ::  ::  :: {"note":"Aliado atingido: +2 alquímico contra doenças e venenos não mágicos por 1 minuto."}
Bala crítica ::  ::  :: {"arm":{"rules":"dados 2d8 critico","ammo":true},"note":"Se o dano for brutal ou crítico: +2d8. Gasta 1 por ataque."}
Flecha corda ::  ::  :: {"note":"Alvo Médio ou menor: agarrado pelos fios (veja o item)."}
Flecha fumaça ::  ::  :: {"note":"Cortina de fumaça na área (veja o item)."}
Flecha serrilhada ::  ::  :: {"arm":{"rules":"dados 2d4 critico","ammo":true},"note":"Se o dano for brutal ou crítico: +2d4; some o modificador de Destreza (máx. +5) à mão. Gasta 1 por ataque."}
Recobrir com Ácido ::  ::  :: {"arm":{"rules":"dados 1d6 acido","seconds":60},"note":"Arma corpo a corpo: +1d6 de ácido por 1 minuto."}
Recobrir com Fósforo ::  ::  :: {"arm":{"rules":"dados 1d6 fogo","seconds":60},"note":"Arma corpo a corpo: +1d6 de fogo por 1 minuto."}
Recobrir com Nitrogênio ::  ::  :: {"arm":{"rules":"dados 1d6 frio","seconds":60},"note":"Arma corpo a corpo: +1d6 de frio por 1 minuto."}
Recobrir com Sódio ::  ::  :: {"arm":{"rules":"dados 1d6 eletrico","seconds":60},"note":"Arma corpo a corpo: +1d6 de eletricidade por 1 minuto."}
Recobrir com Água benta ::  ::  :: {"arm":{"rules":"dados 1d6 radiante","seconds":60},"note":"Arma corpo a corpo: +1d6 de radiante por 1 minuto."}
Recobrir com Adamante ::  ::  :: {"arm":{"rules":"dano +2 alvo=constructo","seconds":60},"note":"Arma corpo a corpo vira de adamante e dá +2 de dano alquímico contra constructos por 1 minuto."}
Recobrir com Prata ::  ::  :: {"arm":{"rules":"ataque +1","seconds":60},"note":"Arma revestida: +1 alquímico no ataque e propriedade prata por 1 minuto."}
Recobrir com Zinco ::  ::  :: {"arm":{"rules":"dano +1","seconds":60},"note":"Arma à distância: +1 alquímico de dano por 1 minuto."}
Recobrir com Níquel ::  ::  :: {"arm":{"rules":"dados 3d8 critico","seconds":60},"note":"Arma corpo a corpo: +3d8 de dano em ataque crítico por 1 minuto."}
Prata Líquida ::  ::  :: {"note":"Arma de lâmina ganha a propriedade prata por até 7 ataques que acertem ou 1 minuto (conte à mão)."}
Água Benta ::  ::  :: {"dmg":"2d4 radiante","note":"Arremesso (ataque à distância, 4,5 m ou mais): só causa dano contra corruptores e mortos-vivos não incorpóreos. Também pode abençoar arma ou dar bônus de Vontade (veja o item)."}
Bálsamo de Cura ::  ::  :: {"fx":{"lines":"cura-recebida +2","seconds":3600},"note":"Por 1 hora, cura não mágica recebida soma +2."}
Óleo de Vistalonga ::  ::  :: {"fx":{"lines":"pericia:investigacao +1 alquimico","seconds":3600}}
Óleo de Dureza ::  ::  :: {"note":"Item de metal Médio ou menor: +5 de dureza e +6 PV por 3 horas (aplique ao item à mão)."}
Óleo Inflamável ::  ::  :: {"note":"Arremesso contra criatura (4,5 m ou mais): coberta de óleo por 3 rodadas; dano de fogo contra ela aumenta (veja o item). Também acende uma lanterna."}
Pedra Trovão ::  ::  :: {"note":"Arremessada a 6 m ou mais: criaturas a 3 m fazem Fortitude CD 14 ou ficam surdas por 1 minuto."}
Pelota Luminosa ::  ::  :: {"note":"Arremessada a 6 m ou mais: criaturas a 3 m fazem Fortitude CD 14 ou ficam cegas até o fim dos próximos turnos."}
Bastão Solar ::  ::  :: {"note":"Arremessado a até 9 m: luz plena em 10,5 m e penumbra em 18 m por 6 horas."}
Bastão de Fumaça ::  ::  :: {"note":"Arremessado a até 4,5 m: fumaça espessa e escura (veja o item)."}
# ==== tbl-mat.txt
# Materiais especiais (ADR-070): aplicados pelo campo Material da arma/armadura/escudo
Adamante (armas) ::  ::  ::  ::  :: dano +3 alvo=constructo
Amolada (armas) ::  ::  ::  ::  :: dano +5 critico
Aço Celeste (armas) ::  ::  ::  :: Sempre acerta criaturas incorporeas (a mao).
Aço Imperial (armas) ::  ::  ::  ::  :: confirma +7
Aço Rubi (armas) ::  ::  ::  ::  :: dano +6 alvo=rd
Aço Rúnico (armas) ::  ::  ::  ::  :: ataque +1 alvo=resistencia-elemental ; dano +1 alvo=resistencia-elemental
Ferro Enrijecido (armas) ::  ::  ::  ::  :: dano +3 eletrico
Ferro Estelar (armas) ::  ::  ::  ::  :: dano +3 radiante
Ferro Frio (armas) ::  ::  ::  ::  :: dano +3 frio
Ferro Infernal (armas) ::  ::  ::  ::  :: dano +3 fogo
Minério Corrompido (armas) ::  ::  ::  ::  :: dano +3 necrotico
Mithril (armas) ::  ::  ::  :: Pesa metade (a mao).
Obra-prima (armas) ::  ::  ::  ::  :: ataque +1
Obsidiana (armas) ::  ::  ::  ::  :: dano +1 acao=attack arma=perfurante
Pirita Dupla (armas) ::  ::  ::  ::  :: ataque +2 alvo=flanqueado ; dano +2 alvo=flanqueado
Prata (armas) ::  ::  ::  ::  :: dano +3 alvo=vampiro ; dano +3 alvo=fada ; dano +3 alvo=lobisomem
Quartzo de Pressão (armas) ::  ::  ::  ::  :: dano +5 alvo=paralisado ; dano +5 alvo=atordoado
Rocha Bruta (armas) ::  ::  ::  ::  :: dano +4 brutal
Rocha Magnética (armas) ::  ::  ::  :: Desarmar +5 (sorte): a mao.
Sílex Descomunal (armas) ::  ::  ::  :: Primeiro ataque corpo a corpo da rodada +7 de dano (a mao).
Ferro Enrijecido (armaduras e escudos) ::  :: resistencia-dano eletrico 5 ::  ::  ::
Ferro Estelar (armaduras e escudos) ::  :: resistencia-dano necrotico 5 ::  ::  ::
Ferro Frio (armaduras e escudos) ::  :: resistencia-dano frio 5 ::  ::  ::
Ferro Infernal (armaduras e escudos) ::  :: resistencia-dano fogo 5 ::  ::  ::
Mica Cinzenta (armaduras e escudos) ::  :: reflexo +1 sorte ; reflexo +3 sorte | explosao ::  ::  ::
Minério Selado (armaduras e escudos) ::  :: fortitude +1 sorte ::  ::  ::
Minério Espiritual (armaduras e escudos) ::  :: pericia:concentracao +3 divino ::  ::  ::
Minério de Aço Reforçado (armaduras e escudos) ::  :: ca +4 armadura ::  ::  ::
Sandálias de Chuva ::  :: resistencia-dano frio 5 ; deslocamento +3 | chuva ::  :: Vale sob chuva direta.
Terceiro Olho Nunca Cai ::  :: pericia:acrobacia +2 moral | evitar-queda ::  ::
# ==== tbl-p1.txt
Aprimoramento Químico Elemental ::  :: dano +4 | bombas do elemento escolhido (fogo, acido, eletrico ou sonico)
Besta Alta, Broquel Baixo ::  :: dano +1 | besta leve com broquel na outra mao
Cauda de Primata Maior ::  :: reflexo vantagem | dano em area
Especialista em Agilidade Maior ::  :: dano +1 | corpo a corpo, carga leve, Destreza natural 17 a 19 ; dano +2 | corpo a corpo, carga leve, Destreza natural 20 ou mais
Frenesi com Arma Grande ::  ::  :: {"fx":{"lines":"ataque +3 racial | armas grandes\ndano +3 racial | armas grandes","seconds":null,"rounds":"mod:for"},"note":"Ative depois de causar 11 ou mais de dano em um ataque corpo a corpo com arma grande. Os bônus não se somam entre usos."} ::
Mestre Caprino ::  :: pericia:atletismo +1 racial ; ataque +2 racial | investida com os chifres ; dano +2 racial | investida com os chifres
Melhorar a Fé ::  ::  :: {"fx":{"lines":"cura +4","seconds":60},"note":"Sacrifica uma tentativa de Destruição. Não vale para magias já ativas."} ::
# ==== tbl-p10.txt
Cravar Lança ::  ::  :: {"fx":{"lines":"dano +2d6 | contra a criatura com a lanca cravada, a 3 m ou mais","seconds":60},"note":"Abdique de um dano do ataque total para cravar a lança. O efeito vale enquanto durar a cravada (1 min aqui; encerre à mão)."} ::
Crítico Atordoante ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Use depois de causar dano crítico (mire o alvo). Quem falhar fica atordoado até o fim do seu próximo turno."} ::
Crítico Incapacitante ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"note":"Use depois de causar dano crítico (mire o alvo). Quem falhar perde todo o deslocamento até o fim do seu próximo turno (à mão)."} ::
Crítico Lentidão ::  ::  :: {"save":{"kind":"will","cd":"20","effect":"negates"},"note":"Use depois de dano crítico corpo a corpo (mire o alvo). Quem falhar fica sob a magia Lentidão por 3 rodadas (lance-a à mão)."} ::
Falcão Treinado ::  :: bonus:falcao@dano +3
Garras Infernais ::  :: natural 1d6 cortante 20/2 ; dano +1 fogo | com as garras infernais
Impacto Estonteante ::  ::  :: {"save":{"kind":"fortitude","cd":"6+meio-nivel+mod:for","effect":"negates"},"dmg":"1d6 concussivo","note":"Só vale se o dano total superar seu valor de Força e o alvo for de tamanho igual ou menor. Quem falhar fica atordoado (à mão)."} ::
Impacto Estonteante Aprimorado ::  :: dado:impacto-estonteante +1d8 ; cdhab:impacto-estonteante +1
Impressionar Oponentes ::  ::  :: {"all":true,"fx":{"lines":"ataque -1\nresistencia -1\npericias:todas -1","seconds":null,"rounds":"6"},"note":"Use ao levar um oponente a 0 PV: mire os aliados dele a 9 m ou mais. Imunes a medo ignoram. Vale para todas as jogadas de d20."} ::
Lições de Dança ::  :: bonus:danca-do-ventre +1 ; bonus:ritmo-contagiante +1
Lutar com Cauda Amiga ::  ::  :: {"fx":{"lines":"ataque +2 | um dos ataques do ataque total","seconds":null,"rounds":"1"}} ::
Pacto Ritualístico Aprimorado ::  :: usos:pacto-ritualistico +2 ; rdmais:pacto-ritualistico +2
Ácido Resfriante ::  :: dano +1 frio | mordida de presas (+1d4 a rolar à mão)
Sentidos Quase Humanos ::  ::  :: {"note":"Perde a capacidade de ignorar pontos de exaustão; passa a sentir cheiro e gosto (à mão)."} ::
Amuleto da Vida Robusta ::  ::  :: {"temp":26,"note":"Use após um teste de Fortitude (sucesso ou não): 26 PV temporários."} ::
Amuleto da Vida Ágil ::  ::  :: {"temp":21,"note":"Use após um teste de Reflexos (sucesso ou não): 21 PV temporários."} ::
Colar da Bravura ::  ::  :: {"temp":22,"note":"Use ao falhar num teste de Vontade: 22 PV temporários por 1 hora (leal: bônus extra, à mão)."} ::
Relaxar ::  ::  :: {"note":"Após descansar 1 h: recupere PV igual ao seu modificador de Constituição (aplique à mão)."} ::
Grito de Liberdade ::  ::  :: {"all":true,"cure":["Atordoado","Paralisado","Petrificado","Dormindo"],"note":"Aliados a 12 m que ouçam (mire-os). Usos por dia = metade da graduação em Atuação (controle à mão). Remove 1 ponto de exaustão de você por grito (à mão)."} ::
Seguir a Mente do Guia ::  ::  :: {"note":"Ação rápida: use o teste de Vontade do guia no lugar do seu (guia materializado a 6 m ou mais). Usos por dia = metade do mod. de Sabedoria (à mão)."} ::
Fortaleza Ambulante ::  :: resistencia +10 moral | contra danos maciços
# ==== tbl-p2.txt
Mestre das Ilusões Faéricas ::  :: cd +1 | magias de ilusao
Patrono do Guia ::  :: resistencia vantagem | guia espiritual materializado a ate 12 m
Ressonância Elemental ::  :: dano +3 energia | arma criada por Modelar Arma, alvo com resistencia elemental
Aprimorar Sacrifício ::  :: bonus:sacrificio-do-martir@dano +1xmod-car
Conjuração Livre Aprimorada ::  :: pericia:concentracao +5 | teste de concentracao para conjurar
Pistolas Relâmpago ::  :: ataque +2 | atirando com duas pistolas
Tiro com Destreza ::  :: dano +1xmod-des | arma a distancia com Foco em Arma
Vitalidade Primal ::  :: pv-max +3
Resistência Infundida ::  :: fortitude> fortitude +2 alquimico | portando item infundido ; reflexo> reflexo +2 alquimico | portando item infundido ::  ::  ::  :: ?Qual teste de resistência? ;; Fortitude ;; Reflexo
Vigor Makuko ::  :: pv-max +1xvalor-con ::  :: Usa o valor total de Constituição (o livro diz «natural»).
# ==== tbl-p3.txt
Aljava Eficiente ::  :: dano +1 | flechas que ficaram 24 h na aljava
Botas de Pano ::  :: deslocamento +1.5
Bracelete da Superação Mágica ::  :: penetracao-rm +8 moral
Bracelete dos Amigos ::  :: ataque +1 sorte | os dois portadores a 6 m ou mais um do outro ; ca +1 sorte | os dois portadores a 6 m ou mais um do outro
Capa da Resistência Única ::  :: fortitude> fortitude +3 sorte ; reflexo> reflexo +3 sorte ; vontade> vontade +3 sorte ::  ::  ::  :: ?Qual teste de resistência? ;; Fortitude ;; Reflexo ;; Vontade
Capa do Mamute Encouraçado ::  :: rd 8 | enquanto os PV estiverem intactos
Luvas da Essência Mágica ::  :: penetracao-rm +5 sorte
Manopla de Aumentar Energia ::  :: dano-magia +4 | magia do elemento escolhido
Pele de Defesa Selvagem Maior ::  :: ca +4 deflexao ; resistencia +1 sagrado
Pele de Defesa Selvagem Menor ::  :: ca +1 deflexao ; reflexo +1 sagrado
Traje de Combatente ::  :: ataque +1 moral | aliado com o mesmo traje a 1,5 m
Traje de Clero ::  :: pericias:sociais +2 moral | assuntos do Clero
Traje de Entretenimento ::  :: pericia:atuacao +2 moral | artes e entretenimento
Traje de Nobreza ::  :: pericias:sociais +2 moral | nobreza e realeza
Terceiro Olho do Confronto ::  :: resistencia +2 moral | teste resistido contra outra criatura
Manopla da Força Brutal ::  :: dano +1d8 cortante | em acerto brutal
Manopla da Destreza Brutal ::  :: dano +1d8 perfurante | em acerto brutal
Manopla da Constituição Brutal ::  :: dano +1d8 concussivo | em acerto brutal
# ==== tbl-p4.txt
Especialista em Agilidade ::  :: pericia:atletismo vantagem ; pericia:acrobacia vantagem ; pericia:arte-da-fuga vantagem ; pericia:furtividade vantagem
Canção da Dor ::  ::  :: {"spends":"repertorio","dmg":"{dado}+mod:car sonico","note":"Até Carisma inimigos que ouçam a 21 m: role o dano de cada um. Precisa de instrumento."} ::
Canção da Morte ::  ::  :: {"spends":"repertorio","spendsN":10,"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"half"},"dmg":"100 sonico","note":"Até Carisma inimigos que ouçam a 21 m. Quem passa no teste sofre só metade (use a linha do teste de cada alvo). Precisa de instrumento."} ::
Dissonância ::  ::  :: {"save":{"kind":"will","cd":"8+meio-nivel+mod:car","effect":"half"},"dmg":"1d6+mod:car sonico","note":"Um oponente a 18 m ou mais. O dado sobe para 1d8 no 7º nível e 1d10 no 11º (troque à mão). Precisa de instrumento."} ::
Dança Cigana ::  ::  :: {"all":true,"spends":"performance","save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"ataque -2","seconds":null,"rounds":"3"},"note":"Oponentes que vejam a dança a 18 m ou mais (mire neles)."} ::
Ritmo Caótico ::  ::  :: {"all":true,"spends":"performance","save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"ca -9","seconds":null,"rounds":"3"},"note":"Oponentes que vejam a dança a 18 m ou mais (mire neles)."} ::
Balé do Lamento ::  ::  :: {"all":true,"spends":"performance","save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado silenciado","seconds":null,"rounds":"3"},"note":"Quem falha não conjura magias nem usa habilidades extraordinárias, sobrenaturais ou similares por 3 rodadas (o estado é só um lembrete; a restrição é à mão)."} ::
Piscadela ::  ::  :: {"save":{"kind":"will","cd":"8+mod:car+meio-nivel","effect":"negates"},"note":"Criatura não morta-viva a 9 m ou mais; se falhar perde o próximo turno (à mão). Usos por dia = graduação total em Atuação (controle à mão). Inteligência 6 ou menos é imune."} ::
Corpo Fechado ::  ::  :: {"spends":"chi","note":"Imune a atordoamento, envenenamento, paralisia e petrificação por 1 hora (à mão)."} ::
# ==== tbl-p5.txt
Rajada Mística ::  ::  :: {"save":{"kind":"fortitude","cd":"13+mod:car+meio-nivel","effect":"negates"},"dmg":"{dado} concussivo","note":"Ataque a distância contra a CA de toque, 33 m, crítico 20/x2. Quem falhar no teste leva -1 em todos os ataques até o fim do próximo turno do alvo (à mão). Dano sem elemento."} ::
Aumento de Rajada Mística ::  :: dado:rajada-mistica +1d8 ; cdhab:rajada-mistica +1
Golpe Taiko ::  ::  :: {"save":{"kind":"reflex","cd":"11+mod:des+meio-nivel","effect":"negates"},"note":"Depois de acertar um ataque corpo a corpo, antes do dano. Alvo de tamanho igual ou menor que o seu e corpo não amorfo: se falhar, cai no chão (à mão)."} ::
Mestre Taiko ::  :: usos:golpe-taiko +1 ; cdhab:golpe-taiko +1
Maleficência ::  ::  :: {"save":{"kind":"fortitude","cd":"13+mod:car+meio-nivel","effect":"negates"},"dmg":"1d4 energia","note":"Quadrado a 9 m ou mais, explosão de 6 m (mire os não mortos-vivos). Quem falhar sofre 1d4, 2d4, 3d4, 4d4 e 5d4 no início dos próximos turnos (aqui sai o primeiro; os outros à mão) por 5 rodadas."} ::
Escaramuça Maior ::  :: dado:escaramuca +1d8
Escaramuça Ágil ::  :: bonus:escaramuca@dano +1xmod-des/6
# ==== tbl-p6.txt
Dança Suave ::  :: dadoextra:danca-da-cura +2d6
Música Suave ::  :: dadoextra:cancao-de-recuperacao +2d8
Lições de Música ::  :: dadoextra:cancao-de-inspiracao +1d4 ; dadoextra:cancao-de-recuperacao +1d4 ; dadoextra:cancao-da-dor +1d4
# ==== tbl-p7.txt
Fúria Potente ::  :: dano +{n:1=1d4,5=1d6,9=1d8,14=1d10} | em furia, corpo a corpo
Sangue do Senhor da Guerra ::  :: ataque +1 moral | corpo a corpo, Forca base 16 ou mais ; dano +1 moral | corpo a corpo, Forca base 19 ou mais ; fortitude +2 moral | Forca base 22 ou mais, testes de morte ou exaustao nao magica
Ao Gosto do Destino ::  :: ca +{n:1=0,15=1} sorte ; dano +{n:1=0,17=2} | armas ou magias ::  :: As escolhas de perícia, atributos e resistência (níveis 1, 12, 14, 16, 18 e 20) são à mão.
Aventureiro Nato ::  :: atributo:{atributo} +1 inerente ::  ::  ::  :: ?Qual atributo? ;; Força ;; Destreza ;; Constituição ;; Inteligência ;; Sabedoria ;; Carisma
# ==== tbl-p8.txt
Chapéu Multicolorido ::  :: pericia:{pericia} +1 moral ::  ::  ::  :: 
Terceiro Olho da Improvisação ::  :: pericia:{pericia} +2 intuicao ::  ::  ::  :: 
Colar de Vida e Concentração ::  :: pv-max +1xgrad-concentracao
Olhos de Falcão Real ::  :: ataque +1xmeio-grad-percepcao intuicao | arma a distancia
# ==== tbl-p9.txt
Choque Violento ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"dmg":"1d8 concussivo","note":"Ação livre após acertar com arma concussiva. Alvo de tamanho igual ou menor que o seu: se falhar, fica atordoado até o fim do próximo turno do atacante (à mão)."} ::
Rastreador Implacável ::  :: pericia:sobrevivencia +2 | rastrear pegadas ; pericia:sobrevivencia +2 | rastrear criatura do grupo de inimigos prediletos
# ==== tbl-q1.txt
Acuidade Ninja Aprimorada ::  ::  :: {"note":"+2 de dano por dado da Acuidade Ninja (ex.: 1d10 → +2; some à mão no dano)."} ::
Aferição Perigosa ::  ::  :: {"note":"Ação total: descobre uma das opções do talento num oponente a 4,5 m (informação do Mestre)."} ::
Agarrão Selvagem ::  ::  :: {"note":"Permite ataque total estando agarrado, abdicando de escapar."} ::
Arranhão Agravante ::  :: margem-critico +1 | arma:garras ::  :: Ignora RD não elementais nas garras (à mão).
Atordoar com Escudo ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"note":"Ação padrão: ataque com o escudo (dado do escudo + Força; role como arma). Quem falhar fica atordoado até o fim do seu próximo turno (à mão)."} ::
Cabeçada Esmagadora ::  :: natural 1d8 concussivo 20/2 ; dano +1d12 | investida contra Con 16 ou menos
Cauda Chicote ::  :: natural 1d6 concussivo 20/2
Cauda do Anquilossauro ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:for+meio-nivel","effect":"negates"},"fx":{"lines":"fortitude -4\natributo:for -2","seconds":null,"rounds":"1"},"note":"Use depois de acertar a mesma criatura (grande ou menor) duas vezes com o mangual na rodada."} ::
Combater com Armas de Haste ::  ::  :: {"dmg":"1d4+mod:for concussivo","note":"Ataque extra com a outra ponta após acertar um ataque padrão (sem bônus mágicos da arma)."} ::
Corpo Espinhoso ::  ::  :: {"dmg":"1d6+1 perfurante","note":"Use ao agarrar ou ser agarrado (mire a criatura); repita enquanto mantiver a manobra."} ::
Dança Macabra Aprimorada ::  :: bonus:danca-macabra@dano +4
Dança do Cavalo ::  :: ataque +2 sorte | corpo a corpo após correr em volta do oponente
Deformidade Cognitiva ::  :: atributo:{atributo} +1 inerente ; vontade +1 inerente ::  :: Joga o atributo escolhido com desvantagem e -1 nas perícias dele (à mão).
Deformidade Corporal ::  :: atributo:{atributo} +1 inerente ; fortitude +1 inerente ::  :: Joga o atributo escolhido com desvantagem e -1 nas perícias dele (à mão).
Desejo Sombrio ::  ::  :: {"note":"Bônus fixo de dano na rajada: +1 a +4 conforme o círculo da magia vinculada (some à mão no dano)."} ::
Destino Heróico ::  :: atributo:{atributo} +1 inerente ::  :: Também +1 inerente num teste de resistência à escolha e 1d4 + Con nos PV iniciais (à mão). ::
Dueto Mortal ::  ::  :: {"note":"Com outro bardo com o talento (21 m+), a Canção da Dor causa +4d10 de dano (some à mão)."} ::
Dádiva dos Espíritos da Katana ::  ::  :: {"fx":{"lines":"atributo:for +2 intuicao\nvontade +2 intuicao","seconds":null,"rounds":"1"},"note":"Use depois de usar uma das katanas lendárias; dura até o fim do seu próximo turno."} ::
Estrangular ::  ::  :: {"dmg":"2d4+mod:for concussivo","note":"No fim do seu turno, ao manter o agarrão num oponente de tamanho igual ou menor (mire-o)."} ::
Estudar Pólvora ::  :: cdhab:hemorragia-por-polvora +3 ; dado:hemorragia-por-polvora +1d12
Grito de Dor ::  ::  :: {"all":true,"dmg":"2d4 sonico","note":"Ao usar o Grito de Liberdade: oponentes a 9 m ou mais recebem o dano, sem teste (mire-os)."} ::
Guia Espiritual Adicional ::  :: ca +1 sorte | flanqueado junto com o guia materializado
Impacto por Sobrecarga ::  :: dano +1d6 energia | enquanto o talento estiver ativo ; usos:sobrecarga +2
Linhagem Real Racial ::  :: atributo:{atributo} +1 inerente
Matriz de Energia :: mod:int+mod:con/dia ::  :: {"note":"Ação total: recupera 5 PV por nível, 1 de estamina e 1 ponto de ação (aplique à mão). Se gastar todas as cargas, sofre níveis de exaustão (texto do talento)."} ::
Melhorar o Vigor ::  :: dadoextra:vigor-renovado +2d6
Modelagem de Dissipação :: mod:des+mod:int/dia ::  :: {"note":"Ação rápida ao ser atingido: dissipa até 2 efeitos benéficos do oponente (à mão)."} ::
Mordida de Aprisionamento ::  :: ataque +5 | agarrar com a mordida
Místico Divino ::  ::  :: {"chance":"40","heal":"2d10+mod:con","note":"Use ao conjurar naturalmente magia divina até o 6º círculo; se a chance passar, recupera os PV."} ::
Ofensiva Imprudente ::  :: ataque +2 moral | com a ofensiva imprudente ; ca -5 | com a ofensiva imprudente
Pessoa Desconfortante ::  :: pericias:sociais -3 | contra você (testes com base em Carisma)
Preparação Arcana ::  ::  :: {"note":"Magia arcana com metamagia: +1d4 de dano por nível de conjurador (máx. +4d4); some à mão."} ::
Presença Incontestável ::  ::  :: {"note":"Testes sociais com vantagem contra quem tem Carisma menor que o seu; oponentes que começarem o turno a 1,5 m fazem teste de Vontade (texto do talento)."} ::
Recuperação Mágica e Vida ::  ::  :: {"heal":"1d6+1","note":"Use por espaço de magia recuperado (repita para cada espaço)."} ::
Relaxar Corpo e Alma ::  :: bonus:relaxar@cura +4
Resistência Divina ::  ::  :: {"tempF":"12","note":"Com um julgamento ativo: 12 PV temporários (nível 1–6), 22 (7–13), 28 (14–20). Ajuste o valor pelo seu nível."} ::
Rancor Incontrolável ::  ::  :: {"note":"+1 de rancor por turno com 2+ erros (máx. +10); queime até 5 por turno para +1 moral em todas as jogadas (controle à mão)."} ::
Sabedoria da Manada ::  :: pericias:sociais +2 intuicao | com outro Loxodonte ; vontade +1 moral | com um aliado Loxodonte à vista
Sangue Ácido ::  ::  :: {"react":["critico"],"dmg":"1d6+1 acido","note":"Só se o crítico vier de arma cortante ou perfurante: o atacante recebe o dano (mire-o), sem teste."} ::
Sobrepujar Escudo ::  ::  :: {"note":"Combatendo com duas armas: oponentes (tamanho igual ou menor) perdem o bônus de escudo na CA contra você (aplique à mão no alvo)."} ::
Tática de Cercamento ::  :: aliados1.5:ataque +1 moral | corpo a corpo contra a criatura flanqueada
Três Montanhas ::  ::  :: {"save":{"kind":"fortitude","cd":"9+mod:for+meio-nivel","effect":"negates"},"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Use depois de acertar a mesma criatura (grande ou menor) duas vezes com arma concussiva na rodada."} ::
Tutor ::  :: pericia:conhecimento-ciencias +1 sorte ; pericia:linguistica +1 sorte
Treinado em Espólios ::  ::  :: {"note":"Soma +1d20 ao Espólio de Guerra (à mão)."} ::
Vontade de Existir ::  :: atributo:{atributo} +5 sorte
# ==== tbl-q2.txt
Julgamento ::  ::  :: {"menu":[{"n":"Corpo","u":{"fx":{"lines":"regeneracao {f:mod:con}","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá","u":{"fx":{"lines":"dano +1 radiante","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça","u":{"fx":{"lines":"resistencia +1 intuicao","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção","u":{"fx":{"lines":"ca +1 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Punição","u":{"fx":{"lines":"dano +3 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Alma","u":{"fx":{"lines":"rd 5 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Resistência","u":{"fx":{"lines":"resistencia-dano acido 5\nresistencia-dano necrotico 5\nresistencia-dano fogo 5","seconds":null,"rounds":"4+mod:sab"}}}]} ::
Julgamento Maior ::  ::  :: {"menu":[{"n":"Corpo + Irá","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\ndano +2 radiante","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Justiça","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\nresistencia +2 intuicao","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Proteção","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\nca +2 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Punição","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\ndano +5 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Alma","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\nrd 9 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Resistência","u":{"fx":{"lines":"regeneracao {f:2+mod:con}\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Justiça","u":{"fx":{"lines":"dano +2 radiante\nresistencia +2 intuicao","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Proteção","u":{"fx":{"lines":"dano +2 radiante\nca +2 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Punição","u":{"fx":{"lines":"dano +2 radiante\ndano +5 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Alma","u":{"fx":{"lines":"dano +2 radiante\nrd 9 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Resistência","u":{"fx":{"lines":"dano +2 radiante\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Proteção","u":{"fx":{"lines":"resistencia +2 intuicao\nca +2 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Punição","u":{"fx":{"lines":"resistencia +2 intuicao\ndano +5 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Alma","u":{"fx":{"lines":"resistencia +2 intuicao\nrd 9 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Resistência","u":{"fx":{"lines":"resistencia +2 intuicao\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Punição","u":{"fx":{"lines":"ca +2 sorte\ndano +5 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Alma","u":{"fx":{"lines":"ca +2 sorte\nrd 9 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Resistência","u":{"fx":{"lines":"ca +2 sorte\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Punição + Alma","u":{"fx":{"lines":"dano +5 radiante | contra corruptores, corpo a corpo\nrd 9 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Punição + Resistência","u":{"fx":{"lines":"dano +5 radiante | contra corruptores, corpo a corpo\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Alma + Resistência","u":{"fx":{"lines":"rd 9 bem\nresistencia-dano acido 9\nresistencia-dano necrotico 9\nresistencia-dano fogo 9","seconds":null,"rounds":"4+mod:sab"}}}]} ::
Julgamento Verdadeiro ::  ::  :: {"menu":[{"n":"Corpo + Irá + Justiça","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +10 radiante\nresistencia +5 intuicao","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Irá + Proteção","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +10 radiante\nca +5 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Irá + Punição","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +10 radiante\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Irá + Alma","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +10 radiante\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Irá + Resistência","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +10 radiante\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Justiça + Proteção","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nresistencia +5 intuicao\nca +5 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Justiça + Punição","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nresistencia +5 intuicao\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Justiça + Alma","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nresistencia +5 intuicao\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Justiça + Resistência","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nresistencia +5 intuicao\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Proteção + Punição","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nca +5 sorte\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Proteção + Alma","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nca +5 sorte\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Proteção + Resistência","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nca +5 sorte\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Punição + Alma","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +20 radiante | contra corruptores, corpo a corpo\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Punição + Resistência","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\ndano +20 radiante | contra corruptores, corpo a corpo\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Corpo + Alma + Resistência","u":{"fx":{"lines":"regeneracao {f:10+mod:con}\nrd 15 bem\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Justiça + Proteção","u":{"fx":{"lines":"dano +10 radiante\nresistencia +5 intuicao\nca +5 sorte","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Justiça + Punição","u":{"fx":{"lines":"dano +10 radiante\nresistencia +5 intuicao\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Justiça + Alma","u":{"fx":{"lines":"dano +10 radiante\nresistencia +5 intuicao\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Justiça + Resistência","u":{"fx":{"lines":"dano +10 radiante\nresistencia +5 intuicao\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Proteção + Punição","u":{"fx":{"lines":"dano +10 radiante\nca +5 sorte\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Proteção + Alma","u":{"fx":{"lines":"dano +10 radiante\nca +5 sorte\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Proteção + Resistência","u":{"fx":{"lines":"dano +10 radiante\nca +5 sorte\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Punição + Alma","u":{"fx":{"lines":"dano +10 radiante\ndano +20 radiante | contra corruptores, corpo a corpo\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Punição + Resistência","u":{"fx":{"lines":"dano +10 radiante\ndano +20 radiante | contra corruptores, corpo a corpo\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Irá + Alma + Resistência","u":{"fx":{"lines":"dano +10 radiante\nrd 15 bem\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Proteção + Punição","u":{"fx":{"lines":"resistencia +5 intuicao\nca +5 sorte\ndano +20 radiante | contra corruptores, corpo a corpo","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Proteção + Alma","u":{"fx":{"lines":"resistencia +5 intuicao\nca +5 sorte\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Proteção + Resistência","u":{"fx":{"lines":"resistencia +5 intuicao\nca +5 sorte\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Punição + Alma","u":{"fx":{"lines":"resistencia +5 intuicao\ndano +20 radiante | contra corruptores, corpo a corpo\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Punição + Resistência","u":{"fx":{"lines":"resistencia +5 intuicao\ndano +20 radiante | contra corruptores, corpo a corpo\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Justiça + Alma + Resistência","u":{"fx":{"lines":"resistencia +5 intuicao\nrd 15 bem\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Punição + Alma","u":{"fx":{"lines":"ca +5 sorte\ndano +20 radiante | contra corruptores, corpo a corpo\nrd 15 bem","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Punição + Resistência","u":{"fx":{"lines":"ca +5 sorte\ndano +20 radiante | contra corruptores, corpo a corpo\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Proteção + Alma + Resistência","u":{"fx":{"lines":"ca +5 sorte\nrd 15 bem\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}},{"n":"Punição + Alma + Resistência","u":{"fx":{"lines":"dano +20 radiante | contra corruptores, corpo a corpo\nrd 15 bem\nresistencia-dano acido 20\nresistencia-dano necrotico 20\nresistencia-dano fogo 20","seconds":null,"rounds":"4+mod:sab"}}}]} ::
Destruir Mortos-Vivos :: 4+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"{n:1=3d6,4=4d6,7=5d8,11=6d8,16=8d8}+mod:sab radiante","note":"Mortos-vivos a 12 m na sua linha de visão (mire-os): quem falha leva o dano; quem passa leva metade."} ::
Estandarte da Guerra ::  :: aura12:vontade +1 moral ; aura12:ataque +1 sorte ; aura12:deslocamento +1.5 ::  :: Vale para você e aliados a 12 m. ::
Hemorragia por Pólvora ::  ::  :: {"save":{"kind":"fortitude","cd":"22","effect":"negates"},"dmg":"1d10 fogo","fx":{"lines":"fortitude -1","seconds":null,"rounds":"4"},"note":"Após acerto brutal ou crítico com pistola (não vale contra mortos-vivos e constructos). Repita no início do turno do alvo; a duração é 40 rodadas menos a Constituição dele."} ::
Desafio ::  ::  :: {"save":{"kind":"will","cd":"10+meio-nivel+mod:car","effect":"negates"},"note":"Oponente a 9 m: se falhar, no próximo turno dele deve se aproximar e atacar você (à mão)."} ::
Atirar com Duas Pistolas ::  :: ataque -6 | atacando com duas pistolas no ataque total
Estudo Dedicado ::  :: pericias:conhecimento +6 competencia | após 1 hora de estudo
Estudo das Espécies ::  :: pericias:sociais +2 competencia | com criaturas do subtipo escolhido
Maestria em Flechas ::  :: ataque +1 sorte | com flechas especiais ; dano +1 sorte | com flechas especiais
Manejo Perfeito ::  :: ataque +1 moral | corpo a corpo com PV intactos
Brisa Leve :: 2+mod:sab/dia ::  :: {"note":"Ação padrão: encanta ataques desarmados ou arma corpo a corpo com um elemento à escolha por 1 min (dano elemental extra, à mão)."} ::
Forma de Espírito ::  ::  :: {"fx":{"lines":"falha 50 | contra ataques magicos","seconds":60},"note":"Imune a armas não mágicas; ataques mágicos têm 50% de falha; metade do deslocamento, sem correr. Dura 1 min."} ::
Ritmo Contagiante ::  ::  :: {"all":true,"spends":"performance","fx":{"lines":"ca +4 sorte\nreflexo +5 moral\nvontade +5 moral\ndeslocamento +4.5\nataque +20 sorte | em ataque de oportunidade","seconds":null,"rounds":"10"},"note":"Aliados a 18 m (mire-os; não vale para a Odalisca). Cada um ganha mais uma ação padrão de ataque (à mão). Dura enquanto ela dançar."} ::
Serenata dos Apaixonados ::  ::  :: {"all":true,"spends":"performance","note":"Aliados conjuradores a 18 m causam +20% de dano com magias ofensivas enquanto ela mantiver a serenata (aplique à mão)."} ::
Não me Abandones ::  ::  :: {"all":true,"spends":"performance","fx":{"lines":"reflexo vantagem\ndeslocamento -1.5","seconds":null,"rounds":"10"},"note":"Oponentes não mortos-vivos a 18 m (mire-os), sem teste: perdem Destreza na CA, testes de Reflexo com desvantagem e 1,5 m de deslocamento. Enormes ou maiores e Força/Con 26+ são imunes (à mão)."} ::
Performance Sedutora ::  :: cdhab:piscadela +3 ; cdhab:danca-cigana +2 ; cdhab:ritmo-caotico +2 ; cdhab:bale-do-lamento +2 ; cdhab:escandalo +2
Potência Maléfica ::  :: dado:maleficencia +1d6 ::  :: O bônus por dado passa de +3 para +4 (ajuste à mão).
Sensibilidade Sonora e a Luz Solar ::  :: resistencia -4 | contra dano sônico ou surdez ; dano +2d6 sonico | ao receber dano sônico (à mão) ; ataque -6 | sob luz direta do sol
Ofensiva contra Espíritos ::  :: cd +1 | magia contra extraplanar ou espírito ; dano-magia +1d4 | magia ofensiva contra extraplanar ou espírito
Postura Taiko ::  :: cdhab:golpe-taiko +2 | lutando na defensiva
Revelação do Oráculo ::  ::  :: {"fx":{"lines":"estado visao-verdadeira","seconds":7200},"note":"Ação total: por 2 h tira 20 na iniciativa (à mão) e tem Visão Verdadeira. Usos por dia = metade de Int + Sab somados."} ::
Técnica de Modelagem ::  ::  :: {"menu":[{"n":"1º círculo","u":{"dmg":"1d4+1 energia"}},{"n":"2º círculo","u":{"dmg":"2d4+2 energia"}},{"n":"3º círculo","u":{"dmg":"3d4+3 energia"}},{"n":"4º círculo","u":{"dmg":"4d4+4 energia"}}],"note":"Queime um espaço de magia disponível por ataque (gaste o espaço à mão)."} ::
Quebrar a Forma ::  ::  :: {"dmg":"4d6 energia","note":"Num ataque corpo a corpo com a arma criada por Modelar Arma: aniquila a arma e soma o dano no ataque (mire o alvo)."} ::
Vínculo de Lealdade :: mod:car/dia ::  :: {"note":"Aliado a 18 m que falhou num teste de resistência: ação rápida; ele refaz o teste com +5 moral (à mão)."} ::
Moogle ::  ::  :: {"all":true,"heal":"3d6+2d4+mod:int","note":"Ação total: quadrado a 18 m+, raio de 9 m; todos na área recuperam PV (mortos-vivos não sofrem dano; oponentes também curam). Gasta 1 de matéria."} ::
# ==== tbl-q4.txt
Anel Interceptador ::  ::  :: {"save":{"kind":"fortitude","cd":"21","effect":"negates"},"note":"Ação rápida num ataque de oportunidade que causou dano (mire o alvo): quem falhar cai no chão (à mão)."} ::
Anel da Brutalidade ::  :: ataque +3 moral | agarrar, encontrão e afins
Anel da Contramágica ::  ::  :: {"note":"+4 de competência nas ações resistidas de contramágica (aplique à mão no teste)."} ::
Anel da Resistência à Energia ::  :: resistencia-dano {elemento} 10 ::  :: Menor: 10; o anel maior dá 20 (ajuste à mão). ::
Anel dos Testes Físicos ::  ::  :: {"note":"Vantagem em duas perícias físicas à sua escolha (marque nas perícias; troque após 1 h sem o anel)."} ::
Anel dos Testes Mentais ::  ::  :: {"note":"Vantagem em duas perícias mentais à sua escolha (marque nas perícias; troque após 1 h sem o anel)."} ::
Aríete Portátil ::  :: atributo:for +2 circunstancia | para arrombar
Botas de Urso ::  :: ataque +2 sorte | para resistir a agarrar e encontrão
Braçadeira de Navalhas ::  ::  :: {"dmg":"2d4+2 cortante","note":"Use quando uma criatura tentar agarrá-lo (mire-a), antes da manobra; sem teste."} ::
Braçadeiras do Saque da Sorte ::  ::  :: {"fx":{"lines":"ataque +1 sorte","seconds":null,"rounds":"1"},"note":"Use ao sacar um item guardado; vale até o fim do seu turno."} ::
Broche da Abundância ::  ::  :: {"react":["cura"],"heal":"1","note":"Cada cura recebida dá +1 PV; descansar 4 h seguidas dá bônus (texto do item)."} ::
Broche da Confirmação Crítica ::  ::  ::  ::  :: confirma +3
Capa do Primeiro Outono ::  :: resistencia-dano eletrico 9 | em contato com solo natural
Cinto de Habilidades Curativas ::  ::  :: {"heal":"3","note":"Use após usar uma habilidade de classe: recupera 3 PV (limite diário no texto do item)."} ::
Colar de Bolas de Fogo ::  ::  :: {"dmg":"5d6+5 fogo","all":true,"save":{"kind":"reflex","cd":"10+nivel","effect":"half"},"note":"Ação padrão: arremesse uma bolinha (12 m). A CD e a área estão no texto do item; ajuste à mão. Gasta 1 das 20 bolinhas."} ::
Coroa do Basilisco ::  :: resistencia +2 sorte | contra petrificação
Disco de Éons ::  ::  :: {"react":["dano"],"note":"Com dano de 32 ou mais de uma fonte, reduza o dano (texto do item). Usos por dia = mod. de Constituição (à mão)."} ::
Elmo da Bravura ::  :: vontade +1 sagrado | tendência leal
Manopla de Agarrar ::  :: ataque +3 competencia | agarrar
Manopla do Acerto Rápido :: meio-mod:des/dia ::  :: {"fx":{"lines":"ataque +20 sorte","seconds":null,"rounds":"1"},"note":"Ação rápida: +20 de sorte num único ataque até o fim do turno."} ::
Manopla do Crocodilo ::  ::  :: {"dmg":"2d12 concussivo","note":"Após acertar duas vezes a mesma vítima (tamanho igual ou menor): gira o alvo no ar (mire-o)."} ::
Manopla do Fio Elétrico ::  :: dano +1d4 eletrico | com chicote ou kusarigama
Manto do Porco Espinho ::  ::  :: {"react":["dano"],"all":true,"note":"Quando uma criatura o acerta corpo a corpo, o manto dispara espinhos numa área de 3 m (dano no texto do item; mire os alvos)."} ::
Rosário da Expulsão ::  :: dadoextra:destruir-mortos-vivos +3d8
Terceiro Olho do Aproveitador de Mortes ::  ::  :: {"note":"Quando um oponente morre ou cai a 6 m ou mais de você, recebe bônus (texto do item). Aplique à mão."} ::
Terceiro Olho do Assalto Elemental ::  :: dano +2 {elemento}
Terceiro Olho da Dureza ::  ::  :: {"note":"Todos os itens ganham +4 de dureza e +6 PV (aplique nos itens)."} ::
Terceiro Olho do Saque Rápido ::  ::  :: {"note":"Funciona como o talento Saque Rápido (texto do item para bônus extra)."} ::
Traje de Clima Frio ::  :: pericia:sobrevivencia +2 moral | contra exaustão por frio
Vestimenta do Sol da Manhã ::  ::  :: {"temp":21,"fx":{"lines":"resistencia-dano fogo 11\nresistencia-dano radiante 11","seconds":null,"rounds":"600"},"note":"Após 2 h seguidas sob o sol: 21 PV temporários e resistência 11 a fogo e radiante."} ::
Mira Mortal ::  :: margem-critico +1 | arma a distância
Crítico Aprimorado ::  :: margem-critico +1 | arma escolhida no Foco em Arma
Ataque Brutal Aprimorado ::  ::  :: {"note":"A margem dos ataques brutais fica três categorias abaixo da margem crítica da arma (ajuste à mão na rolagem)."} ::
Acuidade Ofensiva ::  ::  :: {"note":"Armas leves e naturais usam Destreza no dano corpo a corpo no lugar de Força (ajuste o atributo de dano da arma)."} ::
Corpo Bélico ::  :: natural 1d8 cortante 20/2 ; margem-critico +1 | natural, com Destreza 18 ou mais
# ==== tbl-r1.txt
# AUT-12 rodada 1 — habilidades que só tinham contador de usos
Absorver Vida :: 2/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"dmg":"13+mod:con concussivo","note":"Um oponente grande ou menor a cada 6 níveis (mire-os), a 9 m. Quem falha perde esses PV e você recupera o mesmo valor (à mão); a perda não pode ser prevenida."} ::
Adrenalina Concentrada :: mod:con/dia ::  :: {"fx":{"lines":"dano +1xmeio-grad-concentracao | corpo a corpo com armas concussivas\nfortitude +3 competencia | contra exaustão\nfortitude +3 sorte\ncorrida +4\ndano +3 | corpo a corpo com qualquer arma, com Força Violentíssima ativa","seconds":null,"rounds":"5+mod:con"},"note":"Corre ×4 o deslocamento mesmo em carga pesada."} ::
Adrenalina Pura :: mod:con/dia ::  :: {"fx":{"lines":"ataque +1 sorte | corpo a corpo, inclusive de oportunidade\nfortitude +1 sorte\ndano +1 | corpo a corpo com qualquer arma, com Força Violenta ativa","seconds":null,"rounds":"3+mod:con"}} ::
Ajudar Tendência :: 3/dia ::  :: {"all":true,"fx":{"lines":"ataque +2 intuicao\nresistencia +2 intuicao","seconds":60},"note":"Até 9 aliados a 12 m que tenham exatamente a sua tendência (mire-os); você não pode ser alvo. Os bônus não se acumulam."} ::
Alma da Mãe Natureza :: 1/dia ::  :: {"heal":"1d20+mod:con+mod:sab","note":"Ritual de 1 h numa área florestal. Também remove 2 pontos de exaustão e um veneno ou doença não mágicos (à mão)."} ::
Alta Magia Drow :: 3/dia ::  :: {"menu":[{"n":"Infestação","u":{"cast":"Infestação"}},{"n":"Som Fantasma","u":{"cast":"Som Fantasma"}},{"n":"Causar Medo","u":{"cast":"Causar Medo"}},{"n":"Cegueira/Surdez","u":{"cast":"Cegueira/Surdez"}},{"n":"Patas de Aranha","u":{"cast":"Patas de Aranha"}},{"n":"Zombaria","u":{"cast":"Zombaria"}}]} ::
Ama-no-Murakumo :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"3d10+3 energia","note":"Arma de duas mãos; oponentes a pelo menos 9 m (mire-os). Quem falha também fica sob a magia Lentidão (aplique à mão)."} ::
Ashura :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"3d6+3 cortante","note":"Arma de duas mãos; oponentes a pelo menos 6 m (mire-os)."} ::
Amplificar Violência :: mod:con/dia ::  :: {"fx":{"lines":"dano +3 | corpo a corpo com armas concussivas\nataque +3 sorte | confirmação de crítico corpo a corpo","seconds":null},"note":"Enquanto ativa, você recupera só metade de qualquer cura (à mão). Para desativar: ação de rodada completa."} ::
Canto Monástico :: mod:car/dia :: cd +2 | cantando (gasta a ação de movimento) ::  ::  ::
Casco Giratório :: mod:des+mod:con/dia ::  :: {"all":true,"dmg":"1d10+mod:for+mod:con concussivo","note":"Criaturas do mesmo tamanho ou menores a 1,5 m (mire-as); sem teste."} ::
Casco de Cobertura :: mod:con/dia ::  :: {"fx":{"lines":"aliados1.5:ca +1 sorte","seconds":null,"rounds":"5+mod:con"},"note":"Aliados de tamanho igual ou menor a 1,5 m também têm cobertura média (à mão)."} ::
Cauda Ágil :: mod:des/dia :: pericia:atletismo +1 competencia ; pericia:acrobacia +1 competencia ; pericia:atletismo vantagem | gasta 1 uso ; pericia:acrobacia vantagem | gasta 1 uso ::  ::
Cegueira :: 2/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado cego","seconds":null,"rounds":"1"},"note":"Um oponente grande ou menor a cada 6 níveis, com 9 ou menos DV, a 9 m (mire-os). Cego até o fim dos próximos turnos deles."} ::
Chamado Enganador :: mod:car/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"ataque -2\nvontade -2","seconds":null,"rounds":"1"},"note":"Oponentes a 18 m com Inteligência 9 ou mais (mire-os). Metade da ação de movimento."} ::
Chirijiraden :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"3d10+3 fogo, 3d10+3 frio, 3d10+3 eletrico","note":"Arma de duas mãos; oponentes a pelo menos 9 m (mire-os)."} ::
Combustão Infernal :: 3/dia ::  :: {"all":true,"dmg":"1d8 fogo","note":"Todas as criaturas a 1,5 m (mire-as); sem teste."} ::
Concentrar :: mod:des/dia :: ataque +1xgrad-concentracao moral | ataque a distância com arco ou besta (só 1 ataque), gasta 1 uso ::  ::
Convergência Arcano-Divina :: 4/dia :: dano-magia +1xmod-car | magia arcana (dano radiante), gasta 1 uso ::  ::
Convergência Divino-Arcano :: 4/dia :: dano-magia +1xmod-int | magia divina (dano de energia), gasta 1 uso ::  ::
Coro da Aldeia :: mod:con/dia ::  :: {"all":true,"save":{"kind":"fortitude","cd":"11+mod:con+meio-nivel","effect":"negates"},"fx":{"lines":"estado zonzo\nestado estressado","seconds":null},"note":"Criaturas que ouçam, a 12 m (mire-as). Dura 1d4+1 rodadas: remova o estado à mão."} ::
Corpinho de Sapo :: mod:des/dia :: pericia:atletismo +4 racial | ao saltar ; pericia:sobrevivencia +2 racial ::  :: Correr todo o deslocamento e saltar até 18 m em linha reta (à mão); prende a respiração o dobro do tempo.
Corpo Gasoso :: 1/dia ::  :: {"cast":"Forma Gasosa","note":"Sobre si mesmo; mantida sem concentrar por até 1 min por ponto de mod. de Constituição."} ::
Corrupção :: 2/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado corruptor","seconds":null},"note":"Até 9 oponentes a 12 m (mire-os). Dura 1d8 rodadas: remova o estado à mão."} ::
Couraça Espessa :: 1/dia :: ca +1 armadura-natural ::  :: Evita o estado sangrando uma vez por dia com ação livre (à mão).
Cuspe Ácido :: 1+mod:con/dia ::  :: {"dmg":"1d8 acido","note":"Ataque de toque à distância (Des + BBA), alvo a até 6 m (mire-o). Se acertar: Fortitude CD 10+meio nível+mod. de Constituição ou fica enjoado por 1d4 rodadas (à mão)."} ::
Dedicação :: 3/dia :: ataque +1xmod-car | ação rápida; pode ser depois da rolagem, gasta 1 uso ::  ::
Defesa no Susto :: mod:con/dia ::  :: {"fx":{"lines":"ca +4 sorte\nrd 4\nreflexo -9","seconds":null},"note":"Dentro do casco até sair (ação de movimento); imóvel por até 1 h."} ::
Delírio :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado confuso","seconds":null},"note":"Até 9 oponentes a 12 m (mire-os). Magia Confusão por 1d6+1 rodadas: remova o estado à mão."} ::
Desbravecer :: 2/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"atributo:for -8\nataque -4","seconds":null},"note":"Até 9 oponentes a 12 m (mire-os). Dura 1d4+1 rodadas: remova à mão. Força final 8 ou menos: o alvo morre."} ::
Descanso Mágico :: 1/dia ::  :: {"slot":4,"slotUpTo":true} ::
Desejo Diabólico :: 3/dia ::  :: {"fx":{"lines":"dano +1xmod-car | em uma rajada\ndano +1d6 | em uma rajada","seconds":null,"rounds":"1"},"note":"Ação rápida: vale para uma de suas rajadas."} ::
Destino Favorável :: 1/dia :: resistencia +3 intuicao | gasta o uso do dia ; ataque +3 intuicao | gasta o uso do dia ; pericia:acrobacia +3 intuicao | gasta o uso do dia ; pericia:arte-da-fuga +3 intuicao | gasta o uso do dia ; pericia:atletismo +3 intuicao | gasta o uso do dia ; pericia:cavalgar +3 intuicao | gasta o uso do dia ; pericia:concentracao +3 intuicao | gasta o uso do dia ; pericia:furtividade +3 intuicao | gasta o uso do dia ; pericia:furto +3 intuicao | gasta o uso do dia ; pericia:oficios +3 intuicao | gasta o uso do dia ; pericia:operar-mecanismos +3 intuicao | gasta o uso do dia ; pericia:artes-magicas +3 intuicao | gasta o uso do dia ; pericia:avaliacao +3 intuicao | gasta o uso do dia ; pericia:conhecimento-arcano +3 intuicao | gasta o uso do dia ; pericia:conhecimento-ciencias +3 intuicao | gasta o uso do dia ; pericia:conhecimento-construcao +3 intuicao | gasta o uso do dia ; pericia:conhecimento-herborismo +3 intuicao | gasta o uso do dia ; pericia:conhecimento-historia +3 intuicao | gasta o uso do dia ; pericia:conhecimento-natureza +3 intuicao | gasta o uso do dia ; pericia:conhecimento-nobreza +3 intuicao | gasta o uso do dia ; pericia:conhecimento-ocultismo +3 intuicao | gasta o uso do dia ; pericia:conhecimento-planos +3 intuicao | gasta o uso do dia ; pericia:conhecimento-religiao +3 intuicao | gasta o uso do dia ; pericia:falsificacao +3 intuicao | gasta o uso do dia ; pericia:investigacao +3 intuicao | gasta o uso do dia ; pericia:medicina +3 intuicao | gasta o uso do dia ; pericia:navegacao +3 intuicao | gasta o uso do dia ; pericia:usar-instrumentos-magicos +3 intuicao | gasta o uso do dia ; pericia:adestrar-animais +3 intuicao | gasta o uso do dia ; pericia:atuacao +3 intuicao | gasta o uso do dia ; pericia:blefar +3 intuicao | gasta o uso do dia ; pericia:diplomacia +3 intuicao | gasta o uso do dia ; pericia:disfarces +3 intuicao | gasta o uso do dia ; pericia:intimidar +3 intuicao | gasta o uso do dia ; pericia:linguistica +3 intuicao | gasta o uso do dia ; pericia:manipulacao +3 intuicao | gasta o uso do dia ; pericia:obter-informacao +3 intuicao | gasta o uso do dia ; pericia:percepcao +3 intuicao | gasta o uso do dia ; pericia:profissao +3 intuicao | gasta o uso do dia ; pericia:sentir-motivacao +3 intuicao | gasta o uso do dia ; pericia:sobrevivencia +3 intuicao | gasta o uso do dia ::  :: Vale para um único teste de atributo também (à mão).
Discernimento Kitsune :: 1/dia :: pericia:sentir-motivacao +2 racial ; pericia:sentir-motivacao vantagem | 1 vez por dia ::  ::
Dizer não para a Morte :: 1/dia ::  :: {"heal":"10","note":"Ao chegar a PV negativos. Some também o valor TOTAL de Constituição (à mão). Também +5 de sorte em testes de morte."} ::
Drenar Vontade :: 2/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"vontade -4","seconds":null,"rounds":"1"},"note":"Um oponente grande ou menor a cada 6 níveis, a 9 m (mire-os). Você ganha +4 de sorte em Vontade por criatura drenada (aplique à mão)."} ::
Duro de Ferir :: mod:con/dia ::  :: {"note":"Reduz em até 9 pontos um dano direcionado a você (qualquer natureza); com vários ataques no turno, escolha por fonte, se tiver cargas. Aplique à mão ao receber o dano."} ::
Ego Inflado :: 1+mod:con/dia ::  :: {"fx":{"lines":"pericias:todas +4 sorte","seconds":null,"rounds":"1"},"note":"Antes de rolar: +4 de sorte e vantagem. Se falhar: -2 acumulativo em qualquer d20 por 2 h (à mão)."} ::
Elogiar :: 4/dia ::  :: {"all":true,"fx":{"lines":"ataque +2 moral\ndano +2 moral","seconds":60},"note":"Metade do seu mod. de Carisma em aliados, a 12 m (mire-os); +1 de moral de BBA. Fora de combate: +4 de moral em perícias sociais."} ::
Energizar Magia :: 3/dia ::  :: {"note":"Uma magia ofensiva causa 150% a mais de dano (aplique à mão; magia desmembrada: só uma parte)."} ::
Escândalo :: 1/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Inimigos que ouçam, a pelo menos 21 m (mire-os). Fonte sônica extraordinária."} ::
Espreitar :: 3/dia ::  :: {"fx":{"lines":"ataque +4 intuicao\ndano +4 intuicao","seconds":null,"rounds":"1"},"note":"Vale para os próximos ataques contra o oponente observado (a 12 m ou mais); mire-o."} ::
Espírito Peregrino :: 1/dia :: pericia:sobrevivencia +2 racial ; pericia:sobrevivencia vantagem | 1 vez por dia ::  ::
Ferocidade Imortal :: mod:con/dia ::  :: {"tempF":"7+mod:con","note":"Ao chegar a 0 PV ou menos. Duram 5+mod. de Constituição rodadas ou até acabarem."} ::
Fervor Divino :: mod:car/dia ::  :: {"fx":{"lines":"atributo:for +2 moral\natributo:des +2 moral\natributo:con +2 moral\natributo:int +2 moral\natributo:sab +2 moral\natributo:car +2 moral","seconds":60}} ::
Filho da Magia :: 2/dia ::  :: {"slot":3,"slotUpTo":true,"note":"Suas magias ofensivas causam sempre +1 de dano (passivo, à mão)."} ::
Fim da Vida :: 1/dia ::  :: {"all":true,"save":{"kind":"fortitude","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado petrificado","seconds":null},"note":"Até 9 oponentes a 12 m (mire-os); petrificados no fim dos próximos turnos deles."} ::
Fios Quânticos :: mod:sab/dia ::  :: {"note":"Reduz em 4 a CD de qualquer teste que você faça (à mão)."} ::
Fonte de Energia Infinita :: 1/dia ::  :: {"note":"1 h: +4 na CD de todos os Poderes Psiônicos (à mão); Sobrecarga sem gastar energia (à mão)."} ::
Força Descomunal :: mod:con/dia ::  :: {"fx":{"lines":"dano +1d12 | corpo a corpo com armas concussivas","seconds":null},"note":"Sem redutores de combate. Desativar: rodada completa."} ::
Força Violenta :: mod:con/dia ::  :: {"fx":{"lines":"dano +1d4 | corpo a corpo com armas concussivas\nataque -3 | corpo a corpo","seconds":null},"note":"Desativar: rodada completa."} ::
Força Violentíssima :: mod:con/dia ::  :: {"fx":{"lines":"dano +1d6 | corpo a corpo com armas concussivas\nmargem-critico 20 | arma empunhada","seconds":null},"note":"A margem de crítico da arma passa a 20. Desativar: rodada completa."} ::
Fé Mística :: 3/dia ::  :: {"all":true,"fx":{"lines":"vontade +4","seconds":60},"note":"Até 9 aliados a 12 m (mire-os); você não entra. Não se acumula."} ::
Fé Verdadeira :: 3/dia :: resistencia +3 sagrado | 1 teste de resistência, gasta 1 uso ::  ::
Glamour Faérico :: 1/dia ::  :: {"fx":{"lines":"deslocamento +9","seconds":3600},"note":"RM 18 em vez de 15 (passivo). Voo +9 m, inclusive para cima."} ::
Glória Domini :: 1/dia ::  :: {"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"half"},"dmg":"10d8+mod:car radiante","note":"Um corruptor enorme ou menor, a 12 m (mire-o). Teste de Fortitude, mesma CD: se falhar fica cego por 1 h (à mão)."} ::
Grito Camazotz :: mod:con/dia ::  :: {"all":true,"save":{"kind":"fortitude","cd":"10+mod:con+meio-nivel","effect":"negates"},"dmg":"2d6+mod:con sonico","fx":{"lines":"estado surdo","seconds":null},"note":"Cone de 6 m (mire os alvos). Falhou no teste: surdo por 1d4+2 rodadas (remova à mão)."} ::
Guarda-Costas :: 1/dia ::  :: {"note":"Você recebe o dano que seria de um aliado de tamanho igual ou menor a 1,5 m, de qualquer origem (aplique à mão)."} ::
Harmonizar :: 3/dia ::  :: {"all":true,"cure":["abalado","amedrontado","apavorado","assustado","atordoado","enjoado","paralisado","zonzo","cego","surdo","confuso"],"note":"Até 9 aliados a 12 m (mire-os). Também retira 2 níveis de exaustão (à mão)."} ::
Hesitar :: 1/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado paralisado","seconds":null,"rounds":"1"},"note":"Até 9 oponentes a 12 m (mire-os). Paralisados por 1d4 rodadas (remova à mão)."} ::
Hiper Golpe :: 1/dia ::  :: {"dmg":"2d6 concussivo","note":"Adicional ao ataque com golpe duplo; não dobra no crítico. Tipo de dano: o da arma (ajuste à mão)."} ::
Ignorar Magia :: 3/dia ::  :: {"note":"Ignora 5 pontos de dano de uma magia ou habilidade sobrenatural, mesmo em área (à mão)."} ::
Instante de Epifania :: 2/dia ::  :: {"fx":{"lines":"pericias:todas +2 intuicao\nataque +1d4\nresistencia +1d4","seconds":7200},"note":"+1d4 em qualquer d20; sem ações rápidas até acabar."} ::
Insultar :: 4/dia ::  :: {"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"dmg":"5d8+8 energia","fx":{"lines":"vontade -6","seconds":60},"note":"Um oponente que o ouça, a 12 m (mire-o). Falhou: também testes de Vontade com desvantagem. A CD não está no livro (usado 10+Car+meio nível: confirme)."} ::
Investida Atroz :: 1/dia ::  :: {"note":"Dano MÁXIMO na investida (considere todos os dados e somas); você recebe 4 níveis de exaustão (à mão). Grandes ou maiores: Fortitude CD 30 ignoram o dano."} ::
Kiku-Ichimonji :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"8d8+8 energia","note":"Arma de duas mãos; oponentes a pelo menos 9 m (mire-os)."} ::
Kiyomori :: 3/dia ::  :: {"all":true,"tempF":"29+mod:sab","note":"Você e aliados a pelo menos 9 m (mire-os). Duram 1 min ou até quebrarem."} ::
Kotetsu :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"4d4+4 necrotico","note":"Arma de duas mãos; oponentes a pelo menos 9 m (mire-os)."} ::
Muramasa :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"5d8+5 energia","note":"Quem falha também sofre a magia Confusão (aplique à mão)."} ::
Murasame :: 3/dia ::  :: {"all":true,"heal":"5d8+5","note":"Você e aliados a pelo menos 9 m (mire-os)."} ::
Murasamune :: 3/dia ::  :: {"all":true,"menu":[{"n":"Regeneração Maior","u":{"cast":"Regeneração Maior"}},{"n":"Rapidez","u":{"cast":"Rapidez"}}],"note":"Você e aliados, 1 min; use as duas opções (cada uma gasta 1 uso: ajuste à mão)."} ::
Osafune :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"half"},"dmg":"2d12+2 energia","note":"Conjuradores recebem 3d12+3 e quem falha perde 1 espaço de 0º e 1º círculo (à mão)."} ::
Líder Autoritário de Bando :: mod:car/dia ::  :: {"all":true,"fx":{"lines":"ataque +3 moral","seconds":null,"rounds":"mod:car"},"note":"Até 9 aliados a 12 m, mais você (mire-os). Cancelado se alguém sair da posição."} ::
Lógica Vedalkeana :: 1/dia ::  :: {"note":"Rola de novo uma perícia de Inteligência que falhou (à mão)."} ::
Magia Sacrificadora :: mod:sab/dia ::  :: {"all":true,"heal":"2d20+mod:sab","note":"Soma o nível da magia sacrificada (gaste o espaço à mão)."} ::
Manafonte :: 2/dia ::  :: {"slot":4,"slotUpTo":true,"note":"Dura 2 rodadas: a cada 9 m deslocados, recupere 1 espaço (use de novo à mão). Fora de combate: 2 espaços por uso."} ::
Manipular Ar :: 2/dia ::  :: {"cast":"Voo","note":"Sobre si mesmo."} ::
Manipular Eletricidade :: 2/dia ::  :: {"all":true,"save":{"kind":"reflex","cd":"10+mod:int+meio-nivel","effect":"half","then":{"kind":"fortitude","cond":"Paralisado","rounds":1,"scope":"all"}},"dmg":"5d8+10 eletrico","note":"Ponto a 12 m, raio 9 m. Depois do dano, todos na área: Fortitude ou paralisado até o fim dos próximos turnos (rodada)."} ::
Manipular Fogo :: 3/dia ::  :: {"all":true,"save":{"kind":"fortitude","cd":"10+mod:int+meio-nivel","effect":"half","then":{"kind":"fortitude","cond":"Sufocado","rounds":1,"scope":"failed"}},"dmg":"4d4 fogo","note":"Ponto a 9 m, raio 6 m. Falhou na Fortitude: sufocado até o fim dos próximos turnos (aplicado). 2 rodadas depois: 2 de fogo por turno na área (à mão: depende do mapa)."} ::
Manipular Madeira :: 2/dia ::  :: {"all":true,"save":{"kind":"reflex","cd":"10+mod:int+meio-nivel","effect":"half","then":{"kind":"fortitude","cond":"","rounds":1,"scope":"failed","attr":{"dice":"2d6","keys":["for","des"],"seconds":60}}},"dmg":"3d8+6 perfurante, 1d10+3 cortante","note":"Ponto a 12 m, raio 9 m. Quem falha no Reflexo: Fortitude ou 2d6 de dano em Força e Destreza por 1 min (aplicado como penalidade)."} ::
Manipular Metal :: 2/dia ::  :: {"dmg":"8d8+6 perfurante","note":"Ataque de toque à distância, alvo a 18 m (mire-o); sem teste. Ou contra um aliado (toque): RD 20/- e imune a crítico por rodadas = mod. de Constituição dele (à mão)."} ::
Manipular Plantas :: 3/dia ::  :: {"all":true,"save":{"kind":"reflex","cd":"10+mod:int+meio-nivel","effect":"half"},"dmg":"3d6 cortante, 1d4 perfurante","note":"Ponto a 9 m, raio 6 m; médios ou menores."} ::
Manipular Rochas :: 3/dia ::  :: {"conjureWeapon":{"classes":[],"rounds":"1","extra":["Rocha do Geomante"]},"note":"Cria 1d4 rochas (role 1d4). A «Rocha do Geomante» aparece na ficha por este turno: faça um ataque à distância por rocha (12 m, 2d6+4 concussivo, crítico 20/x3), no mesmo alvo ou em alvos diferentes."} ::
Manipular Água :: 2/dia ::  :: {"all":true,"save":{"kind":"fortitude","cd":"10+mod:int+meio-nivel","effect":"half"},"dmg":"9d10+12 concussivo","note":"Ponto a 21 m, raio 12 m; vale dano maciço."} ::
Memória de Elefante :: mod:sab/dia :: pericias:conhecimento +5 intuicao | gasta 1 uso ::  ::
Mentalidade Ofensiva :: mod:int/dia :: ataque +1xmod-int | bombas, no turno, gasta 1 uso ::  ::
Mira Aguçada :: 3/dia :: ataque +1xmeio-grad-concentracao | armas a distância ::  ::
Mira Apurada :: 3/dia :: dano +1xmod-sab | armas a distância, gasta 1 uso ::  ::
Modelar para Aniquilar :: mod:int/dia ::  :: {"note":"Ataques corpo a corpo com a arma de Modelar Arma ganham [Aniquilar x], x = mod. de Inteligência (à mão)."} ::
Músculos de Pedra :: 4/dia :: pv-max +4 ; pericias:fisicas vantagem | gasta 1 uso ::  :: Escolha duas perícias físicas para +2 inerente (à mão).
Opositar Tendência :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"dmg":"1d4 energia","note":"1d4 por ponto do total de Vontade (máx. 10 dados): ajuste o dado à mão. Oposta à sua tendência: +3d8 e paralisado."} ::
Ousadia :: mod:car/dia ::  :: {"fx":{"lines":"iniciativa +5 sorte\nataque +1d4\nresistencia +1d4\npericias:todas +1d4","seconds":60}} ::
Piada Infame :: 1/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Inimigos que ouçam, a pelo menos 21 m (mire-os). Até o fim dos próximos turnos deles."} ::
Pirata Temível :: 3/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+meio-nivel+mod:car","effect":"negates"},"fx":{"lines":"estado assustado","seconds":null},"note":"Criaturas grandes ou menores (nº = mod. de Carisma) a 21 m (mire-as); assustadas por 1d4-1 turnos (mín. 1), sem teste novo; remova à mão."} ::
Poder Oculto Adormecido :: 6/dia ::  :: {"menu":[{"n":"Força","u":{"fx":{"lines":"atributo:for +6 sorte","seconds":60}}},{"n":"Destreza","u":{"fx":{"lines":"atributo:des +6 sorte","seconds":60}}},{"n":"Constituição","u":{"fx":{"lines":"atributo:con +6 sorte","seconds":60}}},{"n":"Inteligência","u":{"fx":{"lines":"atributo:int +6 sorte","seconds":60}}},{"n":"Sabedoria","u":{"fx":{"lines":"atributo:sab +6 sorte","seconds":60}}},{"n":"Carisma","u":{"fx":{"lines":"atributo:car +6 sorte","seconds":60}}}]} ::
Posição da Rocha Curativa :: 6/dia ::  :: {"heal":"1d4","note":"No início do seu turno, em Posição de Proteção ou lutando na defensiva."} ::
Postura das Rochas :: mod:sab/dia ::  :: {"fx":{"lines":"rd 4","seconds":null,"rounds":"1+mod:con"},"note":"Só com os pés no chão; sem contato, o efeito acaba."} ::
Potência Ofensiva :: mod:car/dia ::  :: {"note":"Um aliado a pelo menos 12 m causa, por 3 rodadas, dano adicional igual ao valor TOTAL de Força do Autocrata (armas e magias naturais). Informe o valor ao aliado (à mão)."} ::
Pregar :: 4/dia ::  :: {"all":true,"fx":{"lines":"dano-magia +1d10\ndano-magia +1xmod-car","seconds":60},"note":"Metade do seu mod. de Carisma em aliados, a 12 m (mire-os); vale para magias ofensivas. Não se soma."} ::
Prestígio Divino :: 3/dia ::  :: {"note":"Evita 22 pontos de dano de magia (mesmo em área) de um aliado a pelo menos 9 m (aplique à mão)."} ::
Proteção Elemental :: 2/dia ::  :: {"fx":{"lines":"resistencia-dano fogo 12+mod:sab\nresistencia-dano frio 12+mod:sab\nresistencia-dano eletrico 12+mod:sab","seconds":3600},"note":"Não soma com outro uso."} ::
Proteção da Vanguarda :: mod:car/dia ::  :: {"tempF":"30+mod:con+mod:car","note":"Duram 1 minuto ou até serem diminuídos."} ::
Punho do Último Dragão :: 5/dia ::  :: {"dmg":"1d6 fogo, 1d6 frio, 1d6 eletrico, 1d6 acido, 1d6 radiante","note":"Ação rápida depois de acertar; uma por turno, nunca em ataques consecutivos."} ::
Persistência Divina :: 3/dia ::  :: {"note":"Soma o mod. de Carisma ao dano de Destruir Mortos-Vivos (à mão)."} ::
Repousar :: 1/dia ::  :: {"all":true,"save":{"kind":"will","cd":"5+mod:int+mod:sab+mod:car+meio-nivel","effect":"negates"},"note":"Até 9 oponentes a 12 m (mire-os) pulam os próximos turnos (à mão)."} ::
Rosnar e Atacar :: 3/dia ::  :: {"fx":{"lines":"ataque +1 moral | corpo a corpo","seconds":60}} ::
Rugido Dracônico :: mod:car/dia ::  :: {"all":true,"save":{"kind":"will","cd":"9+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado amedrontado","seconds":null,"rounds":"1"},"note":"Oponentes que ouçam, a 12 m (mire-os); 1d4 rodadas (remova à mão). Quem passa fica imune por 1 h."} ::
Rugido do Rei :: mod:car/dia ::  :: {"all":true,"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"estado amedrontado","seconds":null,"rounds":"1"},"note":"Oponentes a pelo menos 12 m que ouçam (mire-os); até o fim dos próximos turnos deles."} ::
Se passar por Bruxo :: mod:car/dia ::  :: {"dmg":"5d6 energia","note":"Rajada mística idêntica à do bruxo (alvo: mire-o). Tipo de dano: o da rajada (ajuste à mão)."} ::
Sedução Provocante :: 2/dia ::  :: {"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"fx":{"lines":"ataque -4\nresistencia -4","seconds":null,"rounds":"1"},"note":"Um oponente a pelo menos 12 m (mire-o), junto de uma das suas danças."} ::
Serenidade dos Anciões :: mod:sab/dia ::  :: {"fx":{"lines":"vontade +1 divino","seconds":60}} ::
Solução :: 4/dia ::  :: {"all":true,"fx":{"lines":"vontade +2 moral\ncura +1d10 | descritor:cura\ncura +1xmod-car | descritor:cura","seconds":60},"note":"Metade do seu mod. de Carisma em aliados, a 12 m (mire-os); a cura vale para magias com descritor [cura]. Não se soma."} ::
Soprar como um Dragão :: 1/dia ::  :: {"all":true,"save":{"kind":"reflex","cd":"10+meio-nivel+mod:car","effect":"half"},"note":"Cone de 9 m, fogo, frio, elétrico ou ácido à escolha: 1d6 por nível de personagem (role à mão; mire os alvos)."} ::
Sorte Diária :: 2/dia :: pericias:todas vantagem | gasta 1 uso ::  ::
Talento Nato :: 1/dia :: pericias:atr-car +5 moral | gasta 1 uso ::  ::
Teste de Coragem :: mod:car/dia ::  :: {"all":true,"save":{"kind":"will","cd":"15+meio-nivel+mod:car","effect":"negates"},"note":"Inimigos que o ouçam, a pelo menos 18 m (mire-os), seguem a regra de Desafio (à mão)."} ::
Tiro na Cabeça :: 1/dia ::  :: {"note":"Ação de rodada completa: um ataque com pistola contra humanoide não amorfo a pelo menos 12 m; se acertar, Fortitude CD 10 + dano causado ou morre (à mão)."} ::
Tradição dos Santuários :: 1/dia :: pericia:conhecimento-religiao +2 racial ; vontade +1 racial | contra medo e compulsão mental ; vontade vantagem | 1 vez por dia ::  ::
Vigor Renovado :: 1/dia ::  :: {"heal":"1d8+nivel+mod:con"} ::
Vigor Renovado Maior :: 2/dia ::  :: {"heal":"4d8+nivel+mod:con"} ::
Vitalidade Impenetrável :: 3/dia ::  :: {"tempF":"mod:con","note":"Duram 5 rodadas ou até acabarem; metade de uma ação de movimento para passar a um aliado visível a pelo menos 9 m (à mão)."} ::
Vontade de Viver :: 1/dia ::  :: {"menu":[{"n":"+16 em teste de morte","u":{"note":"Some +16 ao teste de morte."}},{"n":"26 PV temporários (1 h)","u":{"temp":26}},{"n":"+6 sorte em Vontade (1 min)","u":{"fx":{"lines":"vontade +6 sorte","seconds":60}}}]} ::
Ímpeto Orc :: mod:con/dia ::  :: {"note":"Anda 3 m sem ataques de oportunidade e sem gastar a ação de movimento (à mão)."} ::
Amuleto da Proteção Corporal :: 99/dia ::  :: {"absorb":{"types":["todos"],"sources":["critico","brutal"]},"note":"8 h a partir do nascer do sol: corta os primeiros 99 pontos de dano de fontes críticas ou brutais."} ::
Capa da Absorção Elemental :: 99/dia ::  :: {"absorb":{"types":["elemento"],"heal":true},"note":"8 h a partir do nascer do sol: converte 99 pontos do elemento escolhido em PV."} ::  ::  :: ?Qual elemento? ;; Fogo ;; Frio ;; Elétrico ;; Ácido
Escaravelho de Proteção :: 209/carga ::  :: {"absorb":{"types":["necrotico"]},"note":"Absorve 209 pontos de dano necrótico e some. Também +4 de moral em testes de morte (à mão)."} ::
Proteção Elemental Crítica Menor :: mod:con/dia ::  :: {"react":["pv-30"],"fx":{"lines":"resistencia-dano fogo 10\nresistencia-dano frio 10\nresistencia-dano eletrico 10\nresistencia-dano acido 10","seconds":null,"rounds":"5+mod:con"}} ::
Proteção Elemental Crítica Maior :: mod:con/dia ::  :: {"react":["pv-10"],"fx":{"lines":"resistencia-dano fogo 17\nresistencia-dano frio 17\nresistencia-dano eletrico 17\nresistencia-dano acido 17","seconds":null,"rounds":"9+mod:con"}} ::
Bracelete de Vida Divina Temporária ::  ::  :: {"tempF":"1d6+1d10+1d12","note":"Use ao conjurar magia de até 5º círculo; dura 5 turnos ou até acabar."} ::
Botas do Refinamento Curativo :: 3/dia ::  :: {"heal":"{1d8*refinos}","note":"1d8 por refinamento somado dos seus itens."} ::
Braceletes do Refinamento Ofensivo :: 3/dia ::  :: {"fx":{"lines":"dano +{1d4*refinos}","seconds":60}} ::
Manopla do Primeiro Ferimento ::  ::  :: {"fx":{"lines":"dano +1d6\ndano +1 | armas","seconds":null,"rounds":"5"},"note":"Ative quando você causar o primeiro dano do combate."} ::
Arma Natural Aprimorada ::  :: passo-dado +1 | arma-natural ::  ::  ::
Garras Animalescas ::  :: passo-dado +1 | arma-natural ::  ::  ::
Estrondo Potente ::  ::  :: {"over":"grito-camazotz","dmg":"3d6+3+mod:con sonico"} ::
Defesa no Susto Maior ::  ::  :: {"over":"defesa-no-susto","fx":{"lines":"ca +5 sorte\nrd 4\nreflexo -5","seconds":null}} ::
Alma da Mãe Natureza Aprimorada ::  ::  :: {"over":"alma-da-mae-natureza","heal":"1d20+2d10+mod:con+mod:sab"} ::
Escaramuça Aprimorada ::  ::  :: {"over":"escaramuca","fx":{"lines":"dano +{dado}\ndano +{mesmos:4}","seconds":null,"rounds":"1"}} ::
Escaramuça Sábia ::  ::  :: {"over":"escaramuca","fx":{"lines":"dano +{dado}\ndano +{qtd}","seconds":null,"rounds":"1"}} ::
Entrada Triunfal ::  ::  :: {"tempF":"1d20+nivel+mod:car","note":"Quando você for o primeiro na iniciativa; dura 5 rodadas; soma com outros PV temporários."} ::
Canonizar em Sangue ::  ::  :: {"tempF":"3d8+3","note":"Some o valor natural TOTAL de Constituição (à mão). Duram 1 h + mod. de Constituição em horas. Após 3 usos de Ritual Sombrio no dia."} ::
Dança de Guerra ::  ::  :: {"fx":{"lines":"aliados9:dano +1d4 | com armas\naliados9:dano +1 | com armas mágicas","seconds":null},"note":"Enquanto mantiver Dançar com os Lobos; alcance da dança."} ::
Eclético ::  :: pericia:{escolha1} +1 inerente ; pericia:{escolha2} +1 inerente ; pericia:{escolha3} +1 inerente ::  ::  ::  :: ?[1,1,1] Quais perícias? ;; --- Física ;; @fisicas ;; --- Mental ;; @mentais ;; --- Social ;; @sociais
Anel da Feitiçaria ::  :: dano-magia +1d6xcirculo ::  ::
Manopla da Bruxa :: 3/dia ::  :: {"fx":{"lines":"dano-magia +1d6xcirculo/6 cortante | alvo-unico","seconds":null,"rounds":"1"},"note":"Só a próxima magia com uma única criatura como alvo."} ::
Propriedades Arcanas ::  :: flamejante> dano +1d4 fogo | com arma de Modelar Arma ; congelante> dano +1d4 frio | com arma de Modelar Arma ; voltaica> dano +1d4 eletrico | com arma de Modelar Arma ; caustica> dano +1d4 acido | com arma de Modelar Arma ; radiante> dano +1d4 radiante | com arma de Modelar Arma ; necrotica> dano +1d4 necrotico | com arma de Modelar Arma ; barulhenta> dano +1d4 sonico | com arma de Modelar Arma ; arcana> dano +1d4 energia | com arma de Modelar Arma ; impactante> dano +5 | contra construtos, com arma de Modelar Arma ; perfurante> ignora-rd +3 | com arma de Modelar Arma ; precisa> ataque +5 sorte | só para confirmar críticos, com arma de Modelar Arma ::  ::  ::  :: ?Qual propriedade arcana? ;; Flamejante ;; Congelante ;; Voltaica ;; Cáustica ;; Radiante ;; Necrótica ;; Barulhenta ;; Arcana ;; Impactante ;; Perfurante ;; Precisa ;; Expansiva
Maestria em Terreno ::  :: aquatico> deslocamento +3 | submerso ou na água até a cintura ; deserto> fortitude +4 moral | só contra exaustão, em deserto ; floresta> pericia:percepcao +1 intuicao | em florestas ; floresta> pericia:furtividade +1 intuicao | em florestas ; colina> pericia:conhecimento-construcao +2 intuicao | em colinas rochosas ; pantano> vontade +1 profano | em pântano ; montanha> pericia:atletismo +4 moral | em montanhas ; planicie> pericia:percepcao +3 moral | em planícies ; planicie> deslocamento +1.5 | em planícies ::  ::  ::  :: ?Qual terreno? ;; Aquático ;; Deserto ;; Floresta ;; Colina ;; Pântano ;; Montanha ;; Planície ;; Subterrâneo
Novo Estandarte ::  :: resistencia> aura12:resistencia +1 divino ; defesa> aura12:ca +2 deflexao ::  ::  ::  :: ?Qual estandarte? ;; Resistência ;; Defesa ;; Vida ;; Segurança
Dança Macabra ::  ::  :: {"all":true,"dmg":"1d4 necrotico","note":"Role 1d4 POR QUADRADO que o oponente se deslocar (não mortos-vivos, a 18 m, que a vejam); sem teste; ele recupera metade dos PV (à mão). Você perde metade do mod. de Destreza na CA e sofre ataques corpo a corpo com vantagem enquanto dançar."} ::
Distanciamento Matemático ::  ::  :: {"dmg":"1d12 energia","note":"+1d12 POR METRO de distância (3 a 72 m) em magias arcanas ofensivas: some os dados à mão (ex.: 12 m = +12d12)."} ::
Múltiplo de ::  ::  :: {"dmg":"3d6 energia","note":"Só se o dano final da magia arcana ofensiva for múltiplo de 3; some ao total (à mão)."} ::
Bushido ::  ::  :: {"note":"Acumule pontos ao acertar com arma de duas mãos; em combate, gaste TODOS de uma vez: cancela esse dano de um ataque contra você, ou (metade dos pontos) soma ao dano. Contagem à mão."} ::
Redenção ::  ::  :: {"fx":{"lines":"estado redencao","seconds":null,"rounds":"4+mod:car"},"note":"Um aliado a 9 m: quando ele receber dano você recebe metade igualmente (aplique à mão)."} ::
Reserva de Éter ::  ::  :: {"menu":[{"n":"Recuperar PV (1 ponto)","u":{"heal":"1d8"}},{"n":"Recuperar 1 espaço de magia (1 ponto)","u":{"slot":9,"slotUpTo":true}}],"note":"Reserva de 3+mod. de Constituição+nível de conjurador: conte os pontos à mão."} ::
Núvem de Temperos ::  ::  :: {"all":true,"fx":{"lines":"ataque -1\npericia:percepcao -2\npericia:concentracao -2","seconds":60},"note":"Custa 21 PO. Nuvem de 9 m de raio, 1 min: d20 com desvantagem; conjuradores 40% de perder a magia (à mão). Mire os afetados."} ::
Olhos de Falcão ::  ::  :: {"note":"Alcance de arcos e bestas +12 m e +2 (em vez de +1) de Tiro a Queima Roupa (à mão)."} ::
Modelagem Reativa ::  ::  :: {"fx":{"lines":"resistencia +9 sorte","seconds":null,"rounds":"1"},"note":"Só em testes contra malefícios surpresa; a arma é aniquilada (à mão)."} ::
Equilíbrio Natural ::  :: pericia:acrobacia +2 racial | para evitar ser derrubado ::  :: Levantar-se com ação rápida (à mão).
Quebrar a Forma Aprimorada ::  ::  :: {"over":"quebrar-a-forma","dmg":"4d8+2 energia"} ::
Raciocínio Apurado ::  :: pericia:{escolha1} +1 inerente ; pericia:{escolha2} +1 moral ::  ::  ::  :: ?[5,1] Quais perícias? ;; --- Cinco perícias mentais (+1 inerente) ;; @mentais ;; --- Um conhecimento (+1 moral) ;; @conhecimentos
Livre Arbítrio ::  :: fortitude> fortitude +1 inerente ; reflexo> reflexo +1 inerente ; vontade> vontade +1 inerente ::  ::  ::  :: ?Qual teste de resistência? ;; Fortitude ;; Reflexo ;; Vontade
Terceiro Olho da Vida Extra ::  ::  :: {"count":10,"tempF":"16+mod:con","note":"Use a cada ataque que acertar (1 marcador); no 10º libera o escudo por 1 min. Não acumule marcadores com PV temporários ativos (à mão)."} ::
Anel de Absorver Magias :: 9/dia ::  :: {"menu":[{"n":"Magia de 1º círculo (1 usos)","u":{"heal":"1d10","cost":1}},{"n":"Magia de 2º círculo (2 usos)","u":{"heal":"2d10","cost":2}},{"n":"Magia de 3º círculo (3 usos)","u":{"heal":"3d10","cost":3}},{"n":"Magia de 4º círculo (4 usos)","u":{"heal":"4d10","cost":4}},{"n":"Magia de 5º círculo (5 usos)","u":{"heal":"5d10","cost":5}},{"n":"Magia de 6º círculo (6 usos)","u":{"heal":"6d10","cost":6}},{"n":"Magia de 7º círculo (7 usos)","u":{"heal":"7d10","cost":7}},{"n":"Magia de 8º círculo (8 usos)","u":{"heal":"8d10","cost":8}},{"n":"Magia de 9º círculo (9 usos)","u":{"heal":"9d10","cost":9}}],"note":"Absorve os primeiros 9 NÍVEIS de magias lançadas contra você; cura 1d10 por nível."} ::
Selo Elemental ::  ::  :: {"count":3,"fx":{"lines":"rm +14\nrm +1xmod-sab\nresistencia +4 divino","seconds":60},"tempF":"24+mod:sab","note":"Marque 1 carga ao usar Invocar Elemental; na 3ª libera os bônus (1 min)."} ::
Selo da Terra ::  ::  :: {"count":3,"fx":{"lines":"rd 7 perfurante\nrd 5 cortante\nfortitude +3 divino","seconds":60},"note":"Marque 1 carga ao usar Manipular Rochas; na 3ª libera os bônus (1 min)."} ::
Selo da Vegetação ::  ::  :: {"count":3,"fx":{"lines":"regeneracao 3\nresistencia-dano eletrico 9","seconds":60},"note":"Marque 1 carga ao usar Manipular Plantas; na 3ª libera (1 min). +2 divino contra sono, paralisia e medo (à mão)."} ::
Selo do Magma ::  ::  :: {"count":3,"fx":{"lines":"dano +1d4 fogo | corpo a corpo\nresistencia-dano frio 10","seconds":60},"note":"Marque 1 carga ao usar Manipular Fogo; na 3ª libera (1 min). +2 divino contra exaustão (à mão)."} ::
# ==== tbl-rd.txt
# reducao de dano por fonte (motor de fonte: magia, arma)
Escudo de Absorção Mágica ::  :: resistencia-dano magia 21 ::  :: Também vale para magias em área em que não é o alvo principal (aplique à mão).  ::
Robe Comedor de Magia ::  :: resistencia-dano magia 19 ::  ::  ::
Manto do Morcego ::  :: pericia:furtividade +5 competencia ; pericia:percepcao +4 competencia ; resistencia-dano sonico 26 ::  :: Queda livre: 80% de planar (à mão). ::
# ==== tbl-s1.txt
# escudos/armaduras: ativação de resistência e bônus condicional
Escudo do Fogo Astral ::  ::  :: {"fx":{"lines":"resistencia-dano fogo 9 ; resistencia-dano radiante 9","seconds":36},"note":"Ative ao receber uma magia divina de Cura: resistência 9 a fogo e radiante por 6 rodadas."} ::
Escudo do Frio Medonho ::  ::  :: {"fx":{"lines":"resistencia-dano frio 9 ; resistencia-dano necrotico 9","seconds":36},"note":"Ative ao receber uma magia divina de Cura: resistência 9 a frio e necrótico por 6 rodadas."} ::
Escudo do Trovão Sônico ::  ::  :: {"fx":{"lines":"resistencia-dano eletrico 9 ; resistencia-dano sonico 9","seconds":36},"note":"Ative ao receber uma magia divina de Cura: resistência 9 a eletricidade e sônico por 6 rodadas."} ::
Escudo do Ácido Energético ::  ::  :: {"fx":{"lines":"resistencia-dano acido 9 ; resistencia-dano energia 9","seconds":36},"note":"Ative ao receber uma magia divina de Cura: resistência 9 a ácido e energia por 6 rodadas."} ::
Peitoral de Aço das Profundezas ::  :: pericia:atletismo +5 circunstancia | dentro d'água ::  :: Dentro d'água também: RD 7/concussivo e resistência 7 a eletricidade (aplique à mão).
# ==== tbl-s2.txt
# acessórios com ativação simples
Anel da Defesa Rápida (I) :: 3/dia ::  :: {"fx":{"lines":"ca +3 sorte","seconds":12}} ::
Anel da Defesa Rápida (II) :: 3/dia ::  :: {"fx":{"lines":"ca +5 sorte","seconds":12}} ::
Anel da Defesa Rápida (III) :: 3/dia ::  :: {"fx":{"lines":"ca +6 sorte","seconds":12}} ::
Anel da Natação (I) ::  :: pericia:atletismo +3 competencia | ao nadar ::  ::
Anel da Natação (II) ::  :: pericia:atletismo +4 competencia | ao nadar ::  ::
Botas do Despertar :: 3/dia ::  :: {"fx":{"lines":"ca +6 sorte | contra ataques de oportunidade","seconds":60}} :: O deslocamento fica dobrado enquanto durar (ajuste à mão).
Bracelete da Precisão :: 4/dia ::  :: {"fx":{"lines":"ataque +2 competencia","seconds":12}} :: Ative antes de rolar o ataque.
Capa da Pontaria Precisa :: 3/dia ::  :: {"fx":{"lines":"ataque +1 sorte | em ataques à distância","seconds":3600}} ::
Luvas de Manobrar Varinhas ::  :: pericia:usar-instrumentos-magicos +3 sorte | somente com varinhas ::  ::
Luvas das Manobras Incríveis ::  :: pericias:atr-for +1 competencia ::  :: +4 moral em agarrar, encontrão e derrubar (aplique à mão).
Anel Elemental Menor ::  :: dano-magia +1 | magia do elemento escolhido ::  :: Escolha o elemento ao adquirir.
Anel Elemental Maior ::  :: dano-magia +2 | magia do elemento escolhido ::  :: Escolha o elemento ao adquirir.
# ==== tbl-t1.txt
# ferramentas: bônus condicional de perícia (liga/desliga no teste)
Ferramenta de Ladino ::  :: pericia:operar-mecanismos +2 circunstancia | ao abrir portas ou operar armadilhas ::  :: Ladino recebe +4 em vez de +2 (ajuste à mão).
Ferramenta para Escalada ::  :: pericia:atletismo +2 moral | em escaladas ::  ::
Kit de Artesão ::  :: pericia:oficios +2 circunstancia | ao construir algo ::  ::
Kit de Disfarce :: 10/carga :: pericia:disfarces +2 circunstancia | usando o kit ::  ::
Kit de Falsificação :: 30/carga :: pericia:falsificacao +2 circunstancia | ao falsificar documentos ::  ::
Kit de Mercador ::  :: pericia:avaliacao +2 circunstancia | ao avaliar objetos ::  ::
Kit de Primeiros Socorros :: 12/carga :: pericia:medicina +2 circunstancia | usando o kit ::  ::
# ==== tbl-uses.txt
# usos extras (gerado)
Adrenalina Pura Adicional ::  :: usos:adrenalina-pura +3 ::  ::  ::
Amplificar Violência Adicional ::  :: usos:amplificar-violencia +3 ::  ::  ::
Canalizar Adicional ::  :: usos:canalizar-fe +1 ::  ::  ::
Comandar Guia ::  :: usos:materializar-guia +1 ::  ::  ::
Desconcentrar Adicional ::  :: usos:desconcentrar +3 ::  ::  ::
Desencantar Adicional ::  :: usos:desencantar +3 ::  ::  ::
Disparar com mais Violência ::  :: usos:atirar-no-peito +2 ::  ::  ::
Elogiar Adicional ::  :: usos:elogiar +3 ::  ::  ::
Força Violenta Adicional ::  :: usos:forca-violenta +3 ::  ::  ::
Força Violentíssima Adicional ::  :: usos:forca-violentissima +3 ::  ::  ::
Invocar o Totem Adicional ::  :: usos:invocar-o-totem +4 ::  ::  ::
Persuadir Adicional ::  :: usos:persuadir +3 ::  ::  ::
Proteção do Guia Adicional ::  :: usos:protecao-do-guia +2 ::  ::  ::
Rajada de Flechas Maior Adicional ::  :: usos:rajada-de-flechas-maior +3 ::  ::  ::
Rajada de Flechas Menor Adicional ::  :: usos:rajada-de-flechas-menor +3 ::  ::  ::
Rajada de Flechas Superior Adicional ::  :: usos:rajada-de-flechas-superior +3 ::  ::  ::
Treinado em Porões ::  :: pericia:furtividade +1 moral ; usos:lutar-sujo +2 ::  ::  ::
Truque do Tronco Adicional ::  :: usos:truque-do-tronco +4 ::  ::  ::
Pasmar ::  3+mod:car/dia ::  ::  ::
Pasmar Adicional ::  :: usos:pasmar +3 ::  ::  ::
# ==== tbl-w1.txt
# armas mágicas (6ª coluna = regras de dano/ataque da arma)
Adaga do Assassino ::  ::  ::  :: Crítico: Fortitude CD 22 ou +4d6 de ácido (rolagem à mão). :: dados 1d4 necrotico
Arco Longo Rompedor ::  :: cura-recebida +1d6 | descritor:cura ::  ::  ::
Bordão do Juízo Final :: 1/dia :: rd 30 radiante :: {"cast":"Juízo Final"} ::  ::
Cimitarra da Destruição :: 2/dia ::  :: {"arm":{"rules":"dados 3d4 alvo=caido","attacks":1,"seconds":60}} :: Ação rápida: o PRÓXIMO ataque causa +3d4 de dano, só se o alvo estiver com a condição Caído (vale para um único ataque).
Espada Curta da Sorte :: 1/dia :: resistencia +1 sorte ::  :: Ação rápida: refaz um ataque que errou (botão «Refazer ataque» no cartão do ataque errado; fica com a nova jogada).
Espada Grande da Lâmina do Sol ::  :: resistencia-dano fogo 10 ::  :: Perto de corruptor (9 m) vira +5 (ajuste o bônus à mão). :: dados 2d6 radiante alvo=corruptor
Espada Longa de Frio Congelante ::  :: resistencia-dano fogo 10 ::  ::  :: dados 1d8 frio
Espada Longa do Relâmpago :: 3/dia ::  :: {"cast":"Relâmpago"} ::  ::
Espada Longa Feral ::  ::  ::  ::  :: dados 3d4 alvo=animal
Espada Longa Vingadora Sagrada ::  :: rm +5 ::  :: A RM soma o nível de personagem; nas mãos de paladino +5 (ajuste à mão). :: dados 2d8 radiante
Lança Longa Matadora de Dragões ::  ::  ::  ::  :: dados 9d12 alvo=dragao
Maça da Punição ::  ::  ::  ::  :: dados 3d6 alvo=besta-magica
Maça Estrela da Caça aos Orcs ::  ::  ::  ::  :: ataque +2 alvo=humanoide-monstruoso
Maça Estrela da Eucaristia :: 1/dia :: atributo:sab +2 moral :: {"cast":"Eucaristia"} ::  ::
Machado de Batalha da Força Bruta ::  :: atributo:for +4 moral ::  ::  ::
Martelo da Desconstrução :: 1/dia ::  :: {"fx":{"lines":"ignora-armadura 1","seconds":60}} :: Ação livre: por 1 min ignora a CA de armadura e natural do alvo (escudo à mão). :: dados 1d10 alvo=constructo
Mangual Pesado do Escorpião ::  :: resistencia-dano acido 20 ::  :: Dano 23+: Fortitude CD 29 ou +4d8 de ácido (à mão).
Tridente Curto da Explosão Elemental ::  :: resistencia-dano fogo 3 ; resistencia-dano frio 3 ; resistencia-dano eletrico 3 ::  :: Crítico: +1d10 de fogo, frio e eletricidade (à mão).
# ==== tbl-w2.txt
# armas: dano extra e investida
Espada Longa da Luz Flamejante ::  ::  ::  :: O dano extra de fogo só vale se não estiver de noite (confira à mão). :: dados 1d10 fogo
Machado de Batalha Estilhaçador ::  ::  ::  :: Metade do dano atinge criaturas a 1,5 m do alvo (aplique à mão). :: dados 2d8 alvo=constructo
Arco do Juramento :: 7/dia ::  :: {"fx":{"lines":"ataque +4 competencia","seconds":60}} :: +1d10 contra quem causou dano ao portador (24 h; à mão).
Arco do Impacto Profundo :: 3/dia ::  :: {"arm":{"rules":"dano {for}","attacks":1,"seconds":60}} :: Ação rápida: o PRÓXIMO ataque soma o seu modificador de Força ao dano (declare antes de rolar o dano; uma vez por ataque). Dano 18 ou mais: o sistema pede o teste de Força CD 27 do alvo; empurrá-lo 1,5 m é à mão.
Soqueira Extrema ::  ::  ::  ::  :: dano +2
Soqueira de Cravos ::  ::  ::  ::  :: dano +1
Soqueira de Lâminas ::  ::  ::  ::  :: dano +1
Lança ::  ::  ::  ::  :: dano +2 acao=charge
Lança Longa ::  ::  ::  ::  :: dano +3 acao=charge
Lança de Cavalaria ::  ::  ::  ::  :: dano +4 acao=charge
# ==== tbl-z1.txt
# motores de escolha, escala, corrida/voo e ignorar RD (0.35.0)
Foco em Arma ::  :: ataque +1 sorte | arma:{arma} ::  ::  ::
Foco em Arma Maior ::  :: ataque +1 sorte | arma:{arma} ::  ::  ::
Especialização em Arma ::  :: dano +2 | arma:{arma} ::  ::  ::
Especialização em Arma Maior ::  :: dano +2 | arma:{arma} ::  ::  ::
Golpe Letal ::  :: dano +1d4 | arma:{arma} ::  ::  ::
Foco em Magia ::  :: cd +1 | escola:{escola} ::  ::  ::
Foco em Magia Maior ::  :: cd +1 | escola:{escola} ::  ::  ::
Foco Elemental ::  :: cd +1 | descritor:{elemento} ::  ::  ::
Foco Elemental Maior ::  :: cd +1 | descritor:{elemento} ::  ::  ::
Maestria em Especialização ::  :: cd +2 | escola:{escola} ::  ::  ::
Especialização ::  :: cd +1 | escola:{escola} ::  ::  ::
Especializção ::  :: cd +1 | escola:{escola} ::  ::  ::
Foco em Perícia ::  :: pericia:{pericia} +3 inerente ::  ::  ::
Focado e Inteligente ::  :: pericia:{pericia} +4 inerente ::  ::  ::
Conhecimento Trivial ::  :: pericia:{pericia} +1 competencia ::  ::  ::
Instruído ::  :: pericia:{conhecimento} +4 competencia ::  ::  ::
Voz da Experiência ::  :: pericia:{conhecimento} +4 racial ::  ::  ::
Cura Ampliada ::  :: cura +2xcirculo | descritor:cura ::  ::  ::
Dádiva Divina ::  :: resistencia-dano necrotico 3+meio-nivel ; resistencia-dano radiante 3+meio-nivel ::  ::  ::
Nascido da Necrópole ::  :: resistencia-dano necrotico 9+meio-nivel ::  ::  ::
Corpo Dissonante ::  :: resistencia-dano sonico 9+mod:con ; resistencia-dano radiante 9+mod:con ::  ::  ::
Resistência Biotecnológica ::  :: resistencia-dano eletrico 7+mod:con ; resistencia-dano energia 7+mod:con ; resistencia-dano sonico 7+mod:con ::  ::  ::
Sangue Astral ::  :: rm +11 ; rm +1xnivel ; resistencia +2 racial | contra magias com o descritor compulsao mental ::  ::  ::
Devastador ::  :: ignora-rd 5 ::  ::  ::
Corrida ::  :: corrida 3 ::  ::  ::
Cascos de Ferro ::  :: corrida 3 ::  ::  ::
Corpo Equino ::  :: corrida 3 ; pericia:atletismo +2 racial | sem escalada ::  ::  ::
Asas de Anjo ::  :: voo 12 ::  ::  ::
Asas de Demônio ::  :: voo 12 ::  ::  ::
# ==== tbl-z10.txt
Tempero ::  ::  ::  :: A linha de tempero muda o efeito dos pratos de Petiscos e Cocção (escolha uma vez). ::  :: ?Qual linha de tempero? ;; Salgado ;; Doce ;; Amargo ;; Azedo ;; Umami
Petiscos ::  ::  :: {"menu":[{"n":"Espetinho de carne","u":{"fx":{"lines":"ataque +1 moral","seconds":60}},"f":{"salgado":{"sec":1800}}},{"n":"Pudim de ovos","u":{"fx":{"lines":"fortitude +1 moral","seconds":60}},"f":{"doce":{"note":"Variação do tempero: veja a habilidade."}}},{"n":"Salada mista","u":{"fx":{"lines":"reflexo +1 moral","seconds":60}},"f":{"amargo":{"note":"Variação do tempero: veja a habilidade."}}},{"n":"Suco de ervas","u":{"fx":{"lines":"vontade +1 moral","seconds":60}},"f":{"azedo":{"note":"Variação do tempero: veja a habilidade."}}},{"n":"Casquinha de Siri","u":{"fx":{"lines":"ca +1 moral","seconds":60}},"f":{"umami":{}}},{"n":"Azeitona com morango","u":{"fx":{"lines":"dano +1 alimenticio","seconds":60},"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{},"doce":{},"amargo":{},"azedo":{"sec":1800},"umami":{"sec":1800}}},{"n":"Farofa de banana","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"note":"Variação do tempero: veja a habilidade."},"doce":{"note":"Variação do tempero: veja a habilidade."},"amargo":{"note":"Variação do tempero: veja a habilidade."},"azedo":{"note":"Variação do tempero: veja a habilidade."},"umami":{"note":"Variação do tempero: veja a habilidade."}}},{"n":"Salame com jiló","u":{"stamina":2}},{"n":"Bolinho de feijão","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pão com sorvete","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Minhoca frita","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Escondidinho de quiabo","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}}],"note":"Prepare (10 min, 1 PO) e consuma: escolha o petisco. O tempero da ficha ajusta o efeito. Partes marcadas à mão não são automáticas."} ::
Cocção ::  ::  :: {"menu":[{"n":"Churrasco de aberração","g":"Aberração","u":{"fx":{"lines":"atributo:for +4 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"estado visao-verdadeira","seconds":60}},"azedo":{"fx":{"lines":"atributo:des +2 alimenticio","seconds":60}},"umami":{"temp":19}}},{"n":"Ensopado de fígado","g":"Aberração","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +2 alimenticio","seconds":60}},"amargo":{"note":"Variação do tempero: veja a habilidade."},"azedo":{"fx":{"lines":"atributo:des +1 alimenticio","seconds":60}},"umami":{"fx":{"lines":"regeneracao 1","seconds":60}}}},{"n":"Carne Frita","g":"Animal","u":{"fx":{"lines":"ataque +1 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"reflexo +1 alimenticio","seconds":60}},"amargo":{"heal":"1d6"},"azedo":{"note":"Variação do tempero: veja a habilidade."},"umami":{"fx":{"lines":"deslocamento +1.5","seconds":60}}}},{"n":"Carne crua temperada","g":"Animal","u":{"heal":"1d8+1"}},{"n":"Olhos assados","g":"Besta Mágica","u":{"fx":{"lines":"vontade +4 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"reflexo +1 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"atributo:int +2 alimenticio","seconds":60}},"umami":{"fx":{"lines":"atributo:sab +2 alimenticio","seconds":60}}}},{"n":"Farofa de tentáculos","g":"Besta Mágica","u":{"fx":{"lines":"atributo:int +4 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"atributo:des +2 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"rm +20","seconds":60}},"azedo":{"fx":{"lines":"atributo:car +2 alimenticio","seconds":60}},"umami":{"fx":{"lines":"ataque +4 alimenticio","seconds":60}}}},{"n":"Parafuso empanado","g":"Constructo","u":{"fx":{"lines":"fortitude +4 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"ataque +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"atributo:for +1 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"rd 13 concussivo","seconds":60}},"umami":{"fx":{"lines":"rd 15","seconds":60}}}},{"n":"Engrenagem frita","g":"Constructo","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Chifre recheado","g":"Corruptor Demônio","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"vontade +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"reflexo +1 alimenticio","seconds":60}},"umami":{"fx":{"lines":"resistencia-dano necrotico 11","seconds":60}}}},{"n":"Dedo frito","g":"Corruptor Demônio","u":{"fx":{"lines":"resistencia-dano acido 19\nresistencia-dano fogo 19","seconds":60}}},{"n":"Sorvete de essência","g":"Corruptor Morto - Vivo (incorpóreo)","u":{"fx":{"lines":"atributo:car +3 competencia","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +2 alimenticio","seconds":60}},"amargo":{"note":"Variação do tempero: veja a habilidade."},"azedo":{"heal":"11"},"umami":{"temp":17}}},{"n":"Ectoplasma com gelo","g":"Corruptor Morto - Vivo (incorpóreo)","u":{"fx":{"lines":"rm +19\nrm +1xmod-car","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"vontade +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"rd 19 bem","seconds":60}},"azedo":{"fx":{"lines":"atributo:des +1 alimenticio","seconds":60}},"umami":{"stamina":1}}},{"n":"Cérebro com minhoca","g":"Corruptor Morto - Vivo","u":{"fx":{"lines":"resistencia-dano necrotico 21","seconds":60}},"f":{"salgado":{"fx":{"lines":"atributo:for -1 alimenticio","seconds":60}},"doce":{"fx":{"lines":"atributo:des -1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"atributo:sab -1 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"atributo:car -1 alimenticio","seconds":60}},"umami":{"fx":{"lines":"vontade -1 alimenticio","seconds":60}}}},{"n":"Osso ralado","g":"Corruptor Morto - Vivo","u":{"fx":{"lines":"rd 20 concussivo","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"ca +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"azedo":{"note":"Variação do tempero: veja a habilidade."},"umami":{"fx":{"lines":"resistencia-dano acido 9","seconds":60}}}},{"n":"Filé de escamas mau passada","g":"Dragão","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"resistencia +3 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"ca +4 sorte","seconds":60}},"azedo":{"fx":{"lines":"rd 31 cortante","seconds":60}},"umami":{"fx":{"lines":"rm +39","seconds":60}}}},{"n":"Bife de coração","g":"Dragão","u":{"fx":{"lines":"ataque +5 alimenticio","seconds":60},"temp":45},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"voo +36","seconds":60}},"amargo":{"fx":{"lines":"fortitude +5 alimenticio","seconds":60}},"azedo":{"note":"Variação do tempero: veja a habilidade."},"umami":{"note":"Variação do tempero: veja a habilidade."}}},{"n":"Molho quente","g":"Elemental","u":{"fx":{"lines":"imunidade-dano fogo","seconds":60}},"f":{"salgado":{"fx":{"lines":"atributo:for +2 alimenticio","seconds":60}},"doce":{"fx":{"lines":"atributo:des +2 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"atributo:int +2 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"atributo:sab +2 alimenticio","seconds":60}},"umami":{"fx":{"lines":"atributo:car +2 alimenticio","seconds":60}}}},{"n":"Molho frio","g":"Elemental","u":{"fx":{"lines":"imunidade-dano frio","seconds":60}},"f":{"salgado":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"doce":{"fx":{"lines":"reflexo +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"vontade +1 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"ca +1 alimenticio","seconds":60}},"umami":{"fx":{"lines":"resistencia +3 alimenticio","seconds":60}}}},{"n":"Tendões fritos","g":"Extra - Planar","u":{"fx":{"lines":"resistencia-dano energia 17","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"atributo:des +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"atributo:int +2 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"atributo:sab +3 alimenticio","seconds":60}},"umami":{"fx":{"lines":"atributo:car +4 alimenticio","seconds":60}}}},{"n":"Sopa de essência","g":"Extra - Planar","u":{"fx":{"lines":"rd 17 caotico","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"deslocamento +3","seconds":60}},"amargo":{"fx":{"lines":"ca +2 deflexao","seconds":60}},"azedo":{"fx":{"lines":"atributo:sab +2 alimenticio\natributo:car +2 alimenticio","seconds":60}},"umami":{"fx":{"lines":"atributo:for +1 alimenticio\natributo:des +1 alimenticio","seconds":60}}}},{"n":"Assinha frita","g":"Fada","u":{"fx":{"lines":"vontade +4 alimenticio","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"atributo:int +2 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"atributo:sab +2 alimenticio","seconds":60}},"azedo":{"fx":{"lines":"atributo:car +3 alimenticio","seconds":60}},"umami":{"fx":{"lines":"deslocamento +1.5","seconds":60}}}},{"n":"Perna desfiada","g":"Fada","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"atributo:des +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"ca +1 deflexao","seconds":60}},"azedo":{"fx":{"lines":"atributo:sab +3 alimenticio\natributo:car +3 alimenticio","seconds":60}},"umami":{"fx":{"lines":"atributo:car +4 alimenticio\natributo:des +4 alimenticio","seconds":60}}}},{"n":"Ossos com caramelo","g":"Gigante","u":{"fx":{"lines":"atributo:for +5 alimenticio","seconds":60}},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +1 alimenticio","seconds":60}},"amargo":{"note":"Variação do tempero: veja a habilidade."},"azedo":{"fx":{"lines":"ataque +2 alimenticio","seconds":60}},"umami":{"temp":22}}},{"n":"Farofa de unha do pé","g":"Gigante","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."},"f":{"salgado":{"sec":1800},"doce":{"fx":{"lines":"fortitude +1 alimenticio\nreflexo +1 alimenticio","seconds":60}},"amargo":{"fx":{"lines":"rd 3","seconds":60}},"azedo":{"fx":{"lines":"atributo:for +1 alimenticio","seconds":60}},"umami":{"fx":{"lines":"ataque +1 alimenticio","seconds":60}}}},{"n":"Orelha assada","g":"Alto Elfo","u":{"fx":{"lines":"atributo:int +2 alimenticio","seconds":60}}},{"n":"Sopa de barba","g":"Anão","u":{"fx":{"lines":"atributo:con +2 alimenticio","seconds":60}}},{"n":"Ferro assado","g":"Autômato","u":{"fx":{"lines":"atributo:con +3 alimenticio","seconds":60}}},{"n":"Olhos ao sugo","g":"Celeste","u":{"fx":{"lines":"atributo:sab +2 alimenticio","seconds":60}}},{"n":"Patas com batata","g":"Centauro","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Engrenagem azeda","g":"Cybrius","u":{"fx":{"lines":"atributo:int +4 alimenticio","seconds":60}}},{"n":"Pele seca","g":"Desalmado","u":{"fx":{"lines":"resistencia-dano necrotico 11","seconds":60}}},{"n":"Garras empanadas","g":"Draconato","u":{"fx":{"lines":"resistencia-dano fogo 9","seconds":60},"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pele sombria","g":"Drow","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Olhos com manteiga","g":"Elfo","u":{"fx":{"lines":"atributo:des +2 alimenticio","seconds":60}}},{"n":"Coração com alho","g":"Eterno","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Olhos com alho","g":"Fauno","u":{"fx":{"lines":"rm +7","seconds":60},"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Nariz assado","g":"Feral","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Osso fervido","g":"Githyanki","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Dedos fritos","g":"Gnomo","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pele frita","g":"Golias","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pé frito","g":"Halfling","u":{"fx":{"lines":"ca +2 alimenticio","seconds":60}}},{"n":"Língua assada","g":"Humano","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pata cozida","g":"Leonino","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Tromba frita","g":"Loxodonte","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Escamas salgadas","g":"Makuko","u":{"fx":{"lines":"ca +5 alimenticio","seconds":60},"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Orelhas com cebola","g":"Meio-elfo","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Músculos fritos","g":"Meio-gigante","u":{"fx":{"lines":"ataque +1 alimenticio","seconds":60}}},{"n":"Dentes doces","g":"Meio-orc","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Dentes com alho","g":"Nezumi","u":{"fx":{"lines":"reflexo +1 alimenticio","seconds":60}}},{"n":"Patas com açúcar","g":"Pandarem","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Assas fritas","g":"Pixie","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Madeira com presunto","g":"Sélvio","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Chifres salgados","g":"Tauren","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Presas salgadas","g":"Thrall","u":{"fx":{"lines":"regeneracao 3","seconds":60}}},{"n":"Chifres com morango","g":"Tiefling","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Pele assada","g":"Tritão","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}},{"n":"Dedos com farofa","g":"Wukong","u":{"note":"Parte do efeito deste prato é resolvida à mão: veja a habilidade."}}],"note":"Prato feito com carne de criatura do subtipo; o tempero da ficha ajusta o efeito. Partes marcadas à mão não são automáticas."} ::
# ==== tbl-z2.txt
# auras, aliados, companheiros e usos por classe (0.36.0)
Aura Ofensiva ::  :: aura3@aura-ofensiva:dano +1 inerente ::  :: Alcance (3/6/9 m) pela tabela da classe. ::
Aura Ofensiva Melhorada ::  :: aura3@aura-ofensiva:dano +1 inerente ::  ::  ::
Aura de Refinamento ::  :: aura9@aura-de-refinamento:dano +2 inerente | arma com a habilidade refinamento ::  ::  ::
Aura de Proteção ::  :: resistencia +1xmod-car inerente ; aliados3@aura-de-protecao:resistencia +1xmeio-mod-car inerente ::  ::  ::
Aura da Coragem ::  :: raio:aura-de-protecao +3 ::  :: Imunidade a medo (você e aliados na aura) ainda é aplicada à mão. ::
Aprimorar Aura ::  :: raio:aura-de-protecao +3 ::  ::  ::
Aura Mística ::  :: aliados6:resistencia +1 intuicao | tendencia em comum com o Mistico ::  ::  ::
Aura Mística Aprimorada ::  :: raio:aura-mistica +3 ::  ::  ::
Aumentar Aura Mística ::  :: raio:aura-mistica +3 ::  ::  ::
Aura de Azar ::  :: inimigos6@aura-de-azar:ataque -1 inerente ; inimigos6@aura-de-azar:resistencia -1 inerente ; inimigos6@aura-de-azar:pericias:todas -1 inerente ::  ::  ::
Aumentar Aura de Azar ::  :: raio:aura-de-azar +6 ; inimigos6@aura-de-azar:ataque -1 inerente ; inimigos6@aura-de-azar:resistencia -1 inerente ; inimigos6@aura-de-azar:pericias:todas -1 inerente ::  :: Alcance 12 m (tabela da classe + 6) e redutor -2. ::
Obedecer ao Dono ::  :: companheiros9:ataque +2 moral ; companheiros9:dano +2 moral ::  :: Vale em companheiros animais ligados ao Druida (aba Efeitos > Definir dono). ::
Fortalecer Elementais ::  :: companheiros:ataque +2 moral ; companheiros:dano +1 moral ; companheiros:pv-max +19 inerente ::  ::  ::
Carne Enrijecida ::  :: companheiros:ca +2 armadura-natural | zumbi de Animar os Mortos ::  ::  ::
Invocações Protetoras ::  :: companheiros:ca +3 armadura-natural | Golem ::  :: Moogle cura +9 (à mão). ::
Aumentar Invocações ::  :: companheiros:cd +1 inerente ; companheiros:dano +6 inerente | invocacao ofensiva ::  ::  ::
Comandante Esclarecido ::  :: aliados3:ataque +1 moral | tendencia em comum ::  ::  ::
Cavaleiro Amigável ::  :: aliados3:ataque +1 moral | com graduacao em Cavalgar ::  ::  ::
Portador da Autoridade ::  :: aliados6:ataque +1 moral | Carisma menor que o seu ::  ::  ::
Amigo Bondoso ::  :: aliados9:pericias:todas +1 sorte | aliado de tendencia boa ::  ::  ::
Planejador de Batalha ::  :: aliados21:iniciativa +1 moral | na rolagem de iniciativa ::  ::  ::
Escudo Fraterno ::  :: aliados1.5:ca +1 sorte | portando escudo ::  ::  ::
Baluarte Ofensivo ::  :: inimigos1.5:ataque -1 circunstancia | a montaria perto do oponente ::  ::  ::
Aliados Leais ::  :: ataque +2 moral | corpo a corpo, com 2 ou mais aliados leais a 6 m ; dano +2 moral | corpo a corpo, com 2 ou mais aliados leais a 6 m ::  ::  ::
Abrigar-se em Aliado ::  :: ca +1 sorte | a 1,5 m de aliado medio ou maior ::  ::  ::
Lutar em Falange ::  :: ca +1 sorte | escudo pesado e aliado com escudo a 1,5 m ; reflexo +1 moral | escudo pesado e aliado com escudo a 1,5 m ::  ::  ::
Ombros da Mesma Guarda ::  :: ca +2 inerente | formar bando (escudo, aliado com escudo a 1,5 m) ; ataque +1 inerente | formar bando, corpo a corpo ::  ::  ::
Dança do Broquel ::  :: ca +1 sorte | broquel, lutando na defensiva ou defesa total ::  ::  ::
Camarada ::  :: ataque +1 sorte | parceiro do talento a 6 m ou mais ; dano +1 sorte | parceiro do talento a 6 m ou mais ::  ::  ::
Plateia ::  :: ataque +1 sorte | aliado com Torcida a 9 m ; resistencia +1 sorte | aliado com Torcida a 9 m ; pericias:todas +1 sorte | aliado com Torcida a 9 m ::  ::  ::
Torcida ::  :: ataque +1 sorte | aliado com Plateia a 9 m ; resistencia +1 sorte | aliado com Plateia a 9 m ; pericias:todas +1 sorte | aliado com Plateia a 9 m ::  ::  ::
Ritmo dos Combatentes ::  :: dano +3 inerente | criatura ja acertada por aliado com o talento ; ignora-rd 3 | criatura ja acertada por aliado com o talento ::  ::  ::
Moral de Cavaleiro ::  :: ataque +1 moral | montado ; vontade +1 moral | enquanto um oponente sofre seu Desafio ::  ::  ::
Último Homem a Cair ::  :: atributo:for +4 moral | ultimo de pe no combate ::  :: Também 20 PV temporários (à mão). ::
Fúria ::  ::  :: {"fx":{"lines":"atributo:for +4 competencia\nca -2 circunstancia\nvontade -3 circunstancia\nrd 1+mod:con","seconds":null},"note":"Dura 4 + mod. de Constituição rodadas (encerre na aba Efeitos). PV temporários 10 + mod. de Constituição: aplique à mão."} ::
Brado de Guerra ::  ::  :: {"all":true,"fx":{"lines":"ataque +2 moral","seconds":null},"note":"Até Carisma aliados (mire neles), 9 m; 4 + mod. de Carisma rodadas."} ::
Inspirar Dano ::  ::  :: {"fx":{"lines":"dano +1d4 inerente","seconds":null},"note":"Mire o aliado (9 m). 1 + mod. de Carisma rodadas."} ::
Posição de Proteção ::  ::  :: {"fx":{"lines":"ca +2 moral","seconds":null},"note":"Mire o aliado a 1,5 m. Dura 3 + mod. de Constituição turnos; some se vocês se afastarem."} ::
Beijo da Sorte :: 9+mod:car/dia ::  :: {"fx":{"lines":"ataque +2 moral","seconds":18},"note":"Mire o aliado; vale 3 rodadas, em ataques com arma."} ::
Especialista Tático ::  ::  :: {"all":true,"fx":{"lines":"ataque +2 intuicao","seconds":12},"note":"Até 6 aliados (mire neles), 12 m."} ::
Golpe que Inspira ::  ::  :: {"fx":{"lines":"ataque +2 sorte\ndano +2 sorte","seconds":12},"note":"Gaste 1 de estamina; aliado a 6 m."} ::
Canção da Guerra ::  ::  :: {"all":true,"fx":{"lines":"dano +1d6 inerente","seconds":null},"note":"Até Carisma aliados (21 m). O dado cresce com o nível (veja a tabela da classe). Consome uma música do repertório."} ::
Dançar com os Lobos ::  ::  :: {"all":true,"fx":{"lines":"dano +3 inerente","seconds":null},"note":"Aliados a 18 m que veem a dança (mire neles). Armas cortantes/perfurantes têm a margem de crítico diminuída em 1."} ::
Dança do Ventre ::  ::  :: {"all":true,"fx":{"lines":"reflexo +3 sorte","seconds":null},"note":"Aliados a 18 m (mire neles). Também +3 de sorte em testes de atributos físicos (à mão)."} ::
Dança do Corpo Rígido ::  ::  :: {"all":true,"fx":{"lines":"rd 4","seconds":null},"note":"Aliados a 18 m (mire neles). Com Constituição natural 18+ também Fortificação Moderada (à mão)."} ::
Balada Sinfônica ::  ::  :: {"all":true,"fx":{"lines":"rm +9\nrm +1xmod-car\ndano-magia +1d10 inerente | magia ofensiva","seconds":null},"note":"Aliados a 18 m (mire neles); o dano extra vale só para conjuradores."} ::
Fúria Adicional ::  :: usos:furia +3 ::  ::  ::
Forma Selvagem Adicional ::  :: usos:forma-selvagem +2 ::  ::  ::
Julgamento Adicional ::  :: usos:julgamento +2 ::  ::  ::
Desafio Adicional ::  :: usos:desafio +2 ::  ::  ::
Maldição Adicional ::  :: usos:maldicao-da-lamina +3 ::  ::  ::
Posição de Proteção Adicional ::  :: usos:posicao-de-protecao +3 ::  ::  ::
Choque Violento Adicional ::  :: usos:choque-violento +3 ::  ::  ::
Inspirar Dano Adicional ::  :: usos:inspirar-dano +2 ::  ::  ::
Forma de Espírito Adicional ::  :: usos:forma-de-espirito +1 ::  ::  ::
Rituais Maléficos Adicionais ::  :: usos:ritual-sombrio +2 ; usos:maleficencia +2 ::  ::  ::
Perseverança em Combate ::  :: usos:surto-de-ataque +1 ; usos:indomavel +1 ::  ::  ::
Matéria Adicional ::  :: usos:materia +4 ::  ::  ::
Sussurros do Destino :: mod:sab/dia ::  ::  ::  ::
Código Militar ::  :: ataque +1xtalentos-combate/4 moral ::  ::  ::
Lobo Solitário ::  :: ataque +1xtalentos-cooperativo/5 inerente ::  ::  ::
Perícia do Especialista ::  :: pericias:todas +1xtalentos-cooperativo/4 sorte ::  :: O bônus vale só nas perícias de classe (confira). ::
Vitalidade Mágica ::  :: pv-max +2xsintonizados inerente ::  ::  ::
# ==== tbl-z3.txt
# duração por rodadas, PV temporários por fórmula, canções por nível, dano dividido e reações (0.37.0)
Fúria ::  ::  :: {"tempF":"10+mod:con","fx":{"lines":"atributo:for +4 competencia\nca -2 circunstancia\nvontade -3 circunstancia\nrd {f:1+mod:con}","seconds":null,"rounds":"4+mod:con"},"note":"Dura 4 + mod. de Constituição rodadas e acaba sozinha."} ::
Brado de Guerra ::  ::  :: {"all":true,"fx":{"lines":"ataque +2 moral","seconds":null,"rounds":"4+mod:car"},"note":"Até Carisma aliados (mire neles), 9 m; você não pode ser o alvo."} ::
Inspirar Dano ::  ::  :: {"fx":{"lines":"dano +1d4 inerente","seconds":null,"rounds":"1+mod:car"},"note":"Mire o aliado (9 m)."} ::
Posição de Proteção ::  ::  :: {"fx":{"lines":"ca +2 moral","seconds":null,"rounds":"3+mod:con"},"note":"Mire o aliado a 1,5 m; some se vocês se afastarem."} ::
Canção da Guerra ::  ::  :: {"all":true,"spends":"repertorio","fx":{"lines":"dano +{dado} inerente","seconds":null,"rounds":"4+mod:car"},"note":"Até Carisma aliados (21 m)."} ::
Canção de Inspiração ::  ::  :: {"all":true,"spends":"repertorio","fx":{"lines":"ataque +{dado} competencia\nresistencia +{dado} competencia","seconds":null,"rounds":"4+mod:car"},"note":"Até Carisma aliados (21 m). O dado é rolado à parte e soma ao resultado."} ::
Canção de Recuperação ::  ::  :: {"all":true,"spends":"repertorio","heal":"{dado}+mod:car","note":"Até Carisma aliados (21 m)."} ::
Poema de Proteção ::  ::  :: {"all":true,"spends":"repertorio","fx":{"lines":"rm +{f:15+mod:car}","seconds":null,"rounds":"mod:car"},"note":"Até Carisma aliados (12 m)."} ::
Melodia da Confiança ::  ::  :: {"all":true,"spends":"repertorio","tempF":"9+nivel+mod:car","note":"Até Carisma aliados (21 m). Usei o nível de quem canta (o texto pede o de cada alvo): ajuste à mão se for diferente. Duram 1 hora."} ::
Dança da Cura ::  ::  :: {"all":true,"heal":"2d8","note":"Aliados a 18 m. Cura de novo no início de cada turno seu enquanto dançar: use outra vez."} ::
Partilhar a Carne ::  :: divide-dano 9 ::  :: O dano recebido por você ou pelo companheiro (ligado em Definir dono) é dividido por igual quando ele está a até 9 m na cena. Se quem aplica o dano não for dono do companheiro, o dono dele é perguntado. ::
Vida no Totem ::  ::  :: {"tempF":"11+mod:con+mod:sab","spends":"invocar-o-totem","note":"Duram 1 minuto."} ::
Ataque Distrativo ::  ::  :: {"all":true,"fx":{"lines":"ataque +1 intuicao | corpo a corpo contra a criatura que o ladino errou","seconds":null,"rounds":"1"},"note":"Reação: aliados a 6 m da criatura (mire neles); vale até o início do turno deles."} ::
Cavaleiro Protetor ::  ::  :: {"note":"Reação (1 por rodada, ação rápida): a montaria empurra o aliado a 1,5 m e o ataque não mágico contra ele falha automaticamente."} ::
Combate Montado ::  ::  :: {"note":"Reação (ação rápida): teste de Cavalgar CD 11 para evitar o ataque corpo a corpo contra a montaria."} ::
Interceptação Ensaiada ::  ::  :: {"note":"Reação (1 por rodada, ação rápida): intercepta o projétil não mágico contra o aliado a 1,5 m que também tem o talento."} ::
Cobrir Defesa ::  ::  :: {"note":"Ação padrão: o aliado a 1,5 m (tamanho igual ou menor) recebe o seu bônus de escudo, que você perde, enquanto ficarem lado a lado."} ::
Ombro a Ombro ::  ::  :: {"note":"Reação (ação rápida): agarrar o oponente que entrou na ameaça, com +5 moral nessa tentativa; aliado a 1,5 m com o mesmo talento."} ::
Sussurros do Destino :: mod:sab/dia ::  :: {"note":"Ação rápida: você ou aliado a 18 m soma +1d6 a um teste de atributo, ataque ou resistência."} ::
Mente Inerte ::  :: vontade -1 racial ::  ::  ::
Covarde Pilantra ::  :: vontade -2 inerente ::  :: O ataque furtivo causa 1 ponto de dano por nível (à mão). ::
Olhos e Faro de Troll ::  :: pericia:percepcao -1 racial ::  ::  ::
Passado Condenoso ::  :: pericias:atr-car -2 inerente ::  ::  ::
Vagarosos ::  :: pericia:percepcao -2 racial ::  :: Não consegue correr (à mão). ::
Valentão Natural ::  :: inimigos9:ataque -2 inerente | contra voce, com menos dados de vida que os seus ::  ::  ::
# ==== tbl-z4.txt
# talentos de combate lidos na 0.38.0 (só os com números claros; o resto fica como nota)
Foco em Escudo ::  :: ca +1 escudo | usando escudo ::  ::  ::
Foco em Escudo Maior ::  :: ca +1 | usando escudo ::  :: Soma-se ao Foco em Escudo. ::
Combater na Diagonal ::  :: ca +1 sorte | por oponente a 1,5 m na diagonal (máx. +4) ::  ::  ::
Esquiva do Vento Rápido ::  :: ca +1 sorte | por quadrado andado, sem correr (máx. +4) ::  ::  ::
Combatente Defensivo ::  :: ca +1 | lutando na defensiva (soma ao +1 da manobra) ::  ::  ::
Intuição em Combate ::  :: ataque +1 | contra oponentes que já o atacaram ; dano +1 | contra oponentes que já o atacaram ::  ::  ::
Herói Titânico ::  :: ataque +1 sorte | com armas ; dano +2 | com armas ::  ::  ::
Foco em Besta de Mão ::  :: ataque +1 sorte | arma:besta de mão ::  ::  ::
Tiro Focado ::  :: dano +1xmeio-mod-int | ataque à distância ::  ::  ::
Golpe Penetrante ::  :: ignora-rd 5 | com a arma do Foco em Arma ::  ::  ::
Golpe Penetrante Maior ::  :: ignora-rd 3 | com a arma do Foco em Arma ::  :: Soma-se ao Golpe Penetrante (total 8). ::
Retalhar Inimigos ::  :: dano +1 | por acerto após o primeiro no mesmo oponente na rodada ::  ::  ::
Perfurar Inimigos ::  :: dano +1d6 | por acerto após o primeiro no mesmo oponente na rodada ::  ::  ::
Pulverizar Inimigos ::  :: dano +1d6 | por acerto após o primeiro no mesmo oponente na rodada ::  ::  ::
Esmagar Brutalmente ::  :: dano +1d6 | arma corpo a corpo de duas mãos, vítima de tamanho igual ou menor ::  ::  ::
Três Escorpiões ::  :: dano +1d4 | em até três ataques perfurantes do ataque total ::  ::  ::
Tiro das Alturas ::  :: dano +1d6 | a 9 m de altura ou mais, alvo de tamanho igual ou menor ::  ::  ::
Envergadura com Haste ::  :: ataque +2 competencia | arma de haste contra criatura na diagonal ::  ::  ::
Lutar no Solo ::  :: ataque -4 | caído no chão ::  ::  ::
Segurar na ponta da Haste ::  :: ataque -4 | atacando a 6 m com arma de haste ::  ::  ::
Tiros Múltiplos ::  :: ataque -5 | duas flechas por ataque ::  ::  ::
Tiros Múltiplos Aprimorado ::  :: ataque +1 | com Tiros Múltiplos (a penalidade vira -4) ::  ::  ::
Tiro Rápido ::  :: ataque -2 | com o ataque adicional do Tiro Rápido ::  ::  ::
Tiro Rápido Aprimorado ::  :: ataque +2 | cancela a penalidade do Tiro Rápido ::  ::  ::
Ataque Rápido ::  :: ataque -2 | com o ataque adicional do Ataque Rápido ::  ::  ::
Ataque Rápido Aprimorado ::  :: ataque +2 | cancela a penalidade do Ataque Rápido ::  ::  ::
Combater com Duas Armas ::  :: ataque -6 | lutando com duas armas ::  ::  ::
Combater com Duas Armas Maior ::  :: ataque +1 | lutando com duas armas (a penalidade vira -5) ::  ::  ::
Armadura Natural Aprimorada ::  :: ca +1 armadura-natural ::  ::  ::
Estamina Adicional ::  :: estamina-max +5 ::  ::  ::
Iniciativa Surpresa ::  ::  ::  :: Role a iniciativa com vantagem (à mão). ::
Empunhadura Poderosa ::  :: ataque +1 sorte | arma de categoria acima do tamanho ; dano +1 sorte | arma de categoria acima do tamanho ::  ::  ::
Dominar Varinha ::  :: cd +2 | magia conjurada por varinha ::  ::  ::
Até Acertar ::  :: ataque +1 sorte | contra o oponente que você errou ::  ::  ::
Mal-Intencionado ::  :: ataque +1 moral | nas 5 primeiras rodadas, se não for o último na iniciativa ; dano +1 moral | nas 5 primeiras rodadas, se não for o último na iniciativa ::  ::  ::
Manter-se Firme ::  :: resistencia +4 competencia | contra efeitos que tirem você da posição ::  ::  ::
Vigor Inexplicável ::  :: pv-max +1xnivel ::  ::  ::
Bem-Preparado ::  :: pericias:atr-for +1 racial ; pericias:atr-des +1 racial ::  ::  ::
Guarda Escorregadia ::  :: ca +3 sorte | com Defesa Total ou Lutar na Defensiva ::  ::  ::
Casco Mágico ::  :: rm +6 ; rm +1xmod-con ::  :: Some também o bônus de armadura natural (à mão). ::
Corpo Obra-prima ::  :: ca +1 armadura-natural ::  :: Armas não mágicas que você segura contam como obra-prima (à mão). ::
Constituição Vigorosa ::  :: pv-max +3xnivel ::  ::  ::
Especialista em Gancho Kor ::  :: dano +2 | gancho kor ::  ::  ::
Firmeza da Montanha ::  :: resistencia +3 racial | contra manobras que tirem você da posição ::  ::  ::
Frenesi de Brutalidade ::  :: atributo:for +2 moral | até o fim do seu próximo turno, após levar uma criatura a 0 PV ::  ::  ::
Herança dos Minotauros ::  :: ataque +1 racial | em investidas ::  ::  ::
Arte Marcial Nezumi ::  :: ataque +1 moral | ataques desarmados, incluindo mordidas ::  ::  ::
Sangue Astral Planar ::  :: resistencia +2 racial | contra paralisia, atordoamento e exaustão ::  ::  ::
Sangue Astral Potente ::  :: rm +1xmod-sab ::  ::  ::
Tocado pelo Universo ::  :: rm +13 ::  ::  ::
Resistência Mágica Aprimorada ::  :: rm +2 ::  :: A RM passa de 8 para 10. ::
Parente de Sangue com Fadas ::  :: rm +4 ::  :: A RM passa de 7 para 11. ::
Flanco Dominante ::  :: ataque +1 | flanqueando com aliado com o mesmo talento a 3 m ou mais ::  ::  ::
Brecha Compartilhada ::  :: dano +1d4 | flanqueando com aliado com o mesmo talento ::  ::  ::
Acelerar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Ampliar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Dilatar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Distorcer Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Ectoplasmar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Enfraquecimento Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Maximizar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Persistir Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Potencializar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Prolongar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Redirecionar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Selecionar Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Vincular Vida Súbito :: 1/dia ::  ::  :: Aplica o talento metamágico a uma magia sem ocupar níveis acima; marque a metamagia ao conjurar. ::
Corpo Inabalável ::  :: resistencia +3 moral | para evitar empurrões, encontrões e ser tirado da posição ::  ::  ::
Movimento Kor ::  :: ca +2 sorte | após mover 6 m ou mais, até o fim do próximo turno ; reflexo +2 sorte | após mover 6 m ou mais, até o fim do próximo turno ::  ::  ::
Natureza Feroz ::  :: ataque +2 moral | corpo a corpo, com metade dos PV ou menos ; dano +2 moral | corpo a corpo, com metade dos PV ou menos ::  ::  ::
Rastrear ::  :: pericia:sobrevivencia +6 intuicao | apenas para seguir rastros ::  ::  ::
Olfato Perceptivo ::  :: pericia:percepcao +1 moral | envolvendo olfato ::  ::  ::
Respiração de Tartaruga ::  :: estamina-max +1 ::  ::  ::
Alta Resistência ::  :: rd 1 ::  :: Soma-se à Redução de Dano/- da classe. ::
Alma Iluminada ::  :: pv-max +2xnivel ::  ::  ::
Especialista em Armas Exóticas ::  :: ataque +2 intuicao | com arma exótica ::  ::  ::
Estandartes Divinos ::  :: resistencia +1 sagrado | por estandarte ativo ::  ::  ::
Ocultação ::  :: pericia:furtividade +2 inerente ; dano +3 | em rodada surpresa, por ataque ::  ::  ::
Garras de Urso ::  :: dano +1d6 | garras na forma selvagem ::  ::  ::
Foco na Respiração ::  :: dano +2 | usando Respirar e Mirar ::  ::  ::
Dádiva de dano Katana ::  :: dano +1d10 | habilidade de classe que causa dano, empunhando katana ::  ::  ::
Especialista em Agilidade Aprimorada ::  :: reflexo vantagem | em carga leve ::  ::  ::
Segurar Firme ::  :: dano +1 | arma corpo a corpo de duas mãos, por ataque ::  ::  ::
Segurar Firme Aprimorado ::  :: dano +1d4 | arma corpo a corpo de duas mãos, por ataque ::  :: Substitui o +1 do Segurar Firme: desmarque o outro. ::
Repertório Sagrado ::  :: vontade +2 intuicao | com 9 ou mais repertórios ::  ::  ::
Treinamento Inconsequente ::  :: fortitude +1 intuicao | sem armadura ; reflexo +1 intuicao | sem armadura ; vontade -1 | sem armadura ::  ::  ::
Versátil em Tudo que Faz ::  :: pericias:todas +1 moral | com PV intactos ::  ::  ::
Resistência pela Força ::  :: fortitude +1 moral | com Força Violenta ligada ; vontade +1 moral | com Força Violenta ligada ::  ::  ::
Tocado pelo Mau ::  :: vontade +3 intuicao | ao ligar magia sombria à rajada, até o fim do próximo turno ::  ::  ::
Invocar Elemental Menor :: 2/dia ::  :: {"summon":{"seconds":30}} :: Dura 5 rodadas; age depois de você. ::
Invocar Elemental Superior :: 2/dia ::  :: {"summon":{"seconds":42}} :: Dura 7 rodadas; age depois de você. ::
Materializar Guia :: mod:sab/dia ::  :: {"summon":{"seconds":60}} :: Dura 1 minuto; escolha a ficha do seu nível. Ao cair a 0 PV você recupera 11 PV (à mão). ::
Companheiro Animal ::  ::  :: {"summon":{"seconds":null}} :: Posiciona o companheiro no mapa; use «Definir dono» na ficha dele para as habilidades de companheiro. ::
Experimento Eloquente ::  ::  :: {"summon":{"seconds":null}} :: Custa 5.000 PO e 3 dias (à mão). ::
Destruir Mortos-Vivos Adicional ::  :: usos:destruir-mortos-vivos +3 ::  ::  ::
Concentração Adicional ::  :: usos:concentracao +3 ::  ::  ::
Chi Adicional ::  :: usos:chi +4 ::  ::  ::
Repertório Adicional ::  :: usos:repertorio +4 ::  ::  ::
Infusão Adicional Diária ::  :: usos:infundir-item +2 ::  ::  ::
Invocar o Totem Adicional ::  :: usos:invocar-o-totem +4 ::  ::  ::
Armadura Modelada Aprimorada ::  :: ca +1 deflexao ::  ::  ::
Destino Traçado ::  ::  ::  :: Escolha o atributo-chave de conjuração do Místico (Inteligência, Sabedoria ou Carisma); não pode ser trocado. ::
Invocar Elemental Maior :: 2/dia ::  :: {"summon":{"seconds":36}} :: Dura 6 rodadas; age depois de você. Pode ter um Menor, um Maior e um Superior ao mesmo tempo, nunca dois do mesmo tipo. ::
# talentos que melhoram outra habilidade (rodadas:/bonus:/usos: — motor da 0.40.0)
Fúria Prolongada ::  :: rodadas:furia +3 ::  ::  ::
Performance Duradoura ::  :: rodadas:cancao-da-guerra +2 ; rodadas:cancao-de-inspiracao +2 ; rodadas:poema-de-protecao +2 ::  ::  ::
Incentivar a Equipe ::  :: bonus:brado-de-guerra +1 ; iniciativa +1 ::  ::  ::
Teste de Coragem Adicional ::  :: usos:teste-de-coragem +4 ::  ::  ::
Utilizações Adicionais dos Espíritos ::  :: usos:kaahi +1 ; usos:kaina +1 ; usos:kaite +1 ; usos:kaupe +1 ; usos:eske +1 ; usos:eska +1 ; usos:estin +1 ; usos:eshoo +1 ::  ::  ::
Espíritos da Katana Adicionais ::  :: usos:ashura +4 ; usos:kotetsu +4 ; usos:osafune +4 ; usos:murasame +4 ; usos:ama-no-murakumo +4 ; usos:kiyomori +4 ; usos:muramasa +4 ; usos:kiku-ichimonji +4 ; usos:murasamune +4 ; usos:chirijiraden +4 ::  ::  ::
Performance Adicional ::  :: usos:performance +4 ::  ::  ::
Quantidade Psiônica Adicional ::  :: usos:quantidade-psionica +3 ::  ::  ::
Poder Psiônico Refinado ::  :: usos:quantidade-psionica +1 ; cd +1 | poderes psiônicos ::  ::  ::
Traços da Herança Dracônica ::  :: resistencia +2 moral | contra efeitos de medo ::  :: O sopro causa +3 de dano e +1 na CD (ajuste à mão). ::
Prece Poderosa ::  :: atributo:for +4 sagrado | usando Proteção da Vanguarda ::  ::  ::
Julgamento Prolongado ::  :: rodadas:julgamento +3 ::  ::  ::
Dança Duradoura ::  :: rodadas:danca-cigana +1 ; rodadas:ritmo-caotico +1 ; rodadas:bale-do-lamento +1 ::  ::  ::
Acuidade Ninja Maior ::  :: dano +3 | habilidade Acuidade Ninja, em carga leve ::  ::  ::
Aumentar Fé Mística ::  :: vontade +2 | com Fé Mística (o bônus passa de +6 para +8) ::  ::  ::
Aumentar Dificuldades ::  :: cd +1 | habilidades de classe ::  ::  ::
Dificuldade Fortalecida ::  :: cd +1 | habilidades do Geomante ::  ::  ::
Discurso Sobrenatural ::  :: cd +1 | habilidades de classe do Mediador ::  ::  ::
# ==== tbl-z5.txt
# 0.41.0: efeito mecanico de talentos ainda sem linha (so o numero; o resto e texto)
Agarrar Aprimorado ::  :: ataque +4 competencia | ao agarrar ::  ::  ::
Agarrar Maior ::  :: ataque +4 sorte | ao agarrar ::  :: Soma-se ao Agarrar Aprimorado. ::
Aniquilar com Duas Mãos ::  :: dano +4 | corpo a corpo com arma de duas maos ::  ::  ::
Arqueiro Treinado em Bosques ::  :: dano +1d6 | arco ou besta com penalidade de cobertura, neblina, vento ou chuva ::  ::  ::
Atirador Oportunista ::  :: ataque +1 sorte | arco ou besta contra surpresa a 9 m ou mais ; dano +1d4 | arco ou besta contra surpresa a 9 m ou mais ::  ::  ::
Combatente Aproveitador ::  :: dano +2 | corpo a corpo contra criatura que sofreu dano desde o turno anterior (uma vez por turno) ::  ::  ::
Duelista Nato ::  :: ataque +1 moral | armadura media ou menor, sem escudo de corpo, arma corpo a corpo nao exotica ; dano +1 moral | armadura media ou menor, sem escudo de corpo, arma corpo a corpo nao exotica ::  ::  ::
Encontrão Aprimorado ::  :: ataque +2 competencia | em encontrao ::  ::  ::
Encontrão Maior ::  :: ataque +4 sorte | em encontrao ::  :: Soma-se ao Encontrão Aprimorado. ::
Especialista em Agarrão ::  :: ataque +6 sorte | ao agarrar ::  ::  ::
Estilo da Espada Solitária ::  :: ataque +2 moral | corpo a corpo com a espada do Foco em Arma, carga media, outra mao vazia ::  ::  ::
Estocada Cruel ::  :: dano +2d4 perfurante | arma corpo a corpo perfurante, uma vez por rodada ; dano +4 | arma corpo a corpo perfurante, uma vez por rodada ::  ::  ::
Imprudência com Duas Mãos ::  :: ataque -1 | corpo a corpo com arma de duas maos ; dano +1 | corpo a corpo com arma de duas maos ::  ::  ::
Machado Alto, Maça Alta ::  :: dano +1d6 | machado de uma mao no ataque total com maca na outra ; dano +1d4 | maca de uma mao no ataque total com machado na outra ::  ::  ::
Rápido em Combate ::  :: ataque-extra +1 | armadura leve ou nenhuma e carga media ; dano +8 | no ataque extra de Rápido em Combate ::  ::  ::
Surto Heróico :: meio-nivel/dia ::  ::  :: Gaste um uso por rodada: um ataque padrão a mais ou mais uma magia de até 6º círculo. ::
Animal Encurralado ::  :: ataque +2 moral | 4 ou mais oponentes a 1,5 m ; dano +2 moral | 4 ou mais oponentes a 1,5 m ::  ::  ::
Azar que traz Sorte ::  :: resistencia +2 circunstancia | por 1 min depois de falhar em teste de RM ou em ataque contra a criatura ::  ::  ::
Batedor Incrível ::  :: pericia:sobrevivencia +5 moral | para rastrear pegadas ::  ::  ::
Depois de Vocês ::  :: ca +1 moral | fora do seu turno ::  ::  ::
Discernimento Lunático ::  :: iniciativa +2 intuicao | em rodada surpresa ; resistencia +3 sorte | contra compulsao mental ::  ::  ::
Duro de Matar ::  :: resistencia +2 sorte | testes de morte ::  ::  ::
Enganar Varinha ::  :: pericia:usar-instrumentos-magicos +4 sorte | ao manipular varinha ::  ::  ::
Estudo Arcano Corrompido ::  :: cd +1 | magias arcanas ; dano-magia +1 | magias arcanas ofensivas (necrotico) ; penetracao-rm +5 intuicao ::  ::  ::
Foco em Habilidade de Classe ::  :: cd +2 | na habilidade de classe escolhida ::  ::  ::
Inspeção Minuciosa ::  :: pericia:investigacao +4 moral | por 2 horas depois de 20 min de inspecao ::  ::  ::
Placidez do Corpo ::  :: vontade +1 sagrado | se nao realizou nenhuma acao no turno ::  ::  ::
Presença Intimidadora ::  :: pericia:intimidar +1xmod-for ::  ::  ::
Recompensa Sádica ::  :: resistencia +1 circunstancia | ate o proximo turno depois de causar 4 ou mais de dano a nao morto-vivo ::  ::  ::
Sintonização com Armas Mágicas ::  :: ataque +1 competencia | arma com habilidade magica ; dano +1 competencia | arma com habilidade magica ::  ::  ::
Astúcia de Rato ::  :: iniciativa +1 moral | sem nenhum nivel de exaustao ::  :: A CA de sorte pelo mod. de Inteligência (máx. +4) segue à mão. ::
Equilibrista das Copas ::  :: reflexo +3 sorte | pendurado de ponta-cabeca pelos pes ::  ::  ::
Folclore Fauno ::  :: pericia:conhecimento-historia +3 sorte ; pericia:conhecimento-natureza +3 sorte ; pericia:navegacao +3 sorte ::  ::  ::
Intuição Pandarem Aprimorada ::  :: pericia:sentir-motivacao +1 sorte ::  ::  ::
Rapidinhos e Sapecas ::  :: pericia:furtividade +2 sorte | carga leve ; pericia:arte-da-fuga +2 sorte | carga leve ; pericia:atuacao +2 sorte | carga leve ::  ::  ::
Beirando a Morte ::  :: atributo:for +4 moral | PV negativos ; ataque +4 moral | corpo a corpo com PV negativos ; dano +8 moral | corpo a corpo com PV negativos ::  ::  ::
Confiar na Fé ::  :: resistencia +1 sagrado | por 1 min depois de gastar uma tentativa de destruicao ::  ::  ::
Benção dos Espíritos ::  :: resistencia +2 divino | enquanto a habilidade Kaahi, Kaina, Kaite ou Kaupe estiver ativa ::  ::  ::
Assinar com Sangue ::  :: cd +1 | magia conjurada com Ritual Sombrio (sacrificando 1d8 PV) ::  ::  ::
Essência da Maldição Maldita ::  :: resistencia +1xmeio-mod-car | por 1 hora depois de conjurar magia da lista (nao acumula) ::  ::  ::
# ==== tbl-z6.txt
# 0.42.0: talentos/habilidades pelo efeito mecanico (lote 2)
Alma de Artifício ::  :: resistencia +1 circunstancia ; pv-max +3xsintonizados ::  :: Resistência 2 a um elemento por item sintonizado: escolha à mão. ::
Ambição Lendária ::  :: pericia:investigacao +2 moral ::  ::  ::
Ancestralidade Faérica ::  :: rm 7 ; rm +1xmod-car ; resistencia +2 racial | contra compulsao mental ::  :: Dano de prata causa +1d6 ao Fauno. ::
Cavaleiro por Natureza ::  :: pericia:cavalgar +9 racial ::  ::  ::
Caçador Mortal ::  :: ataque +4 sorte | contra inimigos prediletos ; dano +4 sorte | contra inimigos prediletos ::  ::  ::
Corpo Cadavérico ::  :: resistencia +2 moral | contra compulsao mental ; resistencia +2 racial | contra exaustao ; resistencia-dano necrotico 5 ; resistencia-dano acido 5 ; resistencia-dano frio 5 ::  ::  ::
Corpo Modificado ::  :: rd 2 concussivo ; ca +1 armadura-natural ; estamina-max +2 ::  ::  ::
Corpo Rochoso ::  :: rd 2 concussivo | sem armadura pesada ::  ::  ::
Corpo de Folhagens ::  :: resistencia-dano concussivo 1 ; resistencia-dano perfurante 1 ; pericia:furtividade +4 racial | escondido em florestas ::  :: Cura de magias silvestres +1d12; fogo causa o dobro de dano. ::
Constituição de Panda ::  :: pericia:atletismo -2 ; pericia:acrobacia -2 ; pericia:arte-da-fuga -2 ::  :: Reduz 1d4 de dano de queda por metro. ::
Extensão Linguística ::  :: pericia:linguistica +2 competencia ; pericia:conhecimento-historia +2 competencia ::  ::  ::
Firme como uma Rocha ::  :: ca +4 sorte | lutando na defensiva ou em defesa total ::  :: +4 de sorte contra manobras que tirem da posição. ::
Irrefreável ::  :: fortitude +3 moral | contra venenos e doencas nao magicos ::  :: +3 de moral contra manobras que tirem da posição. ::
Intuição Espiritual ::  :: pericia:conhecimento-religiao +1 competencia ; pericia:conhecimento-natureza +1 competencia ; pericia:conhecimento-ocultismo +1 competencia ; ca +3 sorte | quando flanqueado ::  ::  ::
Ladinagem ::  :: pericia:furtividade +4 circunstancia | em dungeon, cidade cheia ou pouca luz ; pericia:furto +2 sorte ; pericia:operar-mecanismos +2 sorte ::  ::  ::
Inimigo Predileto ::  :: ataque +2 sorte | contra o inimigo predileto ; dano +2 sorte | contra o inimigo predileto ::  :: Novos inimigos e a soma de +2 ao repetir: à mão. ::
Dependência de Vontade ::  :: resistencia -5 | com Sabedoria menor que 17 ::  ::  ::
Muralha Impenetrável ::  :: fortitude +10 sorte ; rd 10 ::  :: Defesa Total: 99 PV temporários por rodadas = mod. de Constituição (à mão). ::
Pensar sob Pressão ::  :: pericias:fisicas +4 moral | com exaustao ou com metade dos PV ; pericias:mentais +4 moral | com exaustao ou com metade dos PV ::  :: Jogar as perícias com vantagem: à mão. ::
Pernas Firmes ::  :: deslocamento +1.5 ::  :: Ignora terreno difícil; +3 de sorte contra agarrar e encontrão. ::
Pistolas Rápidas ::  :: ataque +1 moral | arma de polvora sacada com saque rapido, so naquela rodada ; dano +1 moral | arma de polvora sacada com saque rapido, so naquela rodada ::  ::  ::
Punhos Firmes ::  :: ataque +1 competencia | corpo a corpo com Forca Violenta e Adrenalina Pura ativas ::  ::  ::
Pés de Ancoragem ::  :: pericia:atletismo +3 racial | para se manter preso pelos pes ::  ::  ::
Resistir ao Oculto ::  :: resistencia +2 moral | contra medo ; resistencia +4 moral | contra dominacao mental ::  ::  ::
Sangue Gigante ::  :: ataque +1 ; fortitude +1 racial ::  ::  ::
Segurar Armas de Duas Mãos ::  :: ataque +1 circunstancia | corpo a corpo com arma de duas maos ; dano +1 circunstancia | corpo a corpo com arma de duas maos ::  ::  ::
Senhor das Águas Turvas ::  :: pericia:atletismo +6 racial | dentro d'agua ; pericia:furtividade +6 racial | dentro d'agua ::  ::  ::
Sangue aquático ::  :: pericia:atletismo +9 racial | quando envolver natação ; pericia:atletismo vantagem | quando envolver natação ; resistencia +2 racial | contra efeitos da escola encantamento ::  ::  ::
Traço de Caprino ::  :: pericia:atletismo +1 racial ::  ::  ::
Treinamento com Arma Predileta ::  :: ataque +1 moral | com a arma predileta ::  ::  ::
Versatilidade ::  :: pericias:atr-int +1 intuicao ; pericias:atr-sab +1 intuicao ::  ::  ::
Vontade Inabalável ::  :: vontade +4 moral | em furia ::  :: Imune a controle mental e a medo em fúria. ::
# melhorias que somam a outra habilidade (bonus:/usos:) ou repetem o valor maior do mesmo tipo
Ataque Distrativo Aprimorado ::  :: bonus:ataque-distrativo +2 ::  ::  ::
Punhos Firmes Aprimorado ::  :: bonus:punhos-firmes +1 ::  ::  ::
Punhos Firmes Maior ::  :: bonus:punhos-firmes +1 ::  :: Soma-se ao Punhos Firmes Aprimorado (total +3). ::
Pistolas Rápidas Maior ::  :: bonus:pistolas-rapidas +1 ::  ::  ::
Aprimorar Maleficência ::  :: cd +1 | Maleficencia ::  :: Alcance 12 m e explosão 9 m: à mão. ::
Couraça Ancestral ::  :: ca +3 armadura-natural ::  :: Fortitude com vantagem metade do mod. de Constituição por dia: à mão. ::
Couraça Espessa Aprimorada ::  :: rd 2 ::  ::  ::
Casco Rígido ::  :: rd 4 concussivo ::  :: Defesa Total passa a +3: à mão. ::
Corpo de Folhagens Aprimorado ::  :: resistencia-dano concussivo 2 ; resistencia-dano perfurante 2 ::  :: A cura passa a 2d12: à mão. ::
Defesa no Susto Aprimorada ::  :: usos:defesa-no-susto +1 ::  ::  ::
Rugido do Rei Aprimorado ::  :: cd +1 | Rugido do Rei ::  :: Alcance 21 m: à mão. ::
Sangue Potente de Troll ::  :: regeneracao 5 ; fortitude +1 inerente ::  ::  ::
Sangue Potente de Troll Aprimorado ::  :: regeneracao 7 ::  ::  ::
Sopro Potente ::  :: cd +2 | sopro draconico ; dano-magia +4 | sopro draconico ::  ::  ::
Sentido de Elefante Aprimorado ::  :: pericia:percepcao +3 racial ::  :: Sentido sísmico passa a 21 m. ::
Ouvidos de Raposa ::  :: pericia:percepcao +4 racial | envolvendo audicao ou olfato ::  ::  ::
Olhos da Montanha ::  :: pericia:percepcao +4 racial | envolvendo visao ; dano +1 | arma a distancia ate 12 m ::  ::  ::
Ouvidos das Grandes Copas ::  :: pericia:percepcao +7 racial ::  :: Jogar com vantagem testes de audição: à mão. ::
Olfato Generoso ::  :: pericia:percepcao +4 racial | olfato ::  ::  ::
Movimento Legendário ::  :: ca +3 sorte | apos mover 6 m ou mais, ate o fim do proximo turno ::  ::  ::
Veios de Diamante Aprimorado ::  :: rd 3 concussivo ::  ::  ::
Bloqueio Arcano ::  :: reducao-magia 6 ::  ::  ::
Privilégio do Puro ::  :: reducao-magia-unico 10 ::  :: Só magias com este único alvo; magia em área ignora. ::
Escolhido pela Pureza ::  :: reducao-magia-unico 16 ::  :: Substitui os 10 do Privilégio do Puro. ::
Essência da Lâmina ::  :: dano +3 necrotico | com a arma do Foco em Arma depois de conjurar magia da lista ::  ::  ::
Essência da Lâmina Aprimorada ::  :: bonus:essencia-da-lamina +1 ::  ::  ::
Essência da Lâmina Superior ::  :: bonus:essencia-da-lamina +2 ::  :: Soma-se ao Aprimorada (total +6). ::
Fonte de Vida Aprimorada ::  :: pv-max +2 ::  ::  ::
Manusear Arma Mortal ::  :: ataque +1 competencia | corpo a corpo com arma de margem de critico 19-20, 18-20 ou 17-20 ; dano +1 competencia | corpo a corpo com arma de margem de critico 19-20, 18-20 ou 17-20 ::  ::  ::
Natureza Mágica Aprimorada ::  :: cd +1 | Natureza Magica ::  ::  ::
Natureza Mágica Maior ::  :: cd +1 | Natureza Magica ::  ::  ::
Magia Fora do Lugar ::  :: cd +1 | espaco de circulo superior ; dano-magia +1d10 | espaco de circulo superior, magia ofensiva ::  ::  ::
# ==== tbl-z7.txt
Aparar ::  :: rd 3 | com armadura e escudo, contra ataque corpo a corpo ::  ::  ::
Defesa sem Armadura ::  :: ca +1xmod-con armadura-natural | sem armadura ::  ::  ::
Esquiva Intelectual ::  :: ca +1xmod-int sorte ::  ::  ::
Mente e Corpo ::  :: ca +1xmod-sab deflexao ::  ::  ::
Vitalidade Protetora ::  :: ca +1xmeio-mod-con armadura-natural ::  ::  ::
Nascidos das Montanhas ::  :: resistencia-dano frio 3 ::  ::  ::
Sangue Troll ::  :: regeneracao 3 ::  ::  ::
Sangue Faérico ::  :: rm 15 ; rm +1xmod-car ; resistencia +5 racial | contra compulsao mental, paralisia, sono e ilusao ::  :: Dano de prata trata como Fada (à mão). ::
Saúde Planar ::  :: rm 11 ; rm +1xmeio-nivel ::  :: Metade de todo dano de energia (à mão). ::
Melhoria na Saúde ::  :: pv-max +8xmeio-nivel ::  ::  ::
Fonte de Vida ::  :: cura-recebida +1 | descritor:cura ; cura-recebida +1xmod-con | descritor:cura ::  ::  ::
Olhos Treinados ::  :: pericia:percepcao +2 circunstancia ; pericia:investigacao +2 circunstancia ::  :: Vantagem nas jogadas: à mão. ::
Acrobacia do Louva-deus ::  :: pericia:atletismo +7 moral | ao gastar 1 ponto de chi (1 hora) ; pericia:acrobacia +7 moral | ao gastar 1 ponto de chi (1 hora) ; pericia:arte-da-fuga +7 moral | ao gastar 1 ponto de chi (1 hora) :: {"spends":"chi","fx":{"lines":"pericia:atletismo +7 moral\npericia:acrobacia +7 moral\npericia:arte-da-fuga +7 moral","seconds":3600}} :: Gasta 1 ponto de chi; dura 1 hora. ::
Alma Fechada ::  ::  :: {"spends":"chi","fx":{"lines":"rm +{f:20+mod:sab}","seconds":3600}} :: Gasta 1 ponto de chi; dura 1 hora. ::
Integridade Corporal ::  ::  :: {"spends":"chi","heal":"mod:sab+nivel"} :: Gasta 1 ponto de chi. ::
Escaramuça ::  ::  :: {"fx":{"lines":"dano +{dado}","seconds":null,"rounds":"1"},"note":"Só vale se você se moveu pelo menos 3 m antes de atacar."} ::
Ataque Furtivo ::  ::  :: {"fx":{"lines":"dano +{dado}","seconds":null,"rounds":"1"},"note":"Só vale com o alvo sem Destreza na CA (e uma categoria de tamanho acima) ou flanqueado, com arma corpo a corpo de até 1 kg."} ::
Acuidade Ninja ::  ::  :: {"fx":{"lines":"dano +{dado}","seconds":null,"rounds":"1"},"note":"Só vale contra oponente sem aliado dele a 1,5 m, com arma proficiente."} ::
# ==== tbl-z8.txt
Percepção Aguçada [os elfos recebem] ::  :: pericia:percepcao +2 racial
Percepção Aguçada [os drows recebem] ::  :: pericia:percepcao +1 racial
Resistência Mágica [altos elfos] ::  :: rm 8 ; rm +1xmeio-nivel
Resistência Mágica [lamina maldita] ::  :: reducao-magia {valor}
Redução de Dano [o barbaro] ::  :: rd {valor}
Redução de Dano [o bruxo] ::  :: rd {valor:rd} prata
Crítico Brutal ::  :: dano +{valor} | em acerto critico ou brutal, corpo a corpo
Instinto Brutal ::  :: dano +1xmod-for | em acerto brutal, corpo a corpo
Fúria Maior ::  :: bonus:furia +2 ; pvtemp:furia +10 ; rdmais:furia +2 ::  :: Fúria passa a +6 Força, 20 + mod. Con PV temporários e RD 3 + mod. Con.
Fúria Poderosa ::  :: bonus:furia +4 ; pvtemp:furia +30 ; rdmais:furia +6 ::  :: Fúria passa a +10 Força, 50 + mod. Con PV temporários e RD 9 + mod. Con (soma à Fúria Maior).
Estilo de Luta ::  :: arquearia> ataque +1 competencia | arma a distancia ; defesa> ca +1 sorte | com armadura e escudo ; precisao-com-uma-mao> ataque +1 competencia | arma de uma mao ; precisao-com-duas-maos> ataque +1 competencia | arma de duas maos ; mestre-em-montaria> dano +1 | montado, corpo a corpo ; treinado-para-matar> dano +3 | em acerto critico, corpo a corpo ::  :: Combatente Abissal (dado 1 vale 2) e Mestre Protetor (-1 na penalidade do escudo): à mão. ::  :: ?Qual estilo de luta? ;; Arquearia ;; Combatente Abissal ;; Defesa ;; Precisão com uma Mão ;; Precisão com duas Mãos ;; Mestre em Montaria ;; Mestre Protetor ;; Treinado para Matar
Arquétipo do Patrulheiro ::  :: arquearia> ataque +1 intuicao | arma a distancia ; pontaria-perfeita> dano +1 | arma a distancia ; manuseio-com-duas-armas> ataque +1 sorte | uma arma corpo a corpo em cada mao ::  :: Combatente Ágil (ataque de oportunidade adicional): à mão. ::  :: ?Qual arquétipo? ;; Arquearia ;; Pontaria Perfeita ;; Combatente Ágil ;; Manuseio com Duas Armas
Arquétipo de Pirata ::  :: nome-temivel> pericia:intimidar +2 moral ; nome-temivel> pericia:manipulacao +1 moral ; mestre-em-armas-leves> ataque +1 sorte | arma de ate 1 kg ; mestre-em-armas-leves> dano +1 sorte | arma de ate 1 kg ; estomago-para-bebidas> fortitude +1 sorte ; estomago-para-bebidas> fortitude +4 | contra enjoo ; perito-em-tesouros> pericia:avaliacao +2 circunstancia ; marujo-de-mastro> pericia:operar-mecanismos +2 competencia ; marujo-de-mastro> pericia:percepcao +1 competencia ::  :: Combatente (um talento de combate) e +10% na venda: à mão. ::  :: ?Qual arquétipo? ;; Nome Temível ;; Mestre em Armas Leves ;; Estômago para Bebidas ;; Combatente ;; Perito em Tesouros ;; Marujo de Mastro
Resistência Diabólica ::  :: acido> resistencia-dano acido {valor} ; fogo> resistencia-dano fogo {valor} ; frio> resistencia-dano frio {valor} ; eletrico> resistencia-dano eletrico {valor} ::  :: Ao ganhar a habilidade de novo, pode trocar o elemento. ::  :: ?Qual elemento? ;; Ácido ;; Fogo ;; Frio ;; Elétrico
Técnicas Magimodeladoras ::  :: tecnica-do-duelista> ataque +1 sorte | arma corpo a corpo de uma mao ; tecnica-do-colosso> dano +2 | arma corpo a corpo de duas maos ; tecnica-do-guardiao> ca +1 sorte | arma de haste ; tecnica-do-arqueiro> ataque +1 sorte | arma a distancia ::  ::  ::  :: ?Qual técnica? ;; Técnica do Duelista ;; Técnica do Colosso ;; Técnica do Guardião ;; Técnica do Arqueiro
Proeza de Ladino ::  :: furtividade-noturna> pericia:furtividade +4 circunstancia | em ambiente escuro ; desarmar-com-cautela> pericia:operar-mecanismos +4 competencia ; esgueirar-se> ca +4 sorte | contra ataque de oportunidade ; esquiva-ladina> ca +1 sorte ; combatente-ladino> ca +1 sorte | depois de acertar corpo a corpo (+1 por ataque) ; oportunista> iniciativa +1xmod-int ::  :: Ataque Hemorrágico (+1 de dano por dado de furtivo), Truque de Combate (talento), Andar com Cuidado, Rastejar, Reação Tardia, Ataque Furtivo a Distância e Frio Calculista: à mão. ::  :: ?Qual proeza? ;; Ataque Hemorrágico ;; Truque de Combate ;; Furtividade Noturna ;; Andar com Cuidado ;; Desarmar com Cautela ;; Rastejar ;; Reação Tardia ;; Ataque Furtivo a Distância ;; Frio Calculista ;; Esgueirar-se ;; Esquiva Ladina ;; Combatente Ladino ;; Oportunista
Honrarias Militares ::  :: 8-pv-e-talento-codigo-militar|8-pv-e-talento-surto-heroico|8-pv-e-3-usos-de-desafio|8-pv-e-3-em-historia-e-nobreza|8-pv-e-2-de-ataque-corpo-a-corpo|8-pv-e-talento-ataque-cauteloso> pv-max +8 ; 8-pv-e-3-usos-de-desafio|talento-codigo-militar-e-3-usos-de-desafio|talento-surto-heroico-e-3-usos-de-desafio|3-usos-de-desafio-e-3-em-historia-e-nobreza|3-usos-de-desafio-e-2-de-ataque-corpo-a-corpo|3-usos-de-desafio-e-talento-ataque-cauteloso> usos:desafio +3 ; 8-pv-e-3-em-historia-e-nobreza|talento-codigo-militar-e-3-em-historia-e-nobreza|talento-surto-heroico-e-3-em-historia-e-nobreza|3-usos-de-desafio-e-3-em-historia-e-nobreza|3-em-historia-e-nobreza-e-2-de-ataque-corpo-a-corpo|3-em-historia-e-nobreza-e-talento-ataque-cauteloso> pericia:conhecimento-historia +3 sorte ; 8-pv-e-3-em-historia-e-nobreza|talento-codigo-militar-e-3-em-historia-e-nobreza|talento-surto-heroico-e-3-em-historia-e-nobreza|3-usos-de-desafio-e-3-em-historia-e-nobreza|3-em-historia-e-nobreza-e-2-de-ataque-corpo-a-corpo|3-em-historia-e-nobreza-e-talento-ataque-cauteloso> pericia:conhecimento-nobreza +3 sorte ; 8-pv-e-2-de-ataque-corpo-a-corpo|talento-codigo-militar-e-2-de-ataque-corpo-a-corpo|talento-surto-heroico-e-2-de-ataque-corpo-a-corpo|3-usos-de-desafio-e-2-de-ataque-corpo-a-corpo|3-em-historia-e-nobreza-e-2-de-ataque-corpo-a-corpo|2-de-ataque-corpo-a-corpo-e-talento-ataque-cauteloso> ataque +2 sorte | corpo a corpo ::  :: Os talentos escolhidos (Código Militar, Surto Heroico, Ataque Cauteloso) entram à mão pelo navegador. ::  :: ?Quais dois benefícios? ;; +8 PV e Talento Código Militar ;; +8 PV e Talento Surto Heroico ;; +8 PV e +3 usos de Desafio ;; +8 PV e +3 em História e Nobreza ;; +8 PV e +2 de ataque corpo a corpo ;; +8 PV e Talento Ataque Cauteloso ;; Talento Código Militar e Talento Surto Heroico ;; Talento Código Militar e +3 usos de Desafio ;; Talento Código Militar e +3 em História e Nobreza ;; Talento Código Militar e +2 de ataque corpo a corpo ;; Talento Código Militar e Talento Ataque Cauteloso ;; Talento Surto Heroico e +3 usos de Desafio ;; Talento Surto Heroico e +3 em História e Nobreza ;; Talento Surto Heroico e +2 de ataque corpo a corpo ;; Talento Surto Heroico e Talento Ataque Cauteloso ;; +3 usos de Desafio e +3 em História e Nobreza ;; +3 usos de Desafio e +2 de ataque corpo a corpo ;; +3 usos de Desafio e Talento Ataque Cauteloso ;; +3 em História e Nobreza e +2 de ataque corpo a corpo ;; +3 em História e Nobreza e Talento Ataque Cauteloso ;; +2 de ataque corpo a corpo e Talento Ataque Cauteloso
Sacrifício do Mártir ::  ::  :: {"fx":{"lines":"dano +14 radiante","seconds":null,"rounds":"1"},"note":"Você sofre metade (7) do dano adicional; não use se isso o mataria. Aplique o dano em você à mão."}
Aumento da Fé ::  :: bonus:sacrificio-do-martir@dano +12
Último Esforço ::  :: bonus:sacrificio-do-martir@dano +22
Cura Pelas Mãos ::  ::  :: {"heal":"nivel+nivel+nivel+nivel","note":"Toque em criatura voluntária; em morto-vivo causa dano (Vontade CD 10 + mod. Car + metade do nível). Veja o texto da habilidade."}
Falcão ::  ::  :: {"dmg":"1d6+mod:des perfurante","note":"Chance de 25% + mod. Des + mod. Car por ataque de arco/besta (alvo a 12 m ou mais); role a chance à mão."}
Falcão de Aço ::  :: dado:falcao +1d8 inerente
Flagelo das Feras ::  :: dado:falcao +1d10 inerente
Maldição da Lâmina ::  ::  :: {"all":true,"fx":{"lines":"ataque -2\nresistencia -2\ndano -4","seconds":3600},"note":"Alvo a 9 m ou mais; Vontade CD 10 + metade do nível + mod. Car anula. Também -2 em testes de perícia e de atributo (à mão)."}
Maldição da Lâmina Maior ::  :: bonus:maldicao-da-lamina@ataque +1 ; bonus:maldicao-da-lamina@resistencia +1 ; bonus:maldicao-da-lamina@dano +2
Maldição da Lâmina Superior ::  :: bonus:maldicao-da-lamina@ataque +2 ; bonus:maldicao-da-lamina@resistencia +2 ; bonus:maldicao-da-lamina@dano +3
Cabeça de Touro ::  :: natural 1d6 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Chifre de Rinoceronte ::  :: natural 1d6 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Dentes e Garras de Leão ::  :: natural 1d6 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Garras de Morcego ::  :: natural 1d6 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Garras de Panda ::  :: natural 1d6 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Garras de Tartaruga ::  :: natural 1d4 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Garras e Dentes Afiados ::  :: natural 1d6 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Mandíbulas Predadoras ::  :: natural 1d8 perfurante 20/3 ::  :: Arma natural: aparece na lista de ataques da ficha.
Presas Longas ::  :: natural 1d4 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Presas de Elefante ::  :: natural 1d6 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Presas de Raposa ::  :: natural 1d4 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Presas de Serpente ::  :: natural 1d4 perfurante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Traços Animais ::  :: natural 1d6 cortante 20/2 ::  :: Arma natural: aparece na lista de ataques da ficha.
Esha :: 2+mod:sab/dia ::  :: {"dmg":"9d8+9 necrotico","note":"Alvo escolhido a 18 m; os outros a 9 m dele fazem Fortitude CD 11 + mod. Sab + metade do nível ou sofrem o dano (o alvo principal não). Depois: Kaute em até 2 rodadas."}
Eshoo :: 2+mod:sab/dia ::  :: {"all":true,"fx":{"lines":"vontade -4","seconds":null,"rounds":"5"},"note":"Alvo a 9 m ou mais; Vontade CD 11 + mod. Sab + metade do nível anula. Depois: Esma em até 2 rodadas."}
Eska :: 2+mod:sab/dia ::  :: {"all":true,"note":"Alvo a 9 m ou mais; Vontade CD 11 + mod. Sab + metade do nível ou perde metade do deslocamento por 5 rodadas e a CA de toque vira 1 ou 10 (1d10). Depois: Esma em até 2 rodadas."}
Eske :: 2+mod:sab/dia ::  :: {"all":true,"fx":{"lines":"ca -4\ndano +4","seconds":null,"rounds":"5"},"note":"Alvo a 9 m ou mais (aliados também); Vontade CD 11 + mod. Sab + metade do nível anula. Depois: Esma em até 2 rodadas."}
Esma ::  ::  :: {"dmg":"10d6 energia","note":"Só depois de Eske, Eska, Estin, Eshoo ou Estun. Todos os oponentes a 12 m, sem teste; energia ou necrótico à escolha."}
Espa :: 2+mod:sab/dia ::  :: {"all":true,"note":"Alvo a 9 m ou mais; Vontade CD 11 + mod. Sab + metade do nível ou +10 de sorte em um teste de resistência aleatório por 5 rodadas; quem começar o turno a 6 m ou mais dele sofre 5d4+5 necrótico e -2 de CA. Depois: Kaute em até 2 rodadas."}
Espo :: 2+mod:sab/dia ::  :: {"all":true,"note":"Até 11 criaturas a 18 m ou mais; Vontade CD 11 + mod. Sab + metade do nível ou não recuperam PV por 5 rodadas. Depois: Kaute em até 2 rodadas."}
Estin :: 2+mod:sab/dia ::  :: {"dmg":"7d4+7 energia","note":"Quadrado a 18 m, raio 9 m; Vontade CD 11 + mod. Sab + metade do nível ou sofre o dano e é empurrado 3 m. Depois: Esma em até 2 rodadas."}
Estun :: 2+mod:sab/dia ::  :: {"all":true,"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Alvo a 9 m ou mais; Vontade CD 11 + mod. Sab + metade do nível anula. Depois: Esma em até 2 rodadas."}
Kaahi :: 2+mod:sab/dia ::  :: {"fx":{"lines":"estado kaahi","seconds":60},"note":"Por 1 min, dano não mágico vira cura (não vale em crítico ou brutal). Aplique a conversão à mão."}
Kaina :: 2+mod:sab/dia ::  :: {"fx":{"lines":"cura-recebida +1d8","seconds":60},"note":"Com Kaahi ativo: regeneração 4."}
Kaite :: 2+mod:sab/dia ::  :: {"fx":{"lines":"reducao-magia 5","seconds":60},"note":"Com Kaina ativo: RM 13 + mod. Sab."}
Kaupe :: 2+mod:sab/dia ::  :: {"fx":{"lines":"estado kaupe","seconds":60},"note":"Role 1d4 + mod. Con: esse é o número de ataques físicos (mágicos também) que causam 0 de dano."}
Kaute ::  ::  :: {"all":true,"heal":"20d6+mod:sab","note":"Só depois de Esha, Espa ou Espo. Aliados a 18 m; também recupera 2 de exaustão e tira atordoado, paralisado, confuso e adormecido."}
Contra-Atacar ::  ::  :: {"note":"Quando um corpo a corpo errar você: ação rápida, intercepte e ataque o agressor."}
Golpe Atordoante ::  ::  :: {"spends":"chi","note":"Ação rápida antes de atacar; se um ataque causar dano, o alvo faz Fortitude (veja a CD no texto) ou fica atordoado."}
Desviar Objetos ::  ::  :: {"spends":"chi","note":"Ação rápida: ignore o dano de um ataque à distância não mágico que só você tenha como alvo."}
Rajada de Golpes ::  ::  :: {"spends":"chi","note":"Ação rápida depois de todos os ataques: 2 ataques extras com -2."}
# ==== tbl-z9.txt
Saúde Colossal ::  :: pv-max +1xvalor-con
Instinto Crítico ::  :: dano +1xmeio-valor-for | em acerto critico
Perito em Assassinar ::  :: maximiza-dados +1 inerente | alvo sem Destreza na CA ::  :: Maximiza só os dados da própria arma (os da Acuidade Ninja entram à mão).
Rajada de Tiros ::  ::  :: {"fx":{"lines":"dobra-dados +1 inerente","seconds":null,"rounds":"1"},"note":"Ação rápida no ataque total: dobra o dado base das pistolas. Usos por dia = metade da graduação em Ofício (alquimia): controle à mão."}
Punho Supremo de Azura ::  ::  :: {"spends":"chi","spendsN":20,"fx":{"lines":"dano +300 energia","seconds":null,"rounds":"1"},"note":"Abdica dos outros ataques: um único ataque corpo a corpo regular."}
Sacrifício do Mártir ::  ::  :: {"selfHalf":true,"fx":{"lines":"dano +14 radiante","seconds":null,"rounds":"1"},"note":"Ação livre ao causar dano corpo a corpo. Você sofre metade do dano extra; não pode usar se isso o mataria."}
Falcão ::  ::  :: {"chance":"25+mod:des+mod:car","dmg":"1d6+mod:des perfurante","note":"Role uma vez por ataque de arco/besta (alvo a 12 m ou mais): se a chance passar, a ave ataca."}
Golpe de Mestre ::  ::  :: {"save":{"kind":"fortitude","cd":"10+mod:des+meio-nivel","effect":"negates"},"note":"Ao acertar com ataque furtivo: se o alvo falhar, o ataque é crítico automático (use «dano crítico»)."}
Maldição da Lâmina ::  ::  :: {"all":true,"save":{"kind":"will","cd":"10+meio-nivel+mod:car","effect":"negates"},"fx":{"lines":"ataque -2\nresistencia -2\ndano -4\npericias:todas -2","seconds":3600},"note":"Alvo a 9 m ou mais; só quem falhar recebe a maldição. Também -2 em testes de atributo (à mão)."}
Maldição da Lâmina Maior ::  :: bonus:maldicao-da-lamina@ataque +1 ; bonus:maldicao-da-lamina@resistencia +1 ; bonus:maldicao-da-lamina@dano +2 ; bonus:maldicao-da-lamina@pericias:todas +1
Maldição da Lâmina Superior ::  :: bonus:maldicao-da-lamina@ataque +2 ; bonus:maldicao-da-lamina@resistencia +2 ; bonus:maldicao-da-lamina@dano +3 ; bonus:maldicao-da-lamina@pericias:todas +2
Esha :: 2+mod:sab/dia ::  :: {"save":{"kind":"fortitude","cd":"11+meio-nivel+mod:sab","effect":"negates"},"dmg":"9d8+9 necrotico","note":"Alvo escolhido a 18 m (ele não sofre); mire os OUTROS a 9 m dele. Depois: Kaute em até 2 rodadas."}
Eshoo :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"fx":{"lines":"vontade -4","seconds":null,"rounds":"5"},"note":"Alvo a 9 m ou mais. Depois: Esma em até 2 rodadas."}
Eska :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"note":"Se falhar: metade do deslocamento por 5 rodadas e CA de toque 1 ou 10 (1d10), à mão. Depois: Esma em até 2 rodadas."}
Eske :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"fx":{"lines":"ca -4\ndano +4","seconds":null,"rounds":"5"},"note":"Alvo a 9 m ou mais (aliados também). Depois: Esma em até 2 rodadas."}
Espa :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"note":"Se falhar: +10 de sorte em um teste de resistência aleatório por 5 rodadas; quem começar o turno a 6 m ou mais dele sofre 5d4+5 necrótico e -2 de CA (à mão). Depois: Kaute em até 2 rodadas."}
Espo :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"note":"Se falhar: não recupera PV por 5 rodadas. Até 11 criaturas a 18 m ou mais. Depois: Kaute em até 2 rodadas."}
Estin :: 2+mod:sab/dia ::  :: {"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"dmg":"7d4+7 energia","note":"Quadrado a 18 m, raio 9 m: mire todos. Quem falhar sofre o dano e é empurrado 3 m. Depois: Esma em até 2 rodadas."}
Estun :: 2+mod:sab/dia ::  :: {"all":true,"save":{"kind":"will","cd":"11+meio-nivel+mod:sab","effect":"negates"},"fx":{"lines":"estado atordoado","seconds":null,"rounds":"1"},"note":"Alvo a 9 m ou mais. Depois: Esma em até 2 rodadas."}
# ==== tbl-zz1.txt
# AUT-12 rodada C1 — habilidades que só tinham contador (lote 1); sobrepõe as linhas só-contador
Amigo dos Animais :: 1/dia :: pericia:adestrar-animais +2 sorte ::  :: Uma vez por dia conjura Falar com Animais (à mão).
Amnésia Severa :: 1/dia ::  :: {"cast":"Amnésia Severa"} ::  ::
Aprimorar Auras ::  :: bonus:aura-ofensiva +1 ; bonus:aura-ofensiva-magica +1 ::  ::  ::
Aprimorar Inspiração ::  :: dado:inspirar-dano +1d6 ::  ::  ::
Armamento Melhorado :: mod:int/dia ::  :: {"fx":{"lines":"ataque-extra +1","seconds":null,"rounds":"3"},"note":"Toque na arma (ação padrão): mais um ataque regular por 3 rodadas."} ::  ::
Asas de Pássaro :: 1/dia ::  :: {"fx":{"lines":"voo +12","seconds":3600},"note":"Gasta um uso da Forma Selvagem (à mão); perde a Destreza na CA enquanto durar."} ::  ::
Ataque Mágico :: 1/dia ::  :: {"fx":{"lines":"dano-magia +1d6xcirculo/4","seconds":null,"rounds":"1"}} ::  ::
Audácia :: 1/dia ::  :: {"fx":{"lines":"ataque +1xmod-car","seconds":null,"rounds":"1"},"note":"Ação livre: soma o mod. de Carisma em todos os ataques do turno."} ::  ::
Caminho do Vento :: 3/dia ::  :: {"fx":{"lines":"deslocamento +4.5","seconds":null,"rounds":"4+mod:des"}} ::  ::
Duas Chances :: 2/dia :: pericias:todas vantagem | gasta 1 uso ; resistencia vantagem | gasta 1 uso ::  :: Vale para qualquer d20 (ataque e atributo: role com vantagem à mão).
Escolhido do Destino :: 3/dia :: pericias:todas vantagem | gasta 1 uso ; resistencia vantagem | gasta 1 uso ::  :: Vale para qualquer d20 (ataque e atributo: role com vantagem à mão).
Linhagem Sanguínea Divina :: 3/dia :: vontade +1 inerente :: {"cast":"Resistir ao Mal"} ::  ::
Magia Tritônica :: 3/dia ::  :: {"menu":[{"n":"Resistência a Elemento","u":{"cast":"Resistência a Elemento"}},{"n":"Detectar Magia","u":{"cast":"Detectar Magia"}},{"n":"Absorver Elementos","u":{"cast":"Absorver Elementos"}},{"n":"Encantar Pessoa","u":{"cast":"Encantar Pessoa"}},{"n":"Movimentação Acelerada","u":{"cast":"Movimentação Acelerada"}}]} ::  ::
Parente Famoso ::  :: pericia:obter-informacao +4 circunstancia ; pericia:diplomacia +2 moral ::  :: Com Carisma 18+, 1 vez por dia 20% de desconto em um item (à mão).
Pensamento Multidisciplinar :: 2/dia :: pericia:{escolha1} vantagem | gasta 1 uso ; pericia:{escolha2} vantagem | gasta 1 uso ; pericia:{escolha3} vantagem | gasta 1 uso ; pericia:{escolha4} vantagem | gasta 1 uso ::  ::  ::  :: ?[4] Quais quatro conhecimentos? ;; --- Conhecimentos ;; @conhecimentos
Poder Celeste :: 1/dia ::  :: {"menu":[{"n":"Luz","u":{"cast":"Luz"}},{"n":"Martirizar-se","u":{"cast":"Martirizar-se"}}]} ::  ::
Poderes Oratórios :: mod:int~min1/dia ::  :: {"menu":[{"n":"Encantar Pessoa","u":{"cast":"Encantar Pessoa"}},{"n":"Compartilhar Idiomas","u":{"cast":"Compartilhar Idiomas"}},{"n":"Imobilizar Pessoa","u":{"cast":"Imobilizar Pessoa"}},{"n":"Desespero Esmagador","u":{"cast":"Desespero Esmagador"}},{"n":"Zona de Emergência","u":{"cast":"Zona de Emergência"}},{"n":"Enfraquecer o Intelecto","u":{"cast":"Enfraquecer o Intelecto"}},{"n":"Lesão de Veracidade","u":{"cast":"Lesão de Veracidade"}}]} ::  ::
Rato Urbano :: 1/dia :: pericia:obter-informacao +3 racial ::  :: Em cidades, 1 h de pesquisa rende uma informação crucial (à mão).
Salto Etéreo :: 1/dia ::  :: {"cast":"Passo Nebuloso"} ::  ::
Sangue de Pedra :: 1/dia :: resistencia +1 racial | contra petrificação ::  :: Uma vez por dia livra-se de uma petrificação (à mão).
Treinamento Militar :: 1/dia ::  :: {"fx":{"lines":"ataque +1xtalentos-combate competencia","seconds":null,"rounds":"1"},"note":"Ação rápida: bônus em todos os ataques do turno igual ao número de talentos de combate."} ::  ::
Mente sobre Matéria ::  :: pv-max +1xtalentos-metamagia ::  :: O modificador de Int substitui o de Con no PV do 1º nível (automático na ficha).
Sabedoria sobre Matéria ::  :: pv-max +1xtalentos-classe ::  :: O modificador de Sab substitui o de Con no PV do 1º nível (automático na ficha).
# ==== tbl-zz10.txt
# AUT-12 rodada C10
Totem Primal ::  :: gorila> ataque +1 competencia | com armas ; aguia> ca +1 sorte ; pantera> deslocamento +1.5 ; centopeia> resistencia +1 sorte | contra veneno e doença ; tartaruga> ca +1 armadura-natural ; crocodilo> pericia:atletismo +1 competencia | para agarrar ::  :: Escolha um animal novo a cada vez que ganhar a habilidade. ::  :: ?Qual totem? ;; Gorila ;; Águia ;; Pantera ;; Centopeia ;; Tartaruga ;; Crocodilo
Invocar o Totem :: mod:sab/dia ::  :: {"menu":[{"n":"Gorila (Agressor)","u":{"fx":{"lines":"ataque +5 divino | corpo a corpo\ndano +5 divino | corpo a corpo","seconds":null,"rounds":"3+mod:sab"},"note":"Ação total; ataques atingem também a criatura atrás do alvo (à mão)."}},{"n":"Águia (Planadora)","u":{"fx":{"lines":"voo 21","seconds":null,"rounds":"3+mod:sab"},"note":"Ação total."}},{"n":"Pantera (Caçador)","u":{"fx":{"lines":"mult-critico +2 | corpo a corpo","seconds":null,"rounds":"3+mod:sab"},"note":"Ação total; sem ataques de oportunidade; multiplicador de crítico x4 (aqui +2 sobre o x2 comum; ajuste se a arma já tiver outro)."}},{"n":"Centopeia (Devorador)","u":{"dmg":"5d4+9 acido","all":true,"save":{"kind":"reflex","cd":"10+mod:sab+meio-nivel","effect":"half"},"note":"Três centopeias a 6 m+; cada uma dispara cone de 9 m no fim do seu turno (use de novo a cada disparo; CD ajustável: 10+Sab+metade do nível assumida). 40 PV + Con cada, CA 11."}},{"n":"Tartaruga (Protetor)","u":{"fx":{"lines":"ca +1 armadura-natural\npv-temp 39","seconds":null,"rounds":"3+mod:sab"},"all":true,"note":"Raio de 9 m: você e aliados (marque-os); Fortificação Moderada e -11 de dano de crítico/brutal à mão."}},{"n":"Crocodilo (Assassino)","u":{"fx":{"lines":"pericia:atletismo +11 sorte | para agarrar\ndano +1d12 | em crítico ou brutal","seconds":null,"rounds":"3+mod:sab"},"note":"Ação total; +12 fixo no dano crítico/brutal à mão; mantém a vítima agarrada e continua lutando."}}]} :: Uma invocação por vez; escolha entre os totens do Totem Primal.
Fórmula Secreta ::  :: dano> dano +1d4 energia | bombas ; duplicada> dobra-dados +1 | bombas ; ervas> cura +1d6 | poções de ervas ; protecao> resistencia +1 circunstancia | com proteção química ::  :: Arremesso: bombas com alcance 12 m e crítico 20/x3; Respingo: metade do dano a 1,5 m do alvo; Vida: o Alquimista recupera o mesmo que a poção cura; Descoberta: proteções e mutagênicos duram 1 h só em você e no Experimento Eloquente; Fabricação: 1 item de até 50 PP grátis por dia (à mão). ::  :: ?Qual fórmula secreta? ;; Arremesso ;; Dano ;; Respingo ;; Duplicada ;; Ervas ;; Vida ;; Proteção ;; Descoberta ;; Fabricação
Essência Primal :: 1/dia :: golpes-de-gorila> ataque +1 sorte | corpo a corpo ; dano +1 sorte | corpo a corpo ; forca-bruta-de-gorila> dano +2 | corpo a corpo ; esquiva-da-aguia> ca +1 sorte ; reflexo +1 sorte ; esquiva-da-aguia-aprimorada> ca +3 sorte | contra ataque de oportunidade ; reflexo-da-aguia> reflexo +2 sorte | com +4 ou mais de CA de sorte ; golpes-ecoantes> dano +1 | corpo a corpo, sob Batidas Ecoantes ::  :: Cada vez que ganhar a habilidade, escolha um poder (pré-requisitos no livro). Só os poderes passivos simples têm efeito automático; os demais (usos por dia, cones, ataques) valem como lembrete: aplique à mão. ::  :: ?Qual poder da essência primal? ;; Golpes de Gorila ;; Braço Longo de Gorila ;; Força Bruta de Gorila ;; Ímpeto de Gorila ;; Brutalidade de Gorila ;; Patas Esmagadoras ;; Patadas Brutais ;; Patas Esmagadoras Maior ;; Patas Esmagadoras Potentes ;; Patas Esmagadoras Potentes Maior ;; Batidas Ecoantes ;; Passos Ecoantes ;; Ritmo Ecoante ;; Golpes Ecoantes ;; Brutal Ecoante ;; Esquiva da Águia ;; Esquiva da Águia Aprimorada ;; Voo da Esquiva ;; Evasão da Águia ;; Reflexo da Águia ;; Asas de Rapina ;; Asas de Rapina Potentes ;; Asas de Vendaval ;; Asas de Trovoada ;; Asas do Empurrão ;; Rajada de Penas ;; Penas de Aço ;; Penas de Afiadas ;; Penas Afiadas Aprimorada ;; Penas Elétricas ;; Garras de Pantera ;; Garras Finas ;; Garras Navalha ;; Garras Assassinas ;; Garras Assassinas Maior ;; Deslocamento de Pantera ;; Patas Velozes ;; Corrida Ofensiva ;; Bote da Pantera ;; Pulo da Pantera ;; Garras Afiadas ;; Garras Afiadas Aprimorada ;; Garras Afiadas como Diamante ;; Garras Afiadas como Titânio ;; Garras Afiadas como Prata ;; Picadas Peçonhentas ;; Picada Venenosa ;; Ameaça Venenosa ;; Rajada Peçonhenta ;; Veneno Inoculado ;; Pele Antitoxina ;; Pele Antitoxina Aprimorada ;; Pele Corrosiva ;; Pele Corrosiva Aprimorada ;; Pele Corrosiva Mágica ;; Corpo Venenoso ;; Corpo Venenoso Aprimorado ;; Corpo Tóxico ;; Corpo Tóxico Aprimorado ;; Corpo Peçonhento ;; Casco Protetor ;; Casco Protetor Aprimorado ;; Casco Mágico ;; Casco de Aço ;; Casco Saudável ;; Casco Fortificado ;; Casco Fortificado Leve ;; Casco Fortificado Moderado ;; Casco Fortificado Pesado ;; Casco Antiqueda ;; Casco de Vigor ;; Casco de Vigor Menor ;; Casco de Vigor Maior ;; Casco de Vigor Superior ;; Casco de Vigor Titânico ;; Mordida Forte ;; Mordida Forte Aprimorada ;; Mordida Forte Brutal ;; Mordida Forte Brutal Aprimorada ;; Mordida Assassina ;; Agarrar com Mordida ;; Agarrar com Mordida Aprimorada ;; Agarrar com Mordida Superior ;; Giro Mortal ;; Agarrar com Confiança ;; Mandíbulas Assassinas ;; Mandíbula Covarde ;; Mandíbula Covarde Aprimorada ;; Mandíbula Covarde Superior ;; Mandíbula Titânica
# ==== tbl-zz11.txt
# AUT-12 rodada C11
Magia de Pacto :: 4/dia ::  :: {"menu":[{"n":"O Profundo: 1º círculo — suportar ambiente","g":"O Profundo","u":{"cast":"Suportar ambiente","castAbility":"car"}},{"n":"O Profundo: 2º círculo — resistir ao frio menor","g":"O Profundo","u":{"cast":"Resistir ao frio menor","castAbility":"car"}},{"n":"O Profundo: 3º círculo — coração de água","g":"O Profundo","u":{"cast":"Coração de água","castAbility":"car"}},{"n":"O Profundo: 4º círculo — resistir ao frio maior","g":"O Profundo","u":{"cast":"Resistir ao frio maior","castAbility":"car"}},{"n":"A Arquifada: 1º círculo — encantar pessoa","g":"A Arquifada","u":{"cast":"Encantar pessoa","castAbility":"car"}},{"n":"A Arquifada: 2º círculo — coroa da loucura","g":"A Arquifada","u":{"cast":"Coroa da loucura","castAbility":"car"}},{"n":"A Arquifada: 3º círculo — imobilizar pessoa","g":"A Arquifada","u":{"cast":"Imobilizar pessoa","castAbility":"car"}},{"n":"A Arquifada: 4º círculo — coroa definhadora","g":"A Arquifada","u":{"cast":"Coroa definhadora","castAbility":"car"}},{"n":"O Caçador: 1º círculo — detectar animais","g":"O Caçador","u":{"cast":"Detectar animais","castAbility":"car"}},{"n":"O Caçador: 2º círculo — olhos do caçador","g":"O Caçador","u":{"cast":"Olhos do caçador","castAbility":"car"}},{"n":"O Caçador: 3º círculo — cheiro de arma ofensiva","g":"O Caçador","u":{"cast":"Cheiro de arma ofensiva","castAbility":"car"}},{"n":"O Caçador: 4º círculo — dom do gorila","g":"O Caçador","u":{"cast":"Dom do gorila","castAbility":"car"}},{"n":"O Anjo Caído: 1º círculo — hálito da noite","g":"O Anjo Caído","u":{"cast":"Hálito da noite","castAbility":"car"}},{"n":"O Anjo Caído: 2º círculo — convocar morcegos","g":"O Anjo Caído","u":{"cast":"Convocar morcegos","castAbility":"car"}},{"n":"O Anjo Caído: 3º círculo — traição sangrenta","g":"O Anjo Caído","u":{"cast":"Traição sangrenta","castAbility":"car"}},{"n":"O Anjo Caído: 4º círculo — psicose vampírica","g":"O Anjo Caído","u":{"cast":"Psicose vampírica","castAbility":"car"}},{"n":"A Mãe Curadora: 1º círculo — martirizar-se","g":"A Mãe Curadora","u":{"cast":"Martirizar-se","castAbility":"car"}},{"n":"A Mãe Curadora: 2º círculo — oração curativa","g":"A Mãe Curadora","u":{"cast":"Oração curativa","castAbility":"car"}},{"n":"A Mãe Curadora: 3º círculo — glória","g":"A Mãe Curadora","u":{"cast":"Glória","castAbility":"car"}},{"n":"A Mãe Curadora: 4º círculo — sopro divino","g":"A Mãe Curadora","u":{"cast":"Sopro divino","castAbility":"car"}},{"n":"O Pai Morto: 1º círculo — invocar mortos I","g":"O Pai Morto","u":{"cast":"Invocar mortos I","castAbility":"car"}},{"n":"O Pai Morto: 2º círculo — invocar mortos II","g":"O Pai Morto","u":{"cast":"Invocar mortos II","castAbility":"car"}},{"n":"O Pai Morto: 3º círculo — invocar mortos III","g":"O Pai Morto","u":{"cast":"Invocar mortos III","castAbility":"car"}},{"n":"O Pai Morto: 4º círculo — necropotência","g":"O Pai Morto","u":{"cast":"Necropotência","castAbility":"car"}},{"n":"A Grande Árvore: 1º círculo — enredar","g":"A Grande Árvore","u":{"cast":"Enredar","castAbility":"car"}},{"n":"A Grande Árvore: 2º círculo — pele de árvore","g":"A Grande Árvore","u":{"cast":"Pele de árvore","castAbility":"car"}},{"n":"A Grande Árvore: 3º círculo — crescer espinhos","g":"A Grande Árvore","u":{"cast":"Crescer espinhos","castAbility":"car"}},{"n":"A Grande Árvore: 4º círculo — raiz esmagadora","g":"A Grande Árvore","u":{"cast":"Raiz esmagadora","castAbility":"car"}},{"n":"O Corruptor: 1º círculo — apodrecer o espírito","g":"O Corruptor","u":{"cast":"Apodrecer o espírito","castAbility":"car"}},{"n":"O Corruptor: 2º círculo — toque do carniçal","g":"O Corruptor","u":{"cast":"Toque do carniçal","castAbility":"car"}},{"n":"O Corruptor: 3º círculo — baixar imunidade","g":"O Corruptor","u":{"cast":"Baixar imunidade","castAbility":"car"}},{"n":"O Corruptor: 4º círculo — contágio","g":"O Corruptor","u":{"cast":"Contágio","castAbility":"car"}},{"n":"O Gênio: 1º círculo — chamado mental","g":"O Gênio","u":{"cast":"Chamado mental","castAbility":"car"}},{"n":"O Gênio: 2º círculo — ver o invisível","g":"O Gênio","u":{"cast":"Ver o invisível","castAbility":"car"}},{"n":"O Gênio: 3º círculo — clarividência","g":"O Gênio","u":{"cast":"Clarividência","castAbility":"car"}},{"n":"O Gênio: 4º círculo — vislumbre do futuro","g":"O Gênio","u":{"cast":"Vislumbre do futuro","castAbility":"car"}},{"n":"O Grande Antigo: 1º círculo — abraço de energia","g":"O Grande Antigo","u":{"cast":"Abraço de energia","castAbility":"car"}},{"n":"O Grande Antigo: 2º círculo — padrão hipnótico","g":"O Grande Antigo","u":{"cast":"Padrão hipnótico","castAbility":"car"}},{"n":"O Grande Antigo: 3º círculo — sugestão","g":"O Grande Antigo","u":{"cast":"Sugestão","castAbility":"car"}},{"n":"O Grande Antigo: 4º círculo — âncora dimensional","g":"O Grande Antigo","u":{"cast":"Âncora dimensional","castAbility":"car"}}]} :: Uma conjuração por magia por dia (aqui: 4 usos no total, um por círculo); use só as do seu Patrono.
Dádiva do Pacto :: 3/dia ::  :: {"menu":[{"n":"O Profundo: da Fossa Profunda","g":"O Profundo","u":{"note":"uma poça de água pútrida aparece em volta da criatura, prejudicando todos na área e causando dano. Num raio de 6 m a partir da criatura que foi alvo da rajada, o terreno se torna difícil e qualquer criatura não morta-viva que iniciar seu turno na área, receberá 1 d 6 de dano necrótico e 1 de dano por frio sem direito a testes. A poça dura 6 rodadas."}},{"n":"A Arquifada: do Sono das Fadas","g":"A Arquifada","u":{"note":"esse precisa obter sucesso num teste de Vontade CD: 10 + metade do nível de personagem + mod. de carisma ou ficará sob efeito da magia arcana “sono”."}},{"n":"O Caçador: da Marca do Caçador","g":"O Caçador","u":{"note":"ele recebe um efeito que marca sua alma para os próximos ataques. Até o final do próximo turno da criatura, o primeiro ataque que ela receber, tem 30 % de chance de sair como crítico. Assim que o efeito der certo, a marca se encerra."}},{"n":"O Anjo Caído: do Imaculado","g":"O Anjo Caído","u":{"note":"ele recebe um redutor de -2 em todos os testes de resistência por 6 rodadas. Os efeitos não se acumulam.","all":true,"fx":{"lines":"resistencia -2","seconds":null,"rounds":"6"}}},{"n":"A Mãe Curadora: da Matriarca","g":"A Mãe Curadora","u":{"note":"O bruxo recupera metade do dano causado pela rajada em pontos de vida."}},{"n":"O Pai Morto: do Patriarca","g":"O Pai Morto","u":{"note":"instantaneamente a magia “invocar mortos III” pode ser conjurada como uma ação livre pelo bruxo."}},{"n":"O Corruptor: da Podridão","g":"O Corruptor","u":{"note":"A rajada mística causa +1 d 12 +6 de dano por ácido.","fx":{"lines":"dano +6 acido\ndano +1d12 acido","seconds":null,"rounds":"1"}}},{"n":"O Gênio: da Corrente","g":"O Gênio","u":{"note":"A rajada mística pode somar o mod. de carisma do bruxo no dano e o alvo é empurrado 3 m para trás sem direito a testes.","fx":{"lines":"dano +1xmod-car","seconds":null,"rounds":"1"}}},{"n":"O Grande Antigo: do Tomo Antigo","g":"O Grande Antigo","u":{"note":"o bruxo recebe 6 magias arcanas de até 2 º círculo para conjurar. Ele deve escolher 6 magias diferentes e num período de 1 hora, pode conjura-las, as gastando quando conjura."}},{"n":"A Grande Árvore: do Tronco Queimado","g":"A Grande Árvore","u":{"note":"esse precisa obter sucesso num teste de Fortitude CD: 10 + metade do nível de personagem + mod. de carisma ou num período de 1 hora, o próximo dano por fogo que ele receber, será dobrado, cessando assim o efeito."}}]} :: Só vale quando usar a Rajada Mística; use a dádiva do seu Patrono.
Juramento :: 1/dia ::  :: {"menu":[{"n":"Juramento da Justiça","u":{"note":"Escudo recebe CA de deflexão = mod. Sab + mod. Car por 1 min (some à mão na CA)."}},{"n":"Juramento dos Anciões: Convocar Aliado da Natureza I","u":{"cast":"Convocar Aliado da Natureza I","castAbility":"car"}},{"n":"Juramento dos Anciões: Convocar Aliado da Natureza II","u":{"cast":"Convocar Aliado da Natureza II","castAbility":"car"}},{"n":"Juramento dos Anciões: Convocar Aliado da Natureza III","u":{"cast":"Convocar Aliado da Natureza III","castAbility":"car"}},{"n":"Juramento dos Anciões: Convocar Aliado da Natureza IV","u":{"cast":"Convocar Aliado da Natureza IV","castAbility":"car"}},{"n":"Juramento de Bahamut","u":{"dmg":"1d10+mod:car radiante","note":"Num ataque corpo a corpo; a vítima fica marcada e perde CA de escudo, armadura natural e deflexão até o fim da batalha. Pode ser elétrico em vez de radiante."}},{"n":"Juramento da Vingança","u":{"fx":{"lines":"ataque +3 sorte | contra o inimigo jurado\ndano +1d6 | contra o inimigo jurado","seconds":null},"note":"Ritual de 1 hora; vale até o fim do dia contra o inimigo jurado."}},{"n":"Juramento da Coroa","u":{"note":"1x a cada 10 dias: 1d20 + mod. Car + total em Profissão em PO (Aventureiro ou maior)."}},{"n":"Juramento da Redenção","u":{"fx":{"lines":"regeneracao +1xmod-car","seconds":60},"all":true,"note":"Aura de 9 m: você e aliados (marque-os) recuperam o mod. de Car no início dos turnos."}},{"n":"Juramento de Moradin","u":{"note":"Arremessa arma corpo a corpo concussiva a 12 m+; rola d20+BBA+Des+arma; ela volta no mesmo turno."}},{"n":"Juramento da Revolução","u":{"fx":{"lines":"ataque +1 moral\ndano +1 moral","seconds":60},"all":true,"note":"Aura de 9 m: você e aliados dentro da aura (marque-os)."}},{"n":"Juramento da Morte","u":{"note":"Passivo: nunca recebe o primeiro ataque de um morto-vivo."}}]} :: Magias bônus por juramento (lembrete): da Justiça: nv1 remover medo nv3 tomar coragem nv6 remover maldição nv9 regra de lei nv12 penitência | dos Anciões: nv1 enredar nv3 pele de árvore nv6 crescer espinhos nv9 o músculo nv12 toca da besta | de Bahamut: nv1 escudo da fé nv3 benção de coragem e vida nv6 abater titãs nv9 flagelo divino nv12 fortíssimo | da Vingança: nv1 comando divino nv3 regime de treinamento nv6 resistir ao mau nv9 negar o sombrio nv12 penitencia | da Coroa: nv1 dízimo de mana nv3 palavra da aliança nv6 glória nv9 regra de lei nv12 marreta celestial | da Redenção: nv1 martirizar-se nv3 benevolência nv6 coral dos anjos nv9 sopro divino nv12 orbes de vida | de Moradin: nv1 nv3 benevolência nv6 coral dos anjos nv9 sopro divino nv12 marreta celestial | da Revolução: nv1 favor divino nv3 sabedoria dos deuses nv6 reunir as fileiras nv9 levante animador nv12 sabedoria dos deuses em massa | da Morte: nv1 invocar mortos I nv3 invocar mortos II nv6 invocar mortos III nv9 nênia animada nv12 golem de sangue
Domínio :: 1/dia :: cura> cura +1 | magias divinas de cura ; eletricidade> resistencia-dano eletrico 5 ; enganacao> pericia:blefar +1 sorte ; natureza> pericia:conhecimento-natureza +1 inerente ; protecao> ca +1 deflexao ; terra> deslocamento +1.5 ; verdade> pericia:sentir-motivacao +1 sorte ; morte> vontade +1 profano | contra medo ; fogo> resistencia-dano fogo 5 ; gelo> resistencia-dano frio 5 ; acido> resistencia-dano acido 5 :: {"menu":[{"n":"Destruição: 1d8+2 de energia","u":{"dmg":"1d8+2 energia","save":{"kind":"will","cd":"10+mod:sab+meio-nivel","effect":"negates"},"note":"Ação rápida; oponente a 9 m+."}},{"n":"Sorte: +1 sorte em um d20","u":{"fx":{"lines":"pericias:todas +1 sorte","seconds":null,"rounds":"1"},"note":"Ação livre, em qualquer jogada de d20 (ataque/resistência: some à mão)."}},{"n":"Bem: +1 divino em Vontade","u":{"fx":{"lines":"vontade +1 divino","seconds":null,"rounds":"1"},"note":"Ação livre, numa jogada."}},{"n":"Animais: Falar com os Animais","u":{"cast":"Falar com os Animais"}},{"n":"Ordem (aliado repete ataque que falhou)","u":{"note":"Ação rápida; aliado a 3 m+."}},{"n":"Caos (oponente repete ataque que acertou)","u":{"note":"Ação rápida; oponente a 3 m+."}},{"n":"Viagem (recupera 1 exaustão)","u":{"note":"Ação rápida."}},{"n":"Água (respirar na água 1 h)","u":{"note":"Ação padrão."}},{"n":"Ar (desvia ataque à distância não mágico)","u":{"note":"Ação rápida; o dano falha."}},{"n":"Sol (braço brilha, luz plena 12 m por 1 h)","u":{"note":"Mod. Sab vezes por dia."}}]} :: Guerra (foco em arma), Igreja (treinado pela igreja) e Magia (magia penetrante): ganhe o talento na ficha. As magias de domínio (1x/dia cada) conjure pela aba de magias. ::  :: ?Qual domínio? ;; Cura ;; Destruição ;; Eletricidade ;; Enganação ;; Guerra ;; Igreja ;; Magia ;; Morte ;; Natureza ;; Ordem ;; Proteção ;; Sorte ;; Terra ;; Verdade ;; Viagem ;; Água ;; Ar ;; Bem ;; Caos ;; Fogo ;; Gelo ;; Sol ;; Ácido ;; Animais
# ==== tbl-zz12.txt
# AUT-12 rodada C12
Pontos de Vida Ofensivos ::  ::  :: {"dmg":"{pvtemp} radiante","save":{"kind":"fortitude","cd":"10+mod:sab+meio-nivel","effect":"half"},"note":"Ação padrão (gera ataque de oportunidade), alvo a 9 m; só com PV temporários; o dano é o total deles, que zeram."} ::  :: 
Varinha como Canal :: 5/dia ::  :: {"note":"Ao usar uma varinha (ação livre): teste de Artes Mágicas CD 22; se passar, gasta um espaço de magia seu em vez da carga."} ::  :: 
Enfrentar Inimigos Numéricos ::  :: cd +1 | enxergando exatamente o número de inimigos escolhido ::  :: Depois da iniciativa escolha o número; no início de cada turno, se vir esse número de inimigos, ligue o bônus. :: 
Intuição da Flecha Curva ::  ::  :: {"over":"flecha-curva","fx":{"lines":"ataque -2","seconds":null,"rounds":"1"}} ::  :: 
Flecha Curva ::  ::  :: {"fx":{"lines":"ataque -4","seconds":null,"rounds":"1"},"note":"Alvo que só um aliado vê e você ouve: ataques à distância com -4."} ::  :: 
Potência Sanguínea ::  :: dano-magia +3 inerente | magias do elemento do seu sangue (nível 7+) ::  :: O bônus de dano do Poder de Linhagem passa de +5 para +8: marque os dois quando a magia for do elemento. :: 
Ameaçar :: 4/dia ::  :: {"all":true,"fx":{"lines":"ataque -2\ndano -2","seconds":60},"save":{"kind":"will","cd":"10+mod:car+meio-nivel","effect":"negates"},"note":"Mire metade do mod. de Car em oponentes a 12 m que ouçam e entendam você; falhou: -1 BBA, -2 ataque e -2 dano por 1 min (não acumula). Fora de combate: -3 em perícias sociais."} ::  :: 
Leal Além da Morte :: 1/dia ::  :: {"save":{"kind":"will","cd":"9+meio-nivel+mod:car","effect":"negates"},"heal":"13","all":true,"note":"Aliado a até 21 m que veja você, prestes a cair com PV negativos, faz Vontade; passou: fica de pé com 13 PV (use o botão no aliado marcado). Quem já usou ainda pode tentar de novo (regra do livro)."} ::  :: 
Reação Mística :: 1/dia ::  :: {"note":"Passiva: ao receber de uma vez dano >= seu valor de Constituição, recupere 9 espaços de magia à escolha (marque na aba de magias)."} ::  :: 
Recurso Final :: 1/dia ::  :: {"fx":{"lines":"rm +1xnivel","seconds":14400},"note":"Ritual: sacrifique 4 espaços de 4º–6º círculo para recuperar todos os de 8º e 9º; RM = seu nível por 4 h (ajuste o valor da RM à mão)."} ::  :: 
Magia Perfeita :: 9/dia ::  ::  :: Automático ao conjurar: marque «Magia Perfeita» na janela da magia (gasta 1 uso; as metamagias marcadas não ocupam níveis acima).
Astúcia Diabólica :: 1/dia ::  :: {"note":"Ritual de 1 h e 60 PO: recupera 1d4+1 espaços de magia de qualquer círculo."} ::  :: 
Ritual Sombrio ::  ::  ::  :: Automático ao conjurar: marque «Ritual Sombrio» na janela da magia (gasta 1 uso, dobra a duração, +1 na CD).
Conjuração Livre ::  ::  ::  :: Automático: você mantém várias magias de concentração; a ficha avisa a CD do teste de início de turno quando passar de duas (o teste é rolado à mão na perícia Concentração).
Aritmética Curativa ::  ::  ::  :: Múltiplo de 5 AUTOMÁTICO: magia arcana cujo dano final é múltiplo de 5 soma +5d6. Cura que passar do seu PV máximo vai aos aliados a 6 m+: distribua à mão.
Recuperação de Vida Matemática ::  ::  ::  :: Automático nas magias de cura que você conjura: se o total tem a paridade escolhida em Matemática Mágica, soma 1d4 × mod. de Int.
Canção da Interrupção ::  ::  :: {"spends":"repertorio","menu":[{"n":"Imunidade a ácido","u":{"all":true,"fx":{"lines":"imunidade-dano acido","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a fogo","u":{"all":true,"fx":{"lines":"imunidade-dano fogo","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a frio","u":{"all":true,"fx":{"lines":"imunidade-dano frio","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a elétrico","u":{"all":true,"fx":{"lines":"imunidade-dano eletrico","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a sônico","u":{"all":true,"fx":{"lines":"imunidade-dano sonico","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a necrótico","u":{"all":true,"fx":{"lines":"imunidade-dano necrotico","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a radiante","u":{"all":true,"fx":{"lines":"imunidade-dano radiante","seconds":null,"rounds":"mod:car"}}},{"n":"Imunidade a psíquico","u":{"all":true,"fx":{"lines":"imunidade-dano psiquico","seconds":null,"rounds":"mod:car"}}}],"note":"Área de 9 m de raio, mantida por rodadas = mod. de Car; marque os aliados dentro da área. Precisa de instrumento."}
Destino das Cartas :: 1/carga ::  :: {"cards":true,"save":{"kind":"will","cd":"13+mod:sab+meio-nivel","effect":"negates"},"note":"Uma vez a cada 30 dias: recarregue o uso manualmente depois de 30 dias. Alvo a 3 m+; Vontade CD 13+Sab+metade do nível, falhou: a carta sorteada vale (aliado/oponente: aplicada pelo Mestre)."}
Perito em Duelo ::  :: dano +{dado:duelo} | duelando contra o alvo (corpo a corpo, criatura grande ou menor) ::  :: O dado de duelo vem da tabela da classe (Duelo: 1d6 a 2d12).
Ritual Macabro :: 1/dia ::  :: {"dmg":"3d8 necrotico","note":"Ritual de 1 h: sacrifica 3d8 PV (não recuperáveis por 6 h) para recuperar 2 espaços de 1º e 1 de 2º círculo."} ::  :: 
Saltar e Golpear ::  :: dano +2 | por 1 de BBA cedido no Ataque Poderoso, após correr 3 m ::  :: Corra 3 m, use Ataque Poderoso: cada 1 de BBA cedido dá +2 de dano; o bônus do Ataque Poderoso continua normal. :: 
Finalização Esmagadora ::  ::  ::  :: Automático ao atacar: com o alvo a 10% de vida ou menos, cada ataque seu gera uma «Pancada de escudo» (dado de dano da arma usada + For, concussivo).
Formidável Língua ::  ::  :: {"grapple":{"cd":"14+mod:con+mod:des+meio-nivel"},"note":"Marque o oponente (médio ou menor). Já agarrado: usar de novo faz o teste de Agarrar do fim do turno dele (não gasta nada)."}
Ataque Incisivo ::  ::  :: {"fx":{"lines":"ignora-armadura +1","seconds":null,"rounds":"2"},"note":"Faça antes o teste de Percepção CD = CA do alvo (a 6 m+ do ladino); só use se passar. Durante o próximo turno seus ataques ignoram armadura e armadura natural do alvo (a CA mostrada já desconta)."}
Despertar Heroico ::  ::  :: {"note":"Ao acordar role 1d4 e guarde: cada ponto vira uma ação extra (padrão, movimento ou rápida) no dia, uma por vez."} ::  :: 
Despertar Sangue Mágico ::  ::  :: {"note":"Não conjurador: usa magias de pergaminhos como conjurador. Conjurador: +2 usos diários do círculo escolhido (até o 4º) — registre na aba de magias."} ::  :: 
Devoto de Truques :: maior:int:sab:car/dia ::  :: {"castDraw":"ask:any:0","note":"Truques conjurados sem espaço; some os usos do dia à mão contra o mod. do atributo de conjuração."}
Enxerto de Carne ::  ::  ::  :: Automático: +10 PV nos zumbis de Animar os Mortos (e Maior) invocados por você (a invocação cria um modelo próprio com o talento).
Força Cadavérica ::  ::  ::  :: Automático: +2 de sorte em Força nos zumbis de Animar os Mortos (e Maior) invocados por você (a invocação cria um modelo próprio com o talento).
Ossos Velozes ::  ::  ::  :: Automático: +3 m de deslocamento nos zumbis de Animar os Mortos (e Maior) invocados por você (a invocação cria um modelo próprio com o talento).
Estandarte Adicional ::  ::  :: {"note":"Mantém um estandarte a mais ao mesmo tempo."} ::  :: 
Iniciativa de Evasão Aprimorada ::  ::  :: {"note":"Basta um oponente adjacente para ativar o bônus da Iniciativa de Evasão (em vez de dois)."} ::  :: 
Super Concentração ::  ::  :: {"note":"O bônus da Concentração do arqueiro vale em até dois ataques."} ::  :: 
Pacto com o Sobrenatural ::  ::  :: {"note":"+1 na categoria de RD do bruxo e na Resistência Diabólica (some à mão ao valor da tabela)."} ::  :: 
Resistência Mágica Melhorada ::  ::  :: {"note":"A Resistência Mágica reduz 1d8 a mais de dano de magia (role 1d8 ao resolver)."} ::  :: 
Mente Inabalável ::  ::  :: {"note":"Automático: aumentos de Int/Sab por magia ganham +2 (lidos da ficha)."} ::  :: 
Manopla para Refinamentos ::  :: dano +1 | por +1 de refinamento da arma corpo a corpo (marque uma vez por ponto) ::  :: +1 de dano por bônus de refinamento da arma corpo a corpo: marque a opção tantas vezes quanto o refinamento (ou some à mão). :: 
Anel do General Necromante ::  :: ataque +3 sorte | magia de necromancia (mago não especialista) ::  :: Mago especialista em necromancia: +7 no ataque de magia, RD 19/concussão e +3 nas resistências dos mortos-vivos; os demais: +3, RD 11 e +1 (aplique aos seus mortos-vivos à mão). :: 
Luvas Silvestres de Minérios :: 3+mod:sab/dia ::  :: {"menu":[{"n":"Obra-prima","u":{"fx":{"lines":"ataque +1 competencia","seconds":60}}},{"n":"Prata","u":{"fx":{"lines":"dano +3 sem-tipo | contra vampiros, fadas e lobisomens","seconds":60}}},{"n":"Obsidiana","u":{"fx":{"lines":"dano +1 sem-tipo | com dano perfurante","seconds":60}}},{"n":"Amolada","u":{"fx":{"lines":"dano +5 sem-tipo | em acerto crítico","seconds":60}}},{"n":"Rocha Bruta","u":{"fx":{"lines":"dano +4 sem-tipo | em acerto brutal","seconds":60}}},{"n":"Aço Rúnico","u":{"fx":{"lines":"ataque +1 sorte | contra oponente com resistência elemental\ndano +1 sorte | contra oponente com resistência elemental","seconds":60}}},{"n":"Ferro Enrijecido","u":{"fx":{"lines":"dano +3 eletrico","seconds":60}}},{"n":"Ferro Estelar","u":{"fx":{"lines":"dano +3 radiante","seconds":60}}},{"n":"Ferro Frio","u":{"fx":{"lines":"dano +3 frio","seconds":60}}},{"n":"Ferro Infernal","u":{"fx":{"lines":"dano +3 fogo","seconds":60}}},{"n":"Minério Corrompido","u":{"fx":{"lines":"dano +3 necrotico","seconds":60}}},{"n":"Mithril","u":{"note":"Mithril: a luva pesa metade (sem efeito de combate)."}},{"n":"Pirita Dupla","u":{"fx":{"lines":"ataque +2 sorte | contra criaturas flanqueadas\ndano +2 sorte | contra criaturas flanqueadas","seconds":60}}},{"n":"Quartzo de Pressão","u":{"fx":{"lines":"dano +5 sem-tipo | contra criaturas paralisadas e atordoadas","seconds":60}}},{"n":"Rocha Magnética","u":{"fx":{"lines":"ataque +5 sorte | para tentar desarmar um oponente","seconds":60}}},{"n":"Aço Rubi","u":{"fx":{"lines":"dano +6 sem-tipo | contra oponente com qualquer RD","seconds":60}}},{"n":"Aço Celeste","u":{"note":"Aço Celeste: seu golpe desarmado sempre acerta criaturas incorpóreas (aplique à mão ao atacar uma)."}},{"n":"Aço Imperial","u":{"fx":{"lines":"ataque +7 sorte | para confirmar críticos","seconds":60}}},{"n":"Sílex Descomunal","u":{"fx":{"lines":"dano +7 sem-tipo | no primeiro ataque corpo a corpo da rodada","seconds":60}}},{"n":"Adamante","u":{"fx":{"lines":"dano +3 sem-tipo | contra constructos","seconds":60}}}],"note":"Ação rápida: a luva assume um minério por 1 minuto (só dano desarmado). Os bônus condicionais aparecem como opções no diálogo de ataque."}
Códice do Multiverso :: 999/carga ::  :: {"castDraw":"random","note":"Ação de rodada completa; cada uso gasta 1 das 999 cargas."}
Controle de Marionetes :: 1/dia ::  :: {"spends":"repertorio","all":true,"fx":{"lines":"atributo:for +{meio:str}\natributo:des +{meio:dex}\natributo:int +{meio:int}\natributo:sab +{meio:wis}\natributo:car +{meio:cha}","seconds":null,"rounds":"4+mod:car"},"note":"Marque o aliado a 9 m+. Enquanto mantém, você perde deslocamento e Des na CA e só toca e canta (teste de Concentração a cada dano). Precisa de instrumento."}
Ajustes Mecânicos :: mod:int~min1/dia ::  :: {"adjustObject":{"hardness":3,"hp":9,"attack":1,"maxKg":3,"hours":"2+mod:int"},"note":"Marque o dono do objeto (ou ninguém, para o seu). Em ficha de outro jogador, o dono recebe um pedido no chat e escolhe o objeto. Dura 2 h + mod. de Int e reverte sozinho."}
Arrancada Demolidora :: mod:con/dia :: dados-metade +1 | na investida (gasta 1 uso) ::  :: Marque ao investir: os dados da arma contam da metade para cima. Chifre: 2d8 em vez de 1d6 (ajuste a arma). Dano >= sua Força e alvo do seu tamanho ou menor: empurrado 3 m e derrubado (à mão).
Modelar Arma :: mod:int~min1/dia ::  :: {"conjureWeapon":{"classes":["simple","martial"],"seconds":3600,"exoticFeat":"usar-armas-exoticas"},"note":"Arma de energia por 1 hora; precisa acertar a CA normal; conta como mágica para RD/mágico. A arma criada é uma cópia na ficha e some sozinha."}
Proteção do Guia :: 3/dia ::  :: {"guideSaves":true,"note":"Lê o guia materializado e soma metade dos testes de resistência dele aos seus (tipo sorte, como o livro não define o tipo) até ele sumir."}
Prototipagem Modular :: mod:int/dia ::  :: {"conjureWeapon":{"classes":["simple","martial"],"one":true,"rounds":"3+mod:con","extra":["Disparadora de Pólvora"]},"note":"Braço vira arma corpo a corpo de uma mão (simples/marcial) ou disparadora de pólvora por 3 + Con rodadas; você é proficiente."}
Religar Espírito :: 1/dia ::  :: {"revive":50,"note":"Ação rápida, no instante da morte, criatura a 21 m+ (marque o alvo morto)."}
Matemática Mágica ::  ::  ::  :: Escolha ímpar ou par (nunca muda): vale se o valor base de Inteligência tiver essa paridade. A parte numérica (+1 alvo nas magias arcanas) é aplicada à mão ao marcar alvos. ::  :: ?Ímpar ou par? ;; ímpar ;; par
Combater com Armas de Haste ::  ::  ::  :: Automático ao atacar (ataque padrão) com arma de haste (Alabarda, Lança, Lança Longa, Guisarme): se acertou, gera um golpe «Outra ponta da arma» (1d4 + For, concussivo, sem bônus mágicos).
# ==== tbl-zz13.txt
# AUT-12 rodada C13 — motores dos 37 guiados
Despertar Sangue Mágico ::  :: 1o-circulo> espacos:1 +2 ; 2o-circulo> espacos:2 +2 ; 3o-circulo> espacos:3 +2 ; 4o-circulo> espacos:4 +2 ::  :: Conjurador: +2 espaços por dia do círculo escolhido (até o 4º). Não conjurador: usa magias de pergaminhos como conjurador. ::  :: ?Qual círculo ganha +2 espaços? ;; 1o círculo ;; 2o círculo ;; 3o círculo ;; 4o círculo
Astúcia Diabólica :: 1/dia ::  :: {"slots":{"regainDice":"1d4+1"},"note":"Ritual de 1 hora e 60 PO: recupera 1d4+1 espaços (do círculo mais alto gasto para o mais baixo)."}
Ritual Macabro :: 1/dia ::  :: {"slots":{"hurt":"3d8","regain":{"list":[1,1,2]}},"note":"Ritual de 1 hora: sacrifica 3d8 PV (não recuperáveis por 6 h) e recupera dois espaços de 1º e um de 2º círculo."}
Recurso Final :: 1/dia ::  :: {"slots":{"spend":{"n":4,"from":[4,5,6]},"regain":{"all":[8,9]}},"fx":{"lines":"rm +1xnivel","seconds":14400},"note":"Sacrifica 4 espaços de 4º–6º (gasta os de menor círculo primeiro), recupera todos os de 8º e 9º e dá RM = nível por 4 h."}
Reação Mística :: 1/dia ::  :: {"slots":{"regain":{"count":9}},"react":["dano"],"note":"Use quando receber de uma vez dano >= seu valor de Constituição: recupera 9 espaços (do círculo mais alto gasto para o mais baixo)."}
Varinha como Canal :: 5/dia ::  :: {"menu":[{"n":"Gastar espaço de 1º círculo","u":{"slots":{"spend":{"n":1,"from":[1]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 2º círculo","u":{"slots":{"spend":{"n":1,"from":[2]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 3º círculo","u":{"slots":{"spend":{"n":1,"from":[3]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 4º círculo","u":{"slots":{"spend":{"n":1,"from":[4]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 5º círculo","u":{"slots":{"spend":{"n":1,"from":[5]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 6º círculo","u":{"slots":{"spend":{"n":1,"from":[6]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 7º círculo","u":{"slots":{"spend":{"n":1,"from":[7]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 8º círculo","u":{"slots":{"spend":{"n":1,"from":[8]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}},{"n":"Gastar espaço de 9º círculo","u":{"slots":{"spend":{"n":1,"from":[9]}},"note":"Antes: teste de Artes Mágicas CD 22 (ação livre). Passou: a varinha não gasta a carga."}}]}
Despertar Heroico ::  ::  :: {"dailyRoll":"1d4","menu":[{"n":"Ação padrão extra","u":{"note":"Uma ação padrão a mais neste turno (uma por vez)."}},{"n":"Ação de movimento extra","u":{"note":"Uma ação de movimento a mais."}},{"n":"Ação rápida extra","u":{"note":"Uma ação rápida a mais."}}]}
Perito em Duelo ::  :: dano +{dado:duelo} | duelando contra o alvo (corpo a corpo) ::  :: Marque «duelando» no ataque corpo a corpo contra o alvo do duelo; o dado vem da tabela da classe.
Saltar e Golpear ::  ::  :: {"menu":[{"n":"Ataque Poderoso de 1: +2 de dano","u":{"fx":{"lines":"dano +2 sem-tipo","seconds":null,"rounds":"1"},"note":"Depois de correr 3 m; use junto com o Ataque Poderoso do mesmo valor."}},{"n":"Ataque Poderoso de 2: +4 de dano","u":{"fx":{"lines":"dano +4 sem-tipo","seconds":null,"rounds":"1"},"note":"Depois de correr 3 m; use junto com o Ataque Poderoso do mesmo valor."}},{"n":"Ataque Poderoso de 3: +6 de dano","u":{"fx":{"lines":"dano +6 sem-tipo","seconds":null,"rounds":"1"},"note":"Depois de correr 3 m; use junto com o Ataque Poderoso do mesmo valor."}},{"n":"Ataque Poderoso de 4: +8 de dano","u":{"fx":{"lines":"dano +8 sem-tipo","seconds":null,"rounds":"1"},"note":"Depois de correr 3 m; use junto com o Ataque Poderoso do mesmo valor."}},{"n":"Ataque Poderoso de 5: +10 de dano","u":{"fx":{"lines":"dano +10 sem-tipo","seconds":null,"rounds":"1"},"note":"Depois de correr 3 m; use junto com o Ataque Poderoso do mesmo valor."}}]}
Concentrar :: mod:des/dia :: ataque +1xgrad-concentracao moral | com arco ou besta (ação livre, só um ataque por turno) ::  :: Cada marcação gasta um uso; só um ataque por turno recebe o bônus (marque uma vez).
Super Concentração ::  ::  :: {"note":"Passiva: agora o bônus de Concentrar pode ser marcado em até dois ataques por turno."}
Concentração Adicional ::  :: usos:concentrar +3
Iniciativa de Evasão ::  :: ca +1xiniciativa sorte | com 3 ou mais oponentes a 1,5 m
Iniciativa de Evasão Aprimorada ::  :: ca +1xiniciativa sorte | com 1 ou 2 oponentes a 1,5 m ::  :: Basta um oponente adjacente (em vez de três) para a Iniciativa de Evasão valer.
# ==== tbl-zz2.txt
# AUT-12 rodada C2 — motores (reserva psiônica e arcana)
Poder Psiônico :: terco-nivel+mod:int/dia :: ca +1xmeio-mod-int deflexao | se escolheu Aura Cinética ; vontade +1 moral | se escolheu Proteger Pensamentos :: {"menu":[{"n":"Alterar as Ondas (1 carga)","u":{"cost":1,"note":"Ação rápida: um oponente a 12 m refaz um teste de Vontade que passou (Int 19)."}},{"n":"Ver as Conexões (1 carga)","u":{"cost":1,"cast":"Detectar Magia"}},{"n":"Intuição Perpétua (1 carga)","u":{"cost":1,"fx":{"lines":"pericias:todas vantagem\nresistencia vantagem","seconds":null,"rounds":"1"},"note":"Anuncie antes de rolar qualquer d20 (Int 19); ataque e atributo: vantagem à mão."}},{"n":"Arremesso Telecinético (1 carga)","u":{"cost":1,"all":true,"note":"Alvo grande ou menor a 9 m: Fortitude ou é arremessado 6 m (1d6 por 1,5 m) e cai (Int 16). Dano e CD à mão."}},{"n":"Explosão Cinética (3 cargas)","u":{"cost":3,"all":true,"dmg":"5d6 energia","note":"Raio de 12 m; Fortitude ou sofre o dano (+1 por nível, máx. +15, à mão) e é arremessado 6 m (Int 22)."}},{"n":"Detectar Pensamentos (1 carga)","u":{"cost":1,"cast":"Detectar Pensamentos"}},{"n":"Psicometabolismo (2 cargas)","u":{"cost":2,"fx":{"lines":"regeneracao 2","seconds":60},"note":"Soma o mod. de Constituição à regeneração (à mão); sofrendo dano, Concentração CD 10 + metade do dano."}},{"n":"Agarrar Telecinético (2 cargas)","u":{"cost":2,"note":"Agarrar a 9 m usando Int no lugar de Força (Int 16); resolva à mão."}},{"n":"Corpo Infundido (2 cargas)","u":{"cost":2,"fx":{"lines":"rm +9","seconds":3600},"note":"Soma o mod. de Constituição à RM (à mão)."}},{"n":"Psicoteleporte (3 cargas)","u":{"cost":3,"note":"Teleporte de 3 m + 1,5 m por ponto de Int (Int 17): mova o token à mão."}},{"n":"Encontrar Pensamento (1 carga)","u":{"cost":1,"cast":"Encontrar Pensamento"}},{"n":"Telecinese (2 cargas)","u":{"cost":2,"cast":"Telecinese"}},{"n":"Clarividência (1 carga)","u":{"cost":1,"cast":"Clarividência"}},{"n":"Sondagem (1 carga)","u":{"cost":1,"cast":"Sondagem"}}],"note":"Cargas por dia = 1 por 3 níveis (arredondado para cima) + mod. de Int (tabela da classe). Aura Cinética (CA de deflexão = metade do mod. de Int) e Proteger Pensamentos (+1 moral em Vontade) são passivos: use a linha de efeitos."}
Técnica Arcana :: 3+mod:int+meio-nivel/dia ::  :: {"menu":[{"n":"Corte Arcano (3 pontos)","u":{"cost":3,"fx":{"lines":"dano +1d8 energia","seconds":null,"rounds":"1"},"note":"Depois de acertar com arma de Modelar Arma que cause dano cortante."}},{"n":"Arma Crescente (4 pontos)","u":{"cost":4,"note":"A arma passa a tamanho G por 3 turnos (ajuste o dano à mão)."}},{"n":"Arma Projetada (2 pontos)","u":{"cost":2,"note":"Ação livre: a arma alcança 9 m."}},{"n":"Blink de Segurança (7 pontos)","u":{"cost":7,"note":"Teleporte até 9 m após acertar: mova o token à mão."}},{"n":"Blink de Ataque (5 pontos)","u":{"cost":5,"note":"Teleporte para junto de um oponente a 12 m: mova o token à mão."}},{"n":"Aparar Magia (2 pontos)","u":{"cost":2,"note":"Sacrifica a arma para anular um ataque de magia contra você."}},{"n":"Explosão Modelada (3 pontos)","u":{"cost":3,"all":true,"dmg":"2d8+mod:int+mod:for energia","note":"Raio de 6 m; a arma é aniquilada. Sem teste."}},{"n":"Quebra-Escudo (1 ponto)","u":{"cost":1,"note":"O ataque ignora toda a CA de escudo do oponente."}}]} :: Reserva arcana por dia: 3 + mod. de Int + metade do nível.
# ==== tbl-zz3.txt
# AUT-12 rodada C3 — talentos psiônicos (gastam cargas do Poder Psiônico)
Combustível Corporal ::  ::  :: {"menu":[{"n":"Queimar 1 carga","u":{"spends":"poder-psionico","spendsN":1,"fx":{"lines":"rd 1","seconds":7200}}},{"n":"Queimar 2 cargas","u":{"spends":"poder-psionico","spendsN":2,"fx":{"lines":"rd 2","seconds":7200}}},{"n":"Queimar 3 cargas","u":{"spends":"poder-psionico","spendsN":3,"fx":{"lines":"rd 3","seconds":7200}}},{"n":"Queimar 4 cargas","u":{"spends":"poder-psionico","spendsN":4,"fx":{"lines":"rd 4","seconds":7200}}},{"n":"Queimar 5 cargas","u":{"spends":"poder-psionico","spendsN":5,"fx":{"lines":"rd 5","seconds":7200}}},{"n":"Queimar 6 cargas","u":{"spends":"poder-psionico","spendsN":6,"fx":{"lines":"rd 6","seconds":7200}}}],"note":"Ação padrão: queima x cargas + 1d6 (some o 1d6 à RD, à mão) por 2 horas."}
Esquiva Psiônica ::  ::  :: {"menu":[{"n":"Queimar 1 carga","u":{"spends":"poder-psionico","spendsN":1,"fx":{"lines":"ca +1 deflexao","seconds":3600}}},{"n":"Queimar 2 cargas","u":{"spends":"poder-psionico","spendsN":2,"fx":{"lines":"ca +2 deflexao","seconds":3600}}},{"n":"Queimar 3 cargas","u":{"spends":"poder-psionico","spendsN":3,"fx":{"lines":"ca +3 deflexao","seconds":3600}}},{"n":"Queimar 4 cargas","u":{"spends":"poder-psionico","spendsN":4,"fx":{"lines":"ca +4 deflexao","seconds":3600}}},{"n":"Queimar 5 cargas","u":{"spends":"poder-psionico","spendsN":5,"fx":{"lines":"ca +5 deflexao","seconds":3600}}},{"n":"Queimar 6 cargas","u":{"spends":"poder-psionico","spendsN":6,"fx":{"lines":"ca +6 deflexao","seconds":3600}}}],"note":"Ação padrão: queima x cargas + 1d4 (some o 1d4 à CA, à mão) por 1 hora."}
Armadilha Energética ::  ::  :: {"menu":[{"n":"Queimar 1 carga","u":{"spends":"poder-psionico","spendsN":1,"note":"Guarde 1 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}},{"n":"Queimar 2 cargas","u":{"spends":"poder-psionico","spendsN":2,"note":"Guarde 2 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}},{"n":"Queimar 3 cargas","u":{"spends":"poder-psionico","spendsN":3,"note":"Guarde 3 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}},{"n":"Queimar 4 cargas","u":{"spends":"poder-psionico","spendsN":4,"note":"Guarde 4 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}},{"n":"Queimar 5 cargas","u":{"spends":"poder-psionico","spendsN":5,"note":"Guarde 5 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}},{"n":"Queimar 6 cargas","u":{"spends":"poder-psionico","spendsN":6,"note":"Guarde 6 + 1d10 (role à mão): por 6 horas, quando um oponente errar um ataque corpo a corpo contra você, esse valor vira dano de energia nele."}}],"note":"Ação padrão; queima x cargas + 1d10."}
# ==== tbl-zz4.txt
# AUT-12 rodada C4 — escolhas por uso (Táticas de Guerra, Unir Elemento)
Táticas de Guerra ::  :: seguranca-da-oportunidade> ataque +2 moral | ataque de oportunidade ; depois-no-lider> ataque +1 sorte | aliado que age depois do líder, só com armas ; depois-no-lider> dano +1 sorte | aliado que age depois do líder, só com armas ; lider-de-manobra> ataque +3 moral | agarrar, derrubar, encontrão e disparada ; senhor-dos-conjuradores> pericia:concentracao +2 moral | conjurar na defensiva ; senhor-das-finalizacoes> ataque +5 sorte | confirmar crítico ; senhor-das-finalizacoes> dano +1 | em acerto brutal ::  :: As demais táticas (ações cedidas, diagonais, iniciativa, desengajar) são à mão; usos por dia pelos mods de Des/Car/Con conforme a tática. ::  :: ?Qual tática? ;; Sacrifício da movimentação ;; Segurança da oportunidade ;; Depois no líder ;; Mudança de direção ;; Sacrifício da iniciativa ;; Líder de manobra ;; Líder de movimento ;; Líder de ação ;; Senhor dos conjuradores ;; Senhor das finalizações
Unir Elemento ::  ::  :: {"menu":[{"n":"Bomba de Álcool","u":{"all":true,"dmg":"1d6 fogo, 1d8 frio","note":"O próximo dano de fogo do alvo até o fim do próximo turno dele causa +1d10 (à mão)."}},{"n":"Bomba Resfriadora","u":{"all":true,"dmg":"1d6 frio, 1d8 eletrico","note":"O próximo dano de frio do alvo até o fim do próximo turno dele causa +1d10 (à mão)."}},{"n":"Bomba Iônica","u":{"all":true,"dmg":"1d6 sonico, 1d8 energia","note":"O próximo dano elétrico do alvo até o fim do próximo turno dele causa +1d10 (à mão)."}},{"n":"Bomba Super Pegajosa","u":{"all":true,"dmg":"3d4 acido","note":"Alvo enorme ou menor: metade do deslocamento até o fim do próximo turno (sem teste)."}},{"n":"Bomba de Sangue","u":{"all":true,"dmg":"1d12 necrotico","note":"Você recupera metade do dano causado (à mão)."}},{"n":"Bomba Farpada","u":{"all":true,"dmg":"1d10 perfurante","note":"2 de dano no início do turno do alvo por 1d8+2 rodadas (à mão)."}},{"n":"Bomba de Ervas","u":{"all":true,"dmg":"2d6 acido","note":"Some a graduação em Conhecimento (Herborismo) ao dano (à mão)."}},{"n":"Bomba Temporizada","u":{"all":true,"dmg":"1d12 concussivo","note":"1d12 de energia no início do turno do alvo por rodadas = graduação em Ofícios (à mão)."}},{"n":"Bomba Devoradora","u":{"all":true,"dmg":"2d6 necrotico, 1d10 acido","note":"Perde 1d8 pontos de Força ou Destreza (aleatório) até o fim do próximo turno (à mão)."}},{"n":"Bomba Sagrada","u":{"all":true,"dmg":"2d10 radiante","fx":{"lines":"vontade -5","seconds":null,"rounds":"1"}}}],"note":"Você só pode lançar as bombas que escolheu para o livro de fórmulas (uma por acesso à habilidade); os efeitos não se acumulam."}
# ==== tbl-zz5.txt
# AUT-12 rodada C5 — Profeta do Caos
Profeta do Caos :: soma-mods/dia ::  :: {"menu":[{"n":"Chute no ataque: crítico automático (1 uso)","u":{"cost":1,"note":"Acertou o número cravado no d20: o ataque é crítico automático (marque o crítico à mão no ataque)."}},{"n":"Chute na resistência: +10 (1 uso)","u":{"cost":1,"fx":{"lines":"resistencia +10","seconds":null,"rounds":"1"},"note":"Acertou o número cravado: +10 na resistência."}},{"n":"Chute na perícia: +9 (1 uso)","u":{"cost":1,"fx":{"lines":"pericias:todas +9","seconds":null,"rounds":"1"},"note":"Acertou o número cravado: +9 no teste de perícia."}}]} ::  ::  :: 
Obsessão Gnômica ::  ::  ::  :: Escolha perícias mentais (quantidade = seu modificador de Inteligência base); o bônus racial +1…+6 por dia é aplicado sozinho na janela de teste ::  :: ?[4] Quais perícias mentais? (escolha tantas quanto o mod. de Int base; máx. 4 aqui) ;; @mentais
# ==== tbl-zz6.txt
# AUT-12 rodada C6
Ataque Brutal Poderoso ::  ::  ::  :: {"note":"Automático: o ataque brutal soma 2 dados da arma em vez de 1 (o sistema lê o talento na ficha)."}
Potência Abjuradora ::  ::  :: {"menu":[{"n":"Abjuração de 1º círculo","u":{"fx":{"lines":"ca +1 deflexao","seconds":3600}}},{"n":"Abjuração de 2º círculo","u":{"fx":{"lines":"ca +2 deflexao","seconds":3600}}},{"n":"Abjuração de 3º círculo","u":{"fx":{"lines":"ca +3 deflexao","seconds":3600}}},{"n":"Abjuração de 4º círculo","u":{"fx":{"lines":"ca +4 deflexao","seconds":3600}}},{"n":"Abjuração de 5º círculo","u":{"fx":{"lines":"ca +5 deflexao","seconds":3600}}},{"n":"Abjuração de 6º círculo","u":{"fx":{"lines":"ca +6 deflexao","seconds":3600}}},{"n":"Abjuração de 7º círculo","u":{"fx":{"lines":"ca +7 deflexao","seconds":3600}}},{"n":"Abjuração de 8º círculo","u":{"fx":{"lines":"ca +8 deflexao","seconds":3600}}},{"n":"Abjuração de 9º círculo","u":{"fx":{"lines":"ca +9 deflexao","seconds":3600}}}]}
Proteção Metamágica ::  ::  :: {"menu":[{"n":"Magia de 1º círculo","u":{"fx":{"lines":"ca +1 deflexao\nresistencia +1 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 2º círculo","u":{"fx":{"lines":"ca +2 deflexao\nresistencia +2 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 3º círculo","u":{"fx":{"lines":"ca +3 deflexao\nresistencia +3 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 4º círculo","u":{"fx":{"lines":"ca +4 deflexao\nresistencia +4 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 5º círculo","u":{"fx":{"lines":"ca +5 deflexao\nresistencia +5 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 6º círculo","u":{"fx":{"lines":"ca +6 deflexao\nresistencia +6 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 7º círculo","u":{"fx":{"lines":"ca +7 deflexao\nresistencia +7 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 8º círculo","u":{"fx":{"lines":"ca +8 deflexao\nresistencia +8 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}},{"n":"Magia de 9º círculo","u":{"fx":{"lines":"ca +9 deflexao\nresistencia +9 deflexao","seconds":null,"rounds":"1"},"note":"Vale até o início do seu próximo turno; várias magias no turno não se somam."}}]}
Hibernar ::  ::  ::  :: {"note":"Automático no descanso longo: recupera o dobro do VALOR de Constituição em PV (livro, talento Hibernar; o padrão é o modificador)."}
Descanso de Urso ::  ::  ::  :: {"note":"Automático no descanso longo: recupera o dobro do modificador de Constituição em PV (ADR-072). O +1 ao recuperar pontos de Constituição afetados: aplique à mão ao curar o atributo."}
# ==== tbl-zz7.txt
# AUT-12 rodada C7
Canalizar Fé :: 1/dia ::  :: {"heal":"{n:2=1d6,3=2d6,5=3d6,7=4d6,9=5d6,11=6d6,13=7d6,15=8d6,17=9d6,19=10d6}+mod:sab","all":true,"note":"Cura você e os aliados a até 9 m na sua linha de visão; não causa dano em mortos-vivos."}
Fórmula Mágica ::  :: ignora-rd 99 | bombas ::  :: Passiva: bombas ignoram Redução de Dano mágica (ligue ao atacar com bomba).
Poder de Linhagem :: 1/dia :: natural 1d6 cortante 20/3 | garras (ação rápida, 1º nível) ; ca +{n:1=0,3=2} armadura-natural ; necrotico> dano-magia +5 | magias de necrótico (nível 7+, bônus de circunstância) ; necrotico> cd +1 | magias de necrótico (nível 7+) ; eletrico> dano-magia +5 | magias de elétrico (nível 7+, bônus de circunstância) ; eletrico> cd +1 | magias de elétrico (nível 7+) ; acido> dano-magia +5 | magias de ácido (nível 7+, bônus de circunstância) ; acido> cd +1 | magias de ácido (nível 7+) ; fogo> dano-magia +5 | magias de fogo (nível 7+, bônus de circunstância) ; fogo> cd +1 | magias de fogo (nível 7+) ; frio> dano-magia +5 | magias de frio (nível 7+, bônus de circunstância) ; frio> cd +1 | magias de frio (nível 7+) :: {"menu":[{"n":"Sopro Preto (necrótico, linha 18 m)","u":{"dmg":"{n:5=5d6,6=6d6,7=7d6,8=8d6,9=9d6,10=10d6,11=11d6,12=12d6,13=13d6,14=14d6,15=15d6,16=16d6,17=17d6,18=18d6,19=19d6,20=20d6} necrotico","save":{"kind":"reflex","cd":"10+mod:car+meio-nivel","effect":"half"},"note":"Ação padrão que gera ataque de oportunidade; 1 sopro por dia."}},{"n":"Sopro Azul (elétrico, linha 18 m)","u":{"dmg":"{n:5=5d6,6=6d6,7=7d6,8=8d6,9=9d6,10=10d6,11=11d6,12=12d6,13=13d6,14=14d6,15=15d6,16=16d6,17=17d6,18=18d6,19=19d6,20=20d6} eletrico","save":{"kind":"reflex","cd":"10+mod:car+meio-nivel","effect":"half"},"note":"Ação padrão que gera ataque de oportunidade; 1 sopro por dia."}},{"n":"Sopro Verde (ácido, cone 9 m)","u":{"dmg":"{n:5=5d6,6=6d6,7=7d6,8=8d6,9=9d6,10=10d6,11=11d6,12=12d6,13=13d6,14=14d6,15=15d6,16=16d6,17=17d6,18=18d6,19=19d6,20=20d6} acido","save":{"kind":"reflex","cd":"10+mod:car+meio-nivel","effect":"half"},"note":"Ação padrão que gera ataque de oportunidade; 1 sopro por dia."}},{"n":"Sopro Vermelho (fogo, cone 9 m)","u":{"dmg":"{n:5=5d6,6=6d6,7=7d6,8=8d6,9=9d6,10=10d6,11=11d6,12=12d6,13=13d6,14=14d6,15=15d6,16=16d6,17=17d6,18=18d6,19=19d6,20=20d6} fogo","save":{"kind":"reflex","cd":"10+mod:car+meio-nivel","effect":"half"},"note":"Ação padrão que gera ataque de oportunidade; 1 sopro por dia."}},{"n":"Sopro Branco (frio, cone 9 m)","u":{"dmg":"{n:5=5d6,6=6d6,7=7d6,8=8d6,9=9d6,10=10d6,11=11d6,12=12d6,13=13d6,14=14d6,15=15d6,16=16d6,17=17d6,18=18d6,19=19d6,20=20d6} frio","save":{"kind":"reflex","cd":"10+mod:car+meio-nivel","effect":"half"},"note":"Ação padrão que gera ataque de oportunidade; 1 sopro por dia."}}]} :: Sopro só a partir do 5º nível; bônus de magia e CD a partir do 7º (ligue ao conjurar magia do seu elemento). ::  :: ?Qual cor de sangue dracônico? ;; Preto ;; Azul ;; Verde ;; Vermelho ;; Branco
Forma Selvagem ::  ::  :: {"menu":[{"n":"Forma Selvagem (nível 2)","u":{"fx":{"lines":"atributo:for +2\natributo:des +2\nataque +1\nca +2 armadura-natural\npv-max +10\nfortitude +2\nreflexo +2\nvontade +1\nnatural 1d6 cortante 20/3","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Cair a PV negativo encerra a forma e some os PV extras."}},{"n":"Forma Selvagem (nível 5)","u":{"fx":{"lines":"atributo:for +2\natributo:des +2\nataque +2\nca +3 armadura-natural\npv-max +12\nfortitude +2\nreflexo +2\nvontade +1\nnatural 1d8 cortante 20/3","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Evasão e faro. Cair a PV negativo encerra a forma e some os PV extras."}},{"n":"Forma Selvagem (nível 8, Grande)","u":{"fx":{"lines":"atributo:for +4\natributo:des +4\nataque +3\nca +5 armadura-natural\npv-max +28\nfortitude +2\nreflexo +2\nvontade +1\nnatural 1d10 cortante 20/3\ntamanho +1\nregeneracao +{n:8=5,10=6,12=7,14=8,16=9,18=10,20=11}","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Evasão e faro. Fica Grande (o tamanho da ficha sobe sozinho enquanto durar). Cair a PV negativo encerra a forma e some os PV extras."}},{"n":"Forma Selvagem (nível 11, Grande)","u":{"fx":{"lines":"atributo:for +4\natributo:des +4\nataque +4\nca +6 armadura-natural\npv-max +36\nfortitude +2\nreflexo +2\nvontade +1\nnatural 1d12 cortante 20/3\ntamanho +1\nregeneracao +{n:11=6,12=7,14=8,16=9,18=10,20=11}","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Evasão e faro. Fica Grande (o tamanho da ficha sobe sozinho enquanto durar). Cair a PV negativo encerra a forma e some os PV extras."}},{"n":"Forma Selvagem (nível 15, Grande)","u":{"fx":{"lines":"atributo:for +4\natributo:des +4\nataque +5\nca +7 armadura-natural\npv-max +42\nfortitude +4\nreflexo +4\nvontade +1\nnatural 3d6 cortante 20/3\ntamanho +1\nregeneracao +{n:15=9,16=10,18=11,20=12}\nrm +{n:15=29,16=30,18=31,20=32}","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Evasão e faro. Fica Grande (o tamanho da ficha sobe sozinho enquanto durar). Cair a PV negativo encerra a forma e some os PV extras."}},{"n":"Forma Selvagem (nível 19, Grande)","u":{"fx":{"lines":"atributo:for +6\natributo:des +6\nataque +6\nca +8 armadura-natural\npv-max +56\nfortitude +4\nreflexo +4\nvontade +1\nnatural 3d12 cortante 20/3\ntamanho +1\nregeneracao +{n:19=12,20=13}\nrm +{n:19=35,20=36}","seconds":3600},"note":"Não conjura nem usa varinha/pergaminho nem fala. Evasão e faro. Fica Grande (o tamanho da ficha sobe sozinho enquanto durar). Cair a PV negativo encerra a forma e some os PV extras."}}]}
# ==== tbl-zz8.txt
# rodada C8 (linhas manuais dos lotes 0.51.2/0.51.3)
Habilidade Arcana (1° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:1","castAbility":"car"}
Habilidade Arcana (2° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:2","castAbility":"car"}
Habilidade Arcana (3° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:3","castAbility":"car"}
Habilidade Arcana (4° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:4","castAbility":"car"}
Habilidade Arcana (5° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:5","castAbility":"car"}
Habilidade Arcana (6° círculo) :: mod:car~min1/dia ::  :: {"castPick":"arcane:6","castAbility":"car"}
Habilidade Divina (5° círculo) :: mod:car~min1/dia ::  :: {"castPick":"divine:5","castAbility":"car"}
Habilidade Divina :: mod:car~min1/dia ::  :: {"castPick":"divine:1","castAbility":"car"}
Habilidade Sombria :: mod:car~min1/dia ::  :: {"castPick":"dark:1","castAbility":"car"}
Rajada de Flechas Menor :: mod:des/dia :: dobra-dados +1 | rajada de 2 flechas ::  :: Marque «rajada» no ataque à distância: o dado da arma conta de novo (bônus fixos de dano: some à mão em cada flecha extra).
Rajada de Flechas Maior :: mod:des/dia :: dobra-dados +2 | rajada de 3 flechas ::  :: Marque «rajada» no ataque à distância: o dado da arma conta 3 vezes (bônus fixos de dano: some à mão em cada flecha extra).
Rajada de Flechas Superior :: mod:des/dia :: dobra-dados +3 | rajada de 4 flechas ::  :: Marque «rajada» no ataque à distância: o dado da arma conta 4 vezes (bônus fixos de dano: some à mão em cada flecha extra).
Rajada de Flechas Abissal :: mod:des/dia :: dobra-dados +4 | rajada de 5 flechas ::  :: Marque «rajada» no ataque à distância: o dado da arma conta 5 vezes (bônus fixos de dano: some à mão em cada flecha extra).
Pólvora Modificada I ::  :: dobra-dados +1 | com munição modificada ; dano +1 perfurante | com munição modificada ::  :: Modifique até «ofício (alquimia)» munições em 1 hora; marque ao usar uma delas. Dados extras não entram no crítico (tire à mão).
Pólvora Modificada II ::  :: dobra-dados +2 | com munição modificada ; dano +2 perfurante | com munição modificada ::  :: Substitui Pólvora Modificada I. Modifique até «ofício (alquimia)» munições em 1 hora.
Pólvora Modificada III ::  :: dobra-dados +3 | com munição modificada ; dano +3 perfurante | com munição modificada ::  :: Substitui Pólvora Modificada II. Modifique até «ofício (alquimia)» munições em 1 hora.
Poderes Psiônicos :: maior:int:sab/dia ::  :: {"menu":[{"n":"Detectar Magia","u":{"cast":"Detectar Magia"}},{"n":"Mãos Mágicas","u":{"cast":"Mãos Mágicas"}},{"n":"Escudo Arcano","u":{"cast":"Escudo Arcano"}},{"n":"Impulso Gravitacional","u":{"cast":"Impulso Gravitacional"}},{"n":"Ver o Invisível","u":{"cast":"Ver o Invisível"}},{"n":"Limbo Mental","u":{"cast":"Limbo Mental"}},{"n":"Passo Nebuloso","u":{"cast":"Passo Nebuloso"}}]}
Tatuagem Mágica :: 1/dia ::  :: {"castPick":"any:<=3"}
Táticas de Guerra Secretas :: 3/dia ::  :: {"note":"Gasta um uso: use uma Tática de Guerra com ação rápida em vez da ação descrita."}
Aura Ofensiva Mágica ::  :: dano-magia +3 ::  :: Vale para você e aliados dentro da aura (cada aliado aplica na própria ficha).
Ferramentas Diferenciadas :: 3/dia :: pericias:todas +3 moral | usando kit/ferramenta do Artífice ::  :: Três vezes por dia: ação interpretativa para ajudar um aliado (à mão).
Dom Celestial ::  ::  ::  :: {"note":"Automático: toda Redução de Dano /mal ou /bem que você tiver soma +2."}
Recuperar Matéria :: mod:sab/dia ::  :: {"regain":"Matéria:1d10","note":"Meditação de 1 hora. Precisa de um recurso chamado Matéria na ficha."}
Ombreira de Quinquilharias :: 3/dia ::  :: {"dmg":"2d4+2 energia","all":true,"note":"Dois projéteis, um em cada um dos dois oponentes mais próximos (mire os dois); sem teste, superam RM. As esferas explosivas (2/dia) à mão."}
Colar do Amigo Secreto :: 3/dia ::  :: {"menu":[{"n":"1 · Aliado: +46 PV temporários","u":{"temp":46,"all":true,"note":"Alvo a 6 m ou mais; 1 min."}},{"n":"1 · Você: +1 dano à distância","u":{"fx":{"lines":"dano +1 | ataques à distância","seconds":60}}},{"n":"2 · Aliado: +6 dano corpo a corpo","u":{"fx":{"lines":"dano +6 | corpo a corpo","seconds":60},"all":true}},{"n":"2 · Você: +1 sorte em Vontade","u":{"fx":{"lines":"vontade +1 sorte","seconds":60}}},{"n":"3 · Aliado: +6 CA natural","u":{"fx":{"lines":"ca +6 armadura-natural","seconds":60},"all":true}},{"n":"3 · Você: RD 5/-","u":{"fx":{"lines":"rd 5","seconds":60}}},{"n":"4 · Aliado: +6 profano em Vontade","u":{"fx":{"lines":"vontade +6 profano","seconds":60},"all":true}},{"n":"4 · Você: recupera 1d10 PV","u":{"heal":"1d10"}}]} :: Role 1d4 para saber o número; escolha: benefício do aliado ou o seu.
Anfíbio :: 1/dia :: ca +1 armadura-natural ; resistencia-dano frio 7 ; resistencia-dano fogo 7 ::  :: Vulnerável a +1d6 de dano elétrico (à mão); molhe a pele 1x/dia ou 1 de exaustão.
Aprendizado Ilitide :: 3/dia :: pericia:conhecimento-planos +9 racial ; vontade +3 ::  :: Cone de 12 m (ação padrão): quem falha em Vontade fica atordoado 1d4+1 rodadas (à mão).
# ==== tbl-zz9.txt
# AUT-12 rodada C9
Potência contra Mortos-Vivos ::  ::  :: {"over":"destruir-mortos-vivos","dmg":"{n:1=3d6,4=4d6,7=5d8,11=6d8,16=8d8}+mod:sab radiante, {n:1=3d4,4=4d4,7=5d4,11=6d4,16=8d4} radiante"}
Recodificar Proteção Química ::  ::  :: {"menu":[{"n":"Titânio melhorado (+3 CA)","u":{"fx":{"lines":"ca +3 alquimico","seconds":60},"note":"Só armadura com metal."}},{"n":"Lítio melhorado (resistência 5 a Fogo)","u":{"fx":{"lines":"resistencia-dano fogo 5","seconds":60}}},{"n":"Lítio melhorado (resistência 5 a Frio)","u":{"fx":{"lines":"resistencia-dano frio 5","seconds":60}}},{"n":"Lítio melhorado (resistência 5 a Elétrico)","u":{"fx":{"lines":"resistencia-dano eletrico 5","seconds":60}}},{"n":"Níquel melhorado (+4d8 no crítico)","u":{"arm":{"rules":"dados 4d8 critico","seconds":60},"note":"Arma corpo a corpo: +4d8 em ataque crítico por 1 minuto."}}]}
Escolha Estranha e Macabra ::  ::  :: {"menu":[{"n":"1 · +1 sorte em resistências (1 h)","u":{"fx":{"lines":"resistencia +1 sorte","seconds":3600},"all":true}},{"n":"2 · 1d10+5 de dano necrótico","u":{"dmg":"1d10+5 necrotico","all":true}},{"n":"3 · +4 CA de sorte (1 min)","u":{"fx":{"lines":"ca +4 sorte","seconds":60},"all":true}},{"n":"4 · +2 profano em Vontade (1 h)","u":{"fx":{"lines":"vontade +2 profano","seconds":3600},"all":true}},{"n":"5 · -3 em resistências (1 min)","u":{"fx":{"lines":"resistencia -3","seconds":60},"all":true}},{"n":"6 · -3 em CA (1 h)","u":{"fx":{"lines":"ca -3","seconds":3600},"all":true}},{"n":"7 · recupera 2d12+5 PV","u":{"heal":"2d12+5","all":true}},{"n":"8 · perde 1d6 PV","u":{"dmg":"1d6 concussivo","all":true}}]} :: Ação livre ao usar Ritual Sombrio: escolha um aliado a 9 m+, role 1d8 e use a opção sorteada.
Varinha com Vontade Própria ::  ::  :: {"menu":[{"n":"Magia de 1º círculo (1d6)","u":{"dmg":"1d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 2º círculo (2d6)","u":{"dmg":"2d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 3º círculo (3d6)","u":{"dmg":"3d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 4º círculo (4d6)","u":{"dmg":"4d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 5º círculo (5d6)","u":{"dmg":"5d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 6º círculo (6d6)","u":{"dmg":"6d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 7º círculo (7d6)","u":{"dmg":"7d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 8º círculo (8d6)","u":{"dmg":"8d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}},{"n":"Magia de 9º círculo (9d6)","u":{"dmg":"9d6 energia","all":true,"note":"Gasta 1 carga da varinha (desconte à mão); sempre acerta; mire o oponente a 9 m+."}}]}
Sangue Astral Resistente ::  :: resistencia-dano fogo 0+mod:wis ; resistencia-dano frio 0+mod:wis ; resistencia-dano eletrico 0+mod:wis ; resistencia-dano acido 0+mod:wis ; resistencia-dano sonico 0+mod:wis ::  :: Resistência a dano de energia (fogo, frio, elétrico, ácido, sônico) = mod. de Sabedoria.
Saúde de um Urso ::  :: nivel-1> pv-max +{n:1=0,2=4,3=8,4=12,5=16,6=20,7=24,8=28,9=32,10=36,11=40,12=44,13=48,14=52,15=56,16=60,17=64,18=68,19=72,20=76} ; nivel-2> pv-max +{n:2=0,3=4,4=8,5=12,6=16,7=20,8=24,9=28,10=32,11=36,12=40,13=44,14=48,15=52,16=56,17=60,18=64,19=68,20=72} ; nivel-3> pv-max +{n:3=0,4=4,5=8,6=12,7=16,8=20,9=24,10=28,11=32,12=36,13=40,14=44,15=48,16=52,17=56,18=60,19=64,20=68} ; nivel-4> pv-max +{n:4=0,5=4,6=8,7=12,8=16,9=20,10=24,11=28,12=32,13=36,14=40,15=44,16=48,17=52,18=56,19=60,20=64} ; nivel-5> pv-max +{n:5=0,6=4,7=8,8=12,9=16,10=20,11=24,12=28,13=32,14=36,15=40,16=44,17=48,18=52,19=56,20=60} ; nivel-6> pv-max +{n:6=0,7=4,8=8,9=12,10=16,11=20,12=24,13=28,14=32,15=36,16=40,17=44,18=48,19=52,20=56} ; nivel-7> pv-max +{n:7=0,8=4,9=8,10=12,11=16,12=20,13=24,14=28,15=32,16=36,17=40,18=44,19=48,20=52} ; nivel-8> pv-max +{n:8=0,9=4,10=8,11=12,12=16,13=20,14=24,15=28,16=32,17=36,18=40,19=44,20=48} ; nivel-9> pv-max +{n:9=0,10=4,11=8,12=12,13=16,14=20,15=24,16=28,17=32,18=36,19=40,20=44} ; nivel-10> pv-max +{n:10=0,11=4,12=8,13=12,14=16,15=20,16=24,17=28,18=32,19=36,20=40} ; nivel-11> pv-max +{n:11=0,12=4,13=8,14=12,15=16,16=20,17=24,18=28,19=32,20=36} ; nivel-12> pv-max +{n:12=0,13=4,14=8,15=12,16=16,17=20,18=24,19=28,20=32} ; nivel-13> pv-max +{n:13=0,14=4,15=8,16=12,17=16,18=20,19=24,20=28} ; nivel-14> pv-max +{n:14=0,15=4,16=8,17=12,18=16,19=20,20=24} ; nivel-15> pv-max +{n:15=0,16=4,17=8,18=12,19=16,20=20} ; nivel-16> pv-max +{n:16=0,17=4,18=8,19=12,20=16} ; nivel-17> pv-max +{n:17=0,18=4,19=8,20=12} ; nivel-18> pv-max +{n:18=0,19=4,20=8} ; nivel-19> pv-max +{n:19=0,20=4} ::  :: +4 PV por nível ganho depois de pegar o talento (sem retroativo). ::  :: ?Em que nível você pegou este talento? ;; Nível 1 ;; Nível 2 ;; Nível 3 ;; Nível 4 ;; Nível 5 ;; Nível 6 ;; Nível 7 ;; Nível 8 ;; Nível 9 ;; Nível 10 ;; Nível 11 ;; Nível 12 ;; Nível 13 ;; Nível 14 ;; Nível 15 ;; Nível 16 ;; Nível 17 ;; Nível 18 ;; Nível 19 ;; Nível 20
Arsenal Modelado :: 1/dia ::  :: {"fx":{"lines":"ca +4 sorte\nataque-extra +7\nataque +1xsoma-mods sorte","seconds":60},"note":"7 ataques adicionais com armas diferentes; +dano de energia = nº de oponentes a 9 m (à mão)."}
Respirar e Mirar :: mod:con/dia ::  :: {"fx":{"lines":"ataque +1xmeio-grad-concentracao | contra o alvo mirado (pistola, próximo turno)","seconds":null,"rounds":"2"},"note":"Abdica de um ataque do turno; alvo a 12 m+ e sem bloqueio visual."}
Pacto Ritualístico :: 1/dia ::  :: {"fx":{"lines":"nc +1\nrd 9 prata","seconds":7200},"note":"Ritual de 1 h antes; dura 2 h + 1 h a cada 5 graduações de Conhecimento Ocultismo (acrescente à mão); conjura sem ataque de oportunidade."}
Sobrecarga :: mod:int/dia ::  :: {"fx":{"lines":"vontade -4\nca -2","seconds":60},"note":"Também -2 em testes sociais. Pontos de energia = mod. Int + valor da tabela; gasta em ação rápida: 3 = 19 PV temp.; 2 = +1 sorte corpo a corpo; 4 = +1 competência em uma resistência; 3 = +1 BBA; 4 = +2 dano com armas; 1 = +1 sorte em perícias treinadas; 1 = +2 CA sorte vs flanqueio; 2 = +1,5 m; 6 = resistência 9 a um elemento; 7 = imune a um tipo de crítico. Os bônus não se somam."}
# ==== revisão final 0.87.7: efeitos que estavam só no campo manual dos itens do mundo (antecedentes e talentos)
Ajudante de cozinha ::  :: pericia:conhecimento-herborismo +1 sorte ; pericia:oficios +1 sorte ::  ::
Artesão ::  :: pericia:oficios +1 sorte ; pericia:operar-mecanismos +1 sorte ::  ::
Astrônomo ::  :: pericia:conhecimento-planos +1 sorte ; pericia:conhecimento-historia +1 sorte ::  ::
Bibliotecário ::  :: pericia:conhecimento-historia +1 sorte ; pericia:linguistica +1 sorte ::  ::
Caçador ::  :: pericia:sobrevivencia +1 sorte ; pericia:adestrar-animais +1 sorte ::  ::
Comerciante ::  :: pericia:avaliacao +1 sorte ; pericia:diplomacia +1 sorte ::  ::
Construtor ::  :: pericia:oficios +1 sorte ; pericia:conhecimento-construcao +1 sorte ::  ::
Criminoso ::  :: pericia:furto +1 sorte ; pericia:furtividade +1 sorte ::  ::
Cultista ::  :: pericia:conhecimento-ocultismo +1 sorte ; pericia:obter-informacao +1 sorte ::  ::
Detetive ::  :: pericia:investigacao +1 sorte ; pericia:percepcao +1 sorte ::  ::
Eremita ::  :: pericia:medicina +1 sorte ; pericia:conhecimento-natureza +1 sorte ::  ::
Escrivão ::  :: pericia:falsificacao +1 sorte ; pericia:linguistica +1 sorte ::  ::
Estudo Oculto ::  :: pericia:conhecimento-ocultismo +3 competencia ; pericia:conhecimento-ocultismo vantagem | com material de pesquisa ::  ::
Ferreiro/Tecelão/Carpinteiro/Pintor/Escultor ::  :: pericia:oficios +1 sorte ; pericia:concentracao +1 sorte ::  ::
Guarda ::  :: pericia:cavalgar +1 sorte ; pericia:percepcao +1 sorte ::  ::
Mercenário ::  :: pericia:atletismo +1 sorte ; pericia:investigacao +1 sorte ::  ::
Meretriz ::  :: pericia:atuacao +1 sorte ; pericia:manipulacao +1 sorte ::  ::
Músico Artista ::  :: pericia:acrobacia +1 sorte ; pericia:atuacao +1 sorte ::  ::
Noviço ::  :: pericia:conhecimento-religiao +1 sorte ; pericia:medicina +1 sorte ::  ::
Primeiro Imediato ::  :: pericia:navegacao +1 sorte ; pericia:operar-mecanismos +1 sorte ::  ::
Resistência ::  :: resistencia +1 divino ::  ::
Serviçal ::  :: pericia:conhecimento-nobreza +1 sorte ; pericia:obter-informacao +1 sorte ::  ::
Sábio ::  :: pericia:conhecimento-arcano +1 sorte ; pericia:artes-magicas +1 sorte ::  ::
`;
