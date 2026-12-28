import test from "node:test";
import assert from "node:assert/strict";
import { statesOf, missChanceOf, reviveShareOf, clearedStates } from "../.local-tests/compiled/engine/spells/fx-lines.js";
import { parseEffects } from "../.local-tests/compiled/engine/effects/item-effects.js";
import { tempFormulaOf } from "../.local-tests/compiled/engine/spells/spell-fx.js";
import { SPELL_FX_TABLE } from "../.local-tests/compiled/data/spell-fx-table.js";

test("FXL-01: estados, falha, reviver e limpar sao lidos e nao viram bonus", () => {
  const t = "estado invisivel\nestado Visão-Verdadeira\nfalha 30 | contra ataques nao magicos\nfalha 50\nreviver 50\nlimpar compulsao";
  assert.deepEqual(statesOf(t), ["invisivel", "visao-verdadeira"]);
  assert.equal(missChanceOf(t), 50); assert.equal(reviveShareOf(t), 50); assert.deepEqual(clearedStates(t), ["compulsao"]);
  const r = parseEffects(t); assert.equal(r.errors.length, 0); assert.equal(r.effects.length, 0);
});
test("FXL-02: falha limitada a 100 e lixo ignorado", () => {
  assert.equal(missChanceOf("falha 100"), 100); assert.equal(missChanceOf("falha abc\nfalha"), 0); assert.deepEqual(statesOf("estado a b"), []);
});
test("FXL-03: pv-temp aceita +mod:con", () => {
  assert.equal(tempFormulaOf("pv-temp 1d6+mod:con"), "1d6+mod:con");
});
test("FXL-04: tabela de magias traz Visao Verdadeira, Nublar e ressurreicoes", () => {
  assert.match(SPELL_FX_TABLE["Visão Verdadeira"], /estado visao-verdadeira/); assert.match(SPELL_FX_TABLE["Nublar"], /falha \{30\|50\}/);
  assert.match(SPELL_FX_TABLE["Ressurreição"], /reviver 100/);
});

import { combineMeta, metaByFeatName, metaExtraDamage } from "../.local-tests/compiled/engine/spells/metamagic.js";
test("META-01: ajuste de nivel, dano e conflitos das metamagias", () => {
  const max = metaByFeatName("Maximizar Magia"), pot = metaByFeatName("Potencializar Magia"), pro = metaByFeatName("Prolongar Magia"), exp = metaByFeatName("Magia Explosiva");
  assert.equal(combineMeta([max, pro]).adj, 4); assert.equal(combineMeta([max, pro]).durationMult, 2); assert.equal(combineMeta([max, pot]).error !== null, true);
  assert.deepEqual(combineMeta([exp]).extraDice, ["1d10"]); assert.equal(combineMeta([]).adj, 0);
  assert.equal(metaExtraDamage(10, 4, { extra: 0.5, maximize: false }), 7); assert.equal(metaExtraDamage(24, 4, { extra: 1, maximize: true }), 24); assert.equal(metaExtraDamage(10, 4, { extra: 0, maximize: true }), 0);
});
test("META-02: nome desconhecido nao e metamagia", () => { assert.equal(metaByFeatName("Ataque Poderoso"), null); });

test("CLS-DICE-01: dado de habilidade escrito entre colchetes", async () => {
  const { classDiceAt } = await import("../.local-tests/compiled/engine/items/class-uses.js");
  const d = classDiceAt({ l1: { features: "Ataque Furtivo [Ataque Furtivo: 1d6], X" }, l3: { features: "[Ataque Furtivo: 2d6]" } }, 3);
  assert.equal(d.get("ataque-furtivo"), "2d6");
});

test("TS-01: visao verdadeira liga e desliga o modo de deteccao (objeto tipado)", async () => {
  const { modeChange } = await import("../.local-tests/compiled/foundry/true-sight.js").catch(() => ({ modeChange: null }));
  if (!modeChange) return;
  assert.deepEqual(modeChange({}, true), { "detectionModes.seeInvisibility": { enabled: true, range: null } });
  assert.deepEqual(modeChange({ seeInvisibility: { enabled: true } }, false), { "detectionModes.-=seeInvisibility": null });
  assert.equal(modeChange({ seeInvisibility: { enabled: true } }, true), null);
});

