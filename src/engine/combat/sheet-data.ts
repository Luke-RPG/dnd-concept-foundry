/**
 * F3-06 — Ponte pura entre dados da ficha (valores já derivados) e o pipeline de combate.
 * Não conhece o Foundry. Nenhum número de regra é inventado: dado ausente vira erro acionável
 * ("pending-data"), nunca valor padrão. Fórmulas de bônus de ataque/dano da arma ainda dependem
 * de decisão de regra: aqui o bônus total e o dano fixo são os digitados na arma (declarados pelo usuário).
 */
import { id, integer, fail, diagnostic, DataError } from "../data-validation.js";
import { sizedWeaponDice } from "./weapon-size.js";
import { gripDamageAbility, largeWeaponPenalty, parseDice } from "./weapon-grip.js";
/** Arma grande fora da tabela: usa o «Dano (G)» da ficha, se o dado atual ainda for o normal (não mexido à mão). */
function largeDiceFromGear(text: string | undefined, current: { readonly count: number; readonly sides: number }): { count: number; sides: number } | null { const d = parseDice(text); return d && (d.count !== current.count || d.sides !== current.sides) ? d : null; }
import type { SubjectRef } from "../events/contracts.js";
import { planAttacks, type AttackPlan } from "./actions.js";
import { hpState, type HpState } from "./ledger.js";
import type { PipelineAttacker, PipelineTarget } from "./pipeline.js";
import { derivedEffects } from "../conditions/condition-rules.js";
import { evaluateRules, normalizeTag, type ItemRules } from "./item-rules.js";

export interface CombatSheet {
  readonly dead: boolean; readonly critImmune: boolean; readonly temp: readonly { readonly sourceId: string; readonly amount: number }[];
  readonly rdAmount: number; readonly rdExcept: string; /** outras RD, «3/magico; 2/-» */ readonly rdExtra?: string; readonly immune: string; readonly vulnerable: string; readonly resist: string;
  /** reservas de absorção de dano vindas de itens (já com o saldo atual) */ readonly absorb?: readonly { readonly id: string; readonly pool: number; readonly types: readonly string[]; readonly sources: readonly string[] }[];
  readonly extraAttacks: number; readonly twoWeapon: "off" | "none" | "two-weapon" | "two-weapon-greater";
}
export interface WeaponSheet {
  readonly enabled: boolean; readonly count: number; readonly sides: number; readonly damageType: string; readonly damageCategory: string;
  readonly flat: number; readonly attackAbility: "str" | "dex"; readonly damageAbility?: "none" | "str" | "str15"; readonly attackBonus: number; readonly critMin: number; readonly critMultiplier: number;
  /** 1.8.0 */ readonly grip?: "auto" | "one" | "two"; readonly size?: "medium" | "large";
}
/** Valores derivados e ficha de um Actor, extraídos pelo adaptador. `null` = ainda pendente na ficha. */
export interface ActorCombatView {
  readonly actorId: string; readonly name: string; readonly size: string; readonly brutalDepth?: number; readonly brutalDice?: number; readonly tags?: readonly string[]; /** condições ativas (nomes) */ readonly conditions?: readonly string[];
  readonly hpCurrent: number | null; readonly hpMax: number | null; readonly staminaMax: number | null;
  readonly bba: number | null; readonly armorAc?: number; readonly ac: number | null; readonly touchAC: number | null; readonly fortitude: number | null;
  readonly conScore: number | null; readonly strMod: number | null; readonly dexMod: number | null; /** tem o talento Empunhadura Primata (arma grande sem penalidade) */ readonly primalGrip?: boolean;
  readonly combat: CombatSheet;
}
export type Built<T> = { readonly status: "ok"; readonly value: T } | { readonly status: "invalid"; readonly code: string; readonly message: string; readonly path: string };
const bad = (code: string, message: string, path = "$"): Built<never> => ({ status: "invalid", code, message, path });
const need = (v: number | null, what: string, who: string): number => { if (v === null) throw new DataError("pending-data", "$", `${who}: preencha ${what} na ficha antes do combate.`); return v; };

