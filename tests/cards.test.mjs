import test from "node:test";
import assert from "node:assert/strict";
import { parseCards } from "../.local-tests/compiled/engine/items/cards.js";
test("cartas numeradas são lidas em ordem", () => {
  const r = parseCards("<p>Intro 01 – O Mago: texto um. 02 – A Sacerdotisa: texto dois. 03 – O Louco: fim.</p>");
  assert.equal(r.length, 3); assert.equal(r[1].name, "A Sacerdotisa"); assert.equal(r[2].text, "fim.");
});