test("VAR-01: nomes repetidos escolhem pela descricao", async () => {
  const { tableSpec, itemAuto } = await import("../.local-tests/compiled/engine/items/automation.js");
  assert.match(tableSpec("Percepção Aguçada", "", "Os Elfos recebem +2 de bônus racial em percepção.").effects, /\+2 racial/);
  assert.match(tableSpec("Percepção Aguçada", "", "Os Drows recebem +1 de bônus racial em percepção.").effects, /\+1 racial/);
  assert.equal(tableSpec("Percepção Aguçada", "", "outra coisa"), null);
  assert.match(tableSpec("Resistência Mágica", "", "Um Lâmina Maldita consegue reduzir").effects, /reducao-magia/);
  const it = { name: "Estilo de Luta (Defesa)", flags: { "dnd-concept": { choice: { id: "defesa" } } }, system: { autoId: "estilo-de-luta", description: "" } };
  assert.equal(itemAuto(it).effects, "ca +1 sorte | com armadura e escudo");
  assert.equal(itemAuto({ ...it, flags: { "dnd-concept": { choice: { id: "arquearia" } } } }).effects, "ataque +1 competencia | arma a distancia");
});
test("VAL-01: numero da habilidade na tabela da classe", async () => {
  const { classValueAt } = await import("../.local-tests/compiled/engine/items/class-uses.js");
  const v = classValueAt({ l7: { features: "Redução de Dano 1/-, X" }, l9: { features: "Redução de Dano 2/-" }, l1: { features: "[Fúria: 4+mod cons.] RD 2/prata, Crítico Brutal +15" } }, 9);
  assert.equal(v.get("reducao-de-dano"), 2); assert.equal(v.get("rd"), 2); assert.equal(v.get("critico-brutal"), 15);
});
test("NAT-01: arma natural", async () => {
  const { naturalOf } = await import("../.local-tests/compiled/engine/items/natural.js");
  assert.deepEqual(naturalOf("natural 1d8 perfurante 20/3"), { count: 1, sides: 8, type: "perfurante", critMin: 20, critMultiplier: 3 });
  assert.equal(naturalOf("natural 1d8 magico 20/3"), null);
});

test("ENG-01: escala por valor total, critico automatico, save e cardapio", async () => {
  const { parseEffects } = await import("../.local-tests/compiled/engine/effects/item-effects.js");
  const e = parseEffects("pv-max +1xvalor-con\ndano +1xmeio-valor-for | em acerto critico\nmaximiza-dados +1 inerente\ndobra-dados +1 inerente").effects;
  assert.equal(e[0].scale, "score:con"); assert.equal(e[1].scale, "halfscore:str"); assert.equal(e[2].target.other, "maximizeDice");
  const { critFx, weaponFx } = await import("../.local-tests/compiled/engine/items/weapon-fx.js");
  const fx = parseEffects("dano +3 | em acerto critico, corpo a corpo\ndano +2 | em acerto brutal").effects.map(x => ({ ...x, source: "t" }));
  assert.deepEqual(critFx(fx, { crit: true, brutal: false, ranged: false }), ["dano +3 concussivo"]);
  assert.deepEqual(critFx(fx, { crit: true, brutal: false, ranged: true }), []);
  assert.deepEqual(critFx(fx, { crit: false, brutal: true, ranged: false }), ["dano +2 concussivo"]);
  assert.equal(weaponFx(fx).choices.length, 0);
  const { cleanUse } = await import("../.local-tests/compiled/engine/items/spec.js");
  assert.ok(cleanUse({ save: { kind: "will", cd: "10+meio-nivel+mod:car", effect: "negates" }, dmg: "9d8+9 necrotico" }));
  assert.equal(cleanUse({ save: { kind: "luck", cd: "10", effect: "negates" } }), null);
  assert.ok(cleanUse({ spends: "chi", spendsN: 20, selfHalf: true, chance: "25+mod:des" }));
  const menu = [{ n: "Prato", u: { fx: { lines: "ataque +1 moral", seconds: 60 } }, f: { salgado: { sec: 1800 }, doce: { fx: { lines: "fortitude +1 alimenticio", seconds: 60 } } } }];
  assert.ok(cleanUse({ menu }));
  const { mergeDish } = await import("../.local-tests/compiled/foundry/menu-pick.js").catch(() => ({ mergeDish: null }));
  if (mergeDish) {
    const m = cleanUse({ menu }).menu[0];
    assert.equal(mergeDish({}, m, "salgado").fx.seconds, 1800);
    assert.equal(mergeDish({}, m, "doce").fx.lines, "ataque +1 moral\nfortitude +1 alimenticio");
  }
});

