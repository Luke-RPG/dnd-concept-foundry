/**
 * F3-03 — Sequência de dano (motor puro). Especificação: docs/DAMAGE-SEQUENCE.md, ADR-039.
 * Duas fases sem RNG interno: planDamageRolls() diz o que rolar; resolveDamage() recebe os resultados.
 * Nada aqui altera documentos: devolve o novo estado de PV como dados.
 */
import { object, list, id, integer, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export type DamageCategory = "physical" | "elemental" | "other";
export type WoundState = "none" | "bruised" | "wounded" | "grave";
export interface DiceSpec { readonly count: number; readonly sides: number; readonly critOnly?: boolean; readonly critPerMult?: boolean }
export interface RollRequest { readonly key: string; readonly count: number; readonly sides: number }

const MAX_COMPONENTS = 8;
const SIZE_BASE: Readonly<Record<string, number | null>> = { small: 30, medium: 50, large: 60, huge: 90, gargantuan: null, immense: null, colossal: null };   // «gargantuan» é a chave do Imenso na ficha (rules.ts); «immense» fica por compatibilidade

/** Machucado ≤50%, Ferido ≤30%, Ferido Gravemente ≤10% (ADR-039 e p.10); divisão arredonda para baixo. */
export function woundState(hp: number, maxHp: number): WoundState {
  const at = (pct: number) => hp <= Math.floor((maxHp * pct) / 100);
  return at(10) ? "grave" : at(30) ? "wounded" : at(50) ? "bruised" : "none";
}
const DEALT_PENALTY: Readonly<Record<WoundState, DiceSpec | null>> = { none: null, bruised: { count: 1, sides: 3 }, wounded: { count: 1, sides: 4 }, grave: { count: 1, sides: 6 } };
const RECEIVED_EXTRA: Readonly<Record<WoundState, readonly number[]>> = { none: [], bruised: [4], wounded: [4, 8], grave: [4, 8, 12] };

interface Component { readonly id: string; readonly type: string; readonly category: DamageCategory; readonly weapon: DiceSpec | null; readonly extra: readonly DiceSpec[]; readonly flat: number; readonly critFlat: number; readonly brutalFlat: number; readonly source: string }
/** Reserva que corta dano (itens como Amuleto da Proteção Corporal): corta, em ordem, o dano de `types` (e, se pedido, de golpes críticos/brutais) até esvaziar. */
export interface AbsorbPool { readonly id: string; readonly pool: number; readonly types: readonly string[]; readonly sources: readonly string[] }
interface Defenses { readonly absorb: readonly AbsorbPool[]; readonly immune: readonly string[]; readonly vulnerable: readonly string[]; readonly rd: { readonly amount: number; readonly except: string | null } | null; /** outras RD do mesmo alvo (ex.: 5/cortante e 3/mágico): em cada golpe vale só a que mais corta (RD não soma) */ readonly rdAlt: readonly { readonly amount: number; readonly except: string | null }[]; readonly resist: ReadonlyMap<string, number>; readonly percent: number }
interface Hp { readonly current: number; readonly max: number; readonly temp: readonly { readonly sourceId: string; readonly amount: number }[] }
interface Parsed {
  readonly components: readonly Component[]; readonly critMultiplier: number; readonly brutal: boolean; readonly brutalDice: number;
  readonly attackerWound: WoundState; readonly targetWound: WoundState; readonly targetFlatExtra: number; readonly penaltyDice: readonly DiceSpec[];
  readonly defenses: Defenses; readonly hp: Hp; readonly size: string; readonly con: number; readonly staminaMax: number;
}

const ROOT = ["components", "critMultiplier", "brutal", "attackerHp", "target", "rolls", "brutalDice", "penaltyDice"];
const TARGET = ["hp", "size", "con", "staminaMax", "flatExtra", "defenses"];

function bool(v: unknown, p: string): boolean { if (typeof v !== "boolean") fail("invalid-boolean", p, "Informe verdadeiro ou falso."); return v; }
function dice(v: unknown, p: string): DiceSpec {
  const d = object(v, p, ["count", "sides", "critOnly", "critPerMult"], ["count", "sides"]); const count = integer(d.count, `${p}.count`), sides = integer(d.sides, `${p}.sides`);
  if (count < 1 || count > 20 || sides < 2 || sides > 100) fail("dice-range", p, "Dados fora dos limites operacionais.");
  return { count, sides, ...(d.critOnly === true ? { critOnly: true } : {}), ...(d.critPerMult === true ? { critPerMult: true } : {}) };
}
function component(v: unknown, p: string): Component {
  const c = object(v, p, ["id", "type", "category", "weapon", "extra", "flat", "critFlat", "brutalFlat", "source"], ["id", "type", "category", "weapon", "extra", "flat"]);
  if (c.category !== "physical" && c.category !== "elemental" && c.category !== "other") fail("category", `${p}.category`, "Categoria de dano desconhecida.");
  return { id: id(c.id, `${p}.id`), type: id(c.type, `${p}.type`), category: c.category, source: c.source === undefined ? "" : id(c.source, `${p}.source`),
    weapon: c.weapon === null ? null : dice(c.weapon, `${p}.weapon`), extra: list(c.extra, `${p}.extra`, 6).map((e, i) => dice(e, `${p}.extra[${i}]`)), flat: integer(c.flat, `${p}.flat`), critFlat: c.critFlat === undefined ? 0 : integer(c.critFlat, `${p}.critFlat`), brutalFlat: c.brutalFlat === undefined ? 0 : integer(c.brutalFlat, `${p}.brutalFlat`) };
}
function defenses(v: unknown, p: string): Defenses {
  const d = object(v, p, ["immune", "vulnerable", "rd", "rdAlt", "resist", "percent", "absorb"], ["immune", "vulnerable", "rd", "resist", "percent"]);
  const names = (x: unknown, q: string) => list(x, q, 16).map((e, i) => id(e, `${q}[${i}]`));
  let rd: Defenses["rd"] = null;
  if (d.rd !== null) { const r = object(d.rd, `${p}.rd`, ["amount", "except"]); const amount = integer(r.amount, `${p}.rd.amount`); if (amount < 0) fail("rd", `${p}.rd.amount`, "RD não pode ser negativa."); rd = { amount, except: r.except === null ? null : id(r.except, `${p}.rd.except`) }; }
  const rdAlt = d.rdAlt === undefined ? [] : list(d.rdAlt, `${p}.rdAlt`, 8).map((e, i) => { const r = object(e, `${p}.rdAlt[${i}]`, ["amount", "except"]); const amount = integer(r.amount, `${p}.rdAlt[${i}].amount`); if (amount < 0) fail("rd", `${p}.rdAlt[${i}].amount`, "RD não pode ser negativa."); return { amount, except: r.except === null ? null : id(r.except, `${p}.rdAlt[${i}].except`) }; });
  const resist = new Map<string, number>();
  list(d.resist, `${p}.resist`, 16).forEach((e, i) => { const r = object(e, `${p}.resist[${i}]`, ["type", "amount"]); const amount = integer(r.amount, `${p}.resist[${i}].amount`); if (amount < 0) fail("resist", `${p}.resist[${i}]`, "Resistência não pode ser negativa."); resist.set(id(r.type, `${p}.resist[${i}].type`), Math.max(amount, resist.get(r.type as string) ?? 0)); });
  const percent = integer(d.percent, `${p}.percent`); if (percent < 0 || percent > 100) fail("percent", `${p}.percent`, "Percentual entre 0 e 100.");
  const absorb = d.absorb === undefined ? [] : list(d.absorb, `${p}.absorb`, 16).map((e, i) => { const a = object(e, `${p}.absorb[${i}]`, ["id", "pool", "types", "sources"]); const pool = integer(a.pool, `${p}.absorb[${i}].pool`); if (pool < 0) fail("absorb", `${p}.absorb[${i}]`, "Reserva não pode ser negativa."); return { id: String(a.id).slice(0, 80), pool, types: names(a.types, `${p}.absorb[${i}].types`), sources: names(a.sources, `${p}.absorb[${i}].sources`) }; });
  return { absorb, immune: names(d.immune, `${p}.immune`), vulnerable: names(d.vulnerable, `${p}.vulnerable`), rd, rdAlt, resist, percent };
}
function hp(v: unknown, p: string): Hp {
  const h = object(v, p, ["current", "max", "temp"]); const max = integer(h.max, `${p}.max`); if (max < 1) fail("hp-max", `${p}.max`, "PV máximo deve ser positivo.");
  return { current: integer(h.current, `${p}.current`), max, temp: list(h.temp, `${p}.temp`, 16).map((t, i) => { const o = object(t, `${p}.temp[${i}]`, ["sourceId", "amount"]); const amount = integer(o.amount, `${p}.temp[${i}].amount`); if (amount < 0) fail("temp", `${p}.temp[${i}]`, "PV temporário não pode ser negativo."); return { sourceId: id(o.sourceId, `${p}.temp[${i}].sourceId`), amount }; }) };
}
function parse(input: unknown): { p: Parsed; rolls: unknown } {
  const root = object(input, "$", ROOT, ROOT.filter(k => k !== "rolls" && k !== "brutalDice" && k !== "penaltyDice"));
  const components = list(root.components, "$.components", MAX_COMPONENTS).map((c, i) => component(c, `$.components[${i}]`));
  if (components.length === 0) fail("components", "$.components", "Informe ao menos um componente de dano.");
  if (new Set(components.map(c => c.id)).size !== components.length) fail("duplicate-component", "$.components", "IDs de componente repetidos.");
  const critMultiplier = integer(root.critMultiplier, "$.critMultiplier"); if (critMultiplier !== 1 && critMultiplier < 2) fail("crit-multiplier", "$.critMultiplier", "Use 1 (sem crítico) ou ≥ 2.");
  const brutalDice = root.brutalDice === undefined ? 1 : integer(root.brutalDice, "$.brutalDice"); if (brutalDice < 1 || brutalDice > 4) fail("brutal-dice", "$.brutalDice", "Dados de brutal: 1 a 4.");
  const brutal = bool(root.brutal, "$.brutal"); if (brutal && critMultiplier > 1) fail("brutal-and-crit", "$", "Brutal e crítico confirmado não coexistem.");
  const ah = hp(root.attackerHp, "$.attackerHp");
  const t = object(root.target, "$.target", TARGET); const th = hp(t.hp, "$.target.hp");
  if (typeof t.size !== "string" || !(t.size in SIZE_BASE)) fail("size", "$.target.size", "Tamanho desconhecido.");
  const staminaMax = integer(t.staminaMax, "$.target.staminaMax"); if (staminaMax < 0) fail("stamina", "$.target.staminaMax", "Estamina máxima não pode ser negativa.");
  return { rolls: root.rolls, p: { components, critMultiplier, brutal, brutalDice, attackerWound: woundState(ah.current, ah.max), targetWound: woundState(th.current, th.max),
    penaltyDice: root.penaltyDice === undefined ? [] : list(root.penaltyDice, "$.penaltyDice", 4).map((e, i) => dice(e, `$.penaltyDice[${i}]`)), targetFlatExtra: integer(t.flatExtra, "$.target.flatExtra"), defenses: defenses(t.defenses, "$.target.defenses"), hp: th, size: t.size, con: integer(t.con, "$.target.con"), staminaMax } };
}

function plan(p: Parsed): RollRequest[] {
  const out: RollRequest[] = [];
  for (const c of p.components) {
    if (c.weapon) out.push({ key: `${c.id}:weapon`, count: c.weapon.count * p.critMultiplier + (p.brutal ? p.brutalDice : 0), sides: c.weapon.sides });
    c.extra.forEach((e, i) => { if (!e.critOnly || p.critMultiplier > 1 || p.brutal) out.push({ key: `${c.id}:extra${i}`, count: e.count * (e.critPerMult ? Math.max(1, p.critMultiplier) : 1), sides: e.sides }); });
  }
  const pen = DEALT_PENALTY[p.attackerWound]; if (pen) out.push({ key: "attacker-penalty", ...pen });
  p.penaltyDice.forEach((d, i) => out.push({ key: `cond-penalty${i}`, count: d.count, sides: d.sides }));
  RECEIVED_EXTRA[p.targetWound].forEach(s => out.push({ key: `target-extra:d${s}`, count: 1, sides: s }));
  return out;
}
export type PlanResult = { readonly status: "ok"; readonly requests: readonly RollRequest[] } | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] };
/** Quais dados rolar (crítico multiplica só o dado da arma; brutal soma 1 dado puro; estados de ferimento). */
export function planDamageRolls(input: unknown): PlanResult {
  try { const root = object(input, "$", ROOT, ROOT.filter(k => k !== "rolls" && k !== "brutalDice" && k !== "penaltyDice")); void root; return { status: "ok", requests: plan(parse(input).p) }; }
  catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}

