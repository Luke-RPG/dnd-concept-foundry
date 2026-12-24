import test from "node:test";
import assert from "node:assert/strict";
import { dollOf, crowdedBy, slotOf, slotCapacity, DOLL_SPOTS } from "../.local-tests/compiled/engine/items/equip-doll.js";
const it = (id, bodySlot, o = {}) => ({ id, name: id, img: "", equipped: true, bodySlot, gearKind: "accessory", usesText: "", usesEmpty: false, hasUses: false, ...o });
test("boneco: 16 espaços, cada item no seu lugar, dedos e bijuterias em ordem", () => {
  assert.equal(DOLL_SPOTS.length, 16);
  const d = dollOf([it("elmo", "head"), it("anel1", "fingers"), it("anel2", "fingers"), it("anel3", "fingers"), it("b1", "trinket"), it("cota", "", { gearKind: "armor" }), it("solto", "feet", { equipped: false })]);
  assert.equal(d.filled, 5); assert.equal(d.total, 16);
  const at = k => d.slots.find(s => s.spot.key === k).item?.id ?? null;
  assert.equal(at("head"), "elmo"); assert.equal(at("fingers1"), "anel1"); assert.equal(at("fingers2"), "anel2"); assert.equal(at("trinket1"), "b1"); assert.equal(at("trinket2"), null); assert.equal(at("body"), "cota"); assert.equal(at("feet"), null);
  assert.deepEqual(d.overflow.map(x => x.id), ["anel3"], "só 2 dedos");
});
test("boneco: equipar mais um no mesmo espaço desequipa o mais antigo", () => {
  assert.equal(slotCapacity("fingers"), 2); assert.equal(slotCapacity("trinket"), 3); assert.equal(slotCapacity("head"), 1); assert.equal(slotOf({ bodySlot: "", gearKind: "armor" }), "body"); assert.equal(slotOf({ bodySlot: "", gearKind: "accessory" }), "");
  assert.deepEqual(crowdedBy({ id: "n", bodySlot: "head", gearKind: "accessory" }, [{ id: "a", bodySlot: "head", gearKind: "accessory" }]), ["a"]);
  assert.deepEqual(crowdedBy({ id: "n", bodySlot: "fingers", gearKind: "accessory" }, [{ id: "a", bodySlot: "fingers", gearKind: "accessory" }]), [], "ainda cabe");
  assert.deepEqual(crowdedBy({ id: "n", bodySlot: "fingers", gearKind: "accessory" }, [{ id: "a", bodySlot: "fingers", gearKind: "accessory" }, { id: "b", bodySlot: "fingers", gearKind: "accessory" }]), ["a"]);
  assert.deepEqual(crowdedBy({ id: "n", bodySlot: "", gearKind: "accessory" }, [{ id: "a", bodySlot: "head", gearKind: "accessory" }]), []);
});