test("ENG-02: melhorias de CD/dado extra, escada por nivel, graduacao e escolha de atributo", async () => {
  const { parseEffects } = await import("../.local-tests/compiled/engine/effects/item-effects.js");
  const e = parseEffects("cdhab:maleficencia +1\ndadoextra:escaramuca +1d4\npv-max +2xgrad-concentracao\nataque +1xmeio-grad-percepcao/5").effects;
  assert.equal(e.length, 4); assert.equal(e[0].target.other, "abilityCd"); assert.equal(e[1].target.other, "abilityDiceAdd"); assert.equal(e[1].dice, "1d4");
  assert.equal(e[2].scale, "rank:concentracao"); assert.equal(e[3].scale, "halfrank:percepcao"); assert.equal(e[3].cap, 5);
  assert.equal(parseEffects("pv-max +1xgrad-nada").effects.length, 0);
  const { applyLadder } = await import("../.local-tests/compiled/engine/items/class-uses.js");
  assert.equal(applyLadder("dano +{n:1=1,5=2,9=3}", 1), "dano +1"); assert.equal(applyLadder("dano +{n:1=1,5=2,9=3}", 7), "dano +2");
  assert.equal(applyLadder("{n:1=1d4,5=1d6}", 20), "1d6"); assert.equal(applyLadder("{n:5=1}", 2), "0");
  const { probeChoice } = await import("../.local-tests/compiled/engine/items/spec.js");
  assert.equal(parseEffects(probeChoice("atributo:{atributo} +1 inerente\ndano +{n:1=1,5=2}")).errors.length, 0);
  const { choicesFor } = await import("../.local-tests/compiled/engine/items/automation.js");
  assert.match(choicesFor("atributo:{atributo} +1 inerente"), /Constituição/);
});

test("ENG-03: margem/multiplicador de critico, usos fracionados e reacoes", async () => {
  const { rulesFromText, cleanUse } = await import("../.local-tests/compiled/engine/items/spec.js");
  const { evaluateRules } = await import("../.local-tests/compiled/engine/combat/item-rules.js");
  const r = evaluateRules(rulesFromText("margem 1 ; multiplicador 1"), null, {});
  assert.equal(r.critShift, 1); assert.equal(r.critMultAdd, 1);
  const e = parseEffects("margem-critico +1 | a distancia\nmult-critico +1");
  assert.equal(e.errors.length, 0); assert.equal(e.effects.length, 2);
  const { parseUses, usesMax } = await import("../.local-tests/compiled/engine/items/uses.js");
  const u = parseUses("meio-mod:sab/dia"); assert.ok(u);
  assert.equal(usesMax(u.formula, { mods: { wis: 5 }, level: 1 }), 2);
  const g = parseUses("meio-grad:atuacao/dia"); assert.ok(g);
  assert.equal(usesMax(g.formula, { mods: {}, level: 1, ranks: { atuacao: 9 } }), 4);
  assert.deepEqual(cleanUse({ react: ["dano", "critico"], note: "x" }).react, ["dano", "critico"]);
  assert.equal(cleanUse({ react: ["nada"] }), null);
});
test('ENG-04 absorção de dano corta o tipo e a fonte até esvaziar a reserva', async () => {
  const { resolveDamage } = await import('../.local-tests/compiled/engine/combat/damage.js');
  const base = (abs, crit = 1, brutal = false) => ({ components: [{ id: 'c1', type: 'necrotico', category: 'other', weapon: null, extra: [], flat: 30, source: 'arma' }], critMultiplier: crit, brutal, attackerHp: { current: 10, max: 10, temp: [] },
    target: { hp: { current: 50, max: 50, temp: [] }, size: 'medium', con: 10, staminaMax: 0, flatExtra: 0, defenses: { immune: [], vulnerable: [], rd: null, resist: [], percent: 100, absorb: abs } }, rolls: {} });
  let r = resolveDamage(base([{ id: 'i1', pool: 20, types: ['necrotico'], sources: [] }])); assert.equal(r.final, 10); assert.equal(r.absorbedPools.i1, 20);
  r = resolveDamage(base([{ id: 'i1', pool: 99, types: ['necrotico'], sources: [] }])); assert.equal(r.final, 0); assert.equal(r.absorbedPools.i1, 30);
  r = resolveDamage(base([{ id: 'i2', pool: 99, types: [], sources: ['critico'] }])); assert.equal(r.final, 30);
  r = resolveDamage(base([{ id: 'i2', pool: 99, types: [], sources: ['critico'] }], 2)); assert.equal(r.final, 0);
  r = resolveDamage(base([{ id: 'i3', pool: 5, types: ['fogo'], sources: [] }])); assert.equal(r.final, 30);
});
test('ENG-04 dado da arma sobe só na cadeia conhecida', async () => {
  const { stepDie } = await import('../.local-tests/compiled/engine/combat/sheet-data.js');
  assert.deepEqual(stepDie(1, 6, 1), { count: 1, sides: 8 }); assert.deepEqual(stepDie(1, 12, 1), { count: 1, sides: 12 }); assert.deepEqual(stepDie(2, 6, 1), { count: 2, sides: 6 }); assert.deepEqual(stepDie(1, 4, 1), { count: 1, sides: 4 });
});

