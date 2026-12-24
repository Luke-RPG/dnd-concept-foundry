import assert from "node:assert/strict";
import { test } from "node:test";
import { makeCheck, resolveCheck, checkFormula } from "../.local-tests/compiled/engine/checks.js";
import { demoData } from "./fixtures/actor.mjs";
const options = (dc = null, mode = "normal", situational = 0) => ({ dc, mode, situational });
test("testes de atributo e iniciativa usam modificadores efetivos e ajuste informado", () => {
  const data = demoData(); data.identity.size = "large";
  const ability = makeCheck(data, { kind: "ability", ability: "str" }, options(20, "normal", 2));
  assert.equal(ability.base, 5);
  assert.equal(resolveCheck(ability, [13]).total, 20);
  assert.equal(resolveCheck(ability, [13]).outcome, "success");
  assert.equal(makeCheck(data, { kind: "initiative" }, options()).base, 1);
});
test("perícia soma graduações, atributo escolhido e ajustes sem decidir treinamento/Inepto", () => {
  const data = demoData(); data.skills = [{ id: "s1", name: "Perícia demo", ability: "dex", ranks: 3, base: 1, notes: "demo" }];
  const check = makeCheck(data, { kind: "skill", skillId: "s1" }, options(20, "normal", 2));
  assert.equal(check.base, 6);
  assert.equal(resolveCheck(check, [12]).outcome, "success");
  assert.equal(makeCheck(data, { kind: "skill", skillId: "s1", ability: "cha" }, options()).base, 3);
  assert.equal(check.manualSkill, true);
});
test("sem CD há somente resultado, inclusive em resistência com 1/20 natural", () => {
  for (const die of [1, 20]) {
    const result = resolveCheck(makeCheck(demoData(), { kind: "save", save: "fortitude" }, options()), [die]);
    assert.equal(result.outcome, null); assert.equal(result.automatic, false);
  }
});
test("resistências aplicam naturais do dado mantido, sem influência do descartado", () => {
  const data = demoData();
  let result = resolveCheck(makeCheck(data, { kind: "save", save: "fortitude" }, options(100, "advantage")), [1, 20]);
  assert.equal(result.outcome, "success"); assert.equal(result.automatic, true); assert.equal(result.kept, 20);
  result = resolveCheck(makeCheck(data, { kind: "save", save: "fortitude" }, options(-100, "disadvantage")), [20, 1]);
  assert.equal(result.outcome, "failure"); assert.equal(result.automatic, true); assert.equal(result.kept, 1);
});
test("atributos, perícias, iniciativa e d20 não recebem sucesso/falha naturais automáticos", () => {
  const data = demoData(); data.skills = [{ id: "s1", name: "demo", ability: "str", ranks: 0, base: 0, notes: "" }];
  for (const descriptor of [{ kind: "d20" }, { kind: "ability", ability: "str" }, { kind: "skill", skillId: "s1" }, { kind: "initiative" }]) {
    assert.equal(resolveCheck(makeCheck(data, descriptor, options(100)), [20]).outcome, "failure");
    assert.equal(resolveCheck(makeCheck(data, descriptor, options(-100)), [1]).outcome, "success");
    assert.equal(resolveCheck(makeCheck(data, descriptor, options(-100)), [1]).automatic, false);
  }
});
test("fórmulas são fixas e dados, bônus, CD e modos inválidos são rejeitados", () => {
  assert.equal(checkFormula("advantage"), "2d20kh1 + @base + @situational");
  assert.equal(checkFormula("disadvantage"), "2d20kl1 + @base + @situational");
  assert.throws(() => checkFormula("1d100"));
  const check = makeCheck(demoData(), { kind: "d20" }, options());
  for (const dice of [[0], [21], [1.5], [1, 2], []]) assert.throws(() => resolveCheck(check, dice));
  for (const opt of [options(NaN), options(null, "normal", Infinity), options(null, "@x"), options(1.5)]) assert.throws(() => makeCheck(demoData(), { kind: "d20" }, opt));
  assert.throws(() => makeCheck(demoData(), { kind: "ability", ability: "constructor" }, options()));
  assert.throws(() => makeCheck(demoData(), { kind: "save", save: "constructor" }, options()));
});
test("rolagem não altera o snapshot do Actor e recusa bases ausentes", () => {
  const data = demoData(); const before = JSON.stringify(data);
  resolveCheck(makeCheck(data, { kind: "ability", ability: "dex" }, options()), [10]);
  assert.equal(JSON.stringify(data), before);
  data.abilities.dex.base = null;
  assert.throws(() => makeCheck(data, { kind: "ability", ability: "dex" }, options()), /ErrorPendingRoll/);
});
