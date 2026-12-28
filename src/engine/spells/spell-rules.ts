/**
 * AUT-9 (ADR-068), lote 2 — magias de «escolha em tempo de execução». Regras declarativas por nome normalizado da magia
 * (hipótese: o conteúdo importado não traz um id estável de tipo de magia; só vale quando o campo `effects` da própria magia está vazio).
 * Modelo de efeito (texto, linguagem do ADR-061 + duas linhas de defesa):  `resistencia-dano <tipo> <N>`  |  `imunidade-dano <tipo>`.
 * Marcadores no modelo: `{e}` = elemento escolhido; `{A|B}` = A, ou B se o conjurador for especialista. Puro.
 */
import { normalizeTag } from "../combat/item-rules.js";
import { SPELL_FX_TABLE } from "../../data/spell-fx-table.js";
import { SENSE_SPELL_FX } from "../../data/sense-table.js";
export interface SpellRule {
  readonly effects?: string;
  readonly element?: boolean;
  /** máximo de alvos [normal, especialista] */
  readonly maxTargets?: readonly [number, number];
  /** encerra todos os efeitos de magia do alvo (Libertação) */
  readonly clearsEffects?: boolean;
  /** cura de PV (ou de estamina) ao alvo: dados + (nível × perLevel, até cap) + fixo + Sabedoria */
  readonly heal?: HealRule;
  /** resolução à mão (motivo mostrado no cartão) */
  readonly manual?: string;
  /** etiquetas de alvo que a magia NÃO afeta (ex.: «morto-vivo»), separadas por espaço (ADR-076/077) */
  readonly exclude?: string;
  /** bônus no ataque da magia contra alvo com a etiqueta (ex.: armadura-metal) */
  readonly attackVsTag?: { readonly tag: string; readonly bonus: number };
  /** cura exata que depende da etiqueta do alvo (ex.: 1 com armadura de metal, 9 sem) */
  readonly healByTag?: { readonly tag: string; readonly with: number; readonly without: number };
  /** o dano só atinge quem tem Sabedoria (valor total) igual ou menor que isto */
  readonly wisMax?: number;
  /** condição aplicada a quem sofreu o dano da magia (ex.: «Medo II (Abalado)») */
  readonly damageCondition?: string;
  /** custo ao FIM da magia: sacrificar espaços de magia ou sofrer dano direto (sem reduções) */
  readonly endCost?: { readonly slots: number; readonly damage: number; readonly type: string };
}
export interface HealRule { readonly dice: string; readonly perLevel?: number; readonly cap?: number; readonly flat?: number; readonly wis?: boolean; /** Magia conjunta: o conjurador escolhe um aliado como 2º conjurador (o dono dele precisa aceitar); soma-se o modificador de Sabedoria dele. */ readonly pair?: boolean; /** Soma o valor TOTAL de Sabedoria (não o modificador). */ readonly wisScore?: boolean; readonly stamina?: boolean; readonly targets?: "level" | "wis" | "wis+5"; readonly note?: string }
export const ELEMENTS: readonly string[] = ["fogo", "frio", "acido", "eletrico", "sonico"];
const M = (manual: string): SpellRule => ({ manual });
const C = (dice: string, cap: number, extra: Partial<HealRule> = {}): SpellRule => ({ heal: { dice, perLevel: 1, cap, ...extra } });
const RAW: Readonly<Record<string, SpellRule>> = {
  "Resistir Elemento": { effects: "resistencia-dano {e} {10|12}", element: true },
  "Resistência a Elemento": { effects: "resistencia-dano {e} {3|4}", element: true },
  "Imunidade a Energia": { effects: "imunidade-dano {e}", element: true },
  "Benevolência": { effects: "resistencia +2 sorte" },
  "Adivinhar a Sorte": { effects: "resistencia +7 sorte", maxTargets: [7, 9] },
  "Três Passos a Frente": { effects: "ca +2 sorte | contra ataques de oportunidade\nreflexo +{1|5} sorte" },
  "Libertação": { clearsEffects: true, maxTargets: [1, 5] },
  "Curar Ferimentos Leves": C("1d8", 5), "Curar Ferimentos Moderados": C("2d8", 10), "Curar Ferimentos Graves": C("3d8", 15), "Curar Ferimentos Críticos": C("4d8", 20),
  "Curar Ferimentos Leves em Massa": C("1d8", 5, { targets: "level" }), "Curar Ferimentos Moderados em Massa": C("2d8", 10, { targets: "level" }),
  "Curar Ferimentos Graves em Massa": C("3d8", 15, { targets: "level" }), "Curar Ferimentos Críticos em Massa": C("4d8", 20, { targets: "level" }),
  "Cura Silvestre Leve": C("1d10", 5), "Cura Silvestre Moderada": C("2d10", 10), "Cura Silvestre Grave": C("3d10", 15), "Cura Silvestre Crítica": C("4d10", 20), "Cura Silvestre Completa": C("20d10", 20),
  "Cura Completa": { heal: { dice: "", flat: 150, note: "Remover os efeitos negativos do alvo (inclusive maldições) é à mão." } },
  "Cura Completa em Massa": { heal: { dice: "", flat: 250, targets: "level", note: "Remover os efeitos negativos dos alvos é à mão." } },
  "Luz Protetora Menor": C("1d4", 5, { note: "RD/bem igual à cura final: anote à mão." }), "Luz Protetora Maior": C("5d4", 12, { note: "Proteção extra do texto: anote à mão." }),
  "Oração Curativa": { heal: { dice: "1d10", wis: true, targets: "wis+5" } }, "Sopro Divino": C("3d8", 10, { targets: "wis" }),
  "Recuperar Estamina Menor": { heal: { dice: "1d4", flat: 1, stamina: true } }, "Recuperar Estamina Maior": { heal: { dice: "1d6", flat: 2, stamina: true } },
  "Adeus": M("Exílio de criaturas escolhidas: o Mestre decide o destino e o retorno."),
  "Benção dos 9 Infernos": M("Trata o d20 como 11 em resistência/perícia: o jogador escolhe rolar ou não, a cada teste."),
  "Chamado Mental": M("Conjurar outra magia do grimório sem preparo até o fim do próximo turno: use o Grimório e o espaço à mão."),
  "Compartilhar Sentidos": M("Sentidos compartilhados: narrativo."),
  "Arco Voltaico": M("O raio salta para a primeira criatura grande ou menor a 3 m do alvo: 3d6+1 por nível (máx. +13) elétrico (especialista 4d6), com teste de Reflexo próprio."),
  "Atrair Relâmpago": M("Quem falhar no teste de Fortitude fica paralisado por 1 rodada."),
  "Cone de Lâminas": M("Queimando um espaço de magia: 3 jogadas de d20; 18 a 20 em qualquer uma permite a tabela de crítico (cortante ou perfurante) contra todos na área."),
  "Corrente de Gelo": M("A corrente salta até 5 criaturas (sem repetir), a 4,5 m uma da outra, com 3d4+1 por nível (máx. +11) no 2º alvo; quem falhar perde 3 m de deslocamento até o fim do próximo turno."),
  "Corrente de Relâmpagos": M("Os saltos seguintes (4d8, depois 3d8, 2d8 e 1d8, sempre +1 por nível, máx. +20) são resolvidos à mão."),
  "Desfabricar": M("Só afeta constructos; a chance de perder a ação de movimento (20% +40% se o dano total for 16 ou mais; especialista 30% + 60%) é à mão."),
  "Espinho Mental": M("Pela duração, cada magia que o alvo conjurar causa antes 4d4 de energia (especialista 6d4): à mão."),
  "Fogo Negro": M("Quem falhar também perde 1d12 de Força e de Constituição por 24 h (à mão). Especialista: +2 por nível em vez de +1."),
  "Grito": M("Quem falhar faz um segundo teste de Fortitude para não ficar surdo por 4 rodadas (à mão)."),
  "Grito da Banshee": M("Todos fazem um segundo teste de Fortitude; quem falhar recebe -6 em Fortitude por 1 hora (à mão)."),
  "Gêiser": M("Quem estiver a 1,5 m do quadrado sofre 1d6 de fogo (Reflexo); o alvo faz teste de Força para não ser arremessado 9 m (12 m com especialista); criaturas grandes ou maiores são imunes: à mão."),
  "Meteoritos Momentâneos": M("São 3 meteoritos: os arremessos seguintes (ação rápida, alcance 18 m) repetem o mesmo dano, à mão. Especialista: o dano de fogo é 1d6."),
  "Meteoro": M("Criaturas com Constituição 20 ou menos ficam atordoadas por 6 rodadas sem teste (à mão)."),
  "Mordida Congelante": M("Enquanto durar: 1d4 de frio no início de cada turno, perde metade da Destreza na CA, -2 na CA, sem deslocamento e sem ação padrão (à mão). Especialista: 2d6+2 inicial e alcance 12 m."),
  "Pox": M("Quem falhar perde 1d8+3 de Constituição permanentemente (à mão); mortos-vivos não são afetados."),
  "Raio da Bruxa": M("Se o alvo sofreu dano necrótico na última rodada, +4d4 necrótico (especialista 6d4): à mão."),
  "Raiz Esmagadora": M("Se o alvo principal falhar, criaturas médias ou menores a 1,5 m dele sofrem 1d8 cortante sem teste (à mão)."),
  "Relâmpago": M("Especialista: 2d4 por nível (em vez de 1d6), à mão."),
  "Retorcer a Mente": M("Pela duração, cada teste de Vontade do alvo causa antes 4d4 de energia: à mão."),
  "Rochas Colidentes": M("Criatura grande ou menor fica atordoada por 1d4 rodadas sem teste (à mão). O livro não dá tipo ao primeiro dano; usado o padrão concussivo."),
  "Ruptura na Pele": M("Não afeta mortos-vivos. Por 6 rodadas, se o alvo se mover, recebe 1d12 cortante a cada 1,5 m (à mão)."),
  "Sopro Congelante": M("Quem falhar fica Congelado por 1 rodada (imóvel, sem ações, ataques acertam, -6 em Fortitude, falha em Reflexo, dureza 10): à mão."),
  "Sopro de Vapor Ácido": M("Quem falhar fica cego até o fim dos seus próximos turnos (à mão)."),
  "Controlar Chamas": M("Escolha entre dois efeitos sobre uma chama: narrativo."),
  "Convocar o Cosmo": M("Benefícios variados por criatura escolhida: o Mestre conduz."),
  "Despertar Súbito": M("Remove o sono das criaturas escolhidas: remova a condição na ficha."),
  "Detectar Pensamentos": M("Informação por pensamento: narrativo (Mestre)."),
  "Dobrar a Aposta": M("Reação sobre o ataque de um aliado: aplique o bônus à mão na rolagem."),
  "Dízimo de Mana": M("Anulação de conjuração em curso (teste do outro conjurador): resolver à mesa."),
  "Elo Telepático": M("Canal de comunicação: narrativo."),
  "Em Busca da Grandeza": M("Bônus crescentes por rodada em atributos: aplique a cada início de turno (atributos ainda fora da linguagem de efeitos)."),
  "Esfera Aquosa": M("Esfera móvel com efeitos no início do turno: posicionar e resolver à mão."),
  "Esferas Extraordinárias": M("Cinco ataques de energias diferentes: use um ataque por alvo, com o dano à mão."),
  "Estação dos Ousados": M("Modos escolhidos até o valor 5 (inclui bônus de Força, que a linguagem de efeitos ainda não tem)."),
  "Exalar a Essência": M("Troca PV por dano na próxima magia: ajuste o dano à mão."),
  "Folhas Restauradoras": { heal: { dice: "", flat: 3, note: "Esta é a primeira opção (cura 3 PV); as outras duas (cancelar dano) são à mão." } },
  "Glorioso Pôr do Sol": M("Só no pôr do sol (decisão do Mestre)."),
  "Guardião de Madeira": M("Cria um ajudante: use uma criatura do Mestre."),
  "Lufada": M("Efeitos de movimento no mapa: resolver à mão."),
  "Manifestar Pavor": M("Condição «assustado» em si e transferência condicional: resolver à mão."),
  "Moeda Espiã": M("Escuta à distância: narrativo."),
  "Moldar o Destino": M("Imunidade às próprias magias de um alvo pelo dia: lembrar ao lançar outras magias."),
  "Necrobrotamento": M("Toque contra morto-vivo com dano especial: use o ataque de toque e o dano à mão."),
  "Nênia Animada": M("Sacrifica espaços para reerguer criaturas: o Mestre conduz."),
  "Pulso de Chamas Divinas": { heal: { dice: "", wisScore: true, note: "Cura o conjurador e os aliados na área; sem dano em nenhum oponente, a cura não vale (à mão)." } },
  "Palavra de Fé": { heal: { dice: "1d4", wis: true, note: "Use na etapa do dano, sobre si mesmo." } },
  "Palavra de Poder: Matar": M("Mata criatura com 101 PV ou menos: confira os PV e aplique à mão."),
  "Portal": M("Cria portal para outro plano: o Mestre conduz."),
  "Roubar a Escrita": M("Guarda a magia de um pergaminho: controle à mão."),
  "Singularidade": M("Duplica magias ofensivas conforme aliados próximos: conferir à mão."),
  "Telecinese": M("Movimento de objeto/criatura no mapa: mover o token à mão."),
  "A Confiança": M("Invoca uma criatura (sacrifica 3 espaços de magia): use uma criatura do Mestre e controle os espaços à mão."),
  "Abraço de Energia": M("Braço que agarra (+6): resolva o agarrar à mão."),
  "Adesão Arcana": M("+2 usos diários de círculos 0–3 e +25% de dano final: aplique à mão (porcentagem fora da linguagem de efeitos)."),
  "Agigantar": M("Muda o tamanho do alvo (e Força +2 do especialista): ajuste à mão."),
  "Amortecer Aprimoramentos": M("Reduz em 1 o refinamento de armas/armaduras de inimigos na área: ajuste à mão."),
  "Andar na Água": M("Andar sobre líquidos: narrativo."),
  "Aperto do Demônio": M("Ataque de magia seguido de teste de Concentração do alvo: resolva à mão."),
  "Apresar o Futuro": M("Dobra os dados de outra magia ofensiva: dobre à mão no cartão dela."),
  "Aprisionamento Espiritual": M("Remove a incorporeidade e o deslocamento (Sabedoria 16 ou menos): ajuste à mão."),
  "Arco Furacão": M("Arco causa mais um dado de dano: some à mão."),
  "Arrombar": M("Teste de Artes Mágicas para abrir objeto trancado: narrativo."),
  "As Três Estações": M("Bônus crescentes por rodada em atributo aleatório: aplique a cada início de turno."),
  "Ataque Certeiro": M("Ataque à distância +1 de sorte (+2 especialista), dano 1d4+Destreza de energia: some à mão."),
  "Atrasar a Morte": M("Limite de morte +5 e Constituição 18+ mantém de pé: ajuste à mão."),
  "Aura da Vitalidade": M("PV temporários = 12 por aliado a 6 m: conte e aplique à mão."),
  "Benção de Baal": M("Soma a Vontade total ao dano das rajadas místicas: some à mão."),
  "Casulo de Trepadeiras": M("Esfera protetora com CA 5, 24 PV e dureza 13: use um objeto do Mestre."),
  "Começar do Zero": M("Magias de 5º círculo ou menos não gastam espaço por 2 rodadas: controle os espaços à mão."),
  "Comunhão com a Natureza": M("Cura 1d10 + Constituição a quem começar o turno na área: aplique a cada turno."),
  "Coração de Terra": M("PV temporários 8 + 2 por graduação em Concentração: aplique à mão."),
  "Cova Rasa": M("Ignora todo dano e morte do alvo por 1 ação livre: resolva à mão."),
  "Criar Sementes": M("Sementes que curam 2d4+2: controle as sementes à mão."),
  "Cura Extraordinária": M("Cura ao usar habilidade e em críticos: aplique à mão."),
  "Círculo Mágico contra Magias": M("Reduz em 9 o dano de magias de alvo no círculo: aplique à mão."),
  "Data para Morrer": M("Zera dano maciço de um aliado e cobra dois testes de Fortitude dias depois: resolva à mão."),
  "Deflexão": M("Devolve o dano de ataque corpo a corpo ao atacante: resolva à mão."),
  "Desejo Arcano": M("50% de chance de dano maximizado nas magias: decida à mão."),
  "Destino do Próprio Corpo": M("Recupera o valor de Constituição antes de cair a PV negativos: aplique à mão."),
  "Elo de Disciplina": M("Dois aliados recuperam metade do dano que causam: aplique à mão."),
  "Emendar": M("Recupera PV de objeto: à mão."),
  "Epifania do Arcanista": M("Turnos extras sorteados (1 vez por ano): conduza à mão."),
  "Escudo Afótico": M("Escudo que absorve 25 de dano por 4 rodadas e estoura: controle à mão."),
  "Escultura de Mana": M("Totem que poupa espaços de magia: controle à mão."),
  "Esfera Protetiva": M("Esfera com PV iguais à Inteligência e resistência 4 a energia: controle à mão."),
  "Estabilizar": M("Estabiliza criatura viva a -1 PV ou menos: remova o estado de morte à mão."),
  "Evolução Forçada": M("+2 no resultado final de aumentos de atributo: ajuste à mão."),
  "Forma Celeste": M("Imune a ataques com armas, +50% de dano de magia: aplique à mão."),
  "Fortalecer": M("PV temporários 1d4 + Constituição + metade das graduações em Natureza: aplique à mão."),
  "Golpe Horrendo": M("Arma passa a causar a rajada mística: resolva à mão."),
  "Halo de Luz": M("Ataque de magia: 1d8 + 1 por nível (máx. +15) de dano radiante: role à mão."),
  "Harmonizar Resistência": M("Todas as resistências iguais à maior: ajuste à mão."),
  "Hipergênese": M("Efeito sorteado por rodada (1d6): conduza à mão."),
  "Irmãos na Fé": M("Dois alvos somam metade das resistências um do outro: aplique à mão."),
  "Lanças Elementais": M("Ataque de magia com quatro danos combinados que ignora RM: role à mão."),
  "Manto de Baal": M("Guarda metade do dano sofrido como bônus da próxima rajada: controle à mão."),
  "Martelo de Impacto Revelador": M("Explosão de 7d4 +1 por nível (máx. +15) de energia que revela invisíveis (10d4 se especialista em ilusão): role à mão."),
  "Martirizar-se": M("Você sofre 1d8 + Sabedoria e cura o alvo com o mesmo valor: aplique à mão."),
  "Medo de Morrer": M("Imunidade a medo e morte por horas (Constituição + Carisma): aplique à mão."),
  "Momento Temporal": M("Reorganiza a ordem de iniciativa: fora do escopo da automação (ordem de iniciativa)."),
  "Montaria Fantasma": M("Montaria sem PV (12 m): use uma criatura do Mestre."),
  "Mão Espectral": M("Mão que carrega magias de toque: narrativo."),
  "Nascer do Sol": M("Dano radiante +50% na aura de 12 m: aplique à mão (porcentagem fora da linguagem de efeitos)."),
  "Espiral de Gelo e Morte": { effects: "pv-max -29", exclude: "morto-vivo", wisMax: 14, damageCondition: "Medo II (Abalado)", manual: "Pilar com CA 9, dureza 11 e 27 PV (imune a frio, dobro de fogo): use um objeto à mão. O dano de 1d6 (1d10 de especialista) vale no início do turno de quem tem Sabedoria 14 ou menos; os PV máximos caem enquanto a criatura estiver a até 9 m e voltam ao normal ao fim da magia (ou remova o efeito ao sair da área)." },
  "Magma Opus: Raio de Energia": { maxTargets: [4, 4] },
  "Magma Opus: Raio de Fogo": { maxTargets: [4, 4] },
  "Purgar": { exclude: "morto-vivo" },
  "Atração Chocante": { attackVsTag: { tag: "armadura-metal", bonus: 3 } },
  "Toque Chocante": { attackVsTag: { tag: "armadura-metal", bonus: 4 } },
  "Vida Procurando Passagem": { heal: { dice: "9" }, healByTag: { tag: "armadura-metal", with: 1, without: 9 } },
  "Magma Opus": { endCost: { slots: 3, damage: 66, type: "energia" }, manual: "Elemental de energia: botão «Invocar». Raios: use «Magma Opus — Raios de Energia» ou «— Raios de Fogo» (círculo 0, até 4 alvos). Nuvem de fogo: área da própria magia." },
  "Oratório Santificado": { heal: { dice: "4d10", wis: true, pair: true, note: "Magia conjunta: o modificador de Sabedoria do 2º conjurador já está na fórmula; cada aliado a até 12 m de um dos dois recupera isso no início do seu turno (repita a cura a cada turno)." } },
  "Ordem Natural": M("Reduz resistências elementais em 5 e RD em 4 dos oponentes na aura: aplique à mão."),
  "Pacto da Morte": M("Se for morrer, recupera metade dos PV: resolva à mão."),
  "Pacto da Negação": M("Trava um oponente na iniciativa 1: fora do escopo da automação (ordem de iniciativa)."),
  "Pacto de Renovação": M("Ao chegar à metade dos PV recupera 100 PV: resolva à mão."),
  "Palavra de Poder: Atordoar": M("Atordoa por 10/6/2 rodadas conforme os PV atuais (50 ou menos / 51–100 / 101–200): aplique o estado à mão."),
  "Palavra de Poder: Cegar": M("Cega (permanente, 10 ou 1 rodada conforme os PV): aplique o estado à mão."),
  "Paradigma Silvestre": M("Criaturas invocadas entram mais fortes: ajuste à mão."),
  "Passo Nebuloso": M("Teleporte curto para evitar uma ação: fora do escopo da automação (teleporte)."),
  "Perímetro Curativo": M("Runas que curam 2 PV por turno: controle à mão."),
  "Preencher com Madeira": M("Imune a perda de Força, Destreza e Constituição; +1d10 de dano de fogo sofrido: aplique à mão."),
  "Primogênito do Caos": M("Ataques com resultado par/ímpar escolhido ficam melhores ou piores: aplique à mão."),
  "Purificar Sementes": M("Sementes de Criar Sementes curam +1d6: some à mão."),
  "Puxar do Amanhã": M("Empresta espaços de magia do dia seguinte: controle à mão."),
  "Puxar para o Nada": M("Aliado some até o fim do próximo turno e recupera 1d3 PV: resolva à mão."),
  "Refletir Magia": M("Magia de alvo único é anulada, dividida ou refletida (1d4): resolva à mão."),
  "Regenerar Membro": M("Restaura membro e recupera PV: aplique à mão."),
  "Relance da Natureza": M("Recupera 15 PV por magia de alvo único em resposta: aplique à mão."),
  "Restauração Maior": M("Restaura 2d8 pontos de atributo perdidos: aplique à mão."),
  "Restauração Menor": M("Restaura 2d6 pontos de atributo perdidos: aplique à mão."),
  "Restauração Êntica": M("Árvores gigantes que atrapalham oponentes e ajudam aliados: posicione à mão."),
  "Revelação da Esfinge": M("Recupera PV e ganha espaços de magia temporários: controle à mão."),
  "Riqueza de Espírito": M("Chance de 10% (20%) de ignorar os primeiros 33 de dano: role à mão."),
  "Ritmo dos Selvagens": M("Magias não podem ser anuladas e silvestres causam +1d10: aplique à mão."),
  "Roubo de Realidade": M("Rouba uma ação da criatura alvo: conduza à mão."),
  "Sangue e Carne Elemental": M("Dano de um elemento escolhido vira cura: aplique à mão."),
  "Selvageria Acelerada": M("Aliado ganha +1 de BBA por outro aliado a 12 m do alvo: aplique à mão."),
  "Solenidade": M("Imunidade a perda de Int/Sab/Car e evita 1 nível de exaustão: aplique à mão."),
  "Sugar Força Vital": M("Dano necrótico 1d4 + Carisma e você recupera o mesmo valor: aplique à mão."),
  "Supernova": M("Dano de fogo em área enorme (20 + atributo) sacrificando espaços de magia: controle à mão."),
  "Surto Revigorante": M("Recupera 1d10+7 PV por turno e imune a perda de Int/Sab/Car: aplique a cada turno."),
  "Tempestade Glacial": M("Dano cortante, frio e concussivo em área e terreno difícil: role à mão."),
  "Toca da Besta": M("Portal que solta uma criatura para atacar: use uma criatura do Mestre."),
  "Tomar Coragem": M("Torna a criatura a primeira na iniciativa: fora do escopo da automação (ordem de iniciativa)."),
  "Tranca Arcana": M("Objeto trancado com CD +9: narrativo."),
  "Trocar de Vida": M("Dois alvos trocam os PV atuais por 2 rodadas: aplique à mão."),
  "Trégua da Aurora": M("Ninguém age ofensivamente por 1d4 rodadas: conduza à mão."),
  "Virar a Sorte": M("Refaz testes falhos do alvo: conduza à mão."),
  "Vitalidade Falsa": M("PV temporários igual à Constituição total: aplique à mão."),
  "Voto Druídico": M("Sem itens mágicos por 18 h em troca de nível de conjurador maior: aplique à mão."),
  "Zona de Emergência": M("Cúpula onde magias e habilidades viram ação rápida: conduza à mão."),
  "Cura Xamânica": { heal: { dice: "2d4", flat: 2, note: "Repita para até 6 criaturas, cada uma a pelo menos 3 m da anterior." } },
  "Curar pela Fé": { heal: { dice: "1d6", note: "Uma criatura a cada 3 níveis; some à mão o modificador de Sabedoria DE CADA alvo." } },
  "Decreto de Purificação": { heal: { dice: "2d8", flat: 5, note: "Só para quem tinha 2 ou mais estados negativos; remova os estados e 1 de exaustão à mão." } },
  "Levante Animador": { heal: { dice: "", flat: 4, stamina: true, note: "Soma o modificador de Constituição do alvo (à mão); +2 divino contra exaustão." } },
  "Semear o Coração": { heal: { dice: "", flat: 2, note: "+1 PV se a Constituição do alvo for 16 ou mais (à mão)." } },
  "Salvar pelo Sangue": { heal: { dice: "3d4", note: "O alvo recebe -4 em um atributo aleatório (exceto Constituição) até o fim do próximo turno (à mão)." } },
  "Estrela Luminosa": { heal: { dice: "1d4", flat: 6, note: "Ação rápida, só em si mesmo (ou +3 de sorte em um teste de resistência)." } },
  "Hora da Revelação": { heal: { dice: "", flat: 50, note: "Todos os aliados a 105 m; sacrifique os espaços de magia exigidos à mão." } },
  "Orbes de Vida": { heal: { dice: "1d8", note: "Por esfera disparada (até 5): repita a cura." } },
  "Adesão Divina": M("+2 usos diários de círculos e bônus de dano enquanto aliados são bonificados: aplique à mão."),
  "Adesão Silvestre": M("+2 usos diários de círculos e bônus de dano enquanto aliados são bonificados: aplique à mão."),
  "Luz da Promessa": M("+1 de sorte em Força cumulativo (máx. +6) a cada cura recebida: aplique à mão."),
  "Teletransporte": M("O Mestre decide o destino: mover o token à mão.")
};
const MERGED: Record<string, SpellRule> = { ...RAW };
for (const [name, effects] of Object.entries(SPELL_FX_TABLE)) { const cur = MERGED[name]; if (!cur) MERGED[name] = { effects }; else if (!cur.effects && !cur.manual) MERGED[name] = { ...cur, effects }; }
// 28/12: magias que dão sentido ganham um marcador de efeito (estado) para existirem como efeito ativo na ficha
for (const [name, line] of Object.entries(SENSE_SPELL_FX)) { const cur = MERGED[name]; MERGED[name] = { ...(cur ?? {}), effects: cur?.effects ? `${cur.effects}\n${line}` : line }; }
export const SPELL_RULES: Readonly<Record<string, SpellRule>> = Object.freeze(Object.fromEntries(Object.entries(MERGED).map(([n, r]) => [normalizeTag(n), r])));
export const ruleOf = (normalizedName: string): SpellRule | null => Object.hasOwn(SPELL_RULES, normalizedName) ? SPELL_RULES[normalizedName]! : null;
export function healFormula(h: HealRule, level: number, wisMod: number, wisScore = 0): string {
  const bonus = (h.perLevel ? Math.min(h.perLevel * level, h.cap ?? Infinity) : 0) + (h.flat ?? 0) + (h.wis ? wisMod : 0) + (h.wisScore ? wisScore : 0);
  return [h.dice, bonus ? (bonus > 0 ? `+${bonus}` : `${bonus}`) : ""].join("").replace(/^\+/, "") || "0";
}
export const healTargets = (h: HealRule, level: number, wisMod: number): number | null => h.targets === "level" ? Math.max(1, level) : h.targets === "wis" ? Math.max(1, wisMod) : h.targets === "wis+5" ? Math.max(1, 5 + wisMod) : null;
/** Marcadores: {e} elemento; {A|B} normal|especialista; {nc:A+B/N:MAX} = A + (nível do conjurador ÷ N, inteiro) × B, até MAX; {ncs:A,5:B,7:C} = A, B a partir do nível 5, C a partir do 7. */
export const buildSpellFx = (rule: SpellRule, element: string, specialist: boolean, casterLevel = 1): string =>
  (rule.effects ?? "").replace(/\{e\}/g, element)
    .replace(/\{nc:(-?\d+)\+(-?\d+)\/(\d+)(?::(-?\d+))?\}/g, (_m, a: string, b: string, n: string, max?: string) => { const v = Number(a) + Math.floor(casterLevel / Number(n)) * Number(b); return String(max === undefined ? v : Math.min(v, Number(max))); })
    .replace(/\{ncs:(-?\d+)((?:,\d+:-?\d+)+)\}/g, (_m, base: string, rest: string) => { let v = Number(base); for (const p of rest.slice(1).split(",")) { const [lv, val] = p.split(":") as [string, string]; if (casterLevel >= Number(lv)) v = Number(val); } return String(v); })
    .replace(/\{(\d+(?:[.,]\d)?)\|(\d+(?:[.,]\d)?)\}/g, (_m, a: string, b: string) => specialist ? b : a);
