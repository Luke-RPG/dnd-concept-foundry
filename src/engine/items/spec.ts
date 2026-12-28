/**
 * AUT-10 (ADR-070) — especificação de automação gravada NO PRÓPRIO ITEM (`system.auto`, JSON) e tabela de curadoria em texto.
 * O item leva a automação consigo (renomear ou levar a outro mundo não a perde). Só mecânica; sem código do conteúdo. Puro.
 */
import { parseEffects } from "../effects/item-effects.js";
import { SKILL_CATALOG } from "../progression/skills.js";
import { parseUses, type UsesDef } from "./uses.js";
import type { UseFx } from "../../data/item-automation.js";

export interface AutoSpec {
  /** código estável (slug) */ readonly id?: string;
  /** linhas de efeito vestido/passivo (ADR-061, inclusive «| quando») */ readonly effects?: string;
  /** usos: «mod:sab/dia» */ readonly uses?: string;
  /** lista de opções para a janela de escolha (só na tabela; não vai para o item): «?Pergunta\nOpção…» */ readonly choices?: string;
  /** o que o botão Ativar/Usar faz */ readonly use?: UseFx;
  /** parte que o sistema não resolve (lembrete no chat e na ficha) */ readonly note?: string;
  /** regras da arma (dano extra/ataque, até 4), uma por « ; »: «dados 3d4 radiante alvo=animal», «ataque +2», «dano +1» */ readonly rules?: string;
}
export interface ItemAuto { readonly id: string; readonly effects: string; readonly uses: UsesDef | null; readonly use: UseFx | null; readonly note: string; readonly rules: string; /** ADR-086: dados extras da arma (Impactante) */ readonly extraDice?: number }
export const slugOf = (name: string): string => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

