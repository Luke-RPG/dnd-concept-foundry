// Gera content/patches/magias-dano-multi-0.87.13.json: dano de magias com vários componentes, conferido nos livros de magia.
const fs = require("fs");
const CAT = { acido: "elemental", eletrico: "elemental", fogo: "elemental", frio: "elemental", sonico: "elemental", concussivo: "physical", cortante: "physical", perfurante: "physical" };
const dm = (count, sides, type, o = {}) => ({ count, sides, perLevel: o.pl ?? 0, fromLevel: o.fl ?? 0, cap: o.cap ?? 0, flat: o.flat ?? 0, type, category: CAT[type] ?? "other", flatPerLevel: o.fpl ?? 0, flatCap: o.fcap ?? 0, flatAttr: "", requireTag: o.tag ?? "" });
const none = dm(0, 6, "");
const esp = (c, s, t) => dm(c, s, t, { tag: "especialista" });
const S = {
  "Arco Voltaico": { save: "reflex", eff: "half", d: dm(6, 6, "eletrico", { fpl: 1, fcap: 13 }), note: "O raio salta para a primeira criatura grande ou menor a 3 m do alvo: 3d6+1 por nível (máx. +13) elétrico (especialista 4d6), com teste de Reflexo próprio." },
  "Atrair Relâmpago": { save: "fortitude", eff: "half", d: dm(4, 6, "eletrico", { flat: 4 }), keep: true, note: "Quem falhar no teste de Fortitude fica paralisado por 1 rodada." },
  "Cone de Lâminas": { save: "reflex", eff: "half", d: dm(1, 6, "cortante", { flat: 3 }), x: [dm(1, 4, "perfurante", { flat: 2 })], note: "Queimando um espaço de magia: 3 jogadas de d20; 18 a 20 em qualquer uma permite a tabela de crítico (cortante ou perfurante) contra todos na área." },
  "Corrente de Gelo": { atk: "none", save: "fortitude", eff: "half", d: dm(6, 4, "frio", { fpl: 1, fcap: 15 }), note: "A corrente salta até 5 criaturas (sem repetir), a 4,5 m uma da outra, com 3d4+1 por nível (máx. +11) no 2º alvo; quem falhar perde 3 m de deslocamento até o fim do próximo turno." },
  "Corrente de Relâmpagos": { atk: "none", save: "reflex", eff: "half", d: dm(5, 8, "eletrico", { fpl: 1, fcap: 20 }), note: "Os saltos seguintes (4d8, depois 3d8, 2d8 e 1d8, sempre +1 por nível, máx. +20) são resolvidos à mão." },
  "Desfabricar": { save: "will", eff: "negates", d: dm(4, 6, "concussivo"), x: [dm(2, 4, "energia")], note: "Só afeta constructos; a chance de perder a ação de movimento (20% +40% se o dano total for 16 ou mais; especialista 30% + 60%) é à mão." },
  "Espinho Mental": { save: "will", eff: "negates", d: dm(1, 12, "energia"), note: "Pela duração, cada magia que o alvo conjurar causa antes 4d4 de energia (especialista 6d4): à mão." },
  "Fogo Negro": { save: "fortitude", eff: "negates", d: dm(12, 8, "fogo", { fpl: 1, fcap: 16 }), note: "Quem falhar também perde 1d12 de Força e de Constituição por 24 h (à mão). Especialista: +2 por nível em vez de +1." },
  "Grito": { save: "fortitude", eff: "half", d: dm(5, 6, "sonico", { fpl: 1, fcap: 12 }), x: [esp(3, 6, "sonico")], note: "Quem falhar faz um segundo teste de Fortitude para não ficar surdo por 4 rodadas (à mão)." },
  "Grito da Banshee": { save: "fortitude", eff: "half", d: dm(6, 10, "sonico", { fpl: 1, fcap: 16 }), x: [esp(3, 10, "sonico")], note: "Todos fazem um segundo teste de Fortitude; quem falhar recebe -6 em Fortitude por 1 hora (à mão)." },
  "Gêiser": { save: "reflex", eff: "half", d: dm(4, 8, "concussivo", { fpl: 1, fcap: 13 }), x: [dm(1, 8, "fogo")], note: "Quem estiver a 1,5 m do quadrado sofre 1d6 de fogo (Reflexo); o alvo faz teste de Força para não ser arremessado 9 m (12 m com especialista); criaturas grandes ou maiores são imunes: à mão." },
  "Meteoritos Momentâneos": { atk: "rangedTouch", save: "reflex", eff: "half", d: dm(4, 6, "concussivo", { flat: 4 }), x: [dm(1, 4, "fogo")], note: "São 3 meteoritos: os arremessos seguintes (ação rápida, alcance 18 m) repetem o mesmo dano, à mão. Especialista: o dano de fogo é 1d6." },
  "Meteoro": { save: "reflex", eff: "half", d: dm(20, 10, "fogo", { flat: 20 }), x: [dm(12, 6, "concussivo", { flat: 12 }), dm(8, 4, "perfurante", { flat: 8 })], spDc: 6, note: "Criaturas com Constituição 20 ou menos ficam atordoadas por 6 rodadas sem teste (à mão)." },
  "Mordida Congelante": { save: "fortitude", eff: "negates", d: dm(2, 4, "frio", { flat: 2 }), note: "Enquanto durar: 1d4 de frio no início de cada turno, perde metade da Destreza na CA, -2 na CA, sem deslocamento e sem ação padrão (à mão). Especialista: 2d6+2 inicial e alcance 12 m." },
  "Pedra Mágica": { atk: "rangedTouch", save: "none", eff: "negates", d: dm(1, 4, "energia", { flat: 1 }), x: [dm(1, 6, "concussivo", { flat: 1 })] },
  "Pedra Mágica Maior": { atk: "rangedTouch", save: "none", eff: "negates", d: dm(4, 4, "energia", { flat: 4 }), x: [dm(2, 6, "concussivo", { flat: 2 })] },
  "Pox": { save: "fortitude", eff: "negates", d: none, x: [esp(1, 10, "necrotico")], note: "Quem falhar perde 1d8+3 de Constituição permanentemente (à mão); mortos-vivos não são afetados." },
  "Raio Polar": { save: "fortitude", eff: "half", d: dm(1, 6, "frio", { pl: 1, fl: 1, cap: 20 }) },
  "Raio da Bruxa": { atk: "rangedTouch", save: "fortitude", eff: "negates", d: dm(1, 12, "necrotico"), note: "Se o alvo sofreu dano necrótico na última rodada, +4d4 necrótico (especialista 6d4): à mão." },
  "Raiz Esmagadora": { save: "reflex", eff: "half", d: dm(3, 8, "concussivo", { flat: 8 }), note: "Se o alvo principal falhar, criaturas médias ou menores a 1,5 m dele sofrem 1d8 cortante sem teste (à mão)." },
  "Rajada de Espinhos": { save: "reflex", eff: "half", d: dm(3, 8, "cortante", { flat: 3 }), x: [dm(3, 8, "perfurante", { fpl: 1, fcap: 15 })] },
  "Relâmpago": { save: "reflex", eff: "half", d: dm(1, 6, "eletrico", { pl: 1, fl: 1, cap: 10 }), keep: true, note: "Especialista: 2d4 por nível (em vez de 1d6), à mão." },
  "Retalhar": { save: "reflex", eff: "half", d: dm(8, 8, "cortante", { fpl: 1, fcap: 16 }), x: [esp(4, 8, "cortante")] },
  "Retorcer a Mente": { save: "will", eff: "negates", d: dm(3, 4, "energia"), note: "Pela duração, cada teste de Vontade do alvo causa antes 4d4 de energia: à mão." },
  "Rochas Colidentes": { atk: "rangedTouch", save: "reflex", eff: "half", d: dm(20, 6, "concussivo", { flat: 20 }), x: [dm(6, 8, "concussivo", { flat: 6 })], note: "Criatura grande ou menor fica atordoada por 1d4 rodadas sem teste (à mão). O livro não dá tipo ao primeiro dano; usado o padrão concussivo." },
  "Ruptura na Pele": { save: "fortitude", eff: "negates", d: dm(2, 6, "cortante", { flat: 6 }), note: "Não afeta mortos-vivos. Por 6 rodadas, se o alvo se mover, recebe 1d12 cortante a cada 1,5 m (à mão)." },
  "Sopro Congelante": { save: "fortitude", eff: "half", d: dm(6, 6, "frio", { fpl: 1, fcap: 14 }), x: [esp(2, 6, "frio")], note: "Quem falhar fica Congelado por 1 rodada (imóvel, sem ações, ataques acertam, -6 em Fortitude, falha em Reflexo, dureza 10): à mão." },
  "Sopro de Vapor Ácido": { save: "fortitude", eff: "half", d: dm(1, 6, "fogo", { flat: 2 }), x: [dm(1, 8, "acido", { flat: 2 })], note: "Quem falhar fica cego até o fim dos seus próximos turnos (à mão)." },
  "Rajada de Baal": { save: "fortitude", eff: "negates", d: dm(1, 4, "necrotico"), x: [dm(1, 4, "acido"), dm(1, 4, "energia"), dm(1, 6, "fogo")] },
  "Rajada de Perfuratriz": { save: "fortitude", eff: "negates", d: dm(4, 4, "perfurante") },
  "Rajada dos 100 Cortes": { save: "reflex", eff: "negates", d: dm(5, 4, "cortante") },
};
fs.writeFileSync("content/patches/magias-dano-multi-0.87.13.json", JSON.stringify(S, null, 1));
const q = s => JSON.stringify(s);
const lines = Object.entries(S).filter(([, v]) => v.note).map(([n, v]) => `  ${q(n)}: M(${q(v.note)}),`);
fs.writeFileSync(process.argv[2] || "regras-manuais.txt", lines.join("\n") + "\n");
console.log(Object.keys(S).length, "magias;", lines.length, "notas");
