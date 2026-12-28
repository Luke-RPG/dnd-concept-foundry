import test from "node:test";
import assert from "node:assert/strict";
import { autoDefenseRows, viewOf } from "../.local-tests/compiled/foundry/combat-port.js";

const actor = (sources, extra = {}) => ({
  id: "a1", name: "ZZ", flags: {}, items: { contents: [] },
  system: { identity: { level: 4, size: "medium" }, itemDefense: sources.map(s => s.text).join("\n"), itemDefenseSources: sources,
    derived: { abilities: { str: { value: 0 }, dex: { value: 0 }, con: { value: 2, score: 14 } }, hpMax: { value: 10 }, staminaMax: { value: 0 }, bba: { value: 0 }, ac: { value: 10 }, touchAC: { value: 10 }, fortitude: { value: 0 } },
    combat: { dead: false, critImmune: false, twoWeapon: false, rdAmount: 0, rdExcept: "", rdExtra: "", immune: "", vulnerable: "", resist: "", temp: [], ...extra }, hp: { current: 5 } }
});

test("AD-01: defesas automáticas listam RD, resistência e imunidade com a origem", () => {
  const rows = autoDefenseRows(actor([
    { name: "Resistência Dracônica", text: "resistencia-dano fogo 4\nresistencia-dano frio 4" },
    { name: "Casco de Tartaruga", text: "ca +5 armadura-natural\nrd 3 concussivo" },
    { name: "Selar o Corpo", text: "imunidade-dano necrotico" }
  ]));
  assert.deepEqual(rows.map(r => `${r.kind}|${r.text}|${r.source}`), [
    "resist|fogo 4|Resistência Dracônica", "resist|frio 4|Resistência Dracônica", "rd|3/concussivo|Casco de Tartaruga", "immune|necrótico|Selar o Corpo"]);
});
test("AD-02: sem defesas automáticas a lista é vazia", () => { assert.deepEqual(autoDefenseRows(actor([])), []); });
test("AD-03: «eletricidade» digitada à mão vira «eletrico» (o id que o dano usa)", () => {
  const v = viewOf(actor([], { resist: "eletricidade:5, fogo:2", immune: "eletricidade", vulnerable: "eletricidade" }));
  assert.equal(v.combat.resist, "eletrico:5, fogo:2"); assert.equal(v.combat.immune, "eletrico"); assert.equal(v.combat.vulnerable, "eletrico");
});

import { itemAuto } from "../.local-tests/compiled/engine/items/automation.js";
const casco = (effects) => ({ name: "Casco de Tartaruga", system: { auto: '{"id":"casco-de-tartaruga","effects":"ca +5 armadura-natural"}', autoId: "casco-de-tartaruga", description: "", effects, gear: {}, upgrades: {} }, flags: {} });
test("AD-04: efeito escrito à mão que é só um pedaço da tabela viva cede à tabela (mundo antigo recebe a correção)", () => {
  assert.equal(itemAuto(casco("ca +5 armadura-natural")).effects, "ca +5 armadura-natural\nrd 3 concussivo");
});
test("AD-05: efeito à mão diferente da tabela continua mandando", () => {
  assert.equal(itemAuto(casco("ca +9 armadura-natural")).effects, "ca +9 armadura-natural");
  assert.equal(itemAuto(casco("")).effects, "ca +5 armadura-natural\nrd 3 concussivo");
});
