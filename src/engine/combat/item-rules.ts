/**
 * F4-01 — Regras de item declaradas na ficha (ADR-042). Puro: sem Foundry, sem RNG.
 * Os valores são DECLARADOS pelo usuário; nada aqui inventa números de regra. O acúmulo entre fontes (tipos de bônus)
 * ainda é pendente no livro (F3-R-15), por isso a soma é simples e o motor só aplica o que está escrito na ficha.
 */
import { fail, DataError } from "../data-validation.js";

export const RULE_SLOTS = ["r1", "r2", "r3", "r4"] as const;
export type RuleSlotId = typeof RULE_SLOTS[number];
export type RuleKind = "none" | "attackBonus" | "damageFlat" | "damageDice" | "confirmBonus" | "critMargin" | "critMult" | "dieStep";
export interface RuleSlot {
  readonly kind: RuleKind; readonly value: number; readonly count: number; readonly sides: number;
  readonly damageType: string; readonly damageCategory: "physical" | "elemental" | "other"; readonly requireTag: string; readonly forbidTag: string;
  /** F4-03: condições sobre o atacante, a ação e a arma (todas opcionais; vazio/"any" = sem condição). */
  readonly selfRequireTag: string; readonly selfForbidTag: string; readonly onlyAction: RuleAction; readonly weaponDamageType: string;
  /** ADR-070: só vale em acerto crítico ou brutal (dados extras); vem das tabelas de automação, não da ficha do item */ readonly critOnly?: boolean; readonly brutalOnly?: boolean; /** Explosões: o dado extra de crítico vale uma vez por multiplicador (×3 = 3 dados) */ readonly critPerMult?: boolean;
}
export type RuleAction = "any" | "attack" | "full-attack" | "charge";
export const RULE_ACTIONS: readonly RuleAction[] = ["any", "attack", "full-attack", "charge"];
export type ItemRules = Readonly<Record<RuleSlotId, RuleSlot>>;
export const emptyRule = (): RuleSlot => ({ kind: "none", value: 0, count: 0, sides: 0, damageType: "", damageCategory: "physical", requireTag: "", forbidTag: "", selfRequireTag: "", selfForbidTag: "", onlyAction: "any", weaponDamageType: "" });

/** Minúsculas, sem acento, espaço/sublinhado viram "-". Resultado vazio = inválido. */
export function normalizeTag(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
}
/** "morto-vivo, Humanoide" → ["morto-vivo","humanoide"] (únicas, máximo 32). */
export function parseTags(text: string): string[] {
  const out: string[] = [];
  for (const part of text.split(/[,;]+/)) { const t = normalizeTag(part); if (t && !out.includes(t)) out.push(t); if (out.length >= 32) break; }
  return out;
}

export interface ExtraDice { readonly slot: RuleSlotId; readonly count: number; readonly sides: number; readonly type: string | null; readonly category: "physical" | "elemental" | "other"; readonly critOnly: boolean; readonly critPerMult?: boolean }
export interface TypedFlat { readonly slot: RuleSlotId; readonly value: number; readonly type: string; readonly category: "physical" | "elemental" | "other" }
export interface AppliedRules {
  readonly attackBonus: number; readonly flat: number; readonly dice: readonly ExtraDice[]; readonly typedFlat: readonly TypedFlat[]; readonly confirm: number; readonly critFlat: number; readonly brutalFlat: number; readonly critShift: number; readonly critMultAdd: number; /** categorias que o dado base da arma sobe (1d6 → 1d8…) */ readonly dieStep: number;
  readonly applied: readonly RuleSlotId[]; readonly skipped: readonly { readonly slot: RuleSlotId; readonly reason: SkipReason }[];
}
export type SkipReason = "no-target" | "tag-missing" | "tag-forbidden" | "self-tag-missing" | "self-tag-forbidden" | "wrong-action" | "wrong-weapon-type";
/** Contexto do atacante para as condições da F4-03. */
export interface RuleContext { readonly selfTags?: readonly string[]; readonly action?: string; readonly weaponDamageType?: string }
export const NO_RULES: AppliedRules = Object.freeze({ attackBonus: 0, flat: 0, dice: [], typedFlat: [], confirm: 0, critFlat: 0, brutalFlat: 0, critShift: 0, critMultAdd: 0, dieStep: 0, applied: [], skipped: [] });

