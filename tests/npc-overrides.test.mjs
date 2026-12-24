import assert from "node:assert/strict";
import { test } from "node:test";
import { demoData } from "./fixtures/actor.mjs";
import { deriveActor } from "../.local-tests/compiled/engine/stats.js";
import { acPatch, touchPatch, hpPatch, savePatch, initiativePatch, bbaPatch, abilityPatch, abilityKeepPatch, levelKeepPatch, rmPatch, skillPatch, npcDefaults } from "../.local-tests/compiled/engine/npc/overrides.js";

/** aplica um patch «system.x.y» sobre uma cópia dos dados */
function apply(data, patch) {
  const copy = structuredClone(data);
  for (const [path, value] of Object.entries(patch)) {
    const parts = path.replace(/^system\./, "").split(".");
    let o = copy; for (const k of parts.slice(0, -1)) o = o[k]; o[parts.at(-1)] = value;
  }
  return copy;
}
const base = () => { const d = demoData(); d.direct.initiative = 0; return d; };

test("NPC-01 CA e CA de toque ficam exatamente no valor digitado", () => {
  const data = base(), d = deriveActor(data);
  const ac = deriveActor(apply(data, acPatch(d, data, 25)));
  assert.equal(ac.ac.value, 25); assert.equal(ac.touchAC.value, d.touchAC.value);
  const t = apply(data, touchPatch(d, data, 18)), dt = deriveActor(t);
  assert.equal(dt.touchAC.value, 18); assert.equal(dt.ac.value, d.ac.value, "a CA normal não muda");
});
test("NPC-02 PV máximos (modo manual e modo por dados) ficam no valor digitado", () => {
  const data = base(), d = deriveActor(data);
  assert.equal(deriveActor(apply(data, hpPatch(d, data, 75))).hpMax.value, 75);
  const g = base(); g.hpMode = "grants"; g.hpGrants = [{ id: "g1", source: "n1", origin: "level", level: 1, count: 1, faces: 8, results: [8], policy: "explicit" }];
  const dg = deriveActor(g), patch = hpPatch(dg, g, 60), after = apply(g, patch);
  assert.equal(deriveActor(after).hpMax.value, 60); assert.ok(after.direct.hpOtherSource.length > 0, "a fonte do ajuste é preenchida");
});
test("NPC-03 resistências, iniciativa e BBA", () => {
  const data = base(), d = deriveActor(data);
  for (const id of ["fortitude", "reflex", "will"]) assert.equal(deriveActor(apply(data, savePatch(d, data, id, 14)))[id].value, 14);
  assert.equal(deriveActor(apply(data, initiativePatch(d, data, 9))).initiative.value, 9);
  assert.equal(deriveActor(apply(data, bbaPatch(d, data, 11))).bba.value, 11);
  const total = base(); total.bbaMode = "total"; const dTotal = deriveActor(total);
  assert.equal(deriveActor(apply(total, bbaPatch(dTotal, total, 7))).bba.value, 7);
});
test("NPC-04 atributo e RM", () => {
  const data = base(), d = deriveActor(data);
  assert.equal(deriveActor(apply(data, abilityPatch(d, data, "str", 22))).abilities.str.score, 22);
  assert.deepEqual(rmPatch(5, 3, 12), { "system.magicResistance": 10 });
  assert.deepEqual(rmPatch(5, 3, -4), { "system.magicResistance": 0 });
});
test("NPC-05 perícia: total digitado vira ajuste, sem mexer nas outras linhas", () => {
  const skills = [{ id: "a", name: "Furtividade", ability: "dex", ranks: 2, base: 1, notes: "", trained: true }, { id: "b", name: "Intimidação", ability: "cha", ranks: 0, base: 0, notes: "", trained: false }];
  const patch = skillPatch(skills, "a", 6, 11);
  assert.equal(patch["system.skills"][0].base, 6); assert.equal(patch["system.skills"][1].base, 0); assert.equal(skills[0].base, 1, "não altera a lista original");
  assert.deepEqual(skillPatch(skills, "zz", 1, 2), {});
});
test("NPC-06 campos vazios (NPC novo ou antigo) ainda aceitam o valor digitado", () => {
  const data = base(); data.bases.fortitude = null; data.bases.hp = null; data.bases.naturalArmor = 0;
  const d = deriveActor(data); assert.equal(d.fortitude.value, null);
  assert.equal(deriveActor(apply(data, savePatch(d, data, "fortitude", 8))).fortitude.value, 8);
  assert.equal(deriveActor(apply(data, hpPatch(d, data, 40))).hpMax.value, 40);
});
test("NPC-07 NPC novo só ganha nível 1; PV e resistências ficam vazios (dados de vida seguem funcionando)", () => {
  assert.deepEqual(npcDefaults({ identity: { level: null } }), { "system.identity.level": 1 });
  assert.deepEqual(npcDefaults({ identity: { level: 5 } }), {});
  const data = base(); data.hpMode = "grants"; data.hpGrants = []; data.bases.hp = null; data.bases.fortitude = null;
  const d = deriveActor(data), patch = hpPatch(d, data, 40);
  assert.equal(patch["system.hpMode"], "manual"); assert.equal(deriveActor(apply(data, patch)).hpMax.value, 40);
});
test("NPC-08 mudar atributo ou nível não mexe nas outras caixas (cada número é independente)", () => {
  const data = base(); data.skills = [{ id: "a", name: "Furtividade", ability: "dex", ranks: 2, base: 1, notes: "", trained: true }];
  const before = deriveActor(data);
  for (const [id, score] of [["str", 22], ["dex", 8], ["con", 20], ["wis", 18]]) {
    const patch = abilityKeepPatch(before, data, id, score), after = apply(data, patch), da = deriveActor(after);
    assert.equal(da.abilities[id].score, score);
    for (const k of ["fortitude", "reflex", "will", "initiative", "ac", "touchAC", "hpMax", "bba"]) assert.equal(da[k].value, before[k].value, id + " não deveria mudar " + k);
    if (id === "dex") assert.equal(after.skills[0].base + 2 + da.abilities.dex.value, 1 + 2 + before.abilities.dex.value, "perícia de Destreza mantém o total");
  }
  const lv = apply(data, levelKeepPatch(data, 9)), dl = deriveActor(lv);
  assert.equal(dl.hpMax.value, before.hpMax.value); assert.equal(dl.bba.value, before.bba.value); assert.equal(lv.identity.level, 9);
});