/** Texto digitado na ficha («mágico», «Frio de ferro») vira id estável sem acento; ids já válidos passam intactos. */
function idFromText(text: string, path: string): string {
  try { return id(text, path); } catch (e) { const plain = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); if (plain !== text) return id(plain, path); throw e; }
}
/** «3/magico; 2/-» → várias RD; «-» ou vazio depois da barra = vale contra todo dano físico. */
export function parseRdList(text: string, path: string): { amount: number; except: string | null }[] {
  return text.split(/[;\n]+/).map(s => s.trim()).filter(Boolean).map((s, i) => { const m = /^(\d{1,4})\s*\/\s*(.*)$/.exec(s); if (!m) fail("rd", `${path}[${i}]`, `RD inválida: «${s}» (use 3/magico).`); const ex = m![2]!.trim(); return { amount: Number(m![1]), except: ex === "" || ex === "-" ? null : idFromText(ex, `${path}[${i}]`) }; });
}
export function parseIdList(text: string, path: string): string[] {
  const items = text.split(/[\s,;]+/).filter(Boolean);
  if (items.length > 16) fail("list-too-long", path, "Lista longa demais (máximo 16).");
  return items.map((s, i) => idFromText(s, `${path}[${i}]`));
}
/** Aceita "fogo:5, frio:10" (tipo:quantidade). */
export function parseResistList(text: string, path: string): { type: string; amount: number }[] {
  const items = text.split(/[,;]+/).map(s => s.trim()).filter(Boolean);
  if (items.length > 16) fail("list-too-long", path, "Lista longa demais (máximo 16).");
  return items.map((s, i) => {
    const m = /^([^:\s]+)\s*:\s*(\d{1,6})$/.exec(s); if (!m) fail("resist-format", `${path}[${i}]`, "Use o formato tipo:quantidade, por exemplo fogo:5.");
    return { type: idFromText(m![1]!, `${path}[${i}].type`), amount: Number(m![2]) };
  });
}
/** Revisão estável do que importa para o combate (PV, defesas e cálculo): igual => nada relevante mudou. */
export function combatRevision(view: ActorCombatView): string {
  const s = JSON.stringify([view.actorId, view.size, view.hpCurrent, view.hpMax, view.staminaMax, view.bba, view.ac, view.touchAC, view.fortitude, view.conScore, view.strMod, view.dexMod,
    view.combat.dead, view.combat.critImmune, [...view.combat.temp].sort((a, b) => a.sourceId.localeCompare(b.sourceId)).map(t => [t.sourceId, t.amount]),
    view.combat.rdAmount, view.combat.rdExcept, view.combat.rdExtra ?? "", view.combat.immune, view.combat.vulnerable, view.combat.resist]);
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0; h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0; h2 ^= h2 >>> 13; }
  return `r${h1.toString(16)}${h2.toString(16)}.${s.length}`;
}
export const hpOf = (view: ActorCombatView): HpState => hpState({ current: need(view.hpCurrent, "PV atuais", view.name), temp: view.combat.temp.filter(t => t.amount > 0), dead: view.combat.dead });

