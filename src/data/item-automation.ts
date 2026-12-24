/** AUT-10 (ADR-069) — tabelas de automação de itens e condições. Só mecânica (linhas de efeito do ADR-061 e números); não reproduz texto dos livros. */
/** Prato/opção de um cardápio: `u` vale sempre; `f[sabor]` soma/troca coisas conforme o tempero escolhido (sec = nova duração em segundos). */
export interface MenuOption { readonly n: string; readonly g?: string; readonly u: UseFx; readonly f?: Readonly<Record<string, UseFx & { readonly sec?: number }>> }
export interface UseFx {
  /** cardápio: ao usar, o jogador escolhe uma opção (Petiscos, Cocção) */ readonly menu?: readonly MenuOption[];
  /** PV recuperados (dados) */ readonly heal?: string;
  /** estamina recuperada */ readonly stamina?: number;
  /** espaço de magia recuperado: círculo exato (ou o maior gasto até esse círculo, com slotUpTo) */ readonly slot?: number; readonly slotUpTo?: boolean;
  /** PV temporários concedidos */ readonly temp?: number;
  /** condições removidas do alvo (nomes da tabela de condições) */ readonly cure?: readonly string[];
  /** efeito temporário aplicado (linhas ADR-061); seconds = duração (null = até remover) */ readonly fx?: { readonly lines: string; readonly seconds: number | null; /** duração em rodadas por fórmula («4+mod:con»); vale no lugar de `seconds` */ readonly rounds?: string };
  /** PV temporários por fórmula («10+mod:con») */ readonly tempF?: string;
  /** invoca a(s) criatura(s) da descrição da habilidade no mapa (ficha lida do livro); seconds = duração (null = sem tempo) */ readonly summon?: { readonly seconds: number | null };
  /** outra habilidade da ficha (código) que também gasta 1 uso ao ativar esta */ readonly spends?: string;
  /** true = a cura vale para TODOS os alvos mirados (uma rolagem só) */ readonly all?: boolean;
  /** dano causado ao alvo (ex.: «2d6 fogo»), rolado no chat */ readonly dmg?: string;
  /** magia conjurada pelo item (nome da magia no mundo) */ readonly cast?: string;
  /** atributo de conjuração do item (int|sab|car); sem isso vale o maior entre Sabedoria, Inteligência e Carisma */ /** «arma» munição ou cobertura: regras de arma (texto) somadas aos próximos ataques; `attacks` = ataques que dura, `seconds` = duração, `ammo` = fica armada e gasta 1 unidade por ataque */ readonly arm?: { readonly rules: string; readonly attacks?: number; readonly seconds?: number; readonly ammo?: boolean };
  /** atributo (resto) */ readonly castAbility?: "int" | "sab" | "car";
  /** devolve à vida o alvo morto (nunca o próprio) com N% dos PV totais, sem perder efeitos (Religar Espírito) */ readonly revive?: number;
  /** reserva sorteada no 1º uso do dia: «1d4» cargas (Despertar Heroico) */ readonly dailyRoll?: string;
  /** operações nos espaços de magia (sacrificar/recuperar/gastar) */ readonly slots?: import("../engine/spells/slot-ops.js").SlotOps & { readonly hurt?: string; readonly regainDice?: string };
  /** recupera um recurso da ficha pelo nome: «Matéria:1d10» (Recuperar Matéria) */ readonly regain?: string;
  /** cria uma arma temporária na ficha, escolhida na lista de armas comuns do mundo (Modelar Arma, Prototipagem Modular); some quando o tempo acaba */ readonly conjureWeapon?: { readonly classes: readonly ("simple" | "martial" | "exotic")[]; readonly one?: boolean; readonly seconds?: number; readonly rounds?: string; readonly extra?: readonly string[]; readonly exoticFeat?: string };
  /** ajusta um objeto leve do inventário do alvo (Ajustes Mecânicos); o dono do alvo aceita se não for o usuário */ readonly adjustObject?: { readonly hardness: number; readonly hp: number; readonly attack: number; readonly maxKg: number; readonly hours: string };
  /** agarrar à distância (Formidável Língua): ataque de toque (Des+BBA) contra a CA de toque; acertou, o alvo faz o teste de Agarrar (For+BBA) contra a CD; falhou: «Agarrado». Usar de novo no alvo já agarrado = o teste do fim do turno dele */ readonly grapple?: { readonly cd: string; readonly maxSize?: string };
  /** soma metade dos testes de resistência do guia materializado aos seus, enquanto ele durar (Proteção do Guia) */ readonly guideSaves?: boolean;
  /** sorteia uma carta numerada «NN – Nome: texto» da própria descrição (Destino das Cartas) */ readonly cards?: boolean;
  /** a cada uso: «random» sorteia a tradição (1d4) e uma magia qualquer do mundo (Códice); «ask:tradição:círculo» pergunta a magia (Devoto de Truques) */ readonly castDraw?: string;
  /** magia escolhida na 1ª vez e gravada na habilidade «para sempre» (Habilidade Arcana/Divina/Sombria): «tradição:círculo», ex. arcane:1 */ readonly castPick?: string;
  /** true = ativar não gasta a unidade do item (usos controlam) */ readonly keep?: boolean;
  /** teste de resistência de cada alvo mirado (CD por fórmula): quem passa e «negates» não recebe o efeito; «half» só afeta o dano mostrado */ readonly save?: { readonly kind: "fortitude" | "reflex" | "will"; readonly cd: string; readonly effect: "negates" | "half"; /** 2º teste que liga uma condição (Geomante: paralisado, sufocado…): «failed» = só quem falhou o 1º; «all» = todos os alvos */ readonly then?: { readonly kind: "fortitude" | "reflex" | "will"; readonly cond: string; readonly rounds: number; readonly scope: "failed" | "all"; /** dano temporário em atributos (Manipular Madeira: 2d6 em Força e Destreza por 1 min) */ readonly attr?: { readonly dice: string; readonly keys: readonly string[]; readonly seconds: number } } };
  /** gasta N pontos da reserva de «spends» (padrão 1) */ readonly spendsN?: number;
  /** gasta N usos (em vez de 1) neste uso: pools em «níveis» como o Anel de Absorver Magias */ readonly cost?: number;
  /** contador de marcadores: cada uso só soma 1 marcador; ao chegar em N, libera o efeito e zera (Terceiro Olho da Vida Extra, Selos do Geomante) */ readonly count?: number;
  /** este talento SUBSTITUI partes do uso da habilidade de código `over` (melhorias «agora o dano passa para…»); ele mesmo não tem botão */ readonly over?: string;
  /** reserva que CORTA dano recebido (os usos do item são os pontos): tipos de dano (ou «elemento» = o escolhido na ficha, «todos»), fontes («critico», «brutal»); `heal` converte o cortado em PV */ readonly absorb?: { readonly types: readonly string[]; readonly sources?: readonly string[]; readonly heal?: boolean };
  /** reação: gatilhos que oferecem o uso no chat (dano, critico, brutal, maciço, cura, falha-fort, falha-ref, falha-von) */ readonly react?: readonly string[];
  /** quem usa sofre metade do dano extra que o efeito soma (Sacrifício do Mártir) */ readonly selfHalf?: boolean;
  /** chance em % (fórmula) de o efeito de dano acontecer (d100) */ readonly chance?: string;
  /** lembrete mostrado no chat quando há parte que o sistema não resolve */ readonly note?: string;
}
export interface ConditionFx { readonly lines: string; readonly note?: string }
const H = (heal: string): UseFx => ({ heal });
export const USE_FX_RAW: Readonly<Record<string, UseFx>> = {
  "Poção de Cura I": H("1d6+1"), "Poção de Cura II": H("2d6+2"), "Poção de Cura III": H("3d6+3"), "Poção de Cura IV": H("4d6+4"), "Poção de Cura V": H("5d6+5"),
  "Poção de Estamina I": { stamina: 1 }, "Poção de Estamina II": { stamina: 2 }, "Poção de Estamina III": { stamina: 3 },
  "Poção de Mana I": { slot: 1 }, "Poção de Mana II": { slot: 2 }, "Poção de Mana III": { slot: 3 },
  "Poção de Erva Amarela": { heal: "1d12+7", stamina: 3 }, "Poção de Erva Branca": { heal: "1d10+6", stamina: 2 }, "Poção de Erva Verde": { heal: "1d8+5", stamina: 1 },
  "Poção de Erva Rosa": H("1d4+3"), "Poção de Erva Vermelha": H("1d6+4"), "Poção de Erva Doce": { slot: 2, slotUpTo: true },
  "Poção de Erva Dourada": { cure: ["Paralisado", "Cego", "Surdo"] }, "Poção de Erva Mata tudo": { cure: ["Atordoado"] }, "Poção de Erva Preta": { cure: ["Petrificado"] },
  "Poção de Erva Forte": { cure: ["Exausto I", "Exausto II"], note: "Remove até 2 níveis de exaustão: confira a condição de exaustão atual na aba Efeitos." },
  "Poção de Erva Cintilante": { note: "Recupera 1d8 de um atributo perdido (até 1 h depois da perda): ajuste o atributo à mão." },
  "Poção de Erva Roxa": { note: "Cura doença natural contraída há até 1 h: resolver à mão." },
  "Poção de Erva Volta vida": { note: "Revive em até 1 h da morte, exige Constituição 16+ e corpo inteiro: confira e reviva à mão." },
  "Antídoto": { fx: { lines: "fortitude +5 alquimico | contra venenos naturais", seconds: 60 } },
  "Cápsula Antitoxina": { fx: { lines: "fortitude +1 alquimico | contra venenos naturais", seconds: 3600 } },
  "Cápsula para Batalha": { fx: { lines: "ataque +1 alquimico", seconds: 3600 } },
  "Cápsula do Vigor": { temp: 6, note: "PV temporários por 1 hora: remova à mão quando acabar." },
  "Cápsula da Velocidade": { note: "+1,5 m no deslocamento terrestre por 1 hora (deslocamento ainda é anotado à mão)." },
  "Óleo de Vistalonga": { fx: { lines: "pericia:investigacao +1 alquimico", seconds: 3600 } },
  "Fedegato": { fx: { lines: "pericias:sociais -5", seconds: 3600 }, note: "Faro: chance de achar o usuário cai de 90% para 30%." }
};
/** Efeitos passivos de itens vestidos (acessórios). `{v}` = número da variante do nome (ex.: «Capa da Sabedoria +4»). */
export const ITEM_FX_RAW: Readonly<Record<string, string>> = {
  "Amuleto da Armadura Natural": "ca +{v} armadura-natural",
  "Amuleto da Vontade Inabalável": "vontade +6 sagrado",
  "Amuleto do Colapso Mental": "vontade +1 sorte",
  "Amuleto da Teoria Arcana": "pericia:conhecimento-arcano +1 intuicao\npericia:conhecimento-planos +1 intuicao",
  "Amuleto dos Ataques Poderosos": "ataque +{v} sorte",
  "Anel da Amizade Animal": "pericia:adestrar-animais +2 competencia",
  "Anel da Fortitude": "fortitude +1 sagrado",
  "Anel da Vontade": "vontade +1 sagrado",
  "Anel do Reflexo": "reflexo +1 sagrado",
  "Anel da Vitalidade": "pv-max +6",
  "Anel de Proteção": "ca +{v} deflexao",
  "Anel do Camaleão": "pericia:furtividade +3 circunstancia",
  "Anel do Ímpeto de Combate": "iniciativa +1 sorte\npericia:percepcao +1 sorte\nca +1 sorte | contra ataques de oportunidade",
  "Anel dos Estudos Arcanos": "pericia:conhecimento-arcano +1 competencia\npericia:conhecimento-planos +1 competencia\npericia:usar-instrumentos-magicos +1 competencia",
  "Anel dos Estudos Divinos": "pericia:conhecimento-religiao +1 competencia\npericia:conhecimento-nobreza +1 competencia\npericia:usar-instrumentos-magicos +1 competencia",
  "Anel dos Estudos Silvestres": "pericia:conhecimento-natureza +1 competencia\npericia:conhecimento-herborismo +1 competencia\npericia:usar-instrumentos-magicos +1 competencia",
  "Anel dos Estudos Sombrios": "pericia:conhecimento-ocultismo +1 competencia\npericia:conhecimento-planos +1 competencia\npericia:usar-instrumentos-magicos +1 competencia",
  "Anel Contra Gigantes": "ca +4 sorte | contra criaturas grandes ou maiores",
  "Bandana de Pirata": "iniciativa +1 sorte",
  "Bandana do Escapista": "iniciativa +1",
  "Botas de Coruja": "pericia:arte-da-fuga +1 sorte\npericia:conhecimento-historia +1 sorte",
  "Botas de Escalada": "pericia:atletismo +2 moral | ao escalar",
  "Botas de Zéfiro": "atributo:des +2 sorte",
  "Botas Élficas": "pericia:acrobacia +2 moral\npericia:sobrevivencia +2 moral\npericia:percepcao +1 moral",
  "Bracelete da Bravura": "ataque +1 sorte | corpo a corpo",
  "Bracelete da Fé Verdadeira": "pericia:conhecimento-religiao +1 sorte",
  "Braceletes da Adivinhação Arcana": "atributo:int +1 sorte",
  "Braceletes da Sorte Celeste": "atributo:sab +1 sagrado",
  "Braceletes do Opressor": "pericia:intimidar +1 moral",
  "Braçadeiras do Arqueiro Maior": "ataque +2 competencia | com arco ou besta",
  "Braçadeiras do Arqueiro Menor": "ataque +1 competencia | com arco ou besta",
  "Brinco da Constituição Robusta": "pv-max +9\npericia:concentracao +2 sorte",
  "Brinco da Destreza Sagaz": "atributo:des +1 sorte\npericia:arte-da-fuga +2 sorte",
  "Brinco da Força Bruta": "atributo:for +1 sorte\npericia:atletismo +2 sorte",
  "Brinco da Inteligência Vasta": "atributo:int +1 sorte\npericia:artes-magicas +2 sorte",
  "Brinco da Sabedoria Plena": "atributo:sab +1 sorte\npericia:percepcao +2 sorte",
  "Brinco do Carisma Empático": "atributo:car +1 sorte\npericia:diplomacia +2 sorte",
  "Broche Fantasma": "ca +1 sorte",
  "Broche do Macaco": "pericia:atletismo +1 sorte",
  "Broche de Papel": "pv-max +2",
  "Capa Esquiva": "ca +1 sorte",
  "Capa da Adivinhação Arcana": "atributo:int +1 sorte",
  "Capa da Sabedoria": "atributo:sab +{v} aprimoramento",
  "Capa de Pedra": "ca +1 armadura-natural",
  "Capa do Dragão": "ca +1 armadura-natural",
  "Capa do Fantasma Vivo": "ca +1 deflexao",
  "Chapéu da Concentração": "pericia:concentracao +1 sorte",
  "Chapéu da Vontade": "vontade +1 sorte",
  "Chapéu das Grandes Perícias": "pericias:atr-int +1 moral\npericias:atr-sab +1 moral\npericias:atr-car +1 moral",
  "Chapéu das Trevas": "pericia:conhecimento-ocultismo +1 profano",
  "Chapéu do Mau Espírito": "pericia:blefar +1 profano\npericia:conhecimento-ocultismo +1 profano",
  "Cinto da Perfeição Física": "atributo:for +6 moral\natributo:des +6 moral\natributo:con +6 moral",
  "Cinto da Sorte Celeste": "atributo:sab +1 sorte",
  "Cinto das Trevas": "atributo:car +2 profano",
  "Cinto de Batalha": "ataque +1 sorte",
  "Cinto de Mergulho": "pericia:atletismo +5 competencia | ao nadar",
  "Cinto do Atletismo": "pericia:atletismo +4 sorte",
  "Cinto para Trabalhos Mágicos": "pericia:operar-mecanismos +2 competencia\npericia:usar-instrumentos-magicos +2 competencia",
  "Colar da Boa Saúde": "pv-max +10\nfortitude +6 moral | contra venenos e doenças não mágicos",
  "Colar da Inteligência": "atributo:int +{v} aprimoramento",
  "Colar da Sabedoria": "atributo:sab +{v} aprimoramento",
  "Colar da Vontade Forte": "vontade +1 sagrado\npericia:concentracao +2 sagrado",
  "Colar das Trevas": "atributo:car +1 sorte",
  "Coroa do Beholder": "pericia:conhecimento-ocultismo +5 sorte\npericia:conhecimento-planos +5 sorte",
  "Elmo da Sorte Celeste": "atributo:sab +1 sorte",
  "Elmo de Batalha": "ataque +1 sorte | corpo a corpo",
  "Elmo de Coruja": "atributo:sab +1 sorte\npericia:investigacao +1 sorte",
  "Elmo de Tartaruga": "pv-max +6\npericia:concentracao +1 sagrado",
  "Elmo de Tigre": "atributo:des +1 sorte\npericia:percepcao +1 sorte",
  "Elmo de Urso": "atributo:for +1 sorte\npericia:intimidar +1 sorte",
  "Fragmento Lunar": "ataque +1 sorte",
  "Luvas da Conjuração Plena": "pericia:concentracao +4 sorte",
  "Luvas de Coruja": "atributo:sab +1 sorte\nvontade +1 sorte",
  "Luvas de Escalada e Natação": "pericia:atletismo +2 sorte",
  "Luvas de Ladino": "pericia:furto +2 moral\npericia:operar-mecanismos +1 moral",
  "Luvas de Presas de Dragão": "atributo:for +4 sorte",
  "Luvas de Tartaruga": "pv-max +8\nfortitude +1 sagrado",
  "Luvas de Tigre": "atributo:des +1 sorte\nreflexo +1 sorte",
  "Luvas de Urso": "atributo:for +1 sorte\nataque +1",
  "Manopla das Duas Mãos": "ataque +1 moral | com armas corpo a corpo de duas mãos",
  "Manto Temporal": "iniciativa +6 sorte",
  "Manto da Bruma Astuta": "ca +1 sorte",
  "Manto da Fé": "vontade +1 sagrado",
  "Manto das Trevas": "atributo:car +2 profano\nresistencia +1 sorte",
  "Manto do Carisma": "atributo:car +{v} aprimoramento",
  "Manto do Morcego": "pericia:furtividade +5 competencia\npericia:percepcao +4 competencia",
  "Manto da Resistência": "resistencia +{v} aprimoramento",
  "Medalhão de Coragem": "ca +1 armadura-natural",
  "Mekans": "resistencia +1 sagrado",
  "Máscara da Trapaça": "pericia:blefar +1 profano\npericia:manipulacao +1 profano",
  "Núcleo Octarina": "atributo:int +1 sorte",
  "Brasão Solar": "ca +3 armadura-natural",
  "Orquídea Malevolente": "fortitude +1 sorte",
  "Pedra da Boa Sorte": "resistencia +1 sorte\npericias:todas +1 sorte",
  "Robe da Vida Extra": "pv-max +6",
  "Robe do Santuário Verdadeiro": "vontade +1 sagrado",
  "Robe dos 100 Olhos": "pericia:percepcao +10 moral",
  "Robe Dourado": "pericia:oficios +1 intuicao",
  "Robe do Diabo": "atributo:car +5 sorte",
  "Sandálias Felinas": "pericia:acrobacia +1 sorte\npericia:arte-da-fuga +1 sorte",
  "Sandálias do Escapista": "iniciativa +1",
  "Terceiro Olho da Compreensão Corporal": "atributo:for +2 sorte\natributo:des +2 sorte\natributo:con +2 sorte",
  "Terceiro Olho da Concentração": "pericia:concentracao +4 intuicao",
  "Terceiro Olho da Mentalidade Infinita": "atributo:int +2 sorte\natributo:sab +2 sorte\natributo:car +2 sorte",
  "Terceiro Olho das Manobras Mentais": "pericias:atr-int +1 intuicao\npericias:atr-sab +1 intuicao",
  "Tiara da Adivinhação Arcana": "atributo:int +1 sorte",
  "Tiara da Empatia": "atributo:car +{v} aprimoramento",
  "Tiara do Intelecto": "atributo:int +{v} aprimoramento",
  "Tiara da Persuasão": "pericias:atr-car +2 sorte",
  "Tiara da Proteção Mental": "vontade +3 intuicao",
  "Tiara do Ancião de Prata": "atributo:car +2 inerente",
  "Tiara do Vasto Conhecimento": "pericias:conhecimento +2 inerente",
  "Tornozeleira do Relâmpago": "reflexo +1 sorte\niniciativa +1 intuicao",
  "Túnica do Inquisidor": "vontade +1 moral",
  "Vestimenta da Integridade": "pv-max +11",
  "Vestimenta da Resistência": "resistencia +{v} sorte",
  "Vestimenta do Conjurador Pleno": "resistencia +6 sagrado",
  "Vestimenta do Gato Ágil": "ca +3 sorte",
  "Vestimenta para Conjuração": "pericia:concentracao +3 moral",
  "Vestimentas do Escapista": "iniciativa +2\nca +3 sorte",
  "Véu da Discórdia": "pericia:blefar +1 sorte",
  "Óculos da Visão Dracônica": "iniciativa +1",
  "Óculos da Visão Perfeita": "ataque +1 competencia | com armas a distância\npericia:percepcao +3 competencia",
  "Óculos de Coruja": "pericia:percepcao +1 intuicao"
};
export const CONDITION_FX_RAW: Readonly<Record<string, ConditionFx>> = {
  "Agarrado": { lines: "ca -4", note: "Perde a Destreza na CA; só pode tentar se soltar." },
  "Atordoado": { lines: "ca -8", note: "Perde a Destreza na CA; falha em Reflexo; Vontade com desvantagem; pula o turno; Fortitude CD 20 no início do turno para não cair." },
  "Caído": { lines: "ca -4\nreflexo -8", note: "Ataques corpo a corpo contra ele: +4 moral e vantagem." },
  "Cego": { lines: "ataque -12", note: "Ataca com desvantagem; perde a Destreza na CA; ataques contra ele: +6 moral e vantagem; testes de visão falham; terreno difícil." },
  "Sufocado": { lines: "ataque -2\npericia:concentracao -3", note: "Testes de Fortitude com desvantagem (livro, Geomante: Manipular Fogo)." },
  "Surdo": { lines: "ataque -2", note: "Ataques contra ele: +1 moral; testes de audição falham." },
  "Confuso": { lines: "vontade -5", note: "Vontade com desvantagem; rola 1d100 no início do turno (tabela da condição)." },
  "Desajeitado": { lines: "ataque -1\nreflexo -1\npericias:fisicas -1", note: "Conjurar exige Concentração CD 14." },
  "Enfraquecido": { lines: "", note: "Testes de atributo físicos com -1 e desvantagem." },
  "Enjoado": { lines: "ataque -1\nresistencia -1\npericias:todas -1" },
  "Estressado": { lines: "pericias:mentais -2\nreflexo -2", note: "Dura até o descanso completo." },
  "Exaurido": { lines: "pericias:fisicas -2\nfortitude -2", note: "Dura até o descanso completo." },
  "Frustrado": { lines: "pericias:sociais -2\nvontade -2", note: "Dura até o descanso completo." },
  "Estupefato": { lines: "", note: "Para conjurar: Concentração CD 14 + círculo da magia, ou perde a conjuração." },
  "Exausto I": { lines: "", note: "Testes de atributo e de perícia com desvantagem." },
  "Exausto II": { lines: "", note: "Deslocamento reduzido à metade (soma-se ao nível I)." },
  "Exausto III": { lines: "", note: "Desvantagem em ataques e resistências; não pode correr." },
  "Exausto IV": { lines: "pericias:todas -5", note: "PV máximos pela metade; fica zonzo." },
  "Exausto V": { lines: "fortitude -6\nreflexo -6", note: "Deslocamento 0; fica enjoado." },
  "Exausto VI": { lines: "", note: "Cai a -9 PV e sangrando." },
  "Fascinado": { lines: "pericias:mentais -1\npericias:sociais -1", note: "Percepção com desvantagem." },
  "Fatigado": { lines: "ca -1\nfortitude -1", note: "Ao correr, perde 1 de estamina." },
  "Privação do Sono": { lines: "vontade -2\nfortitude -2\npericias:todas -2", note: "Exige Fortitude natural conforme a condição." },
  "Medo I (Assustado)": { lines: "", note: "20% de chance de perder o turno." },
  "Medo II (Abalado)": { lines: "ataque -2\nresistencia -2\npericias:todas -2", note: "-2 também nos testes de atributo." },
  "Medo III (Apavorado)": { lines: "", note: "Nunca ataca nem anda em direção à fonte do medo, nem age ofensivamente contra ela." },
  "Medo IV (Amedrontado)": { lines: "ca -3\nataque -3\nresistencia -3\npericias:todas -3", note: "60% de chance de perder o turno; -3 também nos testes de atributo." },
  "Paralisado": { lines: "ca -10", note: "Não age; perde a Destreza na CA; falha em Reflexo; ataques contra ele com vantagem." },
  "Petrificado": { lines: "ca +10 armadura-natural", note: "Vira estátua imóvel (veja a condição no livro)." },
  "Sangrando": { lines: "", note: "Perde 1 PV no início de cada turno." },
  "Surpreso": { lines: "", note: "Perde a Destreza na CA; sem ações rápidas." },
  "Zonzo": { lines: "", note: "Nunca pode realizar ação total." },
  "Machucado": { lines: "ataque -1\nca -1\nresistencia -1\npericias:mentais -1\npericias:sociais -1\npericias:fisicas -3", note: "Automático com 50% ou menos dos PV (p.10): -1 em manobras físicas como agarrar; 5% de chance de falhar ao conjurar; causa -1d3 de dano e recebe +1d4 de qualquer fonte (aplicado no cartão de dano)." },
  "Ferido": { lines: "ataque -2\nca -2\nresistencia -2\npericias:mentais -2\npericias:sociais -2\npericias:fisicas -4", note: "Automático com 30% ou menos dos PV (p.10), no lugar do Machucado: -2 em manobras físicas; 10% de falhar ao conjurar; -1,5 m de deslocamento; causa -1d4 de dano e recebe +1d8 (mais o 1d4 do Machucado)." },
  "Ferido Gravemente": { lines: "ataque -3\nca -3\nresistencia -3\npericias:mentais -3\npericias:sociais -3\npericias:fisicas -5", note: "Automático com 10% ou menos dos PV (p.10), no lugar do Ferido: -3 em manobras físicas; 15% de falhar ao conjurar; deslocamento pela metade e não corre; causa -1d6 de dano e recebe +1d12 (mais 1d4 e 1d8)." },
  "Carga Média": { lines: "ataque -4\niniciativa -4", note: "Automática pelo peso carregado (p.375): chegou à carga média. Deslocamento pela metade, perde a Destreza na CA e não faz ações de rodada completa." },
  "Carga Pesada": { lines: "ataque -6\niniciativa -8\nreflexo -6", note: "Automática pelo peso carregado (p.375): chegou à carga pesada. Deslocamento 3 m, perde a Destreza na CA, não corre nem faz ações de rodada completa, e recebe 1 ponto de exaustão cumulativo a cada 1 hora (o Mestre aplica)." },
  "Estamina Reduzida": { lines: "ataque -3\nresistencia -3\npericias:todas -3\nca -1", note: "Automático com metade ou menos da estamina total (p.12): -3 também nos testes de atributo; -3 m de deslocamento. Com estamina zerada: 4 pontos de exaustão (Exausto IV)." },
  "Trauma I": { lines: "ataque -1\nca -1", note: "10% de chance de perder a conjuração; +4 de dano recebido; zonzo se Constituição ≤ 12; 1 h de descanso para sair." },
  "Trauma II": { lines: "ataque -2\nca -2\nfortitude -2\nreflexo -2", note: "Soma-se ao Trauma I: -1d8 de dano com armas; 20% de perder conjuração; +6 de dano recebido; não corre; -1,5 m de deslocamento; -4 em manobras físicas; 2 h de descanso." },
  "Trauma III": { lines: "ataque -9\nca -9\nfortitude -9\nreflexo -9", note: "Soma-se ao II e I: -2d12 de dano; 40% de perder conjuração; +9 de dano recebido; -6 m de deslocamento; sujeito a Golpe de Misericórdia; 12 h de descanso." },
  "Morrendo": { lines: "", note: "PV abaixo de 0 (p.10): caído e indefeso; no início de cada turno, d20: 18 a 20 estanca, senão perde 1 PV; morte em -10 - estamina total. Liga e desliga sozinho com os PV." },
  "Cobertura Leve": { lines: "ca +2 circunstancia", note: "Cobertura leve (p.355): +2 na CA contra quem ataca do outro lado da cobertura." },
  "Cobertura Média": { lines: "ca +6 circunstancia", note: "Cobertura média (p.355): +6 na CA." },
  "Cobertura Total": { lines: "", note: "Cobertura total (p.355): impossível de acertar." },
  "Lutar na Defensiva": { lines: "ca +1 sorte\nataque -1\nreflexo +1", note: "Manobra (p.361), ação livre: -1,5 m de deslocamento; vale até você sair dela, no fim de um dos seus turnos. Limite por dia: 1 h + mod. Con + mod. For + BBA de Fortitude + BBA de Vontade. Qualquer perícia física a interrompe. Não combina com Defesa Total." },
  "Lutar na Ofensiva": { lines: "ataque +1 sorte\ndano +1 sorte\nca -1", note: "Manobra (p.361), ação livre: -2 em qualquer manobra física (agarrar etc.). Mesmo limite diário de horas da defensiva; qualquer perícia física a interrompe." },
  "Defesa Total": { lines: "pericia:percepcao -2\npericia:concentracao -2", note: "Manobra (p.361), ação padrão: +4 de sorte na CA (vem da situação «Defesa total» da ficha) até o início do seu próximo turno; metade do movimento, não corre, sem ataques de oportunidade e não conta como ameaça (não flanqueia). Não combina com Lutar na Defensiva." },
  "Indefeso/Inconsciente": { lines: "", note: "Qualquer golpe, magia ou manobra o atinge (veja a condição)." },
  "Fome/Sede": { lines: "", note: "Teste de Fortitude natural CD 15 a cada 4 h sem comer/beber." },
  "Cansaço Corporal": { lines: "", note: "Desgaste diário da aventura (veja a condição)." },
  "Intempéries Ambientais": { lines: "", note: "Efeito definido pelo Mestre conforme o ambiente." },
  "Trauma Emocional": { lines: "", note: "Dano negativo acumulativo nas jogadas de d20 (veja a condição)." }
};