import { isFormula } from "./formula.js";
export const REACT_TRIGGERS: readonly string[] = ["dano", "critico", "brutal", "maciço", "pv-30", "pv-10", "cura", "falha-fort", "falha-ref", "falha-von", "sucesso-fort", "sucesso-ref", "sucesso-von", "morte"];
const USE_KEYS = ["all", "heal", "stamina", "slot", "slotUpTo", "temp", "tempF", "spends", "summon", "cure", "fx", "note", "cast", "castAbility", "castPick", "castDraw", "cards", "grapple", "adjustObject", "conjureWeapon", "guideSaves", "regain", "slots", "dailyRoll", "revive", "keep", "dmg", "arm", "save", "spendsN", "selfHalf", "chance", "menu", "react", "absorb", "over", "cost", "count", "baseUp"];
/** Valida um UseFx vindo de texto/JSON (desconhecido → null). */
export function cleanUse(raw: unknown): UseFx | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>; const out: Record<string, unknown> = {};
  for (const k of Object.keys(o)) if (!USE_KEYS.includes(k)) return null;
  if (o.heal !== undefined) { if (typeof o.heal !== "string" || !/^\d{1,2}d\d{1,3}([+-]\d{1,3})?$|^\d{1,3}$/.test(o.heal) && !isFormula(o.heal.replace(/\{dado\}/g, "1d8").replace(/\{\d{1,2}d\d{1,3}\*refinos\}/g, "1d8"))) return null; out.heal = o.heal; }
  if (o.tempF !== undefined) { if (typeof o.tempF !== "string" || !isFormula(o.tempF)) return null; out.tempF = o.tempF; }   // pode ter dados («1d6+1d10+1d12», «1d20+nivel+mod:car»): rolados ao usar
  if (o.summon !== undefined) { const sm = o.summon as { seconds?: unknown } | null; if (typeof sm !== "object" || sm === null || Object.keys(sm).some(k => k !== "seconds") || !(sm.seconds === null || (typeof sm.seconds === "number" && Number.isSafeInteger(sm.seconds) && sm.seconds >= 6 && sm.seconds <= 86400 * 30))) return null; out.summon = { seconds: sm.seconds }; }
  if (o.menu !== undefined) {
    if (!Array.isArray(o.menu) || o.menu.length < 1 || o.menu.length > 300) return null; const FL = ["salgado", "doce", "amargo", "azedo", "umami"]; const menu: unknown[] = [];
    for (const m of o.menu as { n?: unknown; g?: unknown; u?: unknown; f?: unknown }[]) {
      if (typeof m !== "object" || m === null || typeof m.n !== "string" || m.n.length < 1 || m.n.length > 80 || (m.g !== undefined && (typeof m.g !== "string" || m.g.length > 40))) return null;
      const u = cleanUse(m.u ?? {}); if (!u || u.menu) return null; const f: Record<string, unknown> = {};
      if (m.f !== undefined) { if (typeof m.f !== "object" || m.f === null) return null; for (const [k, v] of Object.entries(m.f as Record<string, { sec?: unknown }>)) { if (!FL.includes(k) || typeof v !== "object" || v === null) return null; const { sec, ...rest } = v; if (sec !== undefined && (typeof sec !== "number" || !Number.isInteger(sec) || sec < 1 || sec > 864000)) return null; const fu = cleanUse(rest); if (!fu || fu.menu) return null; f[k] = { ...fu, ...(sec !== undefined ? { sec } : {}) }; } }
      menu.push({ n: m.n, ...(m.g ? { g: m.g } : {}), u, ...(Object.keys(f).length ? { f } : {}) });
    }
    out.menu = menu;
  }
  if (o.save !== undefined) { const s = o.save as { kind?: unknown; cd?: unknown; effect?: unknown }; if (typeof s !== "object" || s === null || !(["fortitude", "reflex", "will"] as unknown[]).includes(s.kind) || typeof s.cd !== "string" || !isFormula(s.cd) || !(["negates", "half"] as unknown[]).includes(s.effect)) return null; out.save = { kind: s.kind as "fortitude" | "reflex" | "will", cd: s.cd, effect: s.effect as "negates" | "half" }; const th = (s as { then?: { kind?: unknown; cond?: unknown; rounds?: unknown; scope?: unknown } }).then; if (th !== undefined) { const at = (th as { attr?: { dice?: unknown; keys?: unknown; seconds?: unknown } }).attr; let attr: { dice: string; keys: string[]; seconds: number } | undefined; if (at !== undefined) { if (typeof at !== "object" || at === null || typeof at.dice !== "string" || !/^\d{1,2}d\d{1,3}$/.test(at.dice) || !Array.isArray(at.keys) || !at.keys.length || at.keys.length > 6 || at.keys.some(k => !["for", "des", "con", "int", "sab", "car"].includes(k as string)) || typeof at.seconds !== "number" || !Number.isInteger(at.seconds) || at.seconds < 6 || at.seconds > 86400) return null; attr = { dice: at.dice, keys: at.keys as string[], seconds: at.seconds }; } if (typeof th !== "object" || th === null || !(["fortitude", "reflex", "will"] as unknown[]).includes(th.kind) || typeof th.cond !== "string" || th.cond.length > 40 || typeof th.rounds !== "number" || !Number.isInteger(th.rounds) || th.rounds < 1 || th.rounds > 100 || !(["failed", "all"] as unknown[]).includes(th.scope)) return null; out.save = { kind: s.kind as "fortitude" | "reflex" | "will", cd: s.cd, effect: s.effect as "negates" | "half", then: { kind: th.kind as "fortitude" | "reflex" | "will", cond: th.cond, rounds: th.rounds, scope: th.scope as "failed" | "all", ...(attr ? { attr } : {}) } }; } }
  if (o.spendsN !== undefined) { if (typeof o.spendsN !== "number" || !Number.isInteger(o.spendsN) || o.spendsN < 1 || o.spendsN > 99) return null; out.spendsN = o.spendsN; }
  if (o.react !== undefined) { if (!Array.isArray(o.react) || !o.react.length || o.react.length > 6 || !o.react.every(x => typeof x === "string" && REACT_TRIGGERS.includes(x))) return null; out.react = [...new Set(o.react as string[])]; }
  if (o.cost !== undefined) { if (!Number.isInteger(o.cost) || (o.cost as number) < 1 || (o.cost as number) > 9) return null; out.cost = o.cost as number; }
  if (o.count !== undefined) { if (!Number.isInteger(o.count) || (o.count as number) < 2 || (o.count as number) > 20) return null; out.count = o.count as number; }
  if (o.baseUp !== undefined) { if (typeof o.baseUp !== "string" || !/^(str|dex|con|int|wis|cha):(\d{1,2}|\{v\})$/.test(o.baseUp)) return null; out.baseUp = o.baseUp; }   // 1.1.0: livro de atributo — soma N ao VALOR BASE (permanente)
  if (o.over !== undefined) { if (typeof o.over !== "string" || !/^[a-z0-9-]{2,80}$/.test(o.over)) return null; out.over = o.over; }
  if (o.absorb !== undefined) { const a = o.absorb as { types?: unknown; sources?: unknown; heal?: unknown }; if (typeof a !== "object" || a === null || Object.keys(a).some(k => !["types", "sources", "heal"].includes(k)) || !Array.isArray(a.types) || a.types.length > 8 || !a.types.every(x => typeof x === "string" && /^[a-z]{3,16}$/.test(x)) || (a.sources !== undefined && (!Array.isArray(a.sources) || !a.sources.every(x => x === "critico" || x === "brutal"))) || (a.heal !== undefined && typeof a.heal !== "boolean") || (!a.types.length && !(a.sources as unknown[] | undefined)?.length)) return null; out.absorb = { types: a.types as string[], ...(a.sources ? { sources: a.sources as string[] } : {}), ...(a.heal ? { heal: true } : {}) }; }
  if (o.selfHalf !== undefined) { if (o.selfHalf !== true) return null; out.selfHalf = true; }
  if (o.chance !== undefined) { if (typeof o.chance !== "string" || !isFormula(o.chance)) return null; out.chance = o.chance; }
  if (o.spends !== undefined) { if (typeof o.spends !== "string" || !/^[a-z0-9-]{2,80}$/.test(o.spends)) return null; out.spends = o.spends; }
  if (o.dmg !== undefined) { if (typeof o.dmg !== "string" || o.dmg.length > 200 || !o.dmg.split(", ").every(p => /^(\d{1,2}d\d{1,3}|\d{1,4}|\{dado\}|\{pvtemp\}|\{mesmos:\d{1,3}\}|\{n:[0-9a-z=,+]{3,120}\})([+-](\d{1,3}|\d{1,2}d\d{1,3}|mod:(for|des|con|int|sab|car)))*\s[a-z]{3,12}$/.test(p))) return null; out.dmg = o.dmg; }   // várias parcelas: «3d10+3 fogo, 3d10+3 frio»
  for (const k of ["stamina", "slot", "temp"]) if (o[k] !== undefined) { if (typeof o[k] !== "number" || !Number.isSafeInteger(o[k]) || (o[k] as number) < 0 || (o[k] as number) > 999) return null; out[k] = o[k]; }
  for (const k of ["slotUpTo", "keep", "all"]) if (o[k] !== undefined) { if (typeof o[k] !== "boolean") return null; out[k] = o[k]; }
  if (o.cure !== undefined) { if (!Array.isArray(o.cure) || o.cure.length > 12 || !o.cure.every(c => typeof c === "string" && c.length <= 60)) return null; out.cure = o.cure; }
  if (o.fx !== undefined) {
    const f = o.fx as { lines?: unknown; seconds?: unknown; rounds?: unknown }; if (typeof f !== "object" || f === null || typeof f.lines !== "string" || f.lines.length > 600) return null;
    if (f.seconds !== null && (typeof f.seconds !== "number" || !Number.isSafeInteger(f.seconds) || f.seconds < 0)) return null;
    if (parseEffects(f.lines.replace(/\{meio:(str|dex|int|wis|cha)\}/g, "1").replace(/\{dado\}/g, "1d4").replace(/\{mesmos:\d{1,3}\}/g, "1d4")  .replace(/\{qtd\}/g, "1").replace(/\{n:[0-9a-z=,+]{3,160}\}/g, "1").replace(/\{\d{1,2}d\d{1,3}\*refinos\}/g, "1d4").replace(/\{f:[^}]{1,40}\}/g, "1")).errors.length) return null; if (f.rounds !== undefined && (typeof f.rounds !== "string" || !isFormula(f.rounds) || /\dd\d/.test(f.rounds))) return null;
    out.fx = { lines: f.lines, seconds: f.seconds, ...(f.rounds ? { rounds: f.rounds } : {}) };
  }
  if (o.arm !== undefined) {
    const a = o.arm as { rules?: unknown; attacks?: unknown; seconds?: unknown; ammo?: unknown }; if (typeof a !== "object" || a === null || typeof a.rules !== "string" || a.rules.length > 400 || !rulesFromText(a.rules.replace(/\{for\}/g, "+1"))) return null;
    const arm: { rules: string; attacks?: number; seconds?: number; ammo?: boolean } = { rules: a.rules };
    if (a.attacks !== undefined) { if (typeof a.attacks !== "number" || !Number.isSafeInteger(a.attacks) || a.attacks < 1 || a.attacks > 99) return null; arm.attacks = a.attacks; }
    if (a.seconds !== undefined) { if (typeof a.seconds !== "number" || !Number.isSafeInteger(a.seconds) || a.seconds < 1) return null; arm.seconds = a.seconds; }
    if (a.ammo !== undefined) { if (typeof a.ammo !== "boolean") return null; arm.ammo = a.ammo; }
    out.arm = arm;
  }
  if (o.revive !== undefined) { if (!Number.isInteger(o.revive) || (o.revive as number) < 1 || (o.revive as number) > 100) return null; out.revive = o.revive as number; }
  if (o.dailyRoll !== undefined) { if (typeof o.dailyRoll !== "string" || !/^\d{1,2}d\d{1,3}$/.test(o.dailyRoll)) return null; out.dailyRoll = o.dailyRoll; }
  if (o.slots !== undefined) {
    const x = o.slots as Record<string, unknown>; if (typeof x !== "object" || x === null) return null; const circ = (v: unknown): v is number[] => Array.isArray(v) && v.length >= 1 && v.length <= 9 && v.every(n => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 9); const out2: Record<string, unknown> = {};
    if (x.spend !== undefined) { const sp = x.spend as { n?: unknown; from?: unknown }; if (!Number.isInteger(sp?.n) || (sp.n as number) < 1 || (sp.n as number) > 9 || !circ(sp.from)) return null; out2.spend = { n: sp.n, from: sp.from }; }
    if (x.regain !== undefined) { const rg = x.regain as { all?: unknown; count?: unknown; list?: unknown }; const r2: Record<string, unknown> = {}; if (rg.all !== undefined) { if (!circ(rg.all)) return null; r2.all = rg.all; } if (rg.list !== undefined) { if (!circ(rg.list)) return null; r2.list = rg.list; } if (rg.count !== undefined) { if (!Number.isInteger(rg.count) || (rg.count as number) < 1 || (rg.count as number) > 20) return null; r2.count = rg.count; } out2.regain = r2; }
    if (x.regainDice !== undefined) { if (typeof x.regainDice !== "string" || !/^\d{1,2}d\d{1,3}(\+\d{1,3})?$/.test(x.regainDice)) return null; out2.regainDice = x.regainDice; }
    if (x.hurt !== undefined) { if (typeof x.hurt !== "string" || !/^\d{1,2}d\d{1,3}(\+\d{1,3})?$/.test(x.hurt)) return null; out2.hurt = x.hurt; }
    out.slots = out2;
  }
  if (o.regain !== undefined) { if (typeof o.regain !== "string" || !/^[^:]{2,40}:(\d{1,2}d\d{1,3}|\d{1,3})$/.test(o.regain)) return null; out.regain = o.regain; }
  if (o.conjureWeapon !== undefined) { const c = o.conjureWeapon as { classes?: unknown; one?: unknown; seconds?: unknown; rounds?: unknown; extra?: unknown; exoticFeat?: unknown }; if (!c || !Array.isArray(c.classes) || (!c.classes.length && !(Array.isArray(c.extra) && c.extra.length)) || !c.classes.every(k => k === "simple" || k === "martial" || k === "exotic")) return null; if (c.seconds !== undefined && (!Number.isInteger(c.seconds) || (c.seconds as number) < 6 || (c.seconds as number) > 86400)) return null; if (c.rounds !== undefined && (typeof c.rounds !== "string" || !isFormula(c.rounds))) return null; if (c.extra !== undefined && (!Array.isArray(c.extra) || !c.extra.every(x => typeof x === "string" && x.length <= 60))) return null; out.conjureWeapon = { classes: c.classes, ...(c.one === true ? { one: true } : {}), ...(c.seconds !== undefined ? { seconds: c.seconds } : {}), ...(c.rounds !== undefined ? { rounds: c.rounds } : {}), ...(c.extra ? { extra: c.extra } : {}), ...(typeof c.exoticFeat === "string" ? { exoticFeat: c.exoticFeat.slice(0, 60) } : {}) } as never; }
  if (o.adjustObject !== undefined) { const j = o.adjustObject as Record<string, unknown>, n = (v: unknown, hi: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= hi; if (!j || !n(j.hardness, 50) || !n(j.hp, 500) || !n(j.attack, 10) || !n(j.maxKg, 100) || typeof j.hours !== "string" || !isFormula(j.hours)) return null; out.adjustObject = { hardness: j.hardness, hp: j.hp, attack: j.attack, maxKg: j.maxKg, hours: j.hours } as never; }
  if (o.grapple !== undefined) { const gp = o.grapple as { cd?: unknown; maxSize?: unknown }; if (!gp || typeof gp.cd !== "string" || !isFormula(gp.cd)) return null; if (gp.maxSize !== undefined && !(typeof gp.maxSize === "string" && ["small", "medium", "large", "huge", "gargantuan", "colossal"].includes(gp.maxSize))) return null; out.grapple = { cd: gp.cd, ...(gp.maxSize ? { maxSize: gp.maxSize } : {}) } as never; }
  if (o.guideSaves !== undefined) { if (o.guideSaves !== true) return null; out.guideSaves = true; }
  if (o.cards !== undefined) { if (o.cards !== true) return null; out.cards = true; }
  if (o.castDraw !== undefined) { if (typeof o.castDraw !== "string" || !/^(random|ask:(arcane|divine|dark|wild|any):(<=)?[0-9])$/.test(o.castDraw)) return null; out.castDraw = o.castDraw; }
  if (o.castPick !== undefined) { if (typeof o.castPick !== "string" || !/^(arcane|divine|dark|wild|any):(<=)?[0-9]$/.test(o.castPick)) return null; out.castPick = o.castPick; }
  if (o.castAbility !== undefined) { if (o.castAbility !== "int" && o.castAbility !== "sab" && o.castAbility !== "car") return null; out.castAbility = o.castAbility; }
  for (const k of ["note", "cast"]) if (o[k] !== undefined) { if (typeof o[k] !== "string" || (o[k] as string).length > 400) return null; out[k] = o[k]; }
  return out as UseFx;
}
/** Marcadores de escolha (ADR-070): o jogador escolhe uma vez na ficha; aqui só para validar o texto com valores de teste. */
const DUMMY: Readonly<Record<string, string>> = { resistencia: "fortitude", escolha1: "acrobacia", escolha2: "acrobacia", escolha3: "acrobacia", escolha4: "acrobacia", pericia: "acrobacia", conhecimento: "conhecimento-arcano", escola: "abjuracao", elemento: "fogo", arma: "espada", atributo: "forca" };
export const CHOICE_RE = /\{(pericia|conhecimento|escola|elemento|arma|atributo|resistencia|escolha[1-4])\}/g;
/** «opcao> linha»: a linha só vale se a opção escolhida na ficha for «opcao». «{valor}»/«{dado}»: número/dado da tabela da classe (resolvidos na ficha). */
export const BRANCH_RE = /^([a-z0-9|-]{2,400})>\s*/;
export const probeChoice = (s: string): string => s.replace(/\{n:((?:\d{1,2}=[^,}]{1,24},?){1,20})\}/g, (_m, body: string) => (body.split(",").pop() ?? "1=1").split("=")[1] ?? "1").replace(CHOICE_RE, (_m, k: string) => DUMMY[k]!).replace(/\{valor(:[a-z0-9-]+)?\}/g, "3").replace(/\{dado(:[a-z0-9-]+)?\}/g, "1d4").replace(/\{mesmos:\d{1,3}\}/g, "1d4").replace(/\{qtd\}/g, "1").split("\n").map(l => l.replace(BRANCH_RE, "")).join("\n");
export function parseAutoSpec(json: string): AutoSpec | null {
  const s = json.trim(); if (!s) return null;
  let raw: unknown; try { raw = JSON.parse(s); } catch { return null; }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>; const out: { id?: string; effects?: string; uses?: string; use?: UseFx; note?: string; rules?: string } = {};
  for (const k of Object.keys(o)) if (!["id", "effects", "uses", "use", "note", "rules"].includes(k)) return null;
  if (o.rules !== undefined) { if (typeof o.rules !== "string" || o.rules.length > 600 || !rulesFromText(o.rules)) return null; out.rules = o.rules; }
  if (o.id !== undefined) { if (typeof o.id !== "string" || !/^[a-z0-9-]{1,80}$/.test(o.id)) return null; out.id = o.id; }
  if (o.effects !== undefined) { if (typeof o.effects !== "string" || o.effects.length > 3000 || parseEffects(probeChoice(o.effects)).errors.length) return null; out.effects = o.effects; }
  if (o.uses !== undefined) { if (typeof o.uses !== "string" || !parseUses(o.uses)) return null; out.uses = o.uses; }
  if (o.use !== undefined) { const u = cleanUse(o.use); if (!u) return null; out.use = u; }
  if (o.note !== undefined) { if (typeof o.note !== "string" || o.note.length > 600) return null; out.note = o.note; }
  return out;
}
export const specToItemAuto = (s: AutoSpec, fallbackId: string): ItemAuto => ({ id: s.id ?? fallbackId, effects: s.effects ?? "", uses: s.uses ? parseUses(s.uses) : null, use: s.use ?? null, note: s.note ?? "", rules: s.rules ?? "" });

