import { ABILITIES } from "../../data/contracts.js";
/**
 * F4-04 — Conteúdo local do mundo (ADR-044): exportar/importar item em JSON e importar tabela de armas (CSV) preenchida por Lucas.
 * Puro: sem Foundry. Só dados declarados pelo usuário; nada aqui traz texto de livro. Tudo é validado e recusado com mensagem em PT-BR
 * (nunca eval, nunca script; campos desconhecidos são recusados, não ignorados).
 */
import { SIZES } from "../rules.js";
import { checkSource } from "./source.js";
import { ABILITY_SOURCES, DEITY_RANKS, FEAT_GROUPS, HAZARD_DELIVERY, HAZARD_TYPES, PROPERTY_TARGETS, REF_KINDS, emptyFeat, emptyRef, emptyProfile, PROFILE_TRADITIONS, type FeatData, type RefData, type ProfileData } from "./lore.js";
import { ARMOR_CLASSES, AURAS, BODY_SLOTS, GEAR_KINDS, HANDEDNESS, RARITIES, WEAPON_CLASSES, emptyGear, type GearData } from "./gear.js";
import { RULE_SLOTS, RULE_ACTIONS, emptyRule, normalizeTag, validateRules, type ItemRules, type RuleSlot } from "../combat/item-rules.js";
import { PASSIVE_SLOTS, PASSIVE_STATS, emptyPassive, validatePassive, type PassiveData } from "../modifiers/from-items.js";
import { BONUS_TYPE_IDS } from "../modifiers/catalog.js";
import { AREA_SHAPES, ATTACK_KINDS, CAST_TIMES, DAMAGE_CATEGORIES, DURATION_KINDS, RANGES, SAVES, SAVE_EFFECTS, SCHOOLS, TRADITIONS, emptySpell, emptySpellDamage, validateSpell, type SpellData } from "../spells/spell-data.js";
import { LEVEL_KEYS, SKILL_ABILITIES, emptyClassData, emptyRace, validateClassData, validateRace, type ClassData, type RaceData, type ClassRow, type LevelKey } from "../progression/class-table.js";

export const ITEM_FORMAT = "dnd-concept-item";
export const ITEM_FORMAT_VERSION = 1;
export const MAX_ITEMS_PER_FILE = 200;
export interface WeaponDraft { enabled: boolean; count: number; sides: number; damageType: string; damageCategory: "physical" | "elemental" | "other"; flat: number; attackAbility: "str" | "dex"; damageAbility: "none" | "str" | "str15"; attackBonus: number; critMin: number; critMultiplier: number }
import { parseAutoSpec } from "../items/spec.js";
export interface ItemSystemDraft { schemaVersion: 1; category: "equipment" | "feature" | "feat" | "spell" | "class" | "race" | "reference" | "subtype" | "background" | "language" | "deity" | "social"; quantity: number | null; weight: number | null; description: string; notes: string; tags: string; grants: string; choices: string; effects: string; autoId: string; auto: string; source: string; profile: ProfileData; featData: FeatData; refData: RefData; gear: GearData; weapon: WeaponDraft; rules: ItemRules; passive: PassiveData; classData: ClassData; raceData: RaceData; spellData: SpellData }
export interface ItemDraft { name: string; system: ItemSystemDraft }
export interface ParseResult { items: ItemDraft[]; errors: string[] }

export const emptyWeapon = (): WeaponDraft => ({ enabled: false, count: 0, sides: 0, damageType: "", damageCategory: "physical", flat: 0, attackAbility: "str", damageAbility: "none", attackBonus: 0, critMin: 0, critMultiplier: 0 });
export const emptySystem = (): ItemSystemDraft => ({ schemaVersion: 1, category: "equipment", quantity: null, weight: null, description: "", notes: "", tags: "", grants: "", choices: "", effects: "", autoId: "", auto: "", source: "", profile: emptyProfile(), featData: emptyFeat(), refData: emptyRef(), gear: emptyGear(), weapon: emptyWeapon(), rules: Object.fromEntries(RULE_SLOTS.map(s => [s, emptyRule()])) as unknown as ItemRules, passive: emptyPassive(), classData: emptyClassData(), raceData: emptyRace(), spellData: emptySpell() });

