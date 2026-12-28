/**
 * F4-02 — Itens passivos → contribuições do motor de modificadores da F2 (ADR-043). Puro: sem Foundry, sem RNG.
 * O acúmulo por tipo de bônus é o já aprovado (F2-Q-01/02); aqui só se monta o lote e se resume a origem de cada bônus.
 * Slot inválido (valor ≤ 0, tipo desconhecido) é IGNORADO e listado no resumo — nunca derruba o cálculo da ficha.
 */
import { BONUS_TYPES, isBonusTypeId, type BonusTypeId } from "./catalog.js";

export const PASSIVE_SLOTS = ["p1", "p2", "p3", "p4"] as const;
export type PassiveSlotId = typeof PASSIVE_SLOTS[number];
export const PASSIVE_STATS = ["none", "ac", "touchAC", "fortitude", "reflex", "will", "bba", "initiative"] as const;
export type PassiveStat = typeof PASSIVE_STATS[number];
export type PassiveActive = "auto" | "on" | "off";
export interface PassiveSlot { readonly stat: PassiveStat; readonly bonusType: string; readonly value: number }
export type PassiveData = { readonly active: PassiveActive } & Readonly<Record<PassiveSlotId, PassiveSlot>>;
export const emptyPassive = (): PassiveData => ({ active: "auto", ...Object.fromEntries(PASSIVE_SLOTS.map(s => [s, { stat: "none", bonusType: "enhancement", value: 0 }])) } as PassiveData);

/** AUT-2b (ADR-057): armadura/escudo — bônus de CA do próprio item (bônus-base + refinação, Livro dos Itens Mágicos), cortado pela metade (para baixo) sem proficiência (livro p.276). */
export interface PassiveGear { readonly kind: "armor" | "shield"; readonly armorBonus: number | null; readonly enhancement: number; readonly maxDex: number | null; readonly proficient: boolean; readonly lacksStrength?: boolean }
export const gearAcValue = (g: Pick<PassiveGear, "armorBonus" | "enhancement" | "proficient"> & { lacksStrength?: boolean }): number => {
  let v = Math.max(0, (g.armorBonus ?? 0) + (g.enhancement ?? 0));
  if (!g.proficient) v = Math.floor(v / 2);                              // livro p.276: sem o talento, bônus pela metade
  if (g.lacksStrength && v > 0) v = Math.max(1, Math.floor(v / 2));      // livro p.276: sem a Força mínima, metade (mínimo 1)
  return v;
};
export interface PassiveItem { readonly id: string; readonly name: string; readonly category: string; readonly passive?: PassiveData | undefined; readonly gear?: PassiveGear | undefined }
/** Limite de Destreza na CA = o menor "bônus máximo de Destreza" entre as armaduras e escudos equipados (null = sem limite; o Escudo Grande de Corpo tem Des máx. +2 — ACH-606). */
export function dexCapOf(items: readonly PassiveItem[]): number | null {
  let cap: number | null = null;
  for (const i of items) if ((i.gear?.kind === "armor" || i.gear?.kind === "shield") && i.gear.maxDex !== null && isPassiveActive({ category: i.category, passive: i.passive })) cap = cap === null ? i.gear.maxDex : Math.min(cap, i.gear.maxDex);
  return cap;
}
/** "Automático" liga talentos e características e deixa equipamento desligado (o jogador liga ao vestir). */
export function isPassiveActive(item: Pick<PassiveItem, "category" | "passive">): boolean {
  const mode = item.passive?.active ?? "auto";
  return mode === "on" || (mode === "auto" && (item.category === "feat" || item.category === "feature" || item.category === "background"));
}
export interface PassiveSource {
  readonly itemId: string; readonly itemName: string; readonly slot: PassiveSlotId; readonly stat: Exclude<PassiveStat, "none">;
  readonly bonusType: BonusTypeId | null; readonly value: number; readonly status: "applied" | "inactive" | "ignored"; readonly reason?: "item-off" | "bad-value" | "bad-type";
}
export interface PassiveBatch { readonly entries: readonly unknown[]; readonly sources: readonly PassiveSource[] }
/** CA de toque = 10 + Des + tamanho + deflexão + sorte (R95 p.13): bônus de deflexão e de sorte da CA valem também na CA de toque. */
const TOUCH_TYPES: ReadonlySet<string> = new Set(["deflection", "luck"]);
const selectorsFor = (selector: string, bonusType: string): string[] => selector === "ac" && TOUCH_TYPES.has(bonusType) ? ["ac", "touchAC"] : [selector];
const safeId = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._:-]{0,100}$/.test(s);

