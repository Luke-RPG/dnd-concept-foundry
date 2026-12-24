import test from "node:test";
import assert from "node:assert/strict";
import { emptySpell, validateSpell } from "../.local-tests/compiled/engine/spells/spell-data.js";
import { parseSlots, slotsAt, minCasterLevel, spellDc, casterLevelRange, damageDiceAt, saveOutcome, saveSucceeds, concentrationDc, maintainConcentrationDc, beatsSpellResistance, spellFails } from "../.local-tests/compiled/engine/spells/cast.js";
import { planSpellDamage, resolveSpellDamage, durationSeconds } from "../.local-tests/compiled/engine/spells/spell-damage.js";
import { emptyClassData, validateClassData } from "../.local-tests/compiled/engine/progression/class-table.js";
import { parseItemFile, exportItem } from "../.local-tests/compiled/engine/content/item-io.js";

const target = (over = {}) => ({ hp: { current: 40, temp: [] }, maxHp: 40, size: "medium", con: 12, staminaMax: 0, flatExtra: 0, defenses: { immune: [], vulnerable: [], rd: null, resist: [], percent: 100 }, ...over });
const fire = { count: 6, sides: 6, perLevel: 0, fromLevel: 0, cap: 0, flat: 0, type: "fogo", category: "elemental" };