import { sumSpellFx } from "../.local-tests/compiled/engine/items/spell-fx.js";
test("ENG-05: dado por circulo da magia, com teto", () => {
  const r = parseEffects("dano-magia +1d6xcirculo"), r2 = parseEffects("dano-magia +1d6xcirculo/6 cortante");
  assert.equal(r.errors.length, 0); assert.equal(r2.errors.length, 0);
  assert.deepEqual(sumSpellFx(r.effects.map(e => ({ ...e, source: "x" })), 3).damageDice, ["3d6"]);
  assert.deepEqual(sumSpellFx(r2.effects.map(e => ({ ...e, source: "x" })), 9).damageDice, ["6d6"]);
});

import { metaByFeatName as metaByName } from "../.local-tests/compiled/engine/spells/metamagic.js";
test("ENG-06: metamagias de cura (Assegurada, Temporaria Vital)", () => {
  const t = combineMeta([metaByName("Cura Assegurada"), metaByName("Magia Temporária Vital")]);
  assert.equal(t.healHalfMax, true); assert.equal(t.healTemp, true); assert.equal(t.adj, 2);
});

import { evasionOutcome } from "../.local-tests/compiled/engine/spells/cast.js";
test("ENG-07: evasao e evasao aprimorada", () => {
  assert.equal(evasionOutcome("half", "reflex", "half", true, true, 1), "negated");
  assert.equal(evasionOutcome("full", "reflex", "half", false, true, 1), "full");
  assert.equal(evasionOutcome("full", "reflex", "half", false, true, 2), "half");
  assert.equal(evasionOutcome("half", "reflex", "half", true, false, 2), "half");   // sem área: não vale
  assert.equal(evasionOutcome("half", "fortitude", "half", true, true, 2), "half");
});

test("ENG-08: metamagias pos-dano", () => {
  const m = combineMeta([metaByName("Magia Ecoante"), metaByName("Magia de Antidefesa")].filter(Boolean));
  assert.deepEqual([...m.hits].sort(), ["antidefesa", "ecoante"]);
});

test("AUT-12: Resoluto anula o dano 'metade' em Fortitude/Vontade bem-sucedidos", () => {
  assert.equal(evasionOutcome("half", "fortitude", "half", true, false, 0, true), "negated");
  assert.equal(evasionOutcome("half", "will", "half", true, false, 0, true), "negated");
  assert.equal(evasionOutcome("full", "fortitude", "half", false, false, 0, true), "full");
  assert.equal(evasionOutcome("half", "reflex", "half", true, false, 0, true), "half");
});
test("AUT-12: usos pelo maior modificador entre atributos", async () => {
  const { parseUses, usesMax } = await import("../.local-tests/compiled/engine/items/uses.js");
  const u = parseUses("maior:car:sab/dia"); assert.ok(u);
  assert.equal(usesMax(u.formula, { mods: { cha: 2, wis: 4 }, level: 5 }), 4);
  assert.equal(usesMax(parseUses("meio-maior:for:des/dia").formula, { mods: { str: 5, dex: 1 }, level: 5 }), 2);
});

import { deriveActor as deriveActorHp } from "../.local-tests/compiled/engine/stats.js";
import { coreData as coreDataHp } from "./fixtures/core.mjs";
test("ADR-071: Mente sobre Matéria troca o modificador de Con pelo de Int no PV (1º nível)", () => {
  const d = coreDataHp(); d.identity.level = 5; d.abilities.con.base = 10; d.abilities.int.base = 18;
  const base = deriveActorHp(d).hpMax.value;
  d.hpFirstLevelAbility = "int";
  const alt = deriveActorHp(d).hpMax.value;
  assert.equal(alt - base, 4 - 0);   // Int 18 (+4) no lugar de Con 10 (+0), uma vez
  d.hpFirstLevelAbility = undefined;
  assert.equal(deriveActorHp(d).hpMax.value, base);
});

test("AUT-12: soma dos modificadores (Profeta do Caos) e terço do nível (Poder Psiônico)", async () => {
  const { parseUses, usesMax } = await import("../.local-tests/compiled/engine/items/uses.js");
  const m = { str: 2, dex: 1, con: 0, int: 4, wis: -1, cha: 1 };
  assert.equal(usesMax(parseUses("soma-mods/dia").formula, { mods: m, level: 5 }), 7);
  assert.equal(usesMax(parseUses("terco-nivel+mod:int/dia").formula, { mods: m, level: 7 }), 3 + 4);
});

