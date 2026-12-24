import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { emptySpell, validateSpell } from "../.local-tests/compiled/engine/spells/spell-data.js";
import { damageDiceAt } from "../.local-tests/compiled/engine/spells/cast.js";
import { ruleOf } from "../.local-tests/compiled/engine/spells/spell-rules.js";
import { normalizeTag } from "../.local-tests/compiled/engine/combat/item-rules.js";

const patch = JSON.parse(fs.readFileSync(new URL("../content/patches/magias-dano-multi-0.87.13.json", import.meta.url), "utf8"));

test("patch de dano de várias componentes: cada magia passa no validador e tem 1 a 4 extras", () => {
  for (const [name, p] of Object.entries(patch)) {
    const s = { ...emptySpell(), damage: p.d, damageExtra: p.x ?? [], save: p.save, saveEffect: p.eff };
    assert.deepEqual(validateSpell(s), [], name);
    assert.ok((p.x ?? []).length <= 4, name);
  }
});
test("dados por nível: Relâmpago 1d6/nível até 10d6; Raio Polar até 20d6", () => {
  assert.equal(damageDiceAt(patch["Relâmpago"].d, 5).count, 5);
  assert.equal(damageDiceAt(patch["Relâmpago"].d, 15).count, 10);
  assert.equal(damageDiceAt(patch["Raio Polar"].d, 20).count, 20);
});
test("fixo por nível com teto: Arco Voltaico 6d6 +1/nível (máx +13)", () => {
  assert.deepEqual(damageDiceAt(patch["Arco Voltaico"].d, 9), { count: 6, sides: 6, flat: 9 });
  assert.equal(damageDiceAt(patch["Arco Voltaico"].d, 20).flat, 13);
});
test("o que sobra à mão tem nota na regra da magia", () => {
  for (const [name, p] of Object.entries(patch)) if (p.note) assert.ok(ruleOf(normalizeTag(name))?.manual, name);
});
