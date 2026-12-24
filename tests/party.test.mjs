import test from "node:test"; import assert from "node:assert/strict";
import { bestHolders, supplyKind, hoursPerUnit, supplyTotals, parsePrereq, benefitStatus, benefitPicks, durationText } from "../.local-tests/compiled/engine/party/party.js";
import { BENEFIT_FX_NAMES, benefitFxDefs, benefitFxLines, desiredBenefitFx, syncTeamFx } from "../.local-tests/compiled/engine/party/benefit-effects.js";
import { parseEffects } from "../.local-tests/compiled/engine/effects/item-effects.js";
test("melhor da perícia: empate mostra todos", () => {
  const r = bestHolders([{ id: "1", name: "A", values: { x: 5, y: 2 } }, { id: "2", name: "B", values: { x: 5, y: 7 } }, { id: "3", name: "C", values: { x: 1, y: null } }], ["x", "y", "z"]);
  assert.deepEqual(r[0].names, ["A", "B"]); assert.equal(r[0].value, 5); assert.deepEqual(r[1].names, ["B"]); assert.equal(r[2].value, null); assert.deepEqual(r[2].names, []);
});
test("suprimentos", () => {
  assert.equal(supplyKind("Ração de Viagem"), "food"); assert.equal(supplyKind("Cantil"), "water"); assert.equal(supplyKind("Espada"), null);
  assert.equal(hoursPerUnit("dura por 12 horas"), 12); assert.equal(hoursPerUnit("por 2 dias"), 48); assert.equal(hoursPerUnit("sem número"), null);
  const t = supplyTotals([{ owner: "A", ownerId: "a", itemId: "i", name: "Ração", quantity: 4, description: "alimenta por 12 horas" }, { owner: "B", ownerId: "b", itemId: "j", name: "Cantil", quantity: 2, description: "" }], 2);
  assert.equal(t[0].personHours, 16, "ração = 4 h por unidade"); assert.equal(t[0].groupHours, 8); assert.equal(t[1].personHours, 18, "cantil = 9 h por unidade"); assert.equal(t[1].groupHours, 9); assert.equal(t[1].units, 2);
  assert.equal(durationText(50), "2 d 2 h");
});
test("pré-requisitos e benefício", () => {
  const rest = parsePrereq("1 graduação em atletismo"), q = parsePrereq("7 graduações em atletismo.");
  const A = { name: "A", ranks: { atletismo: 7 } }, B = { name: "B", ranks: { atletismo: 1 } };
  const ok = benefitStatus(q, rest, [A, B]); assert.equal(ok.available, true); assert.deepEqual(ok.leaders, ["A"]); assert.equal(ok.manual, null);
  const bad = benefitStatus(q, rest, [A, { name: "B", ranks: { atletismo: 0 } }]); assert.equal(bad.available, false); assert.deepEqual(bad.missing, ["B"]);
  assert.equal(benefitStatus(q, rest, [B, { name: "C", ranks: { atletismo: 2 } }]).available, false, "ninguém com 7 graduações");
  assert.equal(benefitPicks(2), 0); assert.equal(benefitPicks(5), 2); assert.equal(benefitPicks(20), 9);
});
const M = (name, o = {}) => ({ name, ranks: { zz: 0 }, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, identity: ["Humano", "Guerreiro"], size: "medium", owned: [], alignment: "Neutro", ...o });
const st = (l, r, ms) => benefitStatus(parsePrereq(l), parsePrereq(r), ms);
test("«ou» e «e» dos pré-requisitos reais do livro", () => {
  // «blefar ou intimidar» herda o número; só quem tem uma das duas serve
  assert.equal(st("8 graduações em blefar ou intimidar.", "1 graduação em blefar ou intimidar.", [M("A", { ranks: { intimidar: 8 } }), M("B", { ranks: { blefar: 1 } })]).available, true);
  assert.equal(st("8 graduações em blefar ou intimidar.", "1 graduação em blefar ou intimidar.", [M("A", { ranks: { blefar: 0, intimidar: 3 } }), M("B", { ranks: { blefar: 1 } })]).available, false);
  // «e»: precisa das duas
  assert.equal(st("7 graduações em acrobacia ou arte da fuga.", "1 graduação em acrobacia e 1 graduação em arte da fuga.", [M("A", { ranks: { acrobacia: 7, artedafuga: 1 } }), M("B", { ranks: { acrobacia: 1, artedafuga: 0 } })]).available, false);
  assert.equal(st("7 graduações em acrobacia ou arte da fuga.", "1 graduação em acrobacia e 1 graduação em arte da fuga.", [M("A", { ranks: { acrobacia: 7, artedafuga: 1 } }), M("B", { ranks: { acrobacia: 1, artedafuga: 1 } })]).available, true);
});
test("atributo, raça, classe e talento são conferidos; o que não dá fica «talvez»", () => {
  const dex = (v) => M("A", { abilities: { dex: v } });
  assert.equal(st("destreza 16 ou mais.", "12 ou mais de destreza.", [dex(16), M("B", { abilities: { dex: 12 } })]).available, true);
  assert.equal(st("destreza 16 ou mais.", "12 ou mais de destreza.", [dex(16), M("B", { abilities: { dex: 11 } })]).available, false);
  assert.equal(st("destreza 16 ou mais.", "12 ou mais de destreza.", [dex(15), M("B", { abilities: { dex: 14 } })]).available, false);
  assert.equal(st("7 graduações em percepção ou ser elfo.", "1 graduação em percepção.", [M("A", { identity: ["Elfo", "Mago"] }), M("B", { ranks: { percepcao: 1 } })]).available, true, "o líder elfo não precisa da graduação do restante");
  assert.equal(st("7 graduações em percepção ou ser elfo.", "1 graduação em percepção.", [M("A", { identity: ["Elfo", "Mago"] }), M("B", { ranks: { percepcao: 0 } })]).available, false, "B sem percepção");
  assert.equal(st("7 graduações em percepção ou ser elfo.", "-", [M("A", { identity: ["Elfo (alto)"] })]).available, true);
  assert.equal(st("7 graduações em percepção ou ser elfo.", "-", [M("A", { identity: ["Humano"], ranks: { percepcao: 3 } })]).available, false);
  assert.equal(st("ser ladino.", "3 graduações em investigação.", [M("A", { identity: ["Ladino"] }), M("B", { ranks: { investigacao: 3 } })]).available, true);
  assert.equal(st("6 graduações em sentir motivação ou ter o talento “esquiva”", "-", [M("A", { owned: ["Esquiva"] })]).available, true);
  assert.equal(st("6 graduações em sentir motivação ou ter o talento “esquiva”", "-", [M("A")]).available, false);
  const small = st("8 graduações em furtividade ou ser de categoria de tamanho pequeno.", "1 graduação em furtividade.", [M("A", { size: "small" }), M("B", { ranks: { furtividade: 1 } })]); assert.equal(small.available, true);
  assert.equal(st("-", "1 graduação em cinco conhecimentos diferentes.", [M("A", { ranks: { conhecimentoarcano: 1, conhecimentohistoria: 1, conhecimentoplanos: 1, conhecimentonatureza: 1 } })]).available, false);
  assert.equal(st("-", "1 graduação em cinco conhecimentos diferentes.", [M("A", { ranks: { conhecimentoarcano: 1, conhecimentohistoria: 1, conhecimentoplanos: 1, conhecimentonatureza: 1, conhecimentoreligiao: 1 } })]).available, true);
  assert.equal(st("8 graduações em qualquer conhecimento ou inteligência 19.", "-", [M("A", { ranks: { conhecimentoarcano: 7 } })]).available, false);
  assert.equal(st("8 graduações em qualquer conhecimento ou inteligência 19.", "-", [M("A", { abilities: { int: 19 } })]).available, true);
  // não dá para conferir (escudo): fica disponível, mas marcado para o Mestre conferir
  const maybe = st("7 graduações em concentração ou poder usar escudo pesado ou de corpo.", "1 graduação em concentração.", [M("A", { ranks: { concentracao: 1 } })]); assert.equal(maybe.available, true); assert.ok(maybe.manual);
  // tendência «/leal» entre os membros
  assert.equal(st("-", "1 graduação em diplomacia e um dos membros ter pelo menos uma das tendências “/leal”.", [M("A", { ranks: { diplomacia: 1 }, alignment: "Neutro" })]).available, false);
  assert.equal(st("-", "1 graduação em diplomacia e um dos membros ter pelo menos uma das tendências “/leal”.", [M("A", { ranks: { diplomacia: 1 }, alignment: "Leal e Bom" })]).available, true);
});
test("benefícios: efeitos do livro entram válidos na linguagem de efeitos e a sincronização é idempotente", () => {
  assert.ok(BENEFIT_FX_NAMES.length >= 20);
  for (const n of BENEFIT_FX_NAMES) {
    for (const def of benefitFxDefs(n)) { const r = parseEffects(def.line.replace("{N}", "3")); assert.deepEqual(r.errors, [], n + ": " + def.line); assert.ok(r.effects.length >= 1, n); }
    const r = parseEffects(benefitFxLines(n)); assert.deepEqual(r.errors, [], n);
  }
  const body = [{ id: "x1", name: "Posicionamento Rápido", body: " Todos recebem +2. " }, { id: "x2", name: "Troca de Olhares", body: "texto" }];
  const off = { present: { grupo: false, lider: false, aliado: false }, companions: 3 }, on = { present: { grupo: true, lider: true, aliado: true }, companions: 3 };
  const want = desiredBenefitFx(body, off);
  assert.equal(want[0].lines, "iniciativa +2 moral | todos na mesma cena que o líder", "sem o grupo na cena: fica para o jogador ligar"); assert.equal(want[1].lines, "");
  assert.equal(desiredBenefitFx(body, on)[0].lines, "iniciativa +2 moral", "grupo inteiro na cena: vale sozinho");
  const first = syncTeamFx([{ id: "m1", spell: "Bênção", lines: "ataque +1", endsAt: 5, casterName: "c" }], want, "Equipe");
  assert.equal(first.length, 3); assert.equal(first[0].id, "m1");
  assert.equal(syncTeamFx(first, want, "Equipe"), null, "já está certo");
  assert.ok(syncTeamFx(first, desiredBenefitFx(body, on), "Equipe"), "mudou a presença: regrava");
  const removed = syncTeamFx(first, want.slice(0, 1), "Equipe"); assert.equal(removed.length, 2);
});
test("benefícios: quem recebe cada linha (líder, companheiros), presença do líder e Carga Acumulada", () => {
  const art = [{ id: "a", name: "Artistas Unidos", body: "" }], tm = [{ id: "t", name: "Treinamento Médico", body: "" }], on = { present: { grupo: true, lider: true, aliado: true }, companions: 3 };
  assert.equal(desiredBenefitFx(art.map(x => ({ ...x, isLeader: true })), on)[0].lines, "pericia:atuacao +5 moral", "líder + grupo na cena: automático");
  assert.equal(desiredBenefitFx(art.map(x => ({ ...x, isLeader: false })), on)[0].lines, "", "o +5 é só do líder");
  assert.equal(desiredBenefitFx(tm.map(x => ({ ...x, isLeader: false, leaderHere: true })), on)[0].lines, "pericia:medicina +2 moral", "companheiro com o líder na cena");
  assert.equal(desiredBenefitFx(tm.map(x => ({ ...x, isLeader: false, leaderHere: false })), on)[0].lines, "pericia:medicina +2 moral | na presença do líder", "líder fora da cena: manual");
  assert.equal(desiredBenefitFx(tm.map(x => ({ ...x, isLeader: true })), on)[0].lines, "pericia:medicina vantagem | teste de medicina em um membro do grupo");
  const carga = desiredBenefitFx([{ id: "c", name: "Carga Acumulada", body: "" }], { present: on.present, companions: 9 })[0].lines;
  assert.match(carga, /^ataque \+5 competencia/, "máximo +5");
  assert.match(desiredBenefitFx([{ id: "c", name: "Carga Acumulada", body: "" }], { present: on.present, companions: 2 })[0].lines, /^ataque \+2 competencia/);
  assert.equal(benefitFxDefs("Reposicionar Formação").length, 0, "só lembrete: troca de quadrado não é número");
});