test("AUT-12: contador diário por perícia (Obsessão Gnômica)", async () => {
  const { dailySkillBonus, bumpDailySkill } = await import("../.local-tests/compiled/engine/effects/daily-skill.js");
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 9].map(dailySkillBonus), [1, 2, 3, 4, 5, 6, 6, 6]);
  let c = {}; for (let i = 0; i < 3; i++) c = bumpDailySkill(c, "concentracao");
  assert.equal(c.concentracao, 3); assert.equal(dailySkillBonus(c.concentracao), 4);
});

test("Dano por tamanho: Grande usa a coluna G da tabela de armas", async () => {
  const { sizedWeaponDice } = await import("../.local-tests/compiled/engine/combat/weapon-size.js");
  assert.deepEqual(sizedWeaponDice("Espada Longa", "large", { count: 1, sides: 8 }), { count: 2, sides: 6 });
  assert.deepEqual(sizedWeaponDice("Katana (exótica)", "huge", { count: 2, sides: 8 }), { count: 3, sides: 8 });
  assert.deepEqual(sizedWeaponDice("Clava/Porrete", "large", { count: 1, sides: 6 }), { count: 1, sides: 8 });
  assert.equal(sizedWeaponDice("Espada Longa", "medium", { count: 1, sides: 8 }), null);
  assert.equal(sizedWeaponDice("Espada Longa", "large", { count: 1, sides: 10 }), null);   // dado alterado à mão: não mexe
  assert.equal(sizedWeaponDice("Espada Inventada", "large", { count: 1, sides: 8 }), null);
});

test("Ataque Brutal Aprimorado (3 faces) e Poderoso (2 dados)", async () => {
  const { resolveAttack } = await import("../.local-tests/compiled/engine/combat/attack.js");
  const { planDamageRolls } = await import("../.local-tests/compiled/engine/combat/damage.js");
  const base = (o = {}) => ({ rolls: [16], advantage: false, disadvantage: false, attackBonus: 5, defense: { kind: "normal", value: 15 }, crit: { min: 19, multiplier: 2 }, critImmune: false, ...o });
  assert.equal(resolveAttack(base()).brutal, false);
  const r = resolveAttack(base({ crit: { min: 19, multiplier: 2, brutalDepth: 3 } })); assert.equal(r.brutal, true); assert.deepEqual(r.brutalRange, [16, 18]);
  const dmg = (brutalDice) => planDamageRolls({ components: [{ id: "c1", type: "cortante", category: "physical", weapon: { count: 1, sides: 8 }, extra: [], flat: 0 }], critMultiplier: 1, brutal: true, ...(brutalDice ? { brutalDice } : {}), attackerHp: { current: 10, max: 10, temp: [] }, target: { hp: { current: 50, max: 50, temp: [] }, size: "medium", con: 10, staminaMax: 0, flatExtra: 0, defenses: { immune: [], vulnerable: [], rd: null, resist: [], percent: 100 } } });
  const p1 = dmg(), p2 = dmg(2);
  assert.equal(p1.status, "ok", JSON.stringify(p1.diagnostics)); assert.equal(p1.requests.find(q => q.key === "c1:weapon").count, 2);
  assert.equal(p2.requests.find(q => q.key === "c1:weapon").count, 3);
});

test("ADR-072: descanso longo recupera o mod. de Con (mín. 1; dobro com Hibernar; respeita o máximo)", async () => {
  const { restHealing } = await import("../.local-tests/compiled/engine/hit-points.js");
  assert.equal(restHealing(3, false, 10, 50), 3); assert.equal(restHealing(-1, false, 10, 50), 1);
  assert.equal(restHealing(3, true, 10, 50), 6); assert.equal(restHealing(3, true, 48, 50), 2); assert.equal(restHealing(3, false, 50, 50), 0);
});

test("AUT-12: escada por nível em fórmula de cura e escolha de magia gravada (castPick)", async () => {
  const { resolveFormula } = await import("../.local-tests/compiled/engine/items/formula.js");
  const f = "{n:2=1d6,5=3d6,9=5d6}+mod:sab";
  assert.equal(resolveFormula(f, { mods: { wis: 3 }, level: 6 }), "3d6+3"); assert.equal(resolveFormula(f, { mods: { wis: 3 }, level: 1 }), null);
  const { cleanUse } = await import("../.local-tests/compiled/engine/items/spec.js");
  assert.equal(cleanUse({ castPick: "arcane:1", castAbility: "car" })?.castPick, "arcane:1"); assert.equal(cleanUse({ castPick: "any:<=3" })?.castPick, "any:<=3"); assert.equal(cleanUse({ castPick: "x:1" }), null);
});

test("Efeito «tamanho +1» (Forma Selvagem Grande) é lido como degrau de tamanho", () => {
  const r = parseEffects("tamanho +1"); assert.equal(r.errors.length, 0);
  assert.equal(r.effects[0].target.other, "sizeStep"); assert.equal(r.effects[0].value, 1);
});

