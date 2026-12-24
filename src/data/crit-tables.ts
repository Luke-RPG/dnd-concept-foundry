/**
 * Tabelas de Efeitos de dano Críticos (Livro do Jogador R95, pp.364–366) e de Efeitos de Erro Crítico (pp.367–368), transcritas das imagens do livro.
 * Cada linha guarda o texto do livro e, quando o efeito cabe nas linhas de efeito (ADR-061), as linhas numéricas; o resto fica como lembrete («note») na própria ficha.
 *  attr  = dano de atributo «sigla:valor» (valor fixo ou dado, ex.: «des:1d4,for:2»): vira «atributo:des -N sem-tipo» com o valor rolado;
 *  lines = linhas de efeito fixas (fortitude, reflexo, ataque, ca…); conds = condições da lista da ficha («Sangrando,Caído»);
 *  dice  = dado de dano extra que entra no próximo dano do golpe; max = dano máximo; rounds = duração em rodadas (erros críticos).
 * Texto entre chaves, como {1d4*1.5}, é rolado e substituído no resultado. Hipóteses [?] estão em docs/PENDENCIAS.md.
 */
export interface CritRow { readonly text: string; readonly dur: string; readonly attr?: string; readonly lines?: string; readonly conds?: string; readonly dice?: string; readonly max?: boolean; readonly rounds?: number | string }
export interface CritTable { readonly id: string; readonly kind: "critical" | "fumble"; readonly label: string; readonly die: 4 | 6 | 10 | 20; readonly rows: readonly CritRow[]; /** erro crítico: armas do grupo (nomes do livro) */ readonly weapons?: readonly string[] }

const C = (text: string, dur: string, o: Omit<CritRow, "text" | "dur"> = {}): CritRow => ({ text, dur, ...o });
const heal = (n: number, rest = "24h"): string => `${n} ou mais de cura ou ${rest} de descanso`;
const P = "permanente", I = "instantânea";
const S = (lines: string): string => lines.split(",").map(x => x.trim()).filter(Boolean).map(x => `${x} sem-tipo`).join("\n");   // «fortitude -4,reflexo -4» → linhas sem tipo

