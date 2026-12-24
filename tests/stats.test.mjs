import assert from "node:assert/strict";
import { test } from "node:test";
import { abilityModifier, deriveActor, standardBba, savingThrow } from "../.local-tests/compiled/engine/stats.js";
import { SIZE_RULES } from "../.local-tests/compiled/engine/rules.js";
import { hitDieContribution } from "../.local-tests/compiled/engine/hit-points.js";
import { parseDieResults } from "../.local-tests/compiled/data/form-input.js";

import { demoData } from "./fixtures/actor.mjs";
test("modificadores conferem com limites e transições da tabela original", () => {
  for (const [score, expected] of [[1, -5], [2, -4], [3, -4], [9, -1], [10, 0], [11, 0], [12, 1], [18, 4], [38, 14], [59, 24]]) {
    assert.equal(abilityModifier(score).value, expected);
  }
  assert.equal(abilityModifier(null).value, null);
  assert.equal(abilityModifier(60).value, 25);
  assert.throws(() => abilityModifier(1.5));
  assert.throws(() => abilityModifier(Infinity));
});
test("CA e toque usam componentes distintos; entradas/origens/referências preservadas", () => {
  const result = deriveActor(demoData());
  assert.equal(result.ac.value, 21);
  assert.equal(result.touchAC.value, 14);
  assert.equal(result.ac.rule.revision, "R95");
  assert.deepEqual(result.touchAC.rule.pages, [14]);
  assert(!result.touchAC.inputs.some(part => part.id === "armor"));
});
test("Estamina permite CON duas vezes quando é o maior modificador", () => {
  const data = demoData();
  data.abilities.con.base = 18;
  assert.equal(deriveActor(data).staminaMax.value, 20);
});
test("tamanho afeta CA/BBA/deslocamento com base manual sem progressão por nível", () => {
  const data = demoData();
  data.identity.size = "large";
  const result = deriveActor(data);
  assert.equal(result.ac.value, 19);
  assert.equal(result.bba.value, 4);
  assert.equal(result.speed.value, 12);
  assert.equal(result.abilities.dex.cap, 18);
  data.bases.speed = 7.5;
  assert.equal(deriveActor(data).speed.value, 7.5);
  assert.deepEqual(Object.values(SIZE_RULES).map(size => size.ac), [1, 0, -1, -3, -8, -11]);
});
test("dados ausentes/desconhecidos não geram zero fictício nem alteram estado", () => {
  const data = demoData();
  data.identity.size = "unsupported";
  data.abilities.dex.base = null;
  const before = JSON.stringify(data);
  const result = deriveActor(data);
  assert.equal(result.ac.value, null);
  assert.equal(result.bba.value, null);
  assert.equal(result.staminaMax.value, null);
  assert.equal(JSON.stringify(data), before);
  assert.equal(data.hp.current, -2);
});
test("resistências e PV aplicam as decisões aprovadas sem mudar o estado atual", () => {
  const result = deriveActor(demoData());
  assert.equal(result.fortitude.value, 6);
  assert.equal(result.hpMax.value, 16);
  assert.equal(result.initiative.value, 2);
});
test("concessões de DV usam máximo inicial, piso da metade e não lançam dados", () => {
  assert.equal(hitDieContribution(8, null, true).value, 8);
  assert.equal(hitDieContribution(8, 1, false).value, 4);
  assert.equal(hitDieContribution(8, 7, false).value, 7);
  assert.equal(hitDieContribution(8, null, false).value, null);
  assert.throws(() => hitDieContribution(8, 9, false));
  assert.throws(() => hitDieContribution(8, 1.5, false));
});

