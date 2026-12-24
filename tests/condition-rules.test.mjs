import test from "node:test";
import assert from "node:assert/strict";
import { rollEffects, attackEffects, derivedEffects, implied, turnStartEvents, castChecks, confusedAction, CONDITION_RULES } from "../.local-tests/compiled/engine/conditions/condition-rules.js";
import { CONDITION_FX_RAW } from "../.local-tests/compiled/data/item-automation.js";

test("toda regra aponta para uma condição que existe", () => { for (const n of Object.keys(CONDITION_RULES)) assert.ok(n in CONDITION_FX_RAW, n); });
test("resistências: atordoado falha em Reflexo e tem desvantagem em Vontade", () => {
  assert.deepEqual(rollEffects(["Atordoado"], { kind: "save", save: "reflex" }).fail, ["Atordoado"]);
  assert.deepEqual(rollEffects(["Atordoado"], { kind: "save", save: "will" }).dis, ["Atordoado"]);
  assert.deepEqual(rollEffects(["Atordoado"], { kind: "save", save: "fortitude" }).dis, []);
});
test("Exausto I: desvantagem em atributo e perícia; Exausto III: em todas as resistências", () => {
  assert.equal(rollEffects(["Exausto I"], { kind: "skill", skillId: "acrobacia" }).dis.length, 1);
  assert.equal(rollEffects(["Exausto I"], { kind: "ability", ability: "int" }).dis.length, 1);
  assert.equal(rollEffects(["Exausto III"], { kind: "save", save: "will" }).dis.length, 1);
});
test("Enfraquecido: só atributos físicos; Fascinado: só Percepção", () => {
  assert.equal(rollEffects(["Enfraquecido"], { kind: "ability", ability: "str" }).dis.length, 1);
  assert.equal(rollEffects(["Enfraquecido"], { kind: "ability", ability: "wis" }).dis.length, 0);
  assert.equal(rollEffects(["Fascinado"], { kind: "skill", skillId: "percepcao" }).dis.length, 1);
  assert.equal(rollEffects(["Fascinado"], { kind: "skill", skillId: "acrobacia" }).dis.length, 0);
});
test("Medo II/IV: penalidade em testes de atributo", () => {
  assert.deepEqual(rollEffects(["Medo II (Abalado)"], { kind: "ability", ability: "str" }).mods, [{ label: "Medo II (Abalado)", value: -2 }]);
  assert.equal(rollEffects(["Medo IV (Amedrontado)"], { kind: "ability", ability: "str" }).mods[0].value, -3);
});
test("ataques: Caído dá vantagem e +4 só a corpo a corpo; Cego dá vantagem, +6 e desvantagem ao próprio ataque", () => {
  const melee = attackEffects([], ["Caído"], true), ranged = attackEffects([], ["Caído"], false);
  assert.equal(melee.adv.length, 1); assert.equal(melee.defenseDelta, -4); assert.equal(ranged.adv.length, 0); assert.equal(ranged.defenseDelta, 0);
  const blind = attackEffects(["Cego"], ["Cego"], false); assert.equal(blind.dis.length, 1); assert.equal(blind.adv.length, 1); assert.equal(blind.defenseDelta, -6);
  assert.equal(attackEffects([], ["Indefeso/Inconsciente"], true).autoHit, true);
  assert.equal(attackEffects([], ["Surdo"], true).defenseDelta, -1);
});
test("derivados: Exausto IV pela metade, V zera o deslocamento, Trauma soma dano e Zonzo por Constituição", () => {
  assert.equal(derivedEffects(["Exausto IV"]).hpMaxMult, 0.5);
  assert.equal(derivedEffects(["Exausto II"]).speedMult, 0.5);
  assert.equal(derivedEffects(["Exausto II", "Exausto V"]).speedMult, 0);
  const t = derivedEffects(["Trauma I", "Trauma II"], { con: 12 }); assert.equal(t.dmgTaken, 10); assert.equal(t.noFull.length, 1); assert.equal(t.speedAdd, -1.5); assert.deepEqual(t.weaponDice, ["1d8"]); assert.equal(t.castFailPct, 30);
  assert.equal(derivedEffects(["Trauma I"], { con: 14 }).noFull.length, 0);
  assert.equal(derivedEffects(["Agarrado"]).loseDex.length, 1);
});
test("níveis: Exausto VI liga I a V e Sangrando/Enjoado; Trauma III liga II e I", () => {
  assert.deepEqual(new Set(implied("Exausto VI")), new Set(["Exausto V", "Exausto IV", "Exausto III", "Exausto II", "Exausto I", "Enjoado", "Sangrando"]));
  assert.deepEqual(implied("Trauma III"), ["Trauma II", "Trauma I"]);
});
test("início do turno e conjuração", () => {
  assert.deepEqual(turnStartEvents(["Sangrando", "Atordoado", "Medo IV (Amedrontado)", "Paralisado"]).map(e => e.kind), ["bleed", "stun", "skip-chance", "skip-always"]);
  assert.deepEqual(castChecks(["Estupefato", "Desajeitado"]).map(c => [c.condition, c.dc, c.circle]), [["Estupefato", 14, true], ["Desajeitado", 14, false]]);
  assert.equal(confusedAction(1), "forward"); assert.equal(confusedAction(50), "idle"); assert.equal(confusedAction(75), "prone"); assert.equal(confusedAction(100), "drop");
});
test("carga (p.375): média = metade do deslocamento, perde Destreza na CA; pesada = 3 m, sem correr", () => {
  const m = derivedEffects(["Carga Média"]); assert.equal(m.speedMult, 0.5); assert.deepEqual(m.loseDex, ["Carga Média"]); assert.deepEqual(m.noFull, ["Carga Média"]); assert.equal(m.noRun, false);
  const h = derivedEffects(["Carga Pesada"]); assert.equal(h.speedCap, 3); assert.equal(h.noRun, true); assert.deepEqual(h.noFull, ["Carga Pesada"]);
  assert.equal(derivedEffects([]).speedCap, Infinity);
});