export const maxTargetsOf = (rule: SpellRule, specialist: boolean): number | null => rule.maxTargets ? rule.maxTargets[specialist ? 1 : 0] : null;
export interface FxDefense { readonly resist: readonly { readonly type: string; readonly amount: number }[]; readonly immune: readonly string[]; /** maior RD escrita («rd 9 prata»; sem exceção = RD/-) */ readonly rd: { readonly amount: number; readonly except: string } | null }
export function parseDefenseFx(lines: string): FxDefense {
  const resist: { type: string; amount: number }[] = [], immune: string[] = []; let rd: FxDefense["rd"] = null;
  for (const raw of lines.split(/\r?\n/)) {
    const p = raw.split("|")[0]!.trim().split(/\s+/);
    if (p[0] === "rd" && p.length >= 2 && p.length <= 3 && /^\d{1,3}$/.test(p[1]!) && (p[2] === undefined || /^[a-z]{2,24}$/.test(p[2]))) { const a = Number(p[1]); if (!rd || a > rd.amount) rd = { amount: a, except: p[2] ?? "" }; continue; }
    if (p[0] === "resistencia-dano" && p.length === 3 && /^[a-z]{2,24}$/.test(p[1]!) && /^\d{1,4}$/.test(p[2]!)) resist.push({ type: p[1]!, amount: Number(p[2]) });
    else if (p[0] === "imunidade-dano" && p.length === 2 && /^[a-z]{2,24}$/.test(p[1]!)) immune.push(p[1]!);
  }
  return { resist: resist.slice(0, 16), immune: immune.slice(0, 16), rd };
}