const tagOf = (text: string | undefined): string | null => (text ?? "").trim() === "" ? null : normalizeTag(text ?? "");
const label = (slot: RuleSlotId) => `Regra ${slot.slice(1)} do item`;
/** `targetTags` = tags do alvo; `null` = sem alvo (regras condicionais não se aplicam). */
export function evaluateRules(rules: ItemRules | undefined, targetTags: readonly string[] | null, ctx: RuleContext = {}): AppliedRules {
  if (!rules) return NO_RULES;
  let critShift = 0, critMultAdd = 0, dieStep = 0, attackBonus = 0, flat = 0, confirm = 0, critFlat = 0, brutalFlat = 0; const dice: ExtraDice[] = [], typedFlat: TypedFlat[] = [], applied: RuleSlotId[] = [], skipped: { slot: RuleSlotId; reason: SkipReason }[] = [];
  for (const slot of RULE_SLOTS) {
    const r = rules[slot]; if (!r || r.kind === "none") continue;
    const where = `$.rules.${slot}`;
    if (!Number.isSafeInteger(r.value)) fail("rule-value", where, `${label(slot)}: informe um número inteiro.`);
    const need = r.requireTag.trim() === "" ? null : normalizeTag(r.requireTag), ban = r.forbidTag.trim() === "" ? null : normalizeTag(r.forbidTag);
    if (need === "" || ban === "") fail("rule-tag", where, `${label(slot)}: a tag da condição ficou vazia depois de normalizar (use letras e números).`);
    if (r.kind === "damageDice") {
      if (!Number.isSafeInteger(r.count) || r.count < 1 || r.count > 20 || !Number.isSafeInteger(r.sides) || r.sides < 2 || r.sides > 100)
        fail("rule-dice", where, `${label(slot)}: informe de 1 a 20 dados com 2 a 100 faces.`);
      if (r.damageType.trim() !== "" && normalizeTag(r.damageType) === "") fail("rule-type", where, `${label(slot)}: tipo de dano inválido (use letras e números).`);
    }
    // Condições do atacante, da ação e da arma (F4-03): não dependem do alvo.
    const selfNeed = tagOf(r.selfRequireTag), selfBan = tagOf(r.selfForbidTag), wType = tagOf(r.weaponDamageType), onlyAction = r.onlyAction ?? "any";
    if (selfNeed === "" || selfBan === "" || wType === "") fail("rule-tag", where, `${label(slot)}: uma condição de tag ou de tipo de dano ficou vazia depois de normalizar (use letras e números).`);
    const self = ctx.selfTags ?? [];
    if (selfNeed !== null && !self.includes(selfNeed)) { skipped.push({ slot, reason: "self-tag-missing" }); continue; }
    if (selfBan !== null && self.includes(selfBan)) { skipped.push({ slot, reason: "self-tag-forbidden" }); continue; }
    if (onlyAction !== "any" && ctx.action !== onlyAction) { skipped.push({ slot, reason: "wrong-action" }); continue; }
    if (wType !== null && normalizeTag(ctx.weaponDamageType ?? "") !== wType) { skipped.push({ slot, reason: "wrong-weapon-type" }); continue; }
    if (need !== null || ban !== null) {
      if (targetTags === null) { skipped.push({ slot, reason: "no-target" }); continue; }
      if (need !== null && !targetTags.includes(need)) { skipped.push({ slot, reason: "tag-missing" }); continue; }
      if (ban !== null && targetTags.includes(ban)) { skipped.push({ slot, reason: "tag-forbidden" }); continue; }
    }
    applied.push(slot);
    if (r.kind === "attackBonus") attackBonus += r.value;
    else if (r.kind === "confirmBonus") confirm += r.value;
    else if (r.kind === "critMargin") critShift += r.value;
    else if (r.kind === "critMult") critMultAdd += r.value;
    else if (r.kind === "dieStep") dieStep += r.value;
    else if (r.kind === "damageFlat" && r.critOnly) critFlat += r.value;
    else if (r.kind === "damageFlat" && r.brutalOnly) brutalFlat += r.value;
    else if (r.kind === "damageFlat") { if (r.damageType.trim() !== "") typedFlat.push({ slot, value: r.value, type: normalizeTag(r.damageType), category: r.damageCategory }); else flat += r.value; }
    else dice.push({ slot, count: r.count, sides: r.sides, type: r.damageType.trim() === "" ? null : normalizeTag(r.damageType), category: r.damageCategory, critOnly: r.critOnly === true, ...(r.critPerMult === true ? { critPerMult: true } : {}) });
  }
  return { attackBonus, flat, dice, typedFlat, confirm, critFlat, brutalFlat, critShift, critMultAdd, dieStep, applied, skipped };
}
export { DataError };