test("slot-ops: sacrificar e recuperar espaços", async () => {
  const { applySlotOps } = await import("../.local-tests/compiled/engine/spells/slot-ops.js");
  const tot = [0, 4, 3, 3, 2, 2, 2, 1, 1, 1], used = [0, 0, 0, 0, 0, 1, 0, 0, 1, 1];
  const r = applySlotOps(tot, used, { spend: { n: 4, from: [4, 5, 6] }, regain: { all: [8, 9] } });
  assert.equal(r.ok, true); assert.equal(r.used[8], 0); assert.equal(r.used[9], 0); assert.equal(r.spent.length, 4);
  assert.equal(applySlotOps([0, 1], [0, 1], { spend: { n: 1, from: [1] } }).ok, false);
  assert.deepEqual(applySlotOps(tot, used, { regain: { count: 2 } }).regained, [9, 8]);
});

test("zumbis: talentos de necromancia ajustam a ficha invocada", async () => {
  const { zombieBuffs } = await import("../.local-tests/compiled/engine/summons/zombie.js");
  const b = { name: "Zumbi", hp: 42, speed: 3, abilities: { str: { score: 16, mod: 3 } } };
  const r = zombieBuffs(b, "Animar os Mortos Maior", ["enxerto-de-carne", "forca-cadaverica", "ossos-velozes"]);
  assert.equal(r.block.hp, 52); assert.equal(r.block.speed, 6); assert.equal(r.block.abilities.str.score, 18); assert.equal(r.block.abilities.str.mod, 4); assert.equal(r.variant, "carne+forca+ossos");
  assert.equal(zombieBuffs(b, "Bola de Fogo", ["enxerto-de-carne"]).block.hp, 42);
});

test("Ataque Incisivo: ignora armadura e armadura natural na CA do alvo", async () => {
  const { buildTarget } = await import("../.local-tests/compiled/engine/combat/sheet-data.js");
  const view = { actorId: "a", name: "Alvo", size: "medium", hpCurrent: 10, hpMax: 10, staminaMax: 5, bba: 1, armorAc: 6, ac: 18, touchAC: 11, fortitude: 2, conScore: 12, strMod: 0, dexMod: 1, combat: { absorb: [], dead: false, critImmune: false, temp: [], rdAmount: 0, rdExcept: "", immune: "", vulnerable: "", resist: "", extraAttacks: 0 } };
  const ctx = { ref: { kind: "synthetic", id: "t" }, tokenId: "t", mutable: true };
  assert.equal(buildTarget(view, ctx).value.defense.value, 18);
  assert.equal(buildTarget(view, { ...ctx, ignoreArmor: true }).value.defense.value, 12);
});

test("Conjuração Livre: várias concentrações e CD do início de turno", async () => {
  const { addActive, freeConcentrationDc } = await import("../.local-tests/compiled/engine/spells/state.js");
  const mk = (id, circle) => ({ id, name: id, circle, casterLevel: 5, concentration: true, endsAt: null, note: "" });
  let list = [];
  for (const [id, c] of [["a", 1], ["b", 2], ["c", 3], ["d", 4]]) list = addActive(list, mk(id, c), 99).list;
  assert.equal(list.length, 4); assert.equal(freeConcentrationDc(list), 19 + 3 + 4);
  assert.equal(freeConcentrationDc(list.slice(0, 2)), null);
  const one = addActive([mk("a", 1)], mk("b", 2)); assert.deepEqual(one.list.map(x => x.id), ["b"]);
});

test("efeitos novos: dados-metade e ignora-armadura são lidos", () => {
  for (const l of ["dados-metade +1 | na investida", "ignora-armadura +1", "espacos:2 +2", "espacos:0 +1"]) assert.equal(parseEffects(l).errors.length, 0, l);
});

test("golpes extras: Armas de Haste e Finalização Esmagadora", async () => {
  const { bonusStrikes } = await import("../.local-tests/compiled/engine/combat/bonus-strikes.js");
  const base = { weaponName: "Alabarda", action: "attack", attacksMade: 1, firstHit: true, targetHp: 50, targetMax: 50, weaponDice: { count: 1, sides: 10 } };
  assert.deepEqual(bonusStrikes({ ...base, feats: new Set(["combater-com-armas-de-haste"]) }).map(s => s.key), ["haste"]);
  assert.equal(bonusStrikes({ ...base, firstHit: false, feats: new Set(["combater-com-armas-de-haste"]) }).length, 0);
  assert.equal(bonusStrikes({ ...base, weaponName: "Espada Longa", feats: new Set(["combater-com-armas-de-haste"]) }).length, 0);
  const f = bonusStrikes({ ...base, attacksMade: 3, targetHp: 5, feats: new Set(["finalizacao-esmagadora"]) });
  assert.equal(f.length, 3); assert.equal(f[0].sides, 10);
  assert.equal(bonusStrikes({ ...base, targetHp: 6, feats: new Set(["finalizacao-esmagadora"]) }).length, 0);
});