export type AttackAction = "attack" | "full-attack" | "charge";
/** Parcelas do bônus de ataque exibidas no cartão ("etiquetas"); `delta` por golpe vem de plan.attacks[i].bonus − baseBonus. */
export interface BonusPart { readonly key: "bba" | "str" | "dex" | "weapon" | "size" | "rules"; readonly value: number }
export interface BuiltAttacker { /** origem do dano fixo da arma (para mostrar de onde vem cada ponto) */ readonly dmg?: { readonly weaponFlat: number; readonly strValue: number; readonly strMode: string; readonly dice: { readonly count: number; readonly sides: number } }; readonly disadvantage?: boolean; readonly attacker: PipelineAttacker; readonly plan: AttackPlan; readonly weaponLabel: string; readonly parts: readonly BonusPart[]; readonly baseBonus: number }
/** `opts.rules` = regras do item (F4-01); `opts.targetTags` = tags do alvo (`null`/ausente = sem alvo). */
export function buildAttacker(view: ActorCombatView, weaponIn: WeaponSheet, weaponName: string, action: AttackAction, opts: { readonly rules?: ItemRules | undefined; readonly targetTags?: readonly string[] | null; /** dados do livro da arma (mãos e «Dano (G)») */ readonly gear?: { readonly handed?: string; readonly damageLarge?: string } | undefined } = {}): Built<BuiltAttacker> {
  try {
    const wantLarge = weaponIn.size === "large", big = sizedWeaponDice(weaponName, wantLarge ? "large" : view.size, weaponIn) ?? (wantLarge ? largeDiceFromGear(opts.gear?.damageLarge, weaponIn) : null), weapon: WeaponSheet = big ? { ...weaponIn, ...big } : weaponIn;   // tabela «Dano (G)»: portador Grande ou maior, ou arma marcada como grande
    const sizePenalty = largeWeaponPenalty(weaponIn.size, view.size, view.primalGrip === true);
    if (!weapon.enabled) return bad("not-a-weapon", `${weaponName} não está marcado como arma.`);
    if (view.combat.dead) return bad("attacker-dead", `${view.name} está morto e não pode atacar.`);
    if (weapon.count < 1 || weapon.sides < 2) return bad("pending-data", `${weaponName}: defina a quantidade e as faces do dado de dano.`);
    
    // Tipos duplos do livro (ex.: «perfurante/cortante», Adaga): o motor usa o primeiro tipo; a escolha do outro tipo fica pendente (ver PENDENCIAS-BATERIA).
    const dt = (weapon.damageType.split("/")[0] ?? "").trim() || "concussivo";   // sem tipo no livro: concussivo (decisão de Lucas, 21/12/2026)
    if (weapon.critMin < 2 || weapon.critMin > 20 || weapon.critMultiplier < 2) return bad("pending-data", `${weaponName}: defina a margem de ameaça (2 a 20) e o multiplicador de crítico (mínimo 2).`);
    const cond = derivedEffects(view.conditions ?? [], { con: view.conScore });
    if ((action === "full-attack" || action === "charge") && cond.noFull.length) return bad("condition-no-full", `${view.name} está ${cond.noFull.join(", ")}: não pode fazer ação total (ataque total ou investida).`);
    if (action === "charge" && cond.noRun) return bad("condition-no-run", `${view.name} não pode correr (condição ativa): sem investida.`);
    const bba = need(view.bba, "o BBA", view.name);
    const mod = need(weapon.attackAbility === "str" ? view.strMod : view.dexMod, weapon.attackAbility === "str" ? "Força" : "Destreza", view.name);
    const hpCurrent = need(view.hpCurrent, "PV atuais", view.name), hpMax = need(view.hpMax, "PV máximos", view.name);
    // Ataque Extra e duas armas só valem em ataque total (ADR-039); ataque simples e investida ignoram esses campos da ficha.
    // Dano: "Força" soma o modificador; "Força ×1,5" é o corpo a corpo de duas mãos (Livro do Jogador, Equipamento). Arredondamento do ×1,5 NÃO consta no livro: assumido para baixo (pendente de Lucas).
    const dmgMode = gripDamageAbility(weapon.damageAbility, weapon.grip, opts.gear?.handed);   // 1.8.0: 1 ou 2 mãos
    const strDamage = dmgMode === "none" ? 0 : (() => { const m = need(view.strMod, "Força", view.name); return dmgMode === "str15" ? Math.floor(m * 1.5) : m; })();
    const rules = evaluateRules(opts.rules, opts.targetTags ?? null, { selfTags: view.tags ?? [], action, weaponDamageType: dt }), ruleBonus = rules.attackBonus;
    const full = action === "full-attack";
    const plan = planAttacks({ baseBonus: bba + mod + weapon.attackBonus + sizePenalty.attack + ruleBonus, extraAttacks: full ? view.combat.extraAttacks : 0, naturalForms: 1,
      twoWeapon: full && view.combat.twoWeapon !== "off" ? view.combat.twoWeapon : null, fullAttack: full, charge: action === "charge" });
    if (plan.status !== "ok") return bad(plan.diagnostics[0]?.code ?? "plan", plan.diagnostics[0]?.message ?? "Plano de ataques inválido.");
    return { status: "ok", value: { plan, weaponLabel: weaponName, dmg: { weaponFlat: weapon.flat, strValue: strDamage, strMode: dmgMode, dice: { count: weapon.count, sides: weapon.sides } }, ...(sizePenalty.disadvantage ? { disadvantage: true } : {}), baseBonus: bba + mod + weapon.attackBonus + sizePenalty.attack + ruleBonus,
      parts: [{ key: "bba", value: bba }, { key: weapon.attackAbility, value: mod }, { key: "weapon", value: weapon.attackBonus }, ...(sizePenalty.attack !== 0 ? [{ key: "size" as const, value: sizePenalty.attack }] : []), ...(ruleBonus !== 0 ? [{ key: "rules" as const, value: ruleBonus }] : [])], attacker: {
      attackBonuses: plan.attacks.map(a => a.bonus), crit: { min: Math.max(2, weapon.critMin - rules.critShift), multiplier: Math.max(2, weapon.critMultiplier + rules.critMultAdd), brutalDepth: view.brutalDepth ?? 2, brutalDice: view.brutalDice ?? 1 }, confirmBonus: rules.confirm,
      components: [{ id: "c1", source: "arma", type: dt, category: weapon.damageCategory, weapon: stepDie(weapon.count, weapon.sides, rules.dieStep),
        extra: rules.dice.filter(d => d.type === null || d.type === normalizeTag(dt)).map(d => ({ count: d.count, sides: d.sides, ...(d.critOnly ? { critOnly: true } : {}), ...(d.critPerMult ? { critPerMult: true } : {}) })), flat: weapon.flat + strDamage + rules.flat + rules.typedFlat.filter(f => f.type === normalizeTag(dt)).reduce((a, f) => a + f.value, 0), critFlat: rules.critFlat, brutalFlat: rules.brutalFlat },
        ...rules.dice.filter(d => d.type !== null && d.type !== normalizeTag(dt)).map(d => ({ id: d.slot, type: d.type!, category: d.category, weapon: null, extra: [{ count: d.count, sides: d.sides, ...(d.critOnly ? { critOnly: true } : {}) }], flat: 0, critFlat: 0, brutalFlat: 0 })),
        ...rules.typedFlat.filter(f => f.type !== normalizeTag(dt)).map(f => ({ id: f.slot, type: f.type, category: f.category, weapon: null, extra: [], flat: f.value, critFlat: 0, brutalFlat: 0 }))],
      hp: { current: hpCurrent, max: hpMax }, charge: plan.charge !== null, ...(cond.weaponDice.length ? { penaltyDice: cond.weaponDice.map(d => { const m = /^(\d+)d(\d+)$/.exec(d)!; return { count: Number(m[1]), sides: Number(m[2]) }; }) } : {}) } } };
  } catch (e) { const d = diagnostic(e); return bad(d.code, d.message, d.path); }
}
export function buildTarget(view: ActorCombatView, ctx: { readonly ref: SubjectRef; readonly tokenId: string; readonly mutable: boolean; readonly ignoreRd?: number; readonly ignoreArmor?: boolean; /** condições do atacante/alvo (ver condition-rules): vantagem, desvantagem e ajuste na defesa */ readonly advantage?: boolean; readonly disadvantage?: boolean; readonly defenseDelta?: number }): Built<PipelineTarget> {
  try {
    if (view.combat.dead) return bad("target-dead", `${view.name} já está morto.`);
    if (!view.size) return bad("pending-data", `${view.name}: defina o tamanho na ficha (necessário para dano maciço).`);
    const resist = parseResistList(view.combat.resist, "$.resist");
    const rdAmount = Math.max(0, view.combat.rdAmount - (ctx.ignoreRd ?? 0)); if (rdAmount < 0) fail("rd", "$.rd", "RD não pode ser negativa.");
    integer(rdAmount, "$.rd");
    const rdAlt = parseRdList(view.combat.rdExtra ?? "", "$.rdExtra").map(r => ({ amount: Math.max(0, r.amount - (ctx.ignoreRd ?? 0)), except: r.except })).filter(r => r.amount > 0);
    return { status: "ok", value: {
      ref: ctx.ref, tokenId: ctx.tokenId, mutable: ctx.mutable, revision: combatRevision(view),
      defense: { kind: "normal", value: need(view.ac, "a CA", view.name) - (ctx.ignoreArmor ? Math.min(view.armorAc ?? 0, view.ac ?? 0) : 0) + (ctx.defenseDelta ?? 0) }, critImmune: view.combat.critImmune, advantage: ctx.advantage === true, disadvantage: ctx.disadvantage === true,
      hp: hpOf(view), maxHp: need(view.hpMax, "PV máximos", view.name), size: view.size, con: need(view.conScore, "Constituição", view.name), staminaMax: need(view.staminaMax, "a Estamina máxima", view.name),
      flatExtra: derivedEffects(view.conditions ?? [], { con: view.conScore }).dmgTaken, fortitudeBonus: need(view.fortitude, "Fortitude", view.name),
      defenses: { absorb: (view.combat.absorb ?? []).filter(a => a.pool > 0), immune: parseIdList(view.combat.immune, "$.immune"), vulnerable: parseIdList(view.combat.vulnerable, "$.vulnerable"),
        rdAlt,
        rd: rdAmount > 0 ? { amount: rdAmount, except: view.combat.rdExcept.trim() ? idFromText(view.combat.rdExcept.trim(), "$.rdExcept") : null } : null, resist: resist, percent: 100 } } };
  } catch (e) { const d = diagnostic(e); return bad(d.code, d.message, d.path); }
}