/** `subjectId` = id estável do ator (ex.: o id do Actor). Itens com id fora do padrão são ignorados. */
export function passiveBatch(subjectId: string, items: readonly PassiveItem[]): PassiveBatch {
  const entries: unknown[] = [], sources: PassiveSource[] = [];
  for (const item of items) {
    if (!item.passive || !safeId(item.id)) continue;
    const active = isPassiveActive(item);
    if (item.gear) {
      const value = gearAcValue(item.gear);
      if (value >= 1) {
        const bonusType = item.gear.kind, phase = "stat" as const;
        entries.push({
          contribution: { id: `${item.id}.gear`, definitionId: item.id, instanceId: item.id, ruleId: "gear", label: item.name.slice(0, 200) || item.id, selector: "ac", phase, value,
            bonusType, activation: active ? { state: "active" } : { state: "inactive", reason: "Item desligado" }, policy: { mode: "default" }, reference: { kind: "homebrew", contentId: item.id } },
          context: { phase, selector: "ac", subjectId, facts: {} }, partition: "separate" });
        sources.push({ itemId: item.id, itemName: item.name, slot: "p1", stat: "ac", bonusType, value, status: active ? "applied" : "inactive", ...(active ? {} : { reason: "item-off" as const }) });
      }
    }
    for (const slot of PASSIVE_SLOTS) {
      const s = item.passive[slot]; if (!s || s.stat === "none") continue;
      const base = { itemId: item.id, itemName: item.name, slot, stat: s.stat, value: s.value };
      if (!Number.isSafeInteger(s.value) || s.value < 1) { sources.push({ ...base, bonusType: null, status: "ignored", reason: "bad-value" }); continue; }
      if (!isBonusTypeId(s.bonusType)) { sources.push({ ...base, bonusType: null, status: "ignored", reason: "bad-type" }); continue; }
      const phase = "stat" as const;
      // Se o item já tem um bônus próprio na CA de toque do mesmo tipo e valor, não repete (fichas feitas à mão antes desta regra).
      const passive = item.passive, hasOwnTouch = PASSIVE_SLOTS.some(o => o !== slot && passive[o]?.stat === "touchAC" && passive[o]?.bonusType === s.bonusType && passive[o]?.value === s.value);
      for (const selector of hasOwnTouch ? [s.stat] : selectorsFor(s.stat, s.bonusType)) entries.push({
        contribution: { id: `${item.id}.${slot}` + (selector !== s.stat ? ":touch" : ""), definitionId: item.id, instanceId: item.id, ruleId: slot, label: item.name.slice(0, 200) || item.id, selector, phase, value: s.value,
          bonusType: s.bonusType, activation: active ? { state: "active" } : { state: "inactive", reason: "Item desligado" }, policy: { mode: "default" }, reference: { kind: "homebrew", contentId: item.id } },
        context: { phase, selector, subjectId, facts: {} }, partition: "separate" });
      sources.push({ ...base, bonusType: s.bonusType, status: active ? "applied" : "inactive", ...(active ? {} : { reason: "item-off" as const }) });
    }
  }
  return { entries, sources };
}
/** Componentes tipados da CA digitáveis na ficha; item ativo do mesmo tipo SUBSTITUI o valor digitado (decisão de Lucas, ADR-043). */
export const REPLACEABLE_BASES = ["armor", "shield", "naturalArmor", "deflection", "luck"] as const;
export type ReplaceableBase = typeof REPLACEABLE_BASES[number];
/** Tipos de bônus de itens ATIVOS que miram CA/CA de toque e substituem o campo manual de mesmo nome. */
export function replacedBases(sources: readonly PassiveSource[]): ReplaceableBase[] {
  const out = new Set<ReplaceableBase>();
  for (const s of sources) if (s.status === "applied" && (s.stat === "ac" || s.stat === "touchAC") && s.bonusType !== null && (REPLACEABLE_BASES as readonly string[]).includes(s.bonusType)) out.add(s.bonusType as ReplaceableBase);
  return [...out];
}
/** Campos de ajuste direto digitados na ficha que um item ativo da mesma estatística SUBSTITUI (decisão de Lucas, 17/12/2026: existem itens que modificam Fortitude, Reflexos, Vontade e BBA). */
export const REPLACEABLE_DIRECT = { fortitude: ["fortitude"], reflex: ["reflex"], will: ["will"], bba: ["bbaSubtype", "bbaOther"] } as const;
export type ReplaceableDirect = typeof REPLACEABLE_DIRECT[keyof typeof REPLACEABLE_DIRECT][number];
export function replacedDirect(sources: readonly PassiveSource[]): { stat: keyof typeof REPLACEABLE_DIRECT; field: ReplaceableDirect }[] {
  const out: { stat: keyof typeof REPLACEABLE_DIRECT; field: ReplaceableDirect }[] = [];
  for (const stat of Object.keys(REPLACEABLE_DIRECT) as (keyof typeof REPLACEABLE_DIRECT)[])
    if (sources.some(s => s.status === "applied" && s.stat === stat)) for (const field of REPLACEABLE_DIRECT[stat]) out.push({ stat, field });
  return out;
}
export const BONUS_TYPE_LABELS: Readonly<Record<string, string>> = Object.freeze(Object.fromEntries(BONUS_TYPES.map(b => [b.id, b.label])));