test("agarrar à distância: tamanho, bônus e toque", async () => {
  const { sizeAtMost, grappleBonus, touchHit } = await import("../.local-tests/compiled/engine/combat/grapple.js");
  assert.equal(sizeAtMost("medium", "medium"), true); assert.equal(sizeAtMost("large", "medium"), false); assert.equal(sizeAtMost("small", "medium"), true);
  assert.equal(grappleBonus(5, 3), 8); assert.equal(grappleBonus(null, 3), null);
  assert.equal(touchHit(20, 5, 30), true); assert.equal(touchHit(1, 40, 10), false); assert.equal(touchHit(10, 15, 15), true);
});

test("Ajustes Mecânicos: objetos elegíveis e marca na ficha", async () => {
  const { eligible, withMarker, stripMarker, markerLine } = await import("../.local-tests/compiled/engine/items/adjust.js");
  const cfg = { hardness: 3, hp: 9, attack: 1, maxKg: 3 };
  const items = [{ id: "a", name: "Adaga", category: "equipment", weight: 0.5 }, { id: "b", name: "Armadura", category: "equipment", weight: 20 }, { id: "c", name: "Dom", category: "feat", weight: null }, { id: "d", name: "Adaga ajustada", category: "equipment", weight: 1, adjusted: true }, { id: "e", name: "Pedra", category: "equipment", weight: null }];
  assert.deepEqual(eligible(items, cfg).map(i => i.id), ["a", "e"]);
  const n = withMarker("Nota minha", markerLine(cfg, true, "3 h de jogo")); assert.match(n, /\+3 de dureza e \+9 PV.*\+1 de acerto/);
  assert.equal(stripMarker(n), "Nota minha");
});

test("durabilidade do objeto: dano, dureza, conserto e bônus", async () => {
  const { normalize, damage, repair, boost, unboost, hasDurability } = await import("../.local-tests/compiled/engine/items/durability.js");
  let d = normalize({ hp: null, hpMax: 12, hardness: 5 }); assert.equal(d.hp, 12); assert.equal(hasDurability(d), true);
  assert.equal(damage(d, 8, false).applied, 3); assert.equal(damage(d, 8, true).applied, 8);       // golpe: dureza abate; magia: exato
  assert.equal(damage(d, 3, false).applied, 0);
  const dead = damage(d, 20, true); assert.equal(dead.destroyed, true); assert.equal(dead.durability.hp, -8);
  assert.equal(repair(dead.durability, 100).durability.hp, 12);
  const b = boost(normalize({}), 9, 3); assert.deepEqual([b.hp, b.hpMax, b.hardness], [9, 9, 3]);
  const u = unboost(b, 9, 3); assert.deepEqual([u.hp, u.hpMax, u.hardness], [null, null, 0]);
  const half = unboost(boost(normalize({ hp: 4, hpMax: 10, hardness: 1 }), 9, 3), 9, 3); assert.deepEqual([half.hp, half.hpMax, half.hardness], [4, 10, 1]);
});
test("usos: ~min1 garante pelo menos 1 uso", async () => {
  const { usesMax } = await import("../.local-tests/compiled/engine/items/uses.js");
  assert.equal(usesMax("mod:int~min1", { mods: { int: -1 }, level: 1 }), 1); assert.equal(usesMax("mod:int", { mods: { int: -1 }, level: 1 }), 0); assert.equal(usesMax("mod:int~min1", { mods: { int: 3 }, level: 1 }), 3);
});

test('Hibernar: dobro do VALOR de Constituição (livro), não do modificador',async()=>{const { restHealing } = await import("../.local-tests/compiled/engine/hit-points.js");assert.equal(restHealing(3,false,10,80,16),32);assert.equal(restHealing(3,false,70,80,16),10);assert.equal(restHealing(3,true,10,80),6);});

test('0.87.7: efeitos que estavam só no campo manual agora vêm da tabela e leem sem erro',async()=>{
  const { itemAuto } = await import("../.local-tests/compiled/engine/items/automation.js"); const { parseEffects } = await import("../.local-tests/compiled/engine/effects/item-effects.js");
  const eff=n=>itemAuto({name:n,system:{auto:"",autoId:"",description:"",category:"x"}})?.effects??"";
  for(const [n,quantas] of [["Artesão",2],["Tutor",2],["Sangue Astral",3],["Sentir Presença",2],["Moral de Cavaleiro",2],["Sangue Ofídico",2],["Alma Musical",2],["Passos Silenciosos",4],["Escalador de Navios",2],["Ajudante de cozinha",2]]){
    const r=parseEffects(eff(n)); assert.deepEqual(r.errors,[],n); assert.equal(r.effects.length,quantas,n+" "+eff(n));}
  assert.match(eff("Passo Ninja"),/deslocamento \+1,5/);
});