test("espaços por dia: formato 4/3/2 e erros", () => {
  assert.deepEqual(parseSlots("4/3/2"), [4, 3, 2]); assert.deepEqual(parseSlots(""), []); assert.equal(parseSlots("4/x"), null); assert.equal(parseSlots("1/2/3/4/5/6/7/8/9/1/2"), null);
  const c = emptyClassData(); c.levels.l1 = { ...c.levels.l1, slots: "3/1" }; c.levels.l3 = { ...c.levels.l3, slots: "4/2/1" };
  assert.deepEqual(slotsAt(c, 3), [4, 2, 1]); assert.deepEqual(slotsAt(c, 2), []); assert.equal(minCasterLevel(c, 1), 1); assert.equal(minCasterLevel(c, 2), 3); assert.equal(minCasterLevel(c, 5), null);
  assert.equal(validateClassData({ ...c, levels: { ...c.levels, l2: { ...c.levels.l2, slots: "a/b" } } }).errors.length, 1);
});
test("CD, nível de conjurador e dados por nível", () => {
  assert.equal(spellDc(3, 4), 17); assert.equal(spellDc(3, 4, 2), 19);
  assert.deepEqual(casterLevelRange(5, 9), { min: 5, max: 9 }); assert.equal(casterLevelRange(5, 4), null); assert.equal(casterLevelRange(null, 10), null);
  const fb = { count: 0, sides: 6, perLevel: 1, fromLevel: 0, cap: 10, flat: 0, type: "fogo", category: "elemental" };
  assert.equal(damageDiceAt({ ...fb, count: 1 }, 5).count, 6); assert.equal(damageDiceAt({ ...fb, count: 1 }, 30).count, 10);
  assert.equal(damageDiceAt({ ...fb, count: 1, cap: 0 }, 12).count, 13); assert.equal(damageDiceAt({ ...fb, count: 0, flat: 3 }, 12).count, 0);
});
test("resistência: anula/metade e 1 e 20 naturais", () => {
  assert.equal(saveOutcome("reflex", "half", true), "half"); assert.equal(saveOutcome("will", "negates", true), "negated"); assert.equal(saveOutcome("will", "negates", false), "full"); assert.equal(saveOutcome("none", "half", true), "full");
  assert.equal(saveSucceeds(20, 1, 30), true); assert.equal(saveSucceeds(1, 40, 10), false); assert.equal(saveSucceeds(10, 15, 15), true); assert.equal(saveSucceeds(10, 14, 15), false);
});
test("concentração, RM e chance de falha", () => {
  assert.equal(concentrationDc("injury", 3, 11), 10 + 5 + 3); assert.equal(concentrationDc("weather", 2), 11); assert.equal(concentrationDc("violent", 2), 15); assert.equal(concentrationDc("defensive", 4), 19);
  assert.equal(maintainConcentrationDc(10), 15); assert.equal(maintainConcentrationDc(40), 20);
  assert.equal(beatsSpellResistance(10, 8, 18), true); assert.equal(beatsSpellResistance(9, 8, 18), false);
  assert.equal(spellFails(40, 40), true); assert.equal(spellFails(41, 40), false); assert.equal(spellFails(1, 0), false);
});
test("dano de magia: dados rolados, modificador uma vez, metade, crítico só nos dados", () => {
  const base = { damage: fire, casterLevel: 6, flatBonus: 4, critMultiplier: 1, half: false, target: target() };
  const plan = planSpellDamage(base); assert.equal(plan.status, "ok"); assert.deepEqual(plan.requests.find(r => r.key === "spell:weapon"), { key: "spell:weapon", count: 6, sides: 6 });
  const rolls = { "spell:weapon": [6, 6, 6, 6, 6, 6] };
  const full = resolveSpellDamage(base, rolls); assert.equal(full.status, "ok"); assert.equal(full.damage.final, 40);
  const half = resolveSpellDamage({ ...base, half: true }, rolls); assert.equal(half.damage.final, 20);
  const crit = planSpellDamage({ ...base, critMultiplier: 2 }); assert.equal(crit.requests.find(r => r.key === "spell:weapon").count, 12);
  const critRes = resolveSpellDamage({ ...base, critMultiplier: 2 }, { "spell:weapon": Array(12).fill(1) }); assert.equal(critRes.damage.final, 12 + 4);
  const imm = resolveSpellDamage({ ...base, target: target({ defenses: { immune: ["fogo"], vulnerable: [], rd: null, resist: [], percent: 100 } }) }, rolls); assert.equal(imm.damage.final, 0);
  const res = resolveSpellDamage({ ...base, target: target({ defenses: { immune: [], vulnerable: [], rd: null, resist: [{ type: "fogo", amount: 5 }], percent: 100 } }) }, rolls); assert.equal(res.damage.final, 36 + 4 - 5);
  const rd = resolveSpellDamage({ ...base, target: target({ defenses: { immune: [], vulnerable: [], rd: { amount: 10, except: null }, resist: [], percent: 100 } }) }, rolls); assert.equal(rd.damage.final, 40);   // RD não vale para dano elemental (R95 p.19)
  const temp = resolveSpellDamage(base, rolls); assert.equal(temp.damage.hpAfter, 0);
});
test("dano sem dados (só fixo) e componente inválido", () => {
  const r = resolveSpellDamage({ damage: { ...fire, count: 0, flat: 5 }, casterLevel: 1, flatBonus: 1, critMultiplier: 1, half: false, target: target() }, {}); assert.equal(r.status, "ok"); assert.equal(r.damage.final, 6);
});
test("duração em segundos", () => {
  assert.equal(durationSeconds("rounds", 3, false, 5), 18); assert.equal(durationSeconds("minutes", 1, true, 5), 300); assert.equal(durationSeconds("hours", 2, false, 5), 7200);
  assert.equal(durationSeconds("instant", 0, false, 5), null); assert.equal(durationSeconds("concentration", 1, false, 5), null); assert.equal(durationSeconds("permanent", 1, false, 5), null);
});
test("validação da magia (PT-BR) e exportação/importação", () => {
  const s = emptySpell(); assert.deepEqual(validateSpell(s), []);
  assert.ok(validateSpell({ ...s, circle: 12 })[0].includes("círculo")); assert.ok(validateSpell({ ...s, school: "xyz" })[0].includes("escola"));
  assert.ok(validateSpell({ ...s, damage: { ...s.damage, count: 2, type: "" } }).some(m => m.includes("tipo de dano")));
  assert.ok(validateSpell({ ...s, damage: { ...s.damage, count: 5, cap: 3, type: "fogo" } }).some(m => m.includes("teto")));
  assert.ok(validateSpell({ ...s, save: "none", saveEffect: "half" })[0].includes("anula"));
  const custom = { ...s, circle: 3, school: "evocation", save: "reflex", saveEffect: "half", areaShape: "burst", areaMeters: 6, damage: { ...fire, count: 1, perLevel: 1, cap: 10, flatPerLevel: 0, flatCap: 0, flatAttr: "", requireTag: "" }, specialistDc: 2, durationPerLevel: true };
  const file = exportItem("Bola de Teste", { category: "spell", spellData: custom });
  const back = parseItemFile(file); assert.deepEqual(back.errors, []); assert.deepEqual(back.items[0].system.spellData, custom);
  const bad = JSON.parse(file); bad.items[0].system.spellData.circle = 99; assert.ok(parseItemFile(JSON.stringify(bad)).errors.length > 0);
  const unknown = JSON.parse(file); unknown.items[0].system.spellData.script = "x"; assert.ok(parseItemFile(JSON.stringify(unknown)).errors.some(e => e.includes("script")));
});
import { normalizeUsed, usedToFlag, slotSummary, canSpend, spend, normalizeActive, addActive, splitExpired, removeActive } from "../.local-tests/compiled/engine/spells/state.js";
test("espaços gastos: normaliza, gasta e resume", () => {
  assert.deepEqual(normalizeUsed({ c0: 2, c1: "x", c2: -1, c3: 1.5 }).slice(0, 4), [2, 0, 0, 0]); assert.deepEqual(normalizeUsed(null), Array(10).fill(0));
  const total = [3, 2, 1], used = normalizeUsed({ c1: 2 });
  assert.equal(canSpend(total, used, 1), false); assert.equal(canSpend(total, used, 0), true); assert.equal(canSpend(total, used, 3), false); assert.equal(canSpend(total, used, -1), false);
  const after = spend(used, 0); assert.equal(after[0], 1); assert.equal(used[0], 0);
  assert.deepEqual(slotSummary(total, after).map(r => r.left), [2, 0, 1]); assert.equal(usedToFlag(after).c0, 1);
  assert.equal(slotSummary([1], [5])[0].used, 1);
});
test("magias ativas: concentração única e expiração", () => {
  const a = { id: "a", name: "A", circle: 1, casterLevel: 3, concentration: false, endsAt: 100, note: "" }, c1 = { id: "c1", name: "C1", circle: 2, casterLevel: 3, concentration: true, endsAt: null, note: "" }, c2 = { ...c1, id: "c2", name: "C2" };
  let r = addActive([a], c1); assert.equal(r.list.length, 2); assert.equal(r.replaced.length, 0);
  r = addActive(r.list, c2); assert.deepEqual(r.list.map(x => x.id), ["a", "c2"]); assert.deepEqual(r.replaced.map(x => x.id), ["c1"]);
  assert.deepEqual(splitExpired(r.list, 99).expired, []); assert.deepEqual(splitExpired(r.list, 100).expired.map(x => x.id), ["a"]); assert.deepEqual(splitExpired(r.list, 100).keep.map(x => x.id), ["c2"]);
  assert.deepEqual(removeActive(r.list, "a").map(x => x.id), ["c2"]);
  assert.deepEqual(normalizeActive([{ id: "x", name: "N", endsAt: "bad", circle: 99 }, 5, { name: "sem id" }]).map(x => [x.id, x.endsAt, x.circle]), [["x", null, 0]]);
});
import fs from "node:fs";
test("amostras da F6 passam na importação e a tabela do Mago tem espaços", () => {
  const r = parseItemFile(fs.readFileSync(new URL("../content/samples/amostras-f6.json", import.meta.url), "utf8"));
  assert.deepEqual(r.errors, []); assert.equal(r.items.length, 4);
  const mago = r.items[0].system.classData; assert.equal(mago.castAbility, "int"); assert.deepEqual(slotsAt(mago, 5), [4, 3, 2, 1]); assert.equal(minCasterLevel(mago, 3), 5);
  const bola = r.items[2].system.spellData; assert.equal(damageDiceAt(bola.damage, 9).count, 10); assert.equal(spellDc(bola.circle, 4, bola.specialistDc), 19);
});
test("dados por nível contam só acima do nível mínimo da magia (decisão de Lucas)", () => {
  const bola = { count: 6, sides: 6, perLevel: 1, fromLevel: 0, cap: 10, flat: 0, type: "fogo", category: "elemental" };
  assert.equal(damageDiceAt(bola, 5, 5).count, 6); assert.equal(damageDiceAt(bola, 6, 5).count, 7); assert.equal(damageDiceAt(bola, 7, 5).count, 8);
  assert.equal(damageDiceAt(bola, 9, 5).count, 10); assert.equal(damageDiceAt(bola, 20, 5).count, 10);
  assert.equal(damageDiceAt({ ...bola, fromLevel: 7 }, 8, 5).count, 7);   // nível de partida explícito vence o mínimo
  const mago = parseItemFile(fs.readFileSync(new URL("../content/samples/amostras-f6.json", import.meta.url), "utf8")).items[0].system.classData;
  assert.equal(minCasterLevel(mago, 3), 5);
});
import { loadLimits, loadState, grapple, carriedWeight, kgText, COIN_WEIGHT_KG } from "../.local-tests/compiled/engine/inventory/load.js";
test("carga por Força (tabela R95 p.375), moedas e Agarrar", () => {
  assert.deepEqual(loadLimits(12), { medium: 43, heavy: 65 }); assert.deepEqual(loadLimits(8), { medium: 26.5, heavy: 40 });   // ficha de exemplo: FOR 12 (8)
  assert.deepEqual(loadLimits(26), { medium: 306.5, heavy: 460 }); assert.deepEqual(loadLimits(27), { medium: 351, heavy: 513 }); assert.deepEqual(loadLimits(30), { medium: 390, heavy: 570 });   // ADR-087: Força 27+ = ×13 e ×19
  assert.equal(loadLimits(0), null); assert.equal(loadLimits(null), null);
  const l = loadLimits(12); assert.equal(loadState(42.9, l), "light"); assert.equal(loadState(43, l), "medium"); assert.equal(loadState(65, l), "heavy"); assert.equal(loadState(10, null), "unknown");
  assert.equal(grapple(4, -1), 3); assert.equal(grapple(null, 1), null);   // ficha de exemplo: BBA +4, FOR −1 → +3
  const w = carriedWeight([{ quantity: 2, weight: 1.5 }, { quantity: null, weight: 0.25 }, { quantity: 3, weight: null }], { cp: 0, sp: 291, gp: 4112, pp: 0 });
  assert.equal(w.unknownItems, 1); assert.equal(w.coinKg, 44.03); assert.equal(w.kg, 3 + 0.25 + 44.03); assert.equal(COIN_WEIGHT_KG, 0.01);
  assert.equal(kgText(47.28), "47,28"); assert.equal(kgText(2), "2");
});
import { extraAttacksAt } from "../.local-tests/compiled/engine/progression/class-table.js";
import { inventoryGroup, emptyGear } from "../.local-tests/compiled/engine/content/gear.js";
test("Ataque Extra vem só do nível (I no 5º, II no 14º, III no 20º)", () => {
  assert.deepEqual([1, 4, 5, 13, 14, 19, 20, 25, null].map(extraAttacksAt), [0, 0, 1, 1, 2, 2, 3, 3, 0]);
});
test("equipamento: grupos do inventário e campos de aprimoramento (sem automação)", () => {
  assert.equal(inventoryGroup("", true), "weapons"); assert.equal(inventoryGroup("weapon", false), "weapons"); assert.equal(inventoryGroup("shield", false), "armor");
  assert.equal(inventoryGroup("", false), "other"); assert.equal(inventoryGroup("consumable", false), "consumables");
  const system = { category: "equipment", gear: { ...emptyGear(), kind: "weapon", group: "Espada", material: "Prata", enhancement: 2, properties: "flamejante", price: "3100 PO" } };
  const back = parseItemFile(exportItem("Espada", system));
  assert.deepEqual(back.errors, []); assert.equal(back.items[0].system.gear.enhancement, 2); assert.equal(back.items[0].system.gear.kind, "weapon");
  const bad = parseItemFile(JSON.stringify({ format: JSON.parse(exportItem("x", {})).format, formatVersion: JSON.parse(exportItem("x", {})).formatVersion, items: [{ name: "x", system: { category: "equipment", gear: { kind: "foguete", enhancement: 99 } } }] }));
  assert.ok(bad.errors.length >= 2);
});
test("equipamento: campos por subtipo (armadura, arma) exportam, importam e validam", () => {
  const head = JSON.parse(exportItem("x", {}));
  const gear = { ...emptyGear(), kind: "armor", armorClass: "heavy", armorBonus: 8, maxDex: 1, checkPenalty: -6, spellFailure: "35%", speedPenalty: "3m", strengthReq: 15, rarity: "rare", aura: "divine", bodySlot: "body" };
  const ok = parseItemFile(exportItem("Armadura teste", { category: "equipment", gear }));
  assert.deepEqual(ok.errors, []); assert.equal(ok.items[0].system.gear.armorBonus, 8); assert.equal(ok.items[0].system.gear.armorClass, "heavy"); assert.equal(ok.items[0].system.gear.bodySlot, "body");
  const w = parseItemFile(exportItem("Arma teste", { category: "equipment", gear: { ...emptyGear(), kind: "weapon", weaponClass: "martial", handed: "one", damageLarge: "2d6", rangeText: "9m" } }));
  assert.deepEqual(w.errors, []); assert.equal(w.items[0].system.gear.weaponClass, "martial");
  assert.equal(ok.items[0].system.gear.maxDex, 1); assert.equal(parseItemFile(exportItem("Vazio", { category: "equipment", gear: emptyGear() })).items[0].system.gear.armorBonus, null);
  const bad = parseItemFile(JSON.stringify({ format: head.format, formatVersion: head.formatVersion, items: [{ name: "x", system: { category: "equipment", gear: { armorClass: "ultra", armorBonus: 1.5, rarity: "x" } } }] }));
  assert.ok(bad.errors.length >= 3);
});
import { planSpellItem } from "../.local-tests/compiled/engine/spells/spell-items.js";
import { emptyFeat, emptyRef, emptyProfile } from "../.local-tests/compiled/engine/content/lore.js";
test("pergaminho e varinha da magia: preço por círculo, 40 cargas, varinha só até 4º", () => {
  assert.deepEqual(planSpellItem("scroll", 0), { ok: true, priceGp: 12, charges: null, weight: 0.25 });
  assert.equal(planSpellItem("scroll", 9).priceGp, 4000); assert.equal(planSpellItem("wand", 1).priceGp, 1000); assert.equal(planSpellItem("wand", 4).charges, 40);
  assert.deepEqual(planSpellItem("wand", 5), { ok: false, reason: "noWand" }); assert.deepEqual(planSpellItem("scroll", 10), { ok: false, reason: "circle" }); assert.equal(planSpellItem("scroll", 1.5).ok, false);
});
test("talento e referência: campos exportam, importam e validam", () => {
  const head = JSON.parse(exportItem("x", {}));
  const feat = parseItemFile(exportItem("Talento", { category: "feat", source: "DnD Concept_95, p.395", featData: { ...emptyFeat(), group: "class", classes: "mago, feiticeiro", prerequisite: "5º nível" } }));
  assert.deepEqual(feat.errors, []); assert.equal(feat.items[0].system.featData.group, "class"); assert.equal(feat.items[0].system.source, "DnD Concept_95, p.395");
  const ven = parseItemFile(exportItem("Veneno", { category: "reference", refData: { ...emptyRef(), kind: "hazard", hazardType: "poison", delivery: "wound", saveDc: 18, cost: "500 PO" } }));
  assert.deepEqual(ven.errors, []); assert.equal(ven.items[0].system.refData.saveDc, 18); assert.equal(parseItemFile(exportItem("V", { category: "reference", refData: emptyRef() })).items[0].system.refData.level, null);
  const bad = parseItemFile(JSON.stringify({ format: head.format, formatVersion: head.formatVersion, items: [{ name: "x", system: { category: "reference", refData: { kind: "nada", saveDc: 1.5 }, featData: { group: "x" } } }] }));
  assert.ok(bad.errors.length >= 3);
});
test("perfil de raça/classe/magia e condição: exporta, importa e valida", () => {
  const head = JSON.parse(exportItem("x", {}));
  const r = parseItemFile(exportItem("Raça", { category: "race", profile: { ...emptyProfile(), hitDie: 8, size: "medium", speed: "9m", languages: "Comum" }, refData: { ...emptyRef(), family: "Medo", degree: 2 } }));
  assert.deepEqual(r.errors, []); assert.equal(r.items[0].system.profile.hitDie, 8); assert.equal(r.items[0].system.refData.degree, 2); assert.equal(r.items[0].system.profile.size, "medium");
  assert.equal(parseItemFile(exportItem("C", { category: "class", profile: { ...emptyProfile(), tradition: "wild", proficiency: "x" } })).errors.length, 0);
  const bad = parseItemFile(JSON.stringify({ format: head.format, formatVersion: head.formatVersion, items: [{ name: "x", system: { category: "race", profile: { size: "gigante", tradition: "x", hitDie: 1.5 } } }] }));
  assert.ok(bad.errors.length >= 3);
});
import { checkSource, bookLabel } from "../.local-tests/compiled/engine/content/source.js";
test("fonte: padrão 'Livro_versão, p.N', nome de livro limpo, obrigatória na importação", () => {
  assert.equal(planSpellItem("wand", 2).weight, 0.5); assert.equal(planSpellItem("scroll", 2).weight, 0.25);
  for (const ok of ["DnD Concept_95, p.275", "Livro dos Itens Mágicos_09, p.73", "Livro das Magias Arcanas_23, p.34", "DnD Concept_95, p.274-275"]) assert.equal(checkSource(ok, true), null);
  for (const bad of ["Livro do Jogador R95, p.275", "DnD Concept_95", "DnD Concept_95, pág 3", "DnD_Concept_95, p.3"]) assert.ok(checkSource(bad, false));
  assert.equal(checkSource("", false), null); assert.ok(checkSource("", true));
  assert.equal(bookLabel("Livro do Jogador - D&D Concept_R95.pdf"), "DnD Concept_95"); assert.equal(bookLabel("Livro dos Itens Mágicos - D&D Concept_R09.pdf"), "Livro dos Itens Mágicos_09");
  assert.equal(bookLabel("Livro das Magias Arcanas - R_23.pdf"), "Livro das Magias Arcanas_23");
  const doc = (source) => JSON.stringify({ format: JSON.parse(exportItem("x", {})).format, formatVersion: JSON.parse(exportItem("x", {})).formatVersion, items: [{ name: "a", system: { category: "equipment", source } }] });
  assert.equal(parseItemFile(doc("DnD Concept_95, p.1"), { requireSource: true }).errors.length, 0);
  assert.ok(parseItemFile(doc(""), { requireSource: true }).errors.length); assert.equal(parseItemFile(doc("")).errors.length, 0); assert.ok(parseItemFile(doc("R95 p.3")).errors.length);
});
import { parseDice, diceText } from "../.local-tests/compiled/engine/content/dice-text.js";
import { ineptPenaltyFor as ineptFor, isInept, INEPT_DEFAULTS } from "../.local-tests/compiled/engine/progression/skills.js";
test("dano numa caixa só: 1d8 ↔ quantidade e faces", () => {
  assert.deepEqual(parseDice("1d8"), { count: 1, sides: 8 }); assert.deepEqual(parseDice(" 6 D 6 "), { count: 6, sides: 6 }); assert.equal(parseDice("oito"), null); assert.equal(parseDice("0d6"), null); assert.equal(parseDice("1d1"), null); assert.equal(parseDice(""), null);
  assert.deepEqual(parseDice("", true), { count: 0, sides: 6 }); assert.equal(diceText(2, 6), "2d6"); assert.equal(diceText(0, 6), "");
});
test("Inepto automático: sem 1 graduação (0 ou não informada) aplica a penalidade do grupo", () => {
  assert.equal(isInept(null), true); assert.equal(isInept(0), true); assert.equal(isInept(1), false);
  assert.equal(ineptFor(INEPT_DEFAULTS, "mental", null), -3); assert.equal(ineptFor(INEPT_DEFAULTS, "physical", 0), -1); assert.equal(ineptFor(INEPT_DEFAULTS, "social", 1), 0); assert.equal(ineptFor(INEPT_DEFAULTS, null, 0), 0);
});
test('BAT atributo do dano fixo: só vazio ou atributo válido', () => {
  const s = emptySpell(); assert.equal(validateSpell({ ...s, damage: { ...s.damage, flatAttr: 'wis' } }).length, 0);
  assert.ok(validateSpell({ ...s, damage: { ...s.damage, flatAttr: 'xyz' } }).length > 0);
});