export interface PassiveIssue { readonly slot: PassiveSlotId; readonly message: string }
/** Validação para a TELA (F4-03): o que precisa ser corrigido nos bônus passivos, em PT-BR. */
export function validatePassive(passive: PassiveData | undefined): PassiveIssue[] {
  const out: PassiveIssue[] = []; if (!passive) return out;
  for (const slot of PASSIVE_SLOTS) {
    const s = passive[slot]; if (!s) continue; const who = `Bônus ${slot.slice(1)}`;
    if (s.stat === "none") { if (s.value !== 0) out.push({ slot, message: `${who}: há um valor mas nenhuma estatística escolhida. Escolha a estatística ou zere o valor.` }); continue; }
    if (!Number.isSafeInteger(s.value) || s.value < 1) out.push({ slot, message: `${who}: o valor precisa ser um inteiro maior que zero (penalidades ainda não são suportadas).` });
    if (!isBonusTypeId(s.bonusType)) out.push({ slot, message: `${who}: tipo de bônus desconhecido.` });
  }
  return out;
}

/** AUT-3 (ADR-059): bônus de CA vindos de situações ligadas na ficha (defesa total etc.). Não substituem valores digitados à mão. */
export function situationBatch(subjectId: string, effects: readonly { id: string; label: string; value: number; bonusType: string }[]): PassiveBatch {
  const entries: unknown[] = [], sources: PassiveSource[] = [];
  for (const e of effects) {
    if (!isBonusTypeId(e.bonusType) || !Number.isSafeInteger(e.value) || e.value < 1) continue;
    // O livro põe bônus de deflexão e de sorte também na CA de toque (R95 p.13); os demais tipos não entram nela.
    for (const selector of selectorsFor("ac", e.bonusType)) {
      const phase = "stat" as const, id = "situation:" + e.id + (selector === "ac" ? "" : ":touch");
      entries.push({
      contribution: { id, definitionId: id, instanceId: id, ruleId: "situation", label: e.label.slice(0, 200), selector, phase, value: e.value, bonusType: e.bonusType,
          activation: { state: "active" }, policy: { mode: "default" }, reference: { kind: "homebrew", contentId: id } },
        context: { phase, selector, subjectId, facts: {} }, partition: "separate" });
    }
    sources.push({ itemId: "situation:" + e.id, itemName: e.label, slot: "p1", stat: "ac", bonusType: e.bonusType, value: e.value, status: "applied" });
  }
  return { entries, sources };
}

/** AUT-5 (ADR-061): bônus de habilidades/talentos escritos em `system.effects` que valem sempre (CA, ataque, iniciativa, resistências). */
export function selectorBatch(subjectId: string, effects: readonly { id: string; label: string; value: number; bonusType: string; selector: string }[]): PassiveBatch {
  const entries: unknown[] = [], sources: PassiveSource[] = [];
  for (const e of effects) {
    // "Sem tipo" soma, como o bônus de circunstância (F2-Q-01/02). Penalidade (valor negativo) também soma e conta como circunstância: o livro não dá regra própria
    // para empilhar penalidades tipadas (hipótese registrada na ADR-065, a confirmar com Lucas); assim ela nunca fica "pendente" na ficha.
    const bonusType = e.bonusType === "" ? "circumstance" : e.bonusType;
    if (!isBonusTypeId(bonusType) || !Number.isSafeInteger(e.value) || e.value === 0 || !safeId(e.id)) continue;
    const phase = "stat" as const;
    for (const selector of selectorsFor(e.selector, bonusType)) entries.push({
      contribution: { id: e.id + (selector !== e.selector ? ":touch" : ""), definitionId: e.id, instanceId: e.id, ruleId: "effect", label: e.label.slice(0, 200), selector, phase, value: e.value, bonusType,
        activation: { state: "active" }, policy: { mode: "default" }, reference: { kind: "homebrew", contentId: e.id } },
      context: { phase, selector, subjectId, facts: {} }, partition: "separate" });
    sources.push({ itemId: e.id, itemName: e.label, slot: "p1", stat: e.selector as Exclude<PassiveStat, "none">, bonusType, value: e.value, status: "applied" });
  }
  return { entries, sources };
}