test('0.87.8: Manipular Rochas cria a arma temporária «Rocha do Geomante»', async () => {
  const { itemAuto } = await import("../.local-tests/compiled/engine/items/automation.js");
  const a = itemAuto({ name: "Manipular Rochas", system: { auto: "", autoId: "", description: "", category: "feature" } });
  assert.deepEqual(a?.use?.conjureWeapon?.extra, ["Rocha do Geomante"]);
  assert.equal(a?.use?.conjureWeapon?.rounds, "1"); assert.deepEqual(a?.use?.conjureWeapon?.classes, []);
});

test('0.87.9: munição por tipo de arma; bônus moral contra o alvo não soma', async () => {
  const { ammoKindOf, ammoMatches, ammoQty } = await import("../.local-tests/compiled/engine/combat/ammo.js");
  assert.equal(ammoKindOf("Arco Longo Rompedor"), "flecha"); assert.equal(ammoKindOf("Besta Leve do Sono"), "virote"); assert.equal(ammoKindOf("Pistola de Pólvora"), "bala"); assert.equal(ammoKindOf("Espada Longa"), null); assert.equal(ammoKindOf("Zarabatana"), "dardo"); assert.equal(ammoMatches("dardo", "Dardo de zarabatana", "Munição — dardos"), true);
  assert.equal(ammoMatches("flecha", "Flecha atordoante", "Munição — flechas e virotes"), true); assert.equal(ammoMatches("flecha", "Aljava para Flechas", "Itens para viagens"), false); assert.equal(ammoMatches("bala", "Flecha comum", "Munição — flechas e virotes"), false);
  assert.equal(ammoQty(null), 1); assert.equal(ammoQty(0), 0);
  const { attackEffects } = await import("../.local-tests/compiled/engine/conditions/condition-rules.js");
  const r = attackEffects([], ["Cego", "Caído"], true); assert.equal(r.defenseDelta, -6);   // +6 (Cego) e +4 (Caído): vale o maior, não 10
});

test('0.87.9: durabilidade mágica automática segue a raridade (LIM p.3) e preserva o valor-base', async () => {
  const { syncMagicDurability, magicDurabilityBonus } = await import("../.local-tests/compiled/engine/items/durability.js");
  assert.deepEqual(magicDurabilityBonus("rare"), { hardness: 9, hp: 21 }); assert.equal(magicDurabilityBonus(""), null);
  const base = { hp: 20, hpMax: 20, hardness: 5 };
  const a = syncMagicDurability(base, null, "uncommon"); assert.deepEqual(a.durability, { hp: 30, hpMax: 30, hardness: 9 }); assert.deepEqual(a.applied, { hp: 10, hardness: 4 });
  const b = syncMagicDurability(a.durability, a.applied, "rare"); assert.deepEqual(b.durability, { hp: 41, hpMax: 41, hardness: 14 });
  assert.equal(syncMagicDurability(b.durability, b.applied, "rare").changed, false);
  const c = syncMagicDurability(b.durability, b.applied, ""); assert.deepEqual(c.durability, { hp: 20, hpMax: 20, hardness: 5 }); assert.equal(c.applied, null);
  const d = syncMagicDurability({ hp: null, hpMax: null, hardness: 0 }, null, "legendary"); assert.equal(d.durability.hardness, 18); assert.equal(d.durability.hpMax, 27);
});

test("espaços de magia: máximo digitado à mão vale sobre o automático e o gasto nunca passa do máximo", async () => {
  const { applySlotMax, normalizeSlotMax, usedFromCurrent } = await import("../.local-tests/compiled/engine/spells/state.js");
  assert.deepEqual(normalizeSlotMax({ c1: 7, c2: -1, c3: "x" }).slice(0, 4), [null, 7, null, null]);
  assert.deepEqual(applySlotMax([4, 3, 2], normalizeSlotMax({ c1: 6 })), [4, 6, 2]);
  assert.deepEqual(applySlotMax([4], normalizeSlotMax({ c2: 1 })), [4, 0, 1]);
  assert.equal(usedFromCurrent(5, 2), 3);
  assert.equal(usedFromCurrent(5, 9), 0);
  assert.equal(usedFromCurrent(5, -3), 5);
});
