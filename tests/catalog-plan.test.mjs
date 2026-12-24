import assert from "node:assert/strict";
import { test } from "node:test";
import { pastasMaesPrimeiro, emLotes, soOsQueFaltam } from "../.local-tests/compiled/engine/content/catalog-plan.js";

test("CAT-01 pastas: a mãe vem sempre antes das filhas, em qualquer ordem de entrada", () => {
  const ordem = pastasMaesPrimeiro([{ _id: "c", folder: "b" }, { _id: "b", folder: "a" }, { _id: "a", folder: null }, { _id: "d", folder: "a" }]).map(p => p._id);
  assert.ok(ordem.indexOf("a") < ordem.indexOf("b") && ordem.indexOf("b") < ordem.indexOf("c") && ordem.indexOf("a") < ordem.indexOf("d"));
  assert.equal(ordem.length, 4);
});
test("CAT-02 pastas: mãe inexistente vira raiz e ciclo não trava", () => {
  assert.deepEqual(pastasMaesPrimeiro([{ _id: "x", folder: "fantasma" }]).map(p => p._id), ["x"]);
  assert.equal(pastasMaesPrimeiro([{ _id: "p", folder: "q" }, { _id: "q", folder: "p" }]).length, 2);
});
test("CAT-03 lotes e itens que faltam: não repete o que o mundo já tem", () => {
  assert.deepEqual(emLotes([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(emLotes([], 3), []);
  assert.deepEqual(soOsQueFaltam([{ _id: "a" }, { _id: "b" }, { _id: "c" }], new Set(["b"])).map(d => d._id), ["a", "c"]);
});
