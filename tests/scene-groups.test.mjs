import test from "node:test";
import assert from "node:assert/strict";
import { groupByFolder } from "../.local-tests/compiled/engine/scene/folder-groups.js";
import { seasonOfMonth, clockState, tickSeconds } from "../.local-tests/compiled/engine/calendar/calendar.js";

const F = (id, name, sort = 0) => ({ id, name, sort });
const E = (name, folder, player = false) => ({ item: name, name, folder, player });

test("Party vem primeiro mesmo com sort maior e nome depois; sem pasta por último", () => {
  const g = groupByFolder([E("Orc", [F("b", "Monstros", 1)]), E("Zé", null), E("Ana", [F("p", "Party", 99)], true), E("Goblin", [F("a", "Aliados", 0)])]);
  assert.deepEqual(g.map(x => x.title), ["Party", "Aliados", "Monstros", "Sem pasta"]);
  assert.equal(g[0].party, true);
});
test("pastas seguem sort e depois nome; jogadores primeiro dentro do grupo", () => {
  const g = groupByFolder([E("Beto", [F("x", "Z", 1)]), E("Cris", [F("y", "A", 1)]), E("Dani", [F("z", "M", 0)]), E("Rei", [F("x", "Z", 1)], true), E("Abel", [F("x", "Z", 1)])]);
  assert.deepEqual(g.map(x => x.title), ["M", "A", "Z"]);
  assert.deepEqual(g[2].entries.map(e => e.name), ["Rei", "Abel", "Beto"]);
});
test("pasta aninhada mostra o caminho; Party em subpasta também conta", () => {
  const g = groupByFolder([E("A", [F("1", "Campanha", 0), F("2", "Inimigos", 0)]), E("B", [F("1", "Campanha", 0), F("3", "party", 0)], true)]);
  assert.deepEqual(g.map(x => x.title), ["Campanha / party", "Campanha / Inimigos"]);
});
test("estações dos meses", () => {
  assert.deepEqual([12, 1, 2, 3, 5, 6, 8, 9, 11].map(seasonOfMonth), [3, 3, 3, 0, 0, 1, 1, 2, 2]);
});
test("estado do relógio: combate e pausa do Foundry", () => {
  const b = { running: true, syncPause: true, foundryPaused: false, inCombat: false };
  assert.equal(clockState(b), "running");
  assert.equal(clockState({ ...b, foundryPaused: true }), "foundryPause");
  assert.equal(clockState({ ...b, foundryPaused: true, syncPause: false }), "running");
  assert.equal(clockState({ ...b, inCombat: true }), "combat");
  assert.equal(clockState({ ...b, running: false, inCombat: true }), "stopped");
});
test("ticks em tempo real: acumulam fração e limitam saltos", () => {
  assert.deepEqual(tickSeconds(1000, 0), { whole: 1, carry: 0 });
  const a = tickSeconds(600, 0); assert.equal(a.whole, 0); const b = tickSeconds(600, a.carry); assert.equal(b.whole, 1);
  assert.equal(tickSeconds(3_600_000, 0).whole, 5);
  assert.equal(tickSeconds(-5, 0).whole, 0);
});