/** Arquivo de exportação de UM item (sem ids, sem ligação com mundo, ator ou compêndio). */
export function exportItem(name: string, system: unknown): string {
  const s = system as Partial<ItemSystemDraft>;
  const pick = { category: s.category, quantity: s.quantity ?? null, weight: s.weight ?? null, description: s.description ?? "", notes: s.notes ?? "", tags: s.tags ?? "", grants: s.grants ?? "", choices: s.choices ?? "", effects: s.effects ?? "", autoId: s.autoId ?? "", auto: s.auto ?? "", source: s.source ?? "", profile: s.profile, featData: s.featData, refData: s.refData, gear: s.gear, weapon: s.weapon, rules: s.rules, passive: s.passive, classData: s.classData, raceData: s.raceData, spellData: s.spellData };
  return JSON.stringify({ format: ITEM_FORMAT, formatVersion: ITEM_FORMAT_VERSION, items: [{ name, system: pick }] }, null, 2);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const only = (o: Record<string, unknown>, keys: readonly string[], where: string, errors: string[]) => { for (const k of Object.keys(o)) if (!keys.includes(k)) errors.push(`${where}: campo desconhecido "${k}".`); };
const int = (v: unknown, where: string, errors: string[], min = -1_000_000, max = 1_000_000): number => { if (typeof v !== "number" || !Number.isSafeInteger(v) || v < min || v > max) { errors.push(`${where}: informe um número inteiro entre ${min} e ${max}.`); return 0; } return v; };
const str = (v: unknown, where: string, errors: string[], max: number): string => { if (typeof v !== "string") { errors.push(`${where}: informe um texto.`); return ""; } if (v.length > max) { errors.push(`${where}: texto longo demais (máximo ${max} caracteres).`); return ""; } return v; };
const oneOf = <T extends string>(v: unknown, list: readonly T[], where: string, errors: string[], fallback: T): T => { if (typeof v === "string" && (list as readonly string[]).includes(v)) return v as T; errors.push(`${where}: valor inválido (aceitos: ${list.join(", ")}).`); return fallback; };

const ENUMS: Record<string, readonly string[]> = { school: ["", ...SCHOOLS], tradition: ["", ...TRADITIONS], castTime: CAST_TIMES, range: RANGES, areaShape: AREA_SHAPES, durationKind: DURATION_KINDS, attack: ATTACK_KINDS, save: SAVES, saveEffect: SAVE_EFFECTS };
function parseSystem(raw: unknown, where: string, errors: string[]): ItemSystemDraft {
  const out = emptySystem();
  if (!isObj(raw)) { errors.push(`${where}: faltou o bloco "system".`); return out; }
  only(raw, ["category", "quantity", "weight", "description", "notes", "tags", "grants", "choices", "effects", "autoId", "auto", "source", "profile", "featData", "refData", "gear", "weapon", "rules", "passive", "classData", "raceData", "spellData"], where, errors);
  if (raw.category !== undefined) out.category = oneOf(raw.category, ["equipment", "feature", "feat", "spell", "class", "race", "reference", "subtype", "background", "language", "deity", "social", "deity", "social"], `${where}.category`, errors, "equipment");
  if (raw.quantity !== undefined && raw.quantity !== null) out.quantity = int(raw.quantity, `${where}.quantity`, errors, 0);
  if (raw.weight !== undefined && raw.weight !== null) { if (typeof raw.weight !== "number" || !Number.isFinite(raw.weight) || raw.weight < 0 || raw.weight > 100000) errors.push(`${where}.weight: informe o peso em kg (0 ou mais).`); else out.weight = raw.weight; }
  if (raw.description !== undefined) out.description = str(raw.description, `${where}.description`, errors, 30000);
  if (raw.notes !== undefined) out.notes = str(raw.notes, `${where}.notes`, errors, 5000);
  if (raw.tags !== undefined) out.tags = str(raw.tags, `${where}.tags`, errors, 1000);
  if (raw.grants !== undefined) out.grants = str(raw.grants, `${where}.grants`, errors, 6000);
  if (raw.effects !== undefined) out.effects = str(raw.effects, `${where}.effects`, errors, 3000);
  if (raw.autoId !== undefined) { out.autoId = str(raw.autoId, `${where}.autoId`, errors, 80); if (out.autoId && !/^[a-z0-9-]+$/.test(out.autoId)) errors.push(`${where}.autoId: use só letras minúsculas, números e hífen.`); }
  if (raw.auto !== undefined) { out.auto = str(raw.auto, `${where}.auto`, errors, 4000); if (out.auto.trim() && !parseAutoSpec(out.auto)) errors.push(`${where}.auto: automação inválida (JSON com id, effects, uses, use, note).`); }
  if (raw.choices !== undefined) out.choices = str(raw.choices, `${where}.choices`, errors, 3000);
  if (raw.source !== undefined) out.source = str(raw.source, `${where}.source`, errors, 96);
  if (raw.profile !== undefined) {
    const f = raw.profile, p = `${where}.profile`;
    if (!isObj(f)) errors.push(`${p}: esperado um bloco.`); else {
      only(f, Object.keys(out.profile), p, errors);
      if (f.size !== undefined) out.profile.size = oneOf(f.size, ["", ...SIZES], `${p}.size`, errors, "");
      if (f.tradition !== undefined) out.profile.tradition = oneOf(f.tradition, PROFILE_TRADITIONS, `${p}.tradition`, errors, "");
      if (f.hitDie !== undefined) out.profile.hitDie = f.hitDie === null ? null : int(f.hitDie, `${p}.hitDie`, errors, 0, 100);
      for (const k of ["moveLand", "moveFly", "moveSwim", "moveClimb"] as const) if (f[k] !== undefined) { const v = f[k]; if (v === null) out.profile[k] = null; else if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 200) out.profile[k] = v; else errors.push(`${p}.${k}: use um número de 0 a 200 (metros) ou vazio.`); }
      if (f.rmBase !== undefined) out.profile.rmBase = f.rmBase === null ? null : int(f.rmBase, `${p}.rmBase`, errors, 0, 99);
      if (f.rmAbility !== undefined) { if (typeof f.rmAbility === "string" && (f.rmAbility === "" || (ABILITIES as readonly string[]).includes(f.rmAbility))) out.profile.rmAbility = f.rmAbility; else errors.push(`${p}.rmAbility: use str, dex, con, int, wis, cha ou vazio.`); }
      if (f.rmHalfLevel !== undefined) { if (typeof f.rmHalfLevel === "boolean") out.profile.rmHalfLevel = f.rmHalfLevel; else errors.push(`${p}.rmHalfLevel: use true ou false.`); }
      for (const [k, max] of [["speed", 32], ["age", 96], ["body", 96], ["languages", 120], ["subtype", 64], ["senses", 200], ["proficiency", 600], ["profs", 400], ["startingWealth", 40], ["materialText", 96], ["classes", 200]] as const) if (f[k] !== undefined) out.profile[k] = str(f[k], `${p}.${k}`, errors, max);
    }
  }
  if (raw.featData !== undefined) {
    const f = raw.featData, p = `${where}.featData`;
    if (!isObj(f)) errors.push(`${p}: esperado um bloco.`); else {
      only(f, Object.keys(out.featData), p, errors);
      if (f.group !== undefined) out.featData.group = oneOf(f.group, FEAT_GROUPS, `${p}.group`, errors, "");
      for (const [k, max] of [["prerequisite", 300], ["classes", 200], ["races", 200], ["skill", 64]] as const) if (f[k] !== undefined) out.featData[k] = str(f[k], `${p}.${k}`, errors, max);
    }
  }
  if (raw.refData !== undefined) {
    const r = raw.refData, p = `${where}.refData`;
    if (!isObj(r)) errors.push(`${p}: esperado um bloco.`); else {
      only(r, Object.keys(out.refData), p, errors);
      const en = [["kind", REF_KINDS], ["deityRank", DEITY_RANKS], ["hazardType", HAZARD_TYPES], ["delivery", HAZARD_DELIVERY], ["propertyTarget", PROPERTY_TARGETS], ["abilitySource", ABILITY_SOURCES], ["aura", ["", "arcane", "divine", "sylvan", "dark"]]] as const;
      for (const [k, list] of en) if (r[k] !== undefined) (out.refData as unknown as Record<string, string>)[k] = oneOf(r[k], list as readonly string[], `${p}.${k}`, errors, "");
      const txt = [["skills", 120], ["alignment", 16], ["domains", 200], ["grantedPower", 300], ["circleSpells", 600], ["duration", 32], ["effect", 96], ["sequela", 32], ["cost", 32], ["requirement", 96], ["leaderPrereq", 300], ["memberPrereq", 300], ["sourceName", 64], ["key", 80], ["family", 48]] as const;
      for (const [k, max] of txt) if (r[k] !== undefined) out.refData[k] = str(r[k], `${p}.${k}`, errors, max);
      for (const k of ["saveDc", "level", "degree"] as const) if (r[k] !== undefined) out.refData[k] = r[k] === null ? null : int(r[k], `${p}.${k}`, errors, 0, 100);
    }
  }
  if (raw.gear !== undefined) {
    const g = raw.gear, p = `${where}.gear`;
    if (!isObj(g)) errors.push(`${p}: esperado um bloco.`); else {
      only(g, Object.keys(out.gear), p, errors);
      if (g.kind !== undefined) out.gear.kind = oneOf(g.kind, GEAR_KINDS, `${p}.kind`, errors, "");
      for (const k of ["group", "material", "price"] as const) if (g[k] !== undefined) out.gear[k] = str(g[k], `${p}.${k}`, errors, 64);
      if (g.properties !== undefined) out.gear.properties = str(g.properties, `${p}.properties`, errors, 300);
      if (g.enhancement !== undefined) out.gear.enhancement = int(g.enhancement, `${p}.enhancement`, errors, 0, 20);
      const en = [["rarity", RARITIES], ["aura", AURAS], ["bodySlot", BODY_SLOTS], ["weaponClass", WEAPON_CLASSES], ["handed", HANDEDNESS], ["armorClass", ARMOR_CLASSES]] as const;
      for (const [k, list] of en) if (g[k] !== undefined) (out.gear as unknown as Record<string, string>)[k] = oneOf(g[k], list as readonly string[], `${p}.${k}`, errors, "");
      for (const k of ["damageLarge", "rangeText", "throwText", "spellFailure", "speedPenalty"] as const) if (g[k] !== undefined) out.gear[k] = str(g[k], `${p}.${k}`, errors, 32);
      if (g.special !== undefined) out.gear.special = str(g.special, `${p}.special`, errors, 64);
      if (g.mastery !== undefined) out.gear.mastery = str(g.mastery, `${p}.mastery`, errors, 96);
      if (g.spellRef !== undefined) out.gear.spellRef = str(g.spellRef, `${p}.spellRef`, errors, 96);
      for (const k of ["charges", "chargesMax"] as const) if (g[k] !== undefined) out.gear[k] = g[k] === null ? null : int(g[k], `${p}.${k}`, errors, 0, 1000);
      if (g.metal !== undefined) { if (typeof g.metal === "boolean") out.gear.metal = g.metal; else errors.push(`${p}.metal: esperado verdadeiro ou falso.`); }
      if (g.effect !== undefined) out.gear.effect = str(g.effect, `${p}.effect`, errors, 300);
      const nums = [["armorBonus", 0, 100], ["maxDex", 0, 100], ["checkPenalty", -100, 100], ["strengthReq", 0, 100]] as const;
      for (const [k, lo, hi] of nums) if (g[k] !== undefined) out.gear[k] = g[k] === null ? null : int(g[k], `${p}.${k}`, errors, lo, hi);
    }
  }
  if (raw.weapon !== undefined) {
    const w = raw.weapon, p = `${where}.weapon`;
    if (!isObj(w)) errors.push(`${p}: esperado um bloco.`); else {
      only(w, Object.keys(out.weapon), p, errors);
      const d = out.weapon;
      if (w.enabled !== undefined) { if (typeof w.enabled === "boolean") d.enabled = w.enabled; else errors.push(`${p}.enabled: use true ou false.`); }
      for (const k of ["count", "sides", "flat", "attackBonus", "critMin", "critMultiplier"] as const) if (w[k] !== undefined) d[k] = int(w[k], `${p}.${k}`, errors);
      if (w.damageType !== undefined) d.damageType = str(w.damageType, `${p}.damageType`, errors, 64);
      if (w.damageCategory !== undefined) d.damageCategory = oneOf(w.damageCategory, ["physical", "elemental", "other"], `${p}.damageCategory`, errors, "physical");
      if (w.attackAbility !== undefined) d.attackAbility = oneOf(w.attackAbility, ["str", "dex"], `${p}.attackAbility`, errors, "str");
      if (w.damageAbility !== undefined) d.damageAbility = oneOf(w.damageAbility, ["none", "str", "str15"], `${p}.damageAbility`, errors, "none");
    }
  }
  if (raw.rules !== undefined) {
    if (!isObj(raw.rules)) errors.push(`${where}.rules: esperado um bloco.`); else {
      only(raw.rules, RULE_SLOTS, `${where}.rules`, errors);
      for (const slot of RULE_SLOTS) {
        const r = raw.rules[slot]; if (r === undefined) continue; const p = `${where}.rules.${slot}`;
        if (!isObj(r)) { errors.push(`${p}: esperado um bloco.`); continue; }
        const base = emptyRule(); only(r, Object.keys(base), p, errors);
        const d: Record<string, unknown> = { ...base };
        d.kind = oneOf(r.kind ?? "none", ["none", "attackBonus", "damageFlat", "damageDice"], `${p}.kind`, errors, "none");
        for (const k of ["value", "count", "sides"] as const) if (r[k] !== undefined) d[k] = int(r[k], `${p}.${k}`, errors);
        for (const k of ["damageType", "requireTag", "forbidTag", "selfRequireTag", "selfForbidTag", "weaponDamageType"] as const) if (r[k] !== undefined) d[k] = str(r[k], `${p}.${k}`, errors, 64);
        if (r.damageCategory !== undefined) d.damageCategory = oneOf(r.damageCategory, ["physical", "elemental", "other"], `${p}.damageCategory`, errors, "physical");
        if (r.onlyAction !== undefined) d.onlyAction = oneOf(r.onlyAction, RULE_ACTIONS, `${p}.onlyAction`, errors, "any");
        (out.rules as unknown as Record<string, RuleSlot>)[slot] = d as unknown as RuleSlot;
      }
    }
  }
  if (raw.passive !== undefined) {
    if (!isObj(raw.passive)) errors.push(`${where}.passive: esperado um bloco.`); else {
      only(raw.passive, ["active", ...PASSIVE_SLOTS], `${where}.passive`, errors);
      const pd = out.passive as { active: string } & Record<string, unknown>;
      if (raw.passive.active !== undefined) pd.active = oneOf(raw.passive.active, ["auto", "on", "off"], `${where}.passive.active`, errors, "auto");
      for (const slot of PASSIVE_SLOTS) {
        const s = raw.passive[slot]; if (s === undefined) continue; const p = `${where}.passive.${slot}`;
        if (!isObj(s)) { errors.push(`${p}: esperado um bloco.`); continue; }
        only(s, ["stat", "bonusType", "value"], p, errors);
        pd[slot] = { stat: oneOf(s.stat ?? "none", PASSIVE_STATS, `${p}.stat`, errors, "none"), bonusType: oneOf(s.bonusType ?? "enhancement", BONUS_TYPE_IDS, `${p}.bonusType`, errors, "enhancement"), value: s.value === undefined ? 0 : int(s.value, `${p}.value`, errors) };
      }
    }
  }
  if (raw.classData !== undefined) {
    const p = `${where}.classData`, c = raw.classData;
    if (!isObj(c)) errors.push(`${p}: esperado um bloco.`); else {
      only(c, ["castAbility", "prepares", "skillPointsBase", "skillPointsAbility", "classSkills", "levels"], p, errors);
      const d = { castAbility: "" as ClassData["castAbility"], prepares: false, skillPointsBase: 0, skillPointsAbility: "int" as ClassData["skillPointsAbility"], classSkills: "", levels: emptyClassData().levels as Record<LevelKey, ClassRow> };
      if (c.castAbility !== undefined) d.castAbility = oneOf(c.castAbility, ["", ...SKILL_ABILITIES] as const, `${p}.castAbility`, errors, "");
      if (c.prepares !== undefined) { if (typeof c.prepares === "boolean") d.prepares = c.prepares; else errors.push(`${p}.prepares: esperado verdadeiro ou falso.`); }
      if (c.skillPointsBase !== undefined) d.skillPointsBase = int(c.skillPointsBase, `${p}.skillPointsBase`, errors, 0, 50);
      if (c.skillPointsAbility !== undefined) d.skillPointsAbility = oneOf(c.skillPointsAbility, SKILL_ABILITIES, `${p}.skillPointsAbility`, errors, "int");
      if (c.classSkills !== undefined) d.classSkills = str(c.classSkills, `${p}.classSkills`, errors, 1000);
      if (c.levels !== undefined) { if (!isObj(c.levels)) errors.push(`${p}.levels: esperado um bloco.`); else { only(c.levels, LEVEL_KEYS, `${p}.levels`, errors);
        for (const k of LEVEL_KEYS) { const r = c.levels[k]; if (r === undefined) continue; const q = `${p}.levels.${k}`; if (!isObj(r)) { errors.push(`${q}: esperado um bloco.`); continue; }
          only(r, ["bba", "fortitude", "reflex", "will", "features", "slots"], q, errors);
          d.levels[k] = { bba: r.bba === undefined ? 0 : int(r.bba, `${q}.bba`, errors, 0, 40), fortitude: r.fortitude === undefined ? 0 : int(r.fortitude, `${q}.fortitude`, errors, 0, 40), reflex: r.reflex === undefined ? 0 : int(r.reflex, `${q}.reflex`, errors, 0, 40),
            will: r.will === undefined ? 0 : int(r.will, `${q}.will`, errors, 0, 40), features: r.features === undefined ? "" : str(r.features, `${q}.features`, errors, 400), slots: r.slots === undefined ? "" : str(r.slots, `${q}.slots`, errors, 60) }; } } }
      out.classData = d;
    }
  }
  if (raw.spellData !== undefined) {
    const p = `${where}.spellData`, r = raw.spellData;
    if (!isObj(r)) errors.push(`${p}: esperado um bloco.`); else {
      const d = emptySpell() as unknown as Record<string, unknown>; only(r, Object.keys(d), p, errors);
      for (const k of Object.keys(d)) {
        if (r[k] === undefined) continue;
        if (k === "damageExtra") {
          const arr = r.damageExtra, ap = `${p}.damageExtra`;
          if (!Array.isArray(arr) || arr.length > 4) { errors.push(`${ap}: esperado uma lista de até 4 blocos.`); continue; }
          d.damageExtra = arr.map((dm, n) => { const dp = `${ap}[${n}]`, base = emptySpellDamage() as unknown as Record<string, unknown>; if (!isObj(dm)) { errors.push(`${dp}: esperado um bloco.`); return base; } only(dm, Object.keys(base), dp, errors); for (const kk of Object.keys(base)) if (dm[kk] !== undefined) { if (typeof base[kk] === "number") base[kk] = int(dm[kk], `${dp}.${kk}`, errors, 0, 1000); else if (kk === "category") base[kk] = oneOf(dm[kk], DAMAGE_CATEGORIES, `${dp}.category`, errors, "other"); else base[kk] = str(dm[kk], `${dp}.${kk}`, errors, 40); } return base; });
          continue;
        }
        if (k === "damage") {
          const dm = r.damage, dp = `${p}.damage`;
          if (!isObj(dm)) { errors.push(`${dp}: esperado um bloco.`); continue; }
          const base = emptySpellDamage() as unknown as Record<string, unknown>; only(dm, Object.keys(base), dp, errors);
          for (const kk of Object.keys(base)) if (dm[kk] !== undefined) {
            if (typeof base[kk] === "number") base[kk] = int(dm[kk], `${dp}.${kk}`, errors, 0, 1000);
            else if (kk === "category") base[kk] = oneOf(dm[kk], DAMAGE_CATEGORIES, `${dp}.category`, errors, "other");
            else base[kk] = str(dm[kk], `${dp}.${kk}`, errors, 40);
          }
          d.damage = base; continue;
        }
        const cur = d[k];
        if (typeof cur === "boolean") { if (typeof r[k] === "boolean") d[k] = r[k]; else errors.push(`${p}.${k}: use true ou false.`); }
        else if (k === "areaMeters") { const v = r[k]; if (typeof v === "number" && Number.isFinite(v) && Number.isInteger(v * 2) && v >= 0 && v <= 10000) d[k] = v; else errors.push(`${p}.${k}: use um número de 0 a 10000 (meios metros valem).`); }
        else if (typeof cur === "number") d[k] = int(r[k], `${p}.${k}`, errors, 0, 100000);
        else { const choices = ENUMS[k]; d[k] = choices ? oneOf(r[k], choices, `${p}.${k}`, errors, cur as string) : str(r[k], `${p}.${k}`, errors, 200); }
      }
      out.spellData = d as unknown as SpellData;
    }
  }
  if (raw.raceData !== undefined) {
    const p = `${where}.raceData`, r = raw.raceData;
    if (!isObj(r)) errors.push(`${p}: esperado um bloco.`); else {
      const base = emptyRace() as unknown as Record<string, number>; only(r, Object.keys(base), p, errors);
      for (const k of Object.keys(base)) if (r[k] !== undefined) base[k] = int(r[k], `${p}.${k}`, errors, -20, 20);
      out.raceData = base as unknown as RaceData;
    }
  }
  // As mesmas validações da tela (mensagens PT-BR): o que a tela recusaria, a importação também recusa.
  for (const i of validateRules(out.rules)) errors.push(`${where}: ${i.message}`);
  for (const i of validatePassive(out.passive)) errors.push(`${where}: ${i.message}`);
  if (out.category === "class") for (const m of validateClassData(out.classData).errors) errors.push(`${where}: ${m}`);
  if (out.category === "spell") for (const m of validateSpell(out.spellData)) errors.push(`${where}: ${m}`);
  if (out.category === "race" || out.category === "subtype") for (const m of validateRace(out.raceData)) errors.push(`${where}: ${m}`);
  return out;
}