export interface ComponentBreakdown { readonly id: string; readonly type: string; readonly caused: number; readonly afterImmunity: number; readonly afterVulnerability: number; readonly afterReduction: number }
export interface DamageResolution {
  readonly status: "ok"; readonly breakdown: readonly ComponentBreakdown[]; readonly total: number; readonly percentApplied: number; readonly final: number;
  readonly absorbedByTemp: number; readonly enteredReal: number; readonly hpAfter: number; readonly tempAfter: readonly { readonly sourceId: string; readonly amount: number }[];
  readonly woundAfter: WoundState; readonly lifeState: "alive" | "incapacitated" | "dying" | "dead";
  readonly massive: { readonly triggered: false } | { readonly triggered: true; readonly cd: number; readonly threshold: number };
  readonly rdMinimumApplied: boolean;
  /** quanto cada reserva (item) cortou neste golpe */ readonly absorbedPools: Readonly<Record<string, number>>;
}
export type DamageOutcome = DamageResolution | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] };

function readRolls(raw: unknown, requests: readonly RollRequest[]): Map<string, number> {
  const r = object(raw, "$.rolls", requests.map(q => q.key), requests.map(q => q.key)); const sums = new Map<string, number>();
  for (const q of requests) {
    const vals = list(r[q.key], `$.rolls.${q.key}`, q.count);
    if (vals.length !== q.count) fail("roll-count", `$.rolls.${q.key}`, `Esperado ${q.count} dado(s).`);
    sums.set(q.key, vals.reduce<number>((a, v, i) => { const n = integer(v, `$.rolls.${q.key}[${i}]`); if (n < 1 || n > q.sides) fail("die-range", `$.rolls.${q.key}[${i}]`, "Resultado fora do dado."); return a + n; }, 0));
  }
  return sums;
}
export function lifeState(hp: number, staminaMax: number): DamageResolution["lifeState"] {
  return hp <= -(10 + staminaMax) ? "dead" : hp < 0 ? "dying" : hp === 0 ? "incapacitated" : "alive";
}