/**
 * Tabela de curadoria em texto: `Nome :: usos :: efeitos :: uso(JSON) :: nota`, linhas «#» são comentário.
 * «efeitos» separa linhas por « ; ». Nome com «{v}» no efeito vale para variantes «Nome +N».
 */
export interface TableRow { readonly name: string; readonly spec: AutoSpec }
/** «@fisicas», «@mentais», «@sociais», «@pericias», «@conhecimentos»: lista de perícias do catálogo, uma por linha. */
export function expandChoiceMacros(text: string): string {
  const names = (f: (s: (typeof SKILL_CATALOG)[number]) => boolean): string => SKILL_CATALOG.filter(f).map(s => s.name).join("\n");
  return text.replace(/^@(fisicas|mentais|sociais|pericias|conhecimentos)$/gm, (_m, k: string) => names(s => k === "pericias" || (k === "conhecimentos" ? s.id.startsWith("conhecimento-") : s.group === ({ fisicas: "physical", mentais: "mental", sociais: "social" } as Record<string, string>)[k])));
}
export function parseTable(text: string): { readonly rows: readonly TableRow[]; readonly errors: readonly string[] } {
  const rows: TableRow[] = [], errors: string[] = [];
  for (const [n, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const [name = "", uses = "", fx = "", use = "", note = "", ruleText = "", choiceText = ""] = line.replace(/(\s::)+\s*$/, "").split(/\s::\s/).map(s => s.trim());
    if (!name) { errors.push(`linha ${n + 1}: sem nome`); continue; }
    const probe = (s: string) => probeChoice(s.replace(/\{v\}/g, "2"));
    const spec: { id?: string; effects?: string; uses?: string; use?: UseFx; note?: string; rules?: string; choices?: string } = { id: slugOf(name) };
    if (choiceText) spec.choices = expandChoiceMacros(choiceText.replace(/\s;;\s/g, "\n"));   // opções separadas por « ;; »
    if (uses) { if (!parseUses(uses)) { errors.push(`${name}: usos «${uses}» inválido`); continue; } spec.uses = uses; }
    if (fx) { const e = fx.split(/\s;\s/).join("\n"); const r = parseEffects(probe(e)); if (r.errors.length) { errors.push(`${name}: ${r.errors[0]}`); continue; } spec.effects = e; }
    if (use) { let j: unknown; try { j = JSON.parse(probe(use)); } catch { errors.push(`${name}: uso não é JSON`); continue; } const u = cleanUse(j); if (!u) { errors.push(`${name}: uso inválido`); continue; } spec.use = { ...u, ...(u.fx ? { fx: { lines: (JSON.parse(use) as { fx: { lines: string } }).fx.lines, seconds: u.fx.seconds, ...(u.fx.rounds ? { rounds: u.fx.rounds } : {}) } } : {}), ...(u.baseUp ? { baseUp: (JSON.parse(use) as { baseUp: string }).baseUp } : {}) }; }
    if (ruleText) { if (!rulesFromText(ruleText)) { errors.push(`${name}: regras da arma inválidas`); continue; } spec.rules = ruleText; }
    if (note) spec.note = note.slice(0, 600);
    rows.push({ name, spec });
  }
  return { rows, errors };
}

/** Regras de arma em texto → 4 espaços do ADR-042 (null se inválido). Entradas: «ataque +2», «dano +1», «dados 2d6 radiante» + «alvo=tag», «acao=charge|attack|full-attack». */
import { emptyRule, normalizeTag, RULE_SLOTS, type ItemRules, type RuleSlot } from "../combat/item-rules.js";
const ELEMENTAL = ["fogo", "frio", "acido", "eletrico", "sonico"];
export function rulesFromText(text: string): ItemRules | null {
  const parts = text.split(/\s;\s|;/).map(s => s.trim()).filter(Boolean); if (!parts.length || parts.length > RULE_SLOTS.length) return null;
  const slots: RuleSlot[] = [];
  for (const p of parts) {
    const t = p.split(/\s+/), kind = t[0]; let r: RuleSlot = { ...emptyRule() };
    if (kind === "dano" && /^[a-z]{3,16}$/.test(t[2] ?? "") && t[2] !== "critico" && t[2] !== "brutal") { const v = Number((t[1] ?? "").replace(/^\+/, "")); if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 99) return null; r = { ...r, kind: "damageFlat", value: v, damageType: t[2]!, damageCategory: ELEMENTAL.includes(t[2]!) ? "elemental" : "other" }; t.splice(2, 1); }
    else if (kind === "margem" || kind === "multiplicador") { const v = Number((t[1] ?? "").replace(/^\+/, "")); if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 9) return null; r = { ...r, kind: kind === "margem" ? "critMargin" : "critMult", value: v }; }
    else if (kind === "dado-passo") { const v = Number((t[1] ?? "").replace(/^\+/, "")); if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 3) return null; r = { ...r, kind: "dieStep", value: v }; }
    else if (kind === "confirma") { const v = Number((t[1] ?? "").replace(/^\+/, "")); if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 99) return null; r = { ...r, kind: "confirmBonus", value: v }; }
    else if (kind === "ataque" || kind === "dano") { const v = Number((t[1] ?? "").replace(/^\+/, "")); if (!Number.isSafeInteger(v) || v === 0 || Math.abs(v) > 99) return null; r = { ...r, kind: kind === "ataque" ? "attackBonus" : "damageFlat", value: v }; }
    else if (kind === "dados") { const m = /^(\d{1,2})d(\d{1,3})$/.exec(t[1] ?? ""); if (!m) return null; r = { ...r, kind: "damageDice", count: Number(m[1]), sides: Number(m[2]) }; }
    else return null;
    for (const w of t.slice(2)) {
      if (w.startsWith("alvo=")) { const g = normalizeTag(w.slice(5)); if (!g) return null; r = { ...r, requireTag: g }; }
      else if (w === "critico") r = { ...r, critOnly: true };
      else if (w === "critico*") r = { ...r, critOnly: true, critPerMult: true };
      else if (w === "brutal") r = { ...r, brutalOnly: true };
      else if (w.startsWith("arma=")) { const g = normalizeTag(w.slice(5)); if (!g) return null; r = { ...r, weaponDamageType: g }; }
      else if (w.startsWith("eu=")) { const g = normalizeTag(w.slice(3)); if (!g) return null; r = { ...r, selfRequireTag: g }; }
      else if (w.startsWith("acao=")) { const a = w.slice(5); if (!["attack", "full-attack", "charge"].includes(a)) return null; r = { ...r, onlyAction: a as RuleSlot["onlyAction"] }; }
      else if (kind === "dados" && /^[a-z]{3,16}$/.test(w) && r.damageType === "") r = { ...r, damageType: w, damageCategory: ELEMENTAL.includes(w) ? "elemental" : "other" };
      else return null;
    }
    slots.push(r);
  }
  return Object.fromEntries(RULE_SLOTS.map((k, i) => [k, slots[i] ?? { ...emptyRule() }])) as unknown as ItemRules;
}