/** Alvo neutro para rolar ataque/dano SEM alvo (ADR-041): sem defesas, PV enormes, nunca aplica nada (mutable=false). */
export function neutralTarget(): PipelineTarget {
  return { ref: { kind: "actor", actorId: "none" }, tokenId: "none", mutable: false, revision: "none", defense: { kind: "normal", value: -999 }, critImmune: false, advantage: false, disadvantage: false,
    hp: { current: 100000, temp: [], dead: false }, maxHp: 100000, size: "medium", con: 10, staminaMax: 0, flatExtra: 0, fortitudeBonus: 0, defenses: { immune: [], vulnerable: [], rd: null, resist: [], percent: 100 } };
}

/**
 * «O dado de dano sobe uma categoria» (Arma Natural Aprimorada): só na cadeia que o próprio livro mostra (1d6 → 1d8, e a do Monge 1d6/1d8/1d10/1d12).
 * Dados fora dessa cadeia ficam como estão (a tabela «Categoria de dano por tamanho», p. 346, é imagem e não foi transcrita: pendente de Lucas).
 */
export function stepDie(count: number, sides: number, steps: number): { count: number; sides: number } {
  const chain = [6, 8, 10, 12], at = chain.indexOf(sides);
  if (steps === 0 || count !== 1 || at < 0) return { count, sides };
  return { count, sides: chain[Math.max(0, Math.min(chain.length - 1, at + steps))]! };
}