/** Lê o JSON de exportação. Qualquer erro em qualquer item → nada é importado (a lista `errors` diz o que corrigir). */
export interface ParseOptions { requireSource?: boolean }
export function parseItemFile(text: string, opts: ParseOptions = {}): ParseResult {
  const errors: string[] = [], items: ItemDraft[] = [];
  let data: unknown;
  try { data = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { return { items, errors: ["O arquivo não é um JSON válido."] }; }
  if (!isObj(data) || data.format !== ITEM_FORMAT) return { items, errors: [`Este arquivo não é uma exportação de item do DnD Concept (esperado format "${ITEM_FORMAT}").`] };
  if (data.formatVersion !== ITEM_FORMAT_VERSION) return { items, errors: [`Versão do arquivo não suportada (esperada ${ITEM_FORMAT_VERSION}).`] };
  only(data, ["format", "formatVersion", "items"], "arquivo", errors);
  if (!Array.isArray(data.items) || data.items.length === 0) return { items, errors: [...errors, "O arquivo não tem itens."] };
  if (data.items.length > MAX_ITEMS_PER_FILE) return { items, errors: [`Máximo de ${MAX_ITEMS_PER_FILE} itens por arquivo.`] };
  data.items.forEach((raw, i) => {
    const where = `Item ${i + 1}`;
    if (!isObj(raw)) { errors.push(`${where}: esperado um bloco.`); return; }
    only(raw, ["name", "system"], where, errors);
    const name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!name || name.length > 100) errors.push(`${where}: o nome é obrigatório (até 100 caracteres).`);
    const system = parseSystem(raw.system, `${where}${name ? ` (${name})` : ""}`, errors);
    const bad = checkSource(system.source, opts.requireSource === true); if (bad) errors.push(`${where}${name ? ` (${name})` : ""}: ${bad}.`);
    items.push({ name, system });
  });
  return errors.length ? { items: [], errors } : { items, errors };
}