export const CRIT_TABLES: readonly CritTable[] = [
  { id: "cortante", kind: "critical", label: "Cortante", die: 20, rows: [
    C("corte certeiro no músculo, 2 pontos de dano em destreza.", P, { attr: "des:2" }),
    C("corte profundo no músculo, 2 pontos de dano em força e destreza.", P, { attr: "for:2,des:2" }),
    C("corte profundo nas pernas, 2 pontos de dano em destreza e perde metade do deslocamento.", P, { attr: "des:2" }),
    C("corte afiado no músculo, 4 pontos de dano em força.", P, { attr: "for:4" }),
    C("corte profundo nos tendões, 4 pontos de dano em destreza.", P, { attr: "des:4" }),
    C("corte profundo na barriga, sempre que o alvo se deslocar 3 m, perde 1d8 de vida.", heal(20)),
    C("corte preciso no tecido, alvo fica sangrando.", heal(10), { conds: "Sangrando" }),
    C("corte nas artérias, alvo recebe +2d10 de dano e fica sangrando.", heal(28), { dice: "2d10", conds: "Sangrando" }),
    C("corte nos músculos da perna, alvo só pode se deslocar 1 quadrado.", heal(12)),
    C("corte profundo no peito, desvantagem nos testes de fortitude.", P),
    C("corte profundo nos braços, -2 nas jogadas de ataque.", heal(28), { lines: S("ataque -2") }),
    C("corte no abdômen, aplique o dano maximizado da arma; alvo fica sangrando.", heal(45), { max: true, conds: "Sangrando" }),
    C("estômago aberto, alvo só pode realizar apenas uma ação de movimento.", heal(32)),
    C("corte profundo em órgãos, +3d10 de dano e recebe -4 nos testes de fortitude e reflexos.", P, { dice: "3d10", lines: S("fortitude -4,reflexo -4") }),
    C("corte profundo nos tendões, -6 nos testes de reflexos.", P, { lines: S("reflexo -6") }),
    C("corte nas mãos, alvo deixa um item solto da mão cair no chão.", I),
    C("corte profundo no músculo, 4 pontos de dano em força e destreza.", P, { attr: "for:4,des:4" }),
    C("corte afiado nos tecidos, alvo só pode realizar uma ação padrão ou uma ação de movimento.", heal(42)),
    C("corte profundo nas costas, alvo recebe -4 nas jogadas de ataque.", heal(36), { lines: S("ataque -4") }),
    C("corte arrasador, 6 pontos de dano em destreza e força.", P, { attr: "des:6,for:6" })
  ] },
  { id: "perfurante", kind: "critical", label: "Perfurante", die: 20, rows: [
    C("perfuração certeira, 1d4 de dano em destreza.", P, { attr: "des:1d4" }),
    C("perfuração profunda, 1d6 de dano em destreza.", P, { attr: "des:1d6" }),
    C("perfuração cruel, 1d8 de dano em destreza.", P, { attr: "des:1d8" }),
    C("perfuração na perna, alvo anda metade do deslocamento.", heal(8)),
    C("perfuração no braço, alvo recebe -2 nas jogadas de ataque.", heal(11), { lines: S("ataque -2") }),
    C("perfurar músculo do joelho, alvo perde todo seu deslocamento.", heal(27)),
    C("perfuração no abdômen, alvo anda metade do deslocamento e recebe -4 nas jogadas de ataque e TRs.", P, { lines: S("ataque -4,resistencia -4") }),
    C("perfuração no pescoço, alvo fica com sangramento e tem 50% de chance de perder uma magia verbal.", heal(53), { conds: "Sangrando" }),
    C("perfuração no ombro, alvo recebe -4 nas jogadas de ataque e reflexos.", P, { lines: S("ataque -4,reflexo -4") }),
    C("perfuração nas pernas, alvo não pode usar desenganchar e recebe -2 em reflexos.", heal(31), { lines: S("reflexo -2") }),
    C("perfuração no pulmão, -4 em fortitude e alvo só pode realizar uma ação padrão ou uma de movimento.", heal(56), { lines: S("fortitude -4") }),
    C("perfuração severa, -6 em destreza.", P, { lines: S("atributo:des -6") }),
    C("perfuração no rosto, alvo recebe -4 nas jogadas de ataque e tem 10% de chance de ficar cego.", P, { lines: S("ataque -4") }),
    C("perfuração profunda, alvo recebe +3d10 de dano.", I, { dice: "3d10" }),
    C("perfuração nas costas, 1d3 de dano em destreza e sangramento.", heal(29), { attr: "des:1d3", conds: "Sangrando" }),
    C("perfuração nos músculos, 1d10 de dano em força e destreza.", P, { attr: "for:1d10,des:1d10" }),
    C("perfuração profunda nas mãos, alvo deixa um item solto da mão cair no chão.", I),
    C("perfuração grave, alvo fica sangrando e perde 6 pontos de vida sempre que se mover.", heal(38), { conds: "Sangrando" }),
    C("perfuração no joelho, alvo perde 3d6 de vida sempre que se mover.", heal(17)),
    C("perfuração na barriga, alvo tem 20% de chance de perder o turno.", heal(61))
  ] },
  { id: "concussivo", kind: "critical", label: "Concussivo", die: 20, rows: [
    C("pancada certeira, 2 de dano em força.", P, { attr: "for:2" }),
    C("pancada profunda, 3 de dano em força.", P, { attr: "for:3" }),
    C("pancada cruel, 5 de dano em força.", P, { attr: "for:5" }),
    C("fratura de ossos, 2 de dano em destreza e alvo perde a próxima ação.", P, { attr: "des:2" }),
    C("fratura nas pernas, alvo perde metade do deslocamento e tem 20% de chance de cair no chão sempre que tentar andar.", heal(9)),
    C("fratura exposta na perna, +2d8 de dano, sangramento, cai no chão e sempre que se mover recebe 2d10 de dano.", heal(43), { dice: "2d8", conds: "Sangrando,Caído" }),
    C("fratura no braço, -2 nas jogadas de ataque, deixa um item solto cair e não pode segurar nada que passe de 2 kg.", heal(32), { lines: S("ataque -2") }),
    C("pancada forte no tórax, -4 nos testes de fortitude e 20% de chance de cair no chão.", heal(27), { lines: S("fortitude -4") }),
    C("pancada muito forte, -4 nos testes de fortitude e alvo é empurrado 1,5 m para trás (gerando ADO).", heal(46), { lines: S("fortitude -4") }),
    C("pancada terrível, -6 nos testes de fortitude e o alvo perde sua próxima ação padrão.", heal(51), { lines: S("fortitude -6") }),
    C("pancada brutal, -6 nos testes de fortitude e alvo fica enjoado.", "4 rodadas", { lines: S("fortitude -6"), conds: "Enjoado" }),
    C("pancada abaladora, alvo recebe +3d10 de dano e cai no chão.", I, { dice: "3d10", conds: "Caído" }),
    C("pancada na cabeça, alvo recebe +3d8 de dano e cai inconsciente.", heal(83, "1h"), { dice: "3d8", conds: "Indefeso/Inconsciente" }),
    C("pancada forte nos braços, 2 pontos de dano em força e alvo recebe -4 nas jogadas de ataque.", heal(48), { attr: "for:2", lines: S("ataque -4") }),
    C("fratura nos braços, alvo deixa todos os itens soltos cair no chão e fica sangrando.", heal(19), { conds: "Sangrando" }),
    C("pancada na cabeça, alvo fica zonzo e tem 30% de cair no chão.", "5 rodadas", { conds: "Zonzo" }),
    C("fratura no crânio, alvo recebe +4d8 de dano, fica sangrando e cai no chão inconsciente.", heal(91, "1h"), { dice: "4d8", conds: "Sangrando,Indefeso/Inconsciente" }),
    C("pancada muito forte na cabeça, alvo fica confuso.", "2 rodadas", { conds: "Confuso" }),
    C("fratura exposta no braço, +5d4 de dano, 4 pontos de dano em força e destreza, sangramento e deixa item solto cair no chão.", heal(108), { dice: "5d4", attr: "for:4,des:4", conds: "Sangrando" }),
    C("fratura no tórax, -5 em fortitude e alvo cai no chão sem ar. No início do turno o alvo tem 30% de chance de não agir.", P, { lines: S("fortitude -5"), conds: "Caído" })
  ] },
  { id: "fogo", kind: "critical", label: "Fogo", die: 10, rows: [
    C("queimadura leve, -1 em fortitude e alvo recebe +2d4 de dano se for acertado por fogo novamente.", heal(34), { lines: S("fortitude -1") }),
    C("queimadura moderada, -2 em fortitude e alvo recebe +2d6 de dano se for acertado por fogo novamente.", heal(41), { lines: S("fortitude -2") }),
    C("queimadura severa, -4 em fortitude e alvo recebe +2d12 de dano se for acertado por fogo novamente.", heal(55), { lines: S("fortitude -4") }),
    C("vestimentas queimadas, armaduras e escudos recebem 1/3 do dano total.", P),
    C("armas queimadas, armas recebem 1/3 do dano total.", P),
    C("visão prejudicada pelas chamas, 60% de chance do alvo ficar cego.", P),
    C("labareda de alta temperatura, alvo recebe +5d8 de dano.", I, { dice: "5d8" }),
    C("emanando calor, qualquer ataque de fogo contra o alvo tem vantagem.", heal(105)),
    C("em chamas, no início de cada turno o alvo e sua armadura recebem 2d12 de dano e pode gastar uma ação padrão para cessar as chamas.", "5 rodadas"),
    C("carbonizado, alvo recebe o dano maximizado, -10 em fortitude e 4d10 de dano no início de cada turno.", heal(297, "48h"), { max: true, lines: S("fortitude -10") })
  ] },
  { id: "necrotico", kind: "critical", label: "Necrótico", die: 10, rows: [
    C("apodrecimento leve, -2 em fortitude e vontade.", P, { lines: S("fortitude -2,vontade -2") }),
    C("apodrecimento moderado, -4 em fortitude e vontade.", P, { lines: S("fortitude -4,vontade -4") }),
    C("apodrecimento severo, -6 em fortitude e vontade.", P, { lines: S("fortitude -6,vontade -6") }),
    C("alma corrompida, alvo não consegue recuperar pontos de vida através de magias.", P),
    C("pele apodrecida, alvo e todos a 3 m dele ficam enjoados.", "3 rodadas", { conds: "Enjoado" }),
    C("alma envenenada, alvo sofre 3d12 de dano se fizer um teste de vontade.", P),
    C("medo na alma, alvo fica apavorado.", "4 rodadas", { conds: "Medo III (Apavorado)" }),
    C("corpo atrofiado, -4 em fortitude e reflexos, 4 de dano em força e destreza.", P, { attr: "for:4,des:4", lines: S("fortitude -4,reflexo -4") }),
    C("mente atrofiada, -6 em vontade e 6 de dano em sabedoria.", P, { attr: "sab:6", lines: S("vontade -6") }),
    C("desconfiguração horrenda, 10 de dano em carisma, 5 de dano em sabedoria, 2 de dano em inteligência.", P, { attr: "car:10,sab:5,int:2" })
  ] },
  { id: "acido", kind: "critical", label: "Ácido", die: 10, rows: [
    C("corrosão leve, -2 em fortitude e -2 de CA armadura.", P, { lines: "fortitude -2 sem-tipo\nca -2 armadura" }),
    C("corrosão moderada, -4 em fortitude e -3 de CA armadura.", P, { lines: "fortitude -4 sem-tipo\nca -3 armadura" }),
    C("corrosão severa, -6 em fortitude e -4 de CA armadura.", P, { lines: "fortitude -6 sem-tipo\nca -4 armadura" }),
    C("corrosão de material, armaduras, armas e escudos de ferro recebem metade do dano total.", P),
    C("queimadura química, 4 de dano em constituição, -4 em fortitude.", P, { attr: "con:4", lines: S("fortitude -4") }),
    C("bolhas na pele, 2 de dano em constituição e alvo recebe +1d6 de dano sempre que sofrer dano.", heal(124), { attr: "con:2" }),
    C("queimadura química nos olhos, alvo tem 60% de ficar cego.", P),
    C("erupção de ácido na pele, alvo sofre +3d8 de dano.", I, { dice: "3d8" }),
    C("vapor de ácido, 2 de dano em constituição e -2 em fortitude, 20% de cair inconsciente.", P, { attr: "con:2", lines: S("fortitude -2") }),
    C("queimadura de 3º grau, 10 de dano em constituição e -8 em fortitude.", P, { attr: "con:10", lines: S("fortitude -8") })
  ] },
  { id: "sonico", kind: "critical", label: "Sônico", die: 4, rows: [
    C("surdez leve, alvo recebe +2d6 de dano e fica surdo temporariamente.", "4 rodadas", { dice: "2d6", conds: "Surdo" }),
    C("surdez elevada, alvo recebe +2d8 de dano e fica surdo temporariamente.", "5 rodadas", { dice: "2d8", conds: "Surdo" }),
    C("surdez severa, alvo recebe +2d10 de dano e fica surdo temporariamente.", "6 rodadas", { dice: "2d10", conds: "Surdo" }),
    C("alvo fica surdo.", P, { conds: "Surdo" })
  ] },
  { id: "energia", kind: "critical", label: "Energia", die: 4, rows: [
    C("alvo recebe +3d4 de dano.", I, { dice: "3d4" }), C("alvo recebe +3d6 de dano.", I, { dice: "3d6" }),
    C("alvo recebe +3d8 de dano.", I, { dice: "3d8" }), C("alvo recebe +3d10 de dano.", I, { dice: "3d10" })
  ] },
  { id: "veneno", kind: "critical", label: "Veneno", die: 4, rows: [
    C("2 pontos de dano em constituição, -1 fortitude.", P, { attr: "con:2", lines: S("fortitude -1") }),
    C("3 pontos de dano em constituição, -2 fortitude.", P, { attr: "con:3", lines: S("fortitude -2") }),
    C("4 pontos de dano em constituição, -3 fortitude.", P, { attr: "con:4", lines: S("fortitude -3") }),
    C("5 pontos de dano em constituição, -4 fortitude.", P, { attr: "con:5", lines: S("fortitude -4") })
  ] },
  { id: "radiante", kind: "critical", label: "Radiante", die: 4, rows: [
    C("cegueira leve, alvo recebe +1d8 de dano e fica cego temporariamente.", "5 rodadas", { dice: "1d8", conds: "Cego" }),
    C("cegueira elevada, alvo recebe +1d10 de dano e fica cego temporariamente.", "6 rodadas", { dice: "1d10", conds: "Cego" }),
    C("cegueira severa, alvo recebe +1d12 de dano e fica cego temporariamente.", "7 rodadas", { dice: "1d12", conds: "Cego" }),
    C("alvo fica cego.", P, { conds: "Cego" })
  ] },
  { id: "frio", kind: "critical", label: "Frio", die: 10, rows: [
    C("calafrio leve, -1 em reflexos e alvo recebe +1d4 de dano se for acertado por frio novamente.", heal(33), { lines: S("reflexo -1") }),
    C("calafrio moderado, -3 em reflexos e alvo recebe +2d4 de dano se for acertado por frio novamente.", heal(47), { lines: S("reflexo -3") }),
    C("calafrio severo, -6 em reflexos e alvo recebe +3d4 de dano se for acertado por frio novamente.", heal(54), { lines: S("reflexo -6") }),
    C("músculos congelados, alvo perde todo seu deslocamento, -2 nas jogadas de ataque.", "4 rodadas", { lines: S("ataque -2") }),
    C("espasmos de frio, alvo perde metade do deslocamento total.", "6 rodadas"),
    C("corpo esfriando, no início de cada turno, alvo faz fortitude CD 22 ou não pode realizar ações totais.", "6 rodadas"),
    C("líquido congelado, 80% de metade das poções e frascos líquidos estragam.", P),
    C("congelamento de músculos, -10 em reflexos e -4 nas jogadas de ataque.", P, { lines: S("reflexo -10,ataque -4") }),
    C("gangrena nos braços e pernas, -6 nas jogadas de ataque e deslocamento reduzido a 3 m.", P, { lines: S("ataque -6") }),
    C("frost bite, no início de cada turno, alvo faz fortitude CD 29 ou perde o turno.", heal(188, "48h"))
  ] },
  { id: "eletricidade", kind: "critical", label: "Eletricidade", die: 10, rows: [
    C("choque leve, -1 em destreza e alvo recebe +1d10 de dano se andar ou realizar ações totais.", heal(22), { lines: S("atributo:des -1") }),
    C("choque moderado, -2 em destreza e alvo recebe +2d10 de dano se andar ou realizar ações totais.", heal(31), { lines: S("atributo:des -2") }),
    C("choque severo, -5 em destreza e alvo recebe +3d10 de dano se andar ou realizar ações totais.", heal(42), { lines: S("atributo:des -5") }),
    C("ricochete, outro alvo aleatório a 4,5 m recebe metade do dano total.", I),
    C("arco elétrico, 4 alvos aleatórios a 3 m recebem metade do dano total.", I),
    C("condução ferrosa, se o alvo estiver vestindo armadura de metal, recebe +6d10 de dano.", I),
    C("espasmos nos músculos, no início do turno o alvo tem 50% de chance de realizar somente uma ação.", heal(66)),
    C("incandescente, armadura pega fogo e recebe metade do dano total.", P),
    C("músculo travado, no início de cada turno, alvo tem 30% de perder o turno.", heal(107)),
    C("eletrocutado vivo, -10 em reflexos, recebe o dano maximizado e pega fogo (ver item 9 de fogo).", "5 rodadas", { max: true, lines: S("reflexo -10") })
  ] },

  // ───── Erros críticos (jogador que tirou 1 natural no ataque): o efeito recai sobre quem atacou ─────
  { id: "e-clava", kind: "fumble", label: "Clavas, maças, martelos e bordões", die: 20, weapons: ["Clava", "Porrete", "Maça Leve", "Maça Pesada", "Maça Estrela", "Bordão", "Cajado", "Martelo de Guerra Leve", "Clava Grande", "Porrete Grande", "Martelo de Guerra Pesado", "Totem de Batalha"], rows: [
    C("Você acerta parte do seu corpo, causando -4 em fortitude por 4 turnos.", "", { rounds: 4, lines: S("fortitude -4") }),
    C("Sua arma voa {1d4*1.5} m para um quadrado aleatório a sua volta, ficando caída no chão.", ""),
    C("Você recebe um redutor de -4 nas jogadas de ataque até conseguir realizar um ataque brutal ou crítico.", "", { lines: S("ataque -4") }),
    C("Você acerta suas pernas, ficando impossível correr por 4 turnos.", "", { rounds: 4 }),
    C("Você se atrapalha e cai no chão por 3 turnos.", "", { rounds: 3, conds: "Caído" }),
    C("Você se bate sem querer, porém muito forte, ficando atordoado por 2 turnos.", "", { rounds: 2, conds: "Atordoado" }),
    C("Você acerta em cheio parte da sua cabeça, ficando com trauma II automaticamente.", "", { conds: "Trauma II" }),
    C("Você se embola, perdendo metade do seu deslocamento total por 4 turnos.", "", { rounds: 4 }),
    C("Você se atrapalha e sua arma não pode ser usada para atacar por 4 turnos.", "", { rounds: 4 }),
    C("Você se acerta em cheio! Cause seu dano do ataque normalmente, porém repetindo o dano final mais uma vez.", ""),
    C("Sua arma é arremessada 2 quadrados a sua escolha.", ""),
    C("Você fica desajeitado por 4 turnos.", "", { rounds: 4, conds: "Desajeitado" }),
    C("Sua arma recebe 40 de dano sem direito a reduções e durezas.", ""),
    C("Sua arma recebe 50 de dano sem direito a reduções e durezas.", ""),
    C("Sua arma recebe 60 de dano sem direito a reduções e durezas.", ""),
    C("Você se embola, perdendo toda a destreza na CA, não pode correr e flanqueios contra você recebem um bônus de +2 por 4 turnos.", "", { rounds: 4 }),
    C("Sua arma bate numa parte sólida, causando 3d10 de dano na arma sem direito a redução de dureza.", ""),
    C("Seus ataques são jogados com desvantagem por 4 turnos.", "", { rounds: 4 }),
    C("Você bate em seu escudo, desamarrando ele. Seu escudo cai a 1,5 m de você.", ""),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-arco", kind: "fumble", label: "Arcos e bestas", die: 10, weapons: ["Besta Leve", "Besta Pesada", "Arco Curto", "Arco Longo", "Besta de Repetição", "Arco Élfico", "Azagaia", "Zarabatana"], rows: [
    C("A corda acerta a sua cara! Você recebe 1d10 de dano concussivo e perde -2 de reflexo por 2 turnos.", "", { rounds: 2, lines: S("reflexo -2") }),
    C("Sua arma empena, recebendo -5 nas jogadas de ataque por 5 turnos.", "", { rounds: 5, lines: S("ataque -5") }),
    C("Você quebra sua arma, tornando-a totalmente ineficaz [precisando concertá-la depois].", ""),
    C("O projétil fica na sua mão e sua arma é catapultada. Sua arma é arremessada 3 quadrados a sua escolha.", ""),
    C("O projétil fica na sua mão e sua arma é catapultada. Sua arma é arremessada 9 quadrados a sua escolha.", ""),
    C("O projétil fica na sua mão e sua arma é catapultada. Sua arma é arremessada {1d10*1.5} quadrados a sua escolha.", ""),
    C("O projétil fica na sua mão e sua arma é catapultada. Sua arma é arremessada 7 quadrados a sua escolha.", ""),
    C("O projétil fica na sua mão e sua arma é catapultada. Sua arma é arremessada 11 quadrados a sua escolha.", ""),
    C("A corda é repuxada mais forte que o normal, causando distensão nos seus músculos. Você perde -4 em reflexo e fortitude por 4 turnos.", "", { rounds: 4, lines: S("reflexo -4,fortitude -4") }),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-mangual", kind: "fumble", label: "Mangual, correntes e chicotes", die: 10, weapons: ["Mangual", "Mangual Pesado", "Nunchaku", "Chicote", "Kusarigama"], rows: [
    C("A cauda da arma se embola nas suas pernas, te derrubando no chão por 4 turnos.", "", { rounds: 4, conds: "Caído" }),
    C("A cauda da arma embola no seu pescoço, te causando desconforto. Você fica paralisado por 2 turnos.", "", { rounds: 2, conds: "Paralisado" }),
    C("Você quebra sua arma, tornando-a totalmente ineficaz [precisando concertá-la depois].", ""),
    C("Você causa o dano normal do seu ataque, porém na sua armadura (reduzindo dureza etc.) [se não houver armadura, causa dano em si mesmo].", ""),
    C("Você se atrapalha e cai no chão por 3 turnos.", "", { rounds: 3, conds: "Caído" }),
    C("Seu ataque se torna um crítico automaticamente, porém em si mesmo [role tabela de crítico].", ""),
    C("Você causa o dano normal do seu ataque, porém em si mesmo (aplicando reduções etc.).", ""),
    C("As correntes ou cordas da arma embolam, recebendo -6 nas jogadas de ataque por 6 turnos.", "", { rounds: 6, lines: S("ataque -6") }),
    C("Você causa o dano normal do seu ataque, porém no seu escudo (reduzindo dureza etc.).", ""),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-laminas", kind: "fumble", label: "Lâminas, machados e espadas", die: 20, weapons: ["Adaga", "Foice", "Soqueira de Lâminas", "Soqueira de Cravos", "Soqueira Extrema", "Espada Curta", "Machadinha", "Rapieira", "Cimitarra", "Kukri", "Katar", "Shuriken", "Espada Longa", "Machado de Batalha", "Montante", "Machado Grande", "Chakram", "Espada Bastarda", "Machado Exótico Anão", "Sabre Serrilhado", "Katana", "Machado Orc Atroz"], rows: [
    C("Você se desequilibra e acaba andando 1,5 m para um quadrado livre a sua escolha (gerando ataques de oportunidades).", ""),
    C("Sua arma voa {1d4*1.5} m para um quadrado aleatório a sua volta, ficando caída no chão.", ""),
    C("Você recebe um redutor de -3 nas jogadas de ataque até conseguir realizar um acerto crítico.", "", { lines: S("ataque -3") }),
    C("Você causa o dano normal do seu ataque, porém no seu escudo (reduzindo dureza etc.).", ""),
    C("Você se atrapalha e cai no chão.", "", { conds: "Caído" }),
    C("Você causa o dano normal do seu ataque, porém na sua armadura (reduzindo dureza etc.) [se não houver armadura, causa dano em si mesmo].", ""),
    C("Seu ataque se torna um crítico automaticamente, porém em si mesmo [role tabela de crítico].", ""),
    C("Você acaba largando um item na outra mão que estava segurando [se não houver nada, você perde -2 de reflexo por 2 turnos].", ""),
    C("Você se atrapalha e sua arma não pode ser usada para atacar por 2 turnos.", "", { rounds: 2 }),
    C("Você acerta um aliado adjacente a você; se não houver, acerta um alvo adjacente ao inimigo.", ""),
    C("Você causa o dano normal do seu ataque, porém na sua mochila (reduzindo dureza etc.).", ""),
    C("Você fica desajeitado por 2 turnos.", "", { rounds: 2, conds: "Desajeitado" }),
    C("Você fica surpreso por 2 turnos.", "", { rounds: 2, conds: "Surpreso" }),
    C("Você causa o dano normal do seu ataque, porém em si mesmo (aplicando reduções etc.).", ""),
    C("Você se embola, perdendo -2 de CA por 2 turnos.", "", { rounds: 2, lines: S("ca -2") }),
    C("Você se embola, perdendo toda a destreza na CA por 2 turnos.", "", { rounds: 2 }),
    C("Sua arma bate numa parte sólida, causando 1d10 de dano na arma sem direito a redução de dureza.", ""),
    C("Seus ataques são jogados com desvantagem por 2 turnos.", "", { rounds: 2 }),
    C("Você se corta, recebendo seu modificador de força em dano somente, e recebendo -4 em reflexo por 2 turnos.", "", { rounds: 2, lines: S("reflexo -4") }),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-lancas", kind: "fumble", label: "Lanças, tridentes e armas de haste", die: 20, weapons: ["Lança Curta", "Lança", "Lança Longa", "Tridente Curto", "Lança de Cavalaria", "Alabarda", "Tridente Longo", "Guisarme"], rows: [
    C("Você se desequilibra e acaba andando 3 m para um quadrado livre a sua escolha (gerando ataques de oportunidades).", ""),
    C("Sua arma voa {1d6*1.5} m para um quadrado aleatório a sua volta, ficando caída no chão.", ""),
    C("Você recebe um redutor de -5 nas jogadas de ataque até conseguir realizar um acerto crítico.", "", { lines: S("ataque -5") }),
    C("Você quebra a haste da sua arma, tornando-a totalmente ineficaz [precisando concertá-la depois].", ""),
    C("Você se atrapalha e cai no chão por 2 turnos.", "", { rounds: 2, conds: "Caído" }),
    C("Você se bate com a ponta da haste, atrapalhando sua atenção, jogando reflexo com desvantagem por 3 rodadas.", "", { rounds: 3 }),
    C("Seu ataque se torna um crítico automaticamente contra o alvo, porém a arma recebe o mesmo dano (ignorando durezas etc.).", ""),
    C("Você se embola, perdendo -4 de CA por 2 turnos e seus inimigos recebem +3 para te acertar nesse tempo.", "", { rounds: 2, lines: S("ca -4") }),
    C("Você se atrapalha e sua arma não pode ser usada para atacar por 3 turnos.", "", { rounds: 3 }),
    C("Você acerta um aliado adjacente a você; se não houver, acerta um alvo adjacente ao inimigo.", ""),
    C("Sua arma é arremessada 7 quadrados a sua escolha.", ""),
    C("Você fica desajeitado por 3 turnos.", "", { rounds: 3, conds: "Desajeitado" }),
    C("Você fica surpreso por 3 turnos.", "", { rounds: 3, conds: "Surpreso" }),
    C("Sua arma é arremessada 3 quadrados a sua escolha.", ""),
    C("Você se embola, perdendo -5 de CA por 3 turnos.", "", { rounds: 3, lines: S("ca -5") }),
    C("Você se embola, perdendo toda a destreza na CA por 3 turnos.", "", { rounds: 3 }),
    C("Sua arma bate numa parte sólida, causando 2d12 de dano na arma sem direito a redução de dureza.", ""),
    C("Seus ataques são jogados com desvantagem por 3 turnos.", "", { rounds: 3 }),
    C("Sua arma é arremessada 5 quadrados a sua escolha.", ""),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-polvora", kind: "fumble", label: "Armas de pólvora", die: 10, weapons: ["Disparadora de Pólvora", "Pistola de Pólvora", "Devastadora Férrea", "Trabuco"], rows: [
    C("A pólvora fica mal encaixada, explodindo na sua cara. Você recebe 3d10 de dano por fogo sem direito a testes.", ""),
    C("A pólvora vira pó de fumaça. Você inala e recebe -6 de fortitude por 10 turnos.", "", { rounds: 10, lines: S("fortitude -6") }),
    C("A pólvora fica mal encaixada, explodindo na sua cara. Você recebe 3d8 de dano por fogo sem direito a testes.", ""),
    C("Você quebra sua arma, tornando-a totalmente ineficaz [precisando concertá-la depois].", ""),
    C("Você se atrapalha e cai no chão por {1d4} turnos.", "", { rounds: "1d4", conds: "Caído" }),
    C("Sua arma empena, recebendo -5 nas jogadas de ataque por 5 turnos e não podendo causar brutal nem crítico nesse tempo.", "", { rounds: 5, lines: S("ataque -5") }),
    C("A pólvora fica mal encaixada, explodindo na sua cara. Você recebe 4d12 de dano por fogo sem direito a testes.", ""),
    C("Você atira no seu pé, ficando impossibilitado de correr por 7 turnos.", "", { rounds: 7 }),
    C("Você atinge um alvo aleatório no lugar do seu alvo principal (role para saber quem vai acertar em cheio — esse ataque acertará automático).", ""),
    C("Sua arma cai a 1,5 m de você.", "")
  ] },
  { id: "e-natural-cortante", kind: "fumble", label: "Arma natural: cortante", die: 6, rows: [
    C("Você se corta de maneira bruta, role o dano do ataque com um adicional de +1d10 em si mesmo.", ""),
    C("Você se corta de maneira leve, role o dano do ataque com um adicional de +1d6 em si mesmo.", ""),
    C("Você se corta levemente, role o dano do ataque com um adicional de +1d3 em si mesmo e role seus próximos 9 ataques com desvantagem.", ""),
    C("Seu ataque falha, recebendo desvantagem em seus próximos 5 turnos.", "", { rounds: 5 }),
    C("Seus músculos se rompem, você recebe -4 em reflexo por 2 turnos.", "", { rounds: 2, lines: S("reflexo -4") }),
    C("Você se corta de forma quase mortal, cause o máximo de dano do seu ataque em si mesmo.", "")
  ] },
  { id: "e-natural-concussivo", kind: "fumble", label: "Arma natural: concussão", die: 6, rows: [
    C("Você se bate, causando 2d10 + seu próprio modificador de força em si mesmo.", ""),
    C("Você se bate, role o dano do ataque com um adicional de +1d12 em si mesmo.", ""),
    C("Você fica tonto, tendo 40% de chance de perder seus próximos 5 turnos (role no início de cada turno).", "", { rounds: 5 }),
    C("Você se bate levemente, role o dano do ataque com um adicional de +1d4 em si mesmo e role seus próximos 10 ataques com desvantagem.", ""),
    C("Seus músculos travam, você perde -5 de CA por 5 turnos.", "", { rounds: 5, lines: S("ca -5") }),
    C("Você cai no chão e recebe 1d10+5 de dano.", "", { conds: "Caído" })
  ] },
  { id: "e-natural-perfurante", kind: "fumble", label: "Arma natural: perfurante", die: 6, rows: [
    C("Você perfura pontos vitais importantes, cause o máximo de dano do seu ataque em si mesmo com um adicional de +3d12.", ""),
    C("Você se perfura de maneira bruta, role o dano do ataque com um adicional de +1d8 em si mesmo.", ""),
    C("Você se perfura levemente, role o dano do ataque com um adicional de +1d4 em si mesmo.", ""),
    C("Seus músculos se rompem, você recebe -5 em reflexo por 2 turnos.", "", { rounds: 2, lines: S("reflexo -5") }),
    C("Você perfura seu rosto, seus próximos 19 ataques recebem -9 de acerto.", ""),
    C("Pule seu próximo turno, você trava totalmente com perfurações sérias em si mesmo.", "")
  ] }
];