for (const [score, modifier] of [[8, -1], [9, -1], [60, 25], [65, 27], [76, 33], [160, 75]]) {
  test("modificador aprovado para atributo " + score, () => assert.equal(abilityModifier(score).value, modifier));
}
const expectedBba = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8];
for (let level = 1; level <= 20; level++) {
  test("BBA publicado do nível " + level, () => assert.equal(standardBba(level).value, expectedBba[level - 1]));
}
test("BBA não extrapola nem duplica bases manuais consolidadas", () => {
  assert.throws(() => standardBba(0)); assert.throws(() => standardBba(21));
  assert.equal(standardBba(null).value, null);
  const data = demoData(); data.identity.level = 19; data.identity.size = "large";
  data.bases.bba = 99; data.bbaMode = "auto"; data.direct.bbaSubtype = 2; data.direct.bbaOther = 1;
  assert.equal(deriveActor(data).bba.value, 13);
  data.bbaMode = "total"; assert.equal(deriveActor(data).bba.value, 99);
  data.bbaMode = "base"; assert.equal(deriveActor(data).bba.value, 104);
  assert.equal(data.bases.bba, 99);
});
test("tamanho altera atributos efetivos sem escrever nas bases", () => {
  const data = demoData(); data.identity.size = "large";
  const before = JSON.stringify(data);
  const result = deriveActor(data);
  assert.deepEqual([result.abilities.str.score, result.abilities.dex.score, result.abilities.con.score], [20, 12, 16]);
  assert.deepEqual([result.abilities.str.value, result.abilities.dex.value, result.abilities.con.value], [5, 1, 3]);
  assert.equal(JSON.stringify(data), before);
  data.abilities.str.base = 100;
  assert.equal(deriveActor(data).abilities.str.score, 104);
  assert.equal(deriveActor(data).abilities.str.aboveCap, true);
});
test("resistências escolhem maior atributo efetivo e adicionam tamanho/diretos separadamente", () => {
  const data = demoData(); data.identity.size = "large";
  data.abilities.int.base = 20; data.abilities.cha.base = 18;
  data.direct.fortitude = 1; data.direct.reflex = 2; data.direct.will = 3;
  const result = deriveActor(data);
  assert.equal(result.fortitude.value, 11); // 3 + max(5,3) + 2 + 1
  assert.equal(result.reflex.value, 6); // 1 + max(1,5) - 2 + 2
  assert.equal(result.will.value, 9); // 2 + max(1,4) + 3
  const modifiers = Object.fromEntries(Object.entries(result.abilities).map(([id, value]) => [id, value.value]));
  assert.equal(savingThrow(3, modifiers, { mode: "fixed", abilities: ["con"] }, 0, 0, "fortitude").value, 6);
  assert.throws(() => savingThrow(3, modifiers, { mode: "fixed", abilities: ["con", "str"] }, 0, 0, "fortitude"));
});
test("Estamina exclui bônus diretos de resistência e inclui BBA e atributos derivados", () => {
  const data = demoData(); data.identity.size = "large"; data.direct.fortitude = 100; data.direct.will = 100;
  const result = deriveActor(data);
  assert.equal(result.staminaMax.value, 24); // 7 + 3 + 3 + 2 + 4 + 5
  assert.equal(result.fortitude.value, 110);
});
function hpData(count, con) {
  const data = demoData(); data.identity.level = 5; data.abilities.con.base = con;
  data.hpMode = "grants";
  data.hpGrants = [{ id: "g1", source: "demo: concessão autorizada", origin: "level", level: 5, count, faces: 8,
    results: Array(count).fill(4), policy: "explicit" }];
  return data;
}
for (const [count, con, expected] of [[5, 18, 20], [10, 18, 20], [10, 20, 25]]) {
  test("CON padrão por nível: " + count + " DV e CON " + con, () => {
    const result = deriveActor(hpData(count, con));
    assert.equal(result.hpCon.value, expected);
    assert.equal(result.hpMax.value, count * 4 + expected);
    assert.equal(result.hitDice.value, count);
  });
}
test("alterar CON ou acrescentar DV preserva resultados registrados e aplicações padrão", () => {
  const data = hpData(10, 18); const rolls = JSON.stringify(data.hpGrants);
  const first = deriveActor(data); data.abilities.con.base = 20;
  assert.equal(deriveActor(data).hpMax.value - first.hpMax.value, 5);
  assert.equal(JSON.stringify(data.hpGrants), rolls);
  data.hpGrants.push({ ...data.hpGrants[0], id: "g2", count: 1, results: [6] });
  assert.equal(deriveActor(data).hpCon.value, 25);
});
test("PV trata CON negativa sem mínimo inventado e exige fonte para exceção", () => {
  const data = hpData(5, 2);
  assert.equal(deriveActor(data).hpMax.value, 0);
  data.hpGrants[0].results = Array(5).fill(1);
  assert.equal(deriveActor(data).hpMax.value, -15);
  data.direct.hpConApplications = 1;
  assert.equal(deriveActor(data).hpMax.value, null);
  data.direct.hpConSource = "demo: exceção autorizada";
  assert.equal(deriveActor(data).hpConExtra.value, -4);
});
test("CON especial de tamanho fica pendente como ressalva e não bloqueia PV padrão", () => {
  const data = hpData(10, 18); data.identity.size = "large"; // CON efetiva 20
  const result = deriveActor(data);
  assert.equal(result.hpCon.value, 25);
  assert.equal(result.hpConExtra.value, 0);
  assert.equal(result.hpMax.value, 65);
  assert.deepEqual(result.hpMax.warnings, ["sizeConPending"]);
});
test("entrada de resultados de DV aceita somente números literais e delimitadores", () => {
  assert.deepEqual(parseDieResults("1, 7; 8  4"), [1, 7, 8, 4]);
  assert.deepEqual(parseDieResults(""), []);
  for (const value of ["1d8", "@for", "1.5", "-2", "NaN", "Infinity", "1+2"]) assert.throws(() => parseDieResults(value));
});

test("AUT-3: Concentração com 10+ graduações dá +3 de estamina (e só então)", () => {
  const d = demoData(); const base = deriveActor(d).staminaMax.value;
  const row = (ranks) => ({ id: "x1", name: "Concentração", ability: "con", ranks, base: 0, notes: "", trained: false });
  assert.equal(deriveActor({ ...d, skills: [row(9)] }).staminaMax.value, base);
  assert.equal(deriveActor({ ...d, skills: [row(10)] }).staminaMax.value, base + 3);
  assert.equal(deriveActor({ ...d, skills: [row(15)] }).staminaMax.value, base + 3);
  assert.equal(deriveActor({ ...d, skills: [{ ...row(12), name: "concentracao" }] }).staminaMax.value, base + 3);
});