// ---------- Tabela de armas (CSV) ----------
export const WEAPON_COLUMNS = [
  { key: "name", title: "Nome", required: true, aliases: ["nome"] },
  { key: "dice", title: "Dado de dano", required: true, aliases: ["dado-de-dano", "dado", "dano"] },
  { key: "damageType", title: "Tipo de dano", required: true, aliases: ["tipo-de-dano", "tipo"] },
  { key: "critMin", title: "Ameaça mínima", required: true, aliases: ["ameaca-minima", "ameaca", "margem-de-ameaca"] },
  { key: "critMultiplier", title: "Multiplicador de crítico", required: true, aliases: ["multiplicador-de-critico", "multiplicador", "critico"] },
  { key: "category", title: "Categoria de dano", required: false, aliases: ["categoria-de-dano", "categoria"] },
  { key: "attackAbility", title: "Atributo do ataque", required: false, aliases: ["atributo-do-ataque", "atributo"] },
  { key: "damageAbility", title: "Soma ao dano", required: false, aliases: ["soma-ao-dano"] },
  { key: "flat", title: "Dano fixo", required: false, aliases: ["dano-fixo"] },
  { key: "attackBonus", title: "Bônus de ataque", required: false, aliases: ["bonus-de-ataque", "bonus-ataque"] },
  { key: "description", title: "Descrição", required: false, aliases: ["descricao", "notas"] },
  { key: "source", title: "Fonte", required: false, aliases: ["fonte", "livro"] }
] as const;
type ColKey = typeof WEAPON_COLUMNS[number]["key"];