export function resolveDamage(input: unknown): DamageOutcome {
  try {
    const { p, rolls } = parse(input); const requests = plan(p); const sums = readRolls(rolls, requests);
    // A — dano causado; penalidade do atacante e dado extra do alvo recaem no componente principal (1º).
    const caused = p.components.map(c => Math.max(0, (c.weapon ? sums.get(`${c.id}:weapon`)! : 0) + c.extra.reduce((a, _, i) => a + (sums.get(`${c.id}:extra${i}`) ?? 0), 0) + c.flat + (p.critMultiplier > 1 ? c.critFlat : 0) + (p.brutal ? c.brutalFlat : 0)));
    const targetExtra = [...sums].filter(([k]) => k.startsWith("target-extra:")).reduce((a, [, v]) => a + v, 0) + p.targetFlatExtra;
    caused[0] = Math.max(0, caused[0]! + targetExtra - (sums.get("attacker-penalty") ?? 0) - p.penaltyDice.reduce((a, _, i) => a + (sums.get(`cond-penalty${i}`) ?? 0), 0));
    // B1/B2 — imunidade e vulnerabilidade
    const d = p.defenses;
    // Dano de DOIS tipos («fogo:radiante»): conta uma vez só; defesas olham os dois tipos (decisão de Lucas, 21/12/2026).
    //  • imune a todos os tipos → 0; imune a só um funciona como «resistência» (cancela fraqueza, não reduz nada);
    //  • fraqueza (em um ou nos dois) dobra uma vez; fraqueza + resistência/imunidade parcial em outro tipo → dano normal.
    const kinds = (i: number) => p.components[i]!.type.split(":");
    const vulnOf = (i: number) => kinds(i).some(k => d.vulnerable.includes(k)), softOf = (i: number) => kinds(i).some(k => d.immune.includes(k) || (d.resist.get(k) !== undefined && p.components[i]!.category !== "physical"));
    const cancelled = (i: number) => vulnOf(i) && softOf(i);
    const afterImm = caused.map((v, i) => (kinds(i).every(k => d.immune.includes(k)) ? 0 : v));
    const afterVuln = afterImm.map((v, i) => (vulnOf(i) && !cancelled(i) ? v * 2 : v));
    // B3 — RD (só físico, uma vez por golpe) e resistência elemental (por componente; pode zerar)
    const afterRed = [...afterVuln];
    // várias RD: em cada golpe vale só a que mais corta (empate: a maior); RD não se soma
    const physOf = (ex: string | null): number => afterVuln.reduce((a, v, i) => a + (p.components[i]!.category === "physical" && p.components[i]!.type !== ex ? v : 0), 0);
    const rdEff = [d.rd, ...d.rdAlt].flatMap(r => (r && r.amount > 0 ? [{ r, cut: Math.min(r.amount, physOf(r.except)) }] : [])).sort((x, y) => y.cut - x.cut || y.r.amount - x.r.amount)[0]?.r ?? null;
    let rdLeft = rdEff?.amount ?? 0; const physBefore = afterVuln.reduce((a, v, i) => a + (p.components[i]!.category === "physical" && p.components[i]!.type !== rdEff?.except ? v : 0), 0);
    p.components.forEach((c, i) => {
      if (c.category === "physical" && rdEff && c.type !== rdEff.except) { const cut = Math.min(rdLeft, afterRed[i]!); afterRed[i]! -= cut; rdLeft -= cut; }
      const rs0 = c.type.split(":").flatMap(k => { const x = d.resist.get(k); return x === undefined ? [] : [x]; }), r = rs0.length ? Math.max(...rs0) : undefined; if (r !== undefined && c.category !== "physical" && !cancelled(i)) afterRed[i] = Math.max(0, afterRed[i]! - r);
      // redução por FONTE (ADR-070): «resistencia-dano magia 3» corta cada dano de magia; «arma» corta cada golpe de arma — vale para qualquer categoria
      const rs = c.source ? d.resist.get(c.source) : undefined; if (rs !== undefined && c.source !== c.type) afterRed[i] = Math.max(0, afterRed[i]! - rs);
    });
    let total = afterRed.reduce((a, v) => a + v, 0); let rdMinimumApplied = false;
    if (rdEff && physBefore > 0 && total === 0) { const first = p.components.findIndex((c, i) => c.category === "physical" && c.type !== rdEff!.except && afterVuln[i]! > 0); if (first >= 0) { afterRed[first] = 1; total = 1; rdMinimumApplied = true; } }
    // B3b — reservas que cortam dano (depois da RD; não contam para o mínimo de 1)
    const absorbedPools: Record<string, number> = {};
    for (const a of d.absorb) { let left = a.pool; p.components.forEach((c, i) => { if (left <= 0 || afterRed[i]! <= 0) return; if (!(c.type.split(":").some(k => a.types.includes(k)) || (a.sources.includes("critico") && p.critMultiplier > 1) || (a.sources.includes("brutal") && p.brutal) || a.types.includes("todos"))) return; const cut = Math.min(left, afterRed[i]!); afterRed[i]! -= cut; left -= cut; absorbedPools[a.id] = (absorbedPools[a.id] ?? 0) + cut; }); }
    total = afterRed.reduce((x, v) => x + v, 0);
    // B4 — percentual global (incorpóreo, enxame), arredondando para baixo
    const final = Math.floor((total * d.percent) / 100);
    // D — PV temporário (menor→maior), depois PV real
    let left = final; const temp = [...p.hp.temp].sort((a, b) => a.amount - b.amount || a.sourceId.localeCompare(b.sourceId)).map(t => ({ ...t }));
    for (const t of temp) { const cut = Math.min(left, t.amount); t.amount -= cut; left -= cut; }
    const absorbed = final - left, hpAfter = p.hp.current - left;
    // E — dano maciço: golpe físico, só o que entrou em PV real
    const base = SIZE_BASE[p.size]; const threshold = base === null || base === undefined ? null : base + p.con;
    const principalPhysical = p.components[0]!.category === "physical";
    const alive = lifeState(hpAfter, p.staminaMax) !== "dead";
    const massive = threshold !== null && principalPhysical && alive && left >= threshold ? { triggered: true as const, cd: 13 + Math.floor(left / 4), threshold } : { triggered: false as const };
    return { status: "ok", breakdown: p.components.map((c, i) => ({ id: c.id, type: c.type, caused: caused[i]!, afterImmunity: afterImm[i]!, afterVulnerability: afterVuln[i]!, afterReduction: afterRed[i]! })),
      total, percentApplied: d.percent, final, absorbedByTemp: absorbed, enteredReal: left, hpAfter, tempAfter: temp.filter(t => t.amount > 0),
      woundAfter: woundState(hpAfter, p.hp.max), lifeState: lifeState(hpAfter, p.staminaMax), massive, rdMinimumApplied, absorbedPools };
  } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}

/** Teste de Fortitude do dano maciço: 1 natural falha, 20 natural passa (p.15); falhar = morte. */
export function resolveMassiveSave(input: unknown): { readonly status: "ok"; readonly survived: boolean } | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] } {
  try {
    const s = object(input, "$", ["natural", "bonus", "cd"]); const natural = integer(s.natural, "$.natural");
    if (natural < 1 || natural > 20) fail("d20-range", "$.natural", "d20 entre 1 e 20.");
    const total = natural + integer(s.bonus, "$.bonus"), cd = integer(s.cd, "$.cd");
    return { status: "ok", survived: natural === 20 ? true : natural === 1 ? false : total >= cd };
  } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}