export interface RuleIssue { readonly slot: RuleSlotId; readonly field: string; readonly message: string }
/** Validação para a TELA (F4-03): lista tudo o que precisa ser corrigido, em PT-BR, sem lançar exceção. Regra "Nenhuma" com campos preenchidos também é recusada (senão seria ignorada em silêncio). */
export function validateRules(rules: ItemRules | undefined): RuleIssue[] {
  const out: RuleIssue[] = []; if (!rules) return out;
  for (const slot of RULE_SLOTS) {
    const r = rules[slot]; if (!r) continue; const who = label(slot), add = (field: string, message: string) => out.push({ slot, field, message: who + ": " + message });
    const tags: [string, string | undefined, string][] = [["requireTag", r.requireTag, "tag exigida do alvo"], ["forbidTag", r.forbidTag, "tag proibida do alvo"], ["selfRequireTag", r.selfRequireTag, "tag exigida do atacante"], ["selfForbidTag", r.selfForbidTag, "tag proibida do atacante"], ["weaponDamageType", r.weaponDamageType, "tipo de dano da arma"]];
    if (r.kind === "none") {
      const used = r.value !== 0 || r.count !== 0 || r.sides !== 0 || r.damageType.trim() !== "" || tags.some(([, v]) => (v ?? "").trim() !== "") || (r.onlyAction ?? "any") !== "any";
      if (used) add("kind", "há campos preenchidos mas o tipo da regra é \"Nenhuma\". Escolha o tipo da regra ou limpe os campos.");
      continue;
    }
    if (!Number.isSafeInteger(r.value)) add("value", "o valor precisa ser um número inteiro.");
    else if ((r.kind === "attackBonus" || r.kind === "damageFlat") && r.value === 0) add("value", "o valor está em 0 e a regra não faria nada. Informe o bônus (ex.: 2 ou -1).");
    if (r.kind === "damageDice") {
      if (!Number.isSafeInteger(r.count) || r.count < 1 || r.count > 20) add("count", "informe de 1 a 20 dados.");
      if (!Number.isSafeInteger(r.sides) || r.sides < 2 || r.sides > 100) add("sides", "informe de 2 a 100 faces.");
      if (r.damageType.trim() !== "" && normalizeTag(r.damageType) === "") add("damageType", "tipo de dano inválido (use letras e números).");
    }
    for (const [field, v, name] of tags) if ((v ?? "").trim() !== "" && normalizeTag(v ?? "") === "") add(field, `${name} inválido: use letras e números.`);
    const pair = (a: string | undefined, b: string | undefined, field: string, name: string) => { const x = tagOf(a), y = tagOf(b); if (x && y && x === y) add(field, `a mesma ${name} está como exigida e como proibida: a regra nunca valeria.`); };
    pair(r.requireTag, r.forbidTag, "forbidTag", "tag do alvo"); pair(r.selfRequireTag, r.selfForbidTag, "selfForbidTag", "tag do atacante");
  }
  return out;
}