/** Modelo para o Lucas preencher (UTF-8 com BOM, separador ";" — o Excel em português abre direto). Sem linhas de exemplo com valores de livro. */
export function weaponTemplateCsv(): string {
  const header = WEAPON_COLUMNS.map(c => c.title).join(";");
  const help = ["# Linhas que começam com # são ignoradas.",
    "# Obrigatórias: Nome, Dado de dano (ex.: 1d8), Tipo de dano (ex.: cortante), Ameaça mínima (2 a 20; ex.: 19) e Multiplicador de crítico (mínimo 2).",
    "# Opcionais: Categoria de dano (físico, elemental, outro), Atributo do ataque (força, destreza), Soma ao dano (nenhum, força, força 1,5), Dano fixo, Bônus de ataque, Descrição.",
    "# Fonte (ex.: DnD Concept_95, p.275): livro_versão, p.página. A importação exige a Fonte em toda linha.",
    "# Copie os valores do livro da sua mesa: o sistema não traz tabela de armas pronta."];
  return "\uFEFF" + [...help, header].join("\r\n") + "\r\n";
}

/** Divide o CSV em linhas/células (aspas duplas, separador ; , ou tab). Linhas vazias e comentários (#) saem. */
export function splitCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const firstData = clean.split(/\r?\n/).find(l => l.trim() !== "" && !l.trim().startsWith("#")) ?? "";
  const sep = [";", "\t", ","].map(s => [s, firstData.split(s).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const rows: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  const endRow = () => { row.push(cell); cell = ""; if (row.some(c => c.trim() !== "") && !(row[0] ?? "").trim().startsWith("#")) rows.push(row.map(c => c.trim())); row = []; };
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    if (quoted) { if (ch === '"') { if (clean[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n") endRow();
    else if (ch !== "\r") cell += ch;
  }
  if (cell !== "" || row.length) endRow();
  return rows;
}

const CATEGORY: Record<string, WeaponDraft["damageCategory"]> = { fisico: "physical", physical: "physical", elemental: "elemental", outro: "other", other: "other" };
const ABILITY: Record<string, WeaponDraft["attackAbility"]> = { forca: "str", for: "str", str: "str", destreza: "dex", des: "dex", dex: "dex" };
const DMGABILITY: Record<string, WeaponDraft["damageAbility"]> = { nenhum: "none", nenhuma: "none", none: "none", "": "none", forca: "str", for: "str", str: "str", "forca-1-5": "str15", "forca-15": "str15", "forca-x1-5": "str15", str15: "str15" };

/** Converte a tabela de armas em itens. Linha com erro → nenhuma importação (a lista diz linha e coluna). */
export function parseWeaponTable(text: string, opts: ParseOptions = {}): ParseResult {
  const rows = splitCsv(text), errors: string[] = [], items: ItemDraft[] = [];
  if (rows.length < 2) return { items, errors: ["A tabela precisa de uma linha de títulos e pelo menos uma arma."] };
  const header = rows[0]!.map(h => normalizeTag(h)), index = new Map<ColKey, number>();
  for (const col of WEAPON_COLUMNS) {
    const at = header.findIndex(h => h === normalizeTag(col.title) || (col.aliases as readonly string[]).includes(h));
    if (at >= 0) index.set(col.key, at); else if (col.required) errors.push(`Falta a coluna obrigatória "${col.title}".`);
  }
  if (errors.length) return { items, errors };
  if (rows.length - 1 > MAX_ITEMS_PER_FILE) return { items, errors: [`Máximo de ${MAX_ITEMS_PER_FILE} armas por tabela.`] };
  rows.slice(1).forEach((cells, n) => {
    const line = n + 2, cell = (k: ColKey) => (index.has(k) ? cells[index.get(k)!] ?? "" : ""), where = `Linha ${line}`;
    const num = (k: ColKey, label: string, min: number, max: number, empty?: number): number => {
      const raw = cell(k).replace(/^\+/, "").replace(/−/g, "-");
      if (raw === "" && empty !== undefined) return empty;
      if (!/^-?\d+$/.test(raw)) { errors.push(`${where}, coluna "${label}": informe um número inteiro (recebi "${cell(k)}").`); return 0; }
      const v = Number(raw); if (v < min || v > max) { errors.push(`${where}, coluna "${label}": o valor deve estar entre ${min} e ${max}.`); return 0; } return v;
    };
    const name = cell("name"); if (!name || name.length > 100) errors.push(`${where}, coluna "Nome": obrigatório (até 100 caracteres).`);
    const dice = /^(\d{1,2})\s*d\s*(\d{1,3})$/i.exec(cell("dice")); let count = 0, sides = 0;
    if (!dice) errors.push(`${where}, coluna "Dado de dano": use o formato 1d8 (recebi "${cell("dice")}").`); else { count = Number(dice[1]); sides = Number(dice[2]); if (count < 1 || count > 20 || sides < 2 || sides > 100) errors.push(`${where}, coluna "Dado de dano": de 1 a 20 dados com 2 a 100 faces.`); }
    const damageType = normalizeTag(cell("damageType")); if (!damageType) errors.push(`${where}, coluna "Tipo de dano": obrigatório (letras e números, ex.: cortante).`);
    const critMin = num("critMin", "Ameaça mínima", 2, 20), critMultiplier = num("critMultiplier", "Multiplicador de crítico", 2, 20);
    const pick = <T,>(k: ColKey, label: string, map: Record<string, T>, def: T): T => { const key = normalizeTag(cell(k).replace(/[,.]/g, "-").replace(/×|x(?=\d)/gi, "")); if (cell(k) === "") return def; if (key in map) return map[key]!; errors.push(`${where}, coluna "${label}": valor não reconhecido ("${cell(k)}"). Aceitos: ${Object.keys(map).filter(x => x).join(", ")}.`); return def; };
    const system = emptySystem();
    system.weapon = { enabled: true, count, sides, damageType, damageCategory: pick("category", "Categoria de dano", CATEGORY, "physical"), flat: num("flat", "Dano fixo", -1000, 1000, 0),
      attackAbility: pick("attackAbility", "Atributo do ataque", ABILITY, "str"), damageAbility: pick("damageAbility", "Soma ao dano", DMGABILITY, "none"), attackBonus: num("attackBonus", "Bônus de ataque", -1000, 1000, 0), critMin, critMultiplier };
    system.source = cell("source"); { const bad = checkSource(system.source, opts.requireSource === true); if (bad) errors.push(`${where}, coluna "Fonte": ${bad}.`); }
    system.description = cell("description").slice(0, 30000); system.notes = "Importada de tabela local; confira os valores com o livro.";
    items.push({ name, system });
  });
  return errors.length ? { items: [], errors } : { items, errors };
}
