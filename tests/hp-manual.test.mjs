import assert from "node:assert/strict";
import { test } from "node:test";
import { passiveBatch, emptyPassive } from "../.local-tests/compiled/engine/modifiers/from-items.js";
import { deriveActorWithModifiers as derive } from "../.local-tests/compiled/engine/modifiers/integration.js";
import { deriveActor } from "../.local-tests/compiled/engine/stats.js";
import { coreData } from "./fixtures/core.mjs";

const vit = () => { const p = emptyPassive(); p.active = "on"; p.p1 = { stat: "hpMax", bonusType: "luck", value: 3 }; return { id: "t1", name: "Vitalidade", category: "feat", passive: p }; };

test("HP-01: PV máximo editado à mão soma com bônus de talento/item (antes zerava o cálculo)", () => {
  const d = coreData(); d.direct.hpOther = 11; d.direct.hpOtherSource = "Ajuste manual do PV máximo";
  const base = deriveActor(d).hpMax.value;
  const b = passiveBatch("actor1", [vit()]);
  const r = derive(d, { subjectId: "actor1", entries: b.entries });
  assert.equal(r.hpMax.value, base + 3);
  assert.ok(!(r.hpMax.integrationIssues ?? []).length, JSON.stringify(r.hpMax.integrationIssues));
});
