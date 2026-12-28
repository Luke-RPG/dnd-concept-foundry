/**
 * F6 — Conjuração no Foundry (ADR-046). Espaços de magia, ataque de toque, teste de resistência, RM, dano, Concentração e duração.
 * As contas estão em `engine/spells/*` (puras, testadas); aqui há só diálogo, Documents, chat e hooks. Estado do cartão vive na PRÓPRIA mensagem
 * (como o golpe da F3); PV é gravado pelo mesmo executor/ledger do dano de arma. Sintonização/tempo de itens são MANUAIS (decisão de Lucas).
 * NÃO comprovado no Foundry real até o teste de Lucas/Claude registrado em docs/tickets/F6.md.
 */
import { freeConcentrationDc } from "../engine/spells/state.js";
import { damage as damageObject, hasDurability, normalize as normDur } from "../engine/items/durability.js";
import { slugOf } from "../engine/items/automation.js";
import type { SpellData } from "../engine/spells/spell-data.js";
import { announceReactions } from "./reactions.js";
import { casterLevelRange, concentrationDc, minCasterLevel, saveOutcome, evasionOutcome, saveSucceeds, slotsAt, spellDc, spellFails, beatsSpellResistance, maintainConcentrationDc, type ConcentrationCase, type SaveOutcome } from "../engine/spells/cast.js";
import { durationSeconds, planSpellDamage, resolveSpellDamage, type SpellHitInput } from "../engine/spells/spell-damage.js";
import { areaSquares, footprint, snapDirection, sqKey, touches, withinHeight, type AreaShape } from "../engine/area/squares.js";
import { areaView, AreaPreview, COLORS, createAreaRegion, foundryObstacles, pickOnMap, removeAreaRegions } from "./area-overlay.js";
import { blocksOfSpell, removeExpiredSummons, summonOnMap } from "./summon.js";
import type { SummonStatBlock } from "../engine/summons/stat-block.js";
import { DISPEL_RULES, SUPPRESS_SECONDS, dispelDc, dispelKey, dispelMaxTargets, isSuppressed } from "../engine/spells/dispel.js";
import { spellFxFor, sumSpellFx } from "../engine/items/spell-fx.js";
import { spendUse, usesFor } from "./item-use.js";
import { describeSecond, parseSecondOptions, pickSecond } from "../engine/spells/second-effects.js";
import { ELEMENTS, buildSpellFx, healFormula, healTargets, maxTargetsOf, ruleOf } from "../engine/spells/spell-rules.js";
import { applyHeal, settleAbsorption } from "./item-use.js";
import { normalizeTag } from "../engine/combat/item-rules.js";
import { combineMeta, metaByFeatName, metaExtraDamage, type MetaDef } from "../engine/spells/metamagic.js";
import { clearedStates, reviveShareOf, spellReductionOf, statesOf } from "../engine/spells/fx-lines.js";
import { addFx, normalizeFx, splitExpiredFx, removeFx, tempFormulaOf } from "../engine/spells/spell-fx.js";
import { addActive, canSpend, normalizeActive, normalizeSlotMax, normalizeUsed, usedFromCurrent, removeActive, slotSummary, spend, splitExpired, usedToFlag, type ActiveSpell } from "../engine/spells/state.js";
import { buildTarget, combatRevision, neutralTarget, type WeaponSheet } from "../engine/combat/sheet-data.js";
import type { PipelineTarget } from "../engine/combat/pipeline.js";
import type { TokenPointer } from "../engine/combat/intent.js";
import { makeCheck, type CheckDescriptor } from "../engine/checks.js";
import { skillKey, type ClassData } from "../engine/progression/class-table.js";
import { forceAdjust, ineptAdjust } from "./progression.js";
import { fxTextOf, viewOf } from "./combat-port.js";
import { FLAG_PREPARED_USED, markUsed, ownBonusSlots, preparedOf, preparesSpells, slotBonusAuto, slotBonusOf, usedIdsOf, FLAG_SLOT_MAX } from "./spell-prep.js";
import { renderSpellCard, type SpellRowView } from "./spell-card.js";
import { imagemDoItem } from "./icon-frame.js";
import { undoIconFor, commitHpOp, enqueue, isActiveGm, autoApplyOn, g, NS, refOf, canWrite, speakerOf, t, tokenOf, notify, type MessageLike, type RuntimeActor } from "./combat-runtime.js";

type Flaggable = { getFlag(scope: string, key: string): unknown; setFlag(scope: string, key: string, value: unknown): Promise<unknown>; unsetFlag(scope: string, key: string): Promise<unknown> };
type Item = { id: string; name: string; img?: string; system: { category: string; spellData: SpellData; classData: ClassData; description?: string } };
type Actor = Omit<RuntimeActor, "items"> & Flaggable & { img?: string } & { system: { identity: { level: number | null }; derived: Record<string, unknown> & { bba: { value: number | null }; abilities: Record<string, { value: number | null; score?: number | null }> }; toObject(): unknown; skills: { id: string; name: string }[] }; items: { contents: Item[]; get(id: string): Item | undefined } };
export const FLAG_FX = "spellFx";
const FLAG_USED = "spellUsed", FLAG_ACTIVE = "spellActive", FLAG_CAST = "spell";
const ts = (k: string, d?: Record<string, string | number>) => t("DNDCONCEPT.Spell." + k, d);
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const errText = (e: unknown): string => { const m = e instanceof Error ? e.message : String(e); return m.startsWith("DNDCONCEPT.") ? t(m) : m; };
const requireOwner = (actor: Actor) => { if (!canWrite(actor)) throw new Error(t("DNDCONCEPT.Combat.NotOwner")); };

// ───── Dados da ficha ─────
import { castAbilityOf, isCasterClass } from "./cast-ability.js";
import { activeConditionNames, setCondition } from "./conditions.js";
import { announceProvocation } from "./opportunity.js";
import { catalogSkill } from "../engine/progression/skills.js";
import { castChecks, derivedEffects } from "../engine/conditions/condition-rules.js";
/** Resistência Mágica Melhorada: quem já reduz dano de magia reduz 1d8 a mais (rolado a cada resolução) */
async function improvedReduction(target: Actor, base: number): Promise<number> {
  if (base <= 0 || !target.items?.contents.some(i => slugOf(i.name) === "resistencia-magica-melhorada")) return 0;
  const roll = await new foundry.dice.Roll("1d8", {}).evaluate(); return roll.total ?? 0;
}
/** Armas temporárias (Modelar Arma, Prototipagem Modular): apaga as cujo tempo acabou, de todas as fichas. */
async function expireTempWeapons(worldTime: number): Promise<void> {
  for (const a of (g().game.actors as unknown as Iterable<{ items: { contents: { id: string; getFlag(s: string, k: string): unknown }[] }; deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown>; isOwner?: boolean }>)) {
    const ids = a.items.contents.filter(i => { const f = i.getFlag(NS, "tempWeapon") as { endsAt?: number } | undefined; return !!f && typeof f.endsAt === "number" && f.endsAt <= worldTime; }).map(i => i.id);
    if (ids.length && a.isOwner) await a.deleteEmbeddedDocuments("Item", ids);
  }
}
export const classOf = (actor: Actor): Item | undefined => actor.items.contents.find(i => isCasterClass(actor as never, i as never));
export const levelOf = (actor: Actor): number => { const n = actor.system.identity.level; return typeof n === "number" && Number.isSafeInteger(n) && n >= 1 ? n : 0; };
export function spellSheetData(actor: unknown) {
  const a = actor as Actor, cls = classOf(a), level = levelOf(a);
  const total = cls ? slotBonusOf(a as never, slotsAt(cls.system.classData, level)) : [], used = normalizeUsed(a.getFlag?.(NS, FLAG_USED));
  const ability = cls ? castAbilityOf(actor as never, cls as never) : "", mod = ability ? a.system.derived.abilities?.[ability]?.value ?? null : null;
  const own = cls ? ownBonusSlots(a as never) : [], bonusText = own.map((n, c) => n > 0 && (total[c] ?? 0) > 0 ? `${c}º +${n}` : "").filter(Boolean).join(" · "), cannotCast = !!cls && ((a.system.derived.abilities?.[ability] as { baseScore?: number | null } | undefined)?.baseScore ?? 99) <= 9 && !!ability;
  return { bonusText, cannotCast, hasClass: !!cls, className: cls?.name ?? "", ability, abilityLabel: "DNDCONCEPT.Ability." + (ability || "int"), abilityMod: mod, abilityText: mod === null ? "—" : (mod >= 0 ? "+" : "−") + Math.abs(mod), level, slots: slotSummary(total, used).filter(s => s.total > 0), active: normalizeActive(a.getFlag?.(NS, FLAG_ACTIVE)) };
}

// ───── Rolagens simples (d20 + bônus), sempre devolvidas ao chat ─────
async function d20(bonus: number, sink: unknown[]): Promise<{ natural: number; total: number }> {
  const roll = new foundry.dice.Roll("1d20 + @b", { b: bonus }); await roll.evaluate(); sink.push(roll);
  return { natural: roll.dice[0]!.results[0]!.result, total: roll.total ?? 0 };
}
async function d100(sink: unknown[]): Promise<number> { const roll = new foundry.dice.Roll("1d100", {}); await roll.evaluate(); sink.push(roll); return roll.total ?? 0; }
function checkBase(actor: Actor, descriptor: CheckDescriptor): { base: number; label: string } {
  const spec = makeCheck(actor.system.toObject() as never, descriptor, { mode: "normal", dc: null, situational: 0 }, actor.system.derived as never);
  const extra = spec.kind === "skill" ? [...forceAdjust(actor, "skill", spec.label), ...ineptAdjust(actor, descriptor.kind === "skill" ? descriptor.skillId : "")] : spec.kind === "save" ? forceAdjust(actor, "save", spec.label) : [];
  return { base: spec.base + extra.reduce((n, p) => n + p.value, 0), label: spec.label };
}
/** Teste de resistência de um alvo contra uma CD (1 natural falha, 20 passa): usado pelas habilidades com «save». */
export async function rollSaveOf(target: unknown, kind: "fortitude" | "reflex" | "will", dc: number, bonus = 0): Promise<{ natural: number; total: number; success: boolean; roll: unknown }> {
  const sink: unknown[] = [], { base } = checkBase(target as Actor, { kind: "save", save: kind }), r = await d20(base + bonus, sink);
  const success = saveSucceeds(r.natural, r.total, dc);
  void announceReactions(target, [`${success ? "sucesso" : "falha"}-${({ fortitude: "fort", reflex: "ref", will: "von" } as const)[kind]}`], `CD ${dc}`).catch(e => console.error("dnd-concept reação", e));
  return { natural: r.natural, total: r.total, success, roll: sink[0] };
}
/** Teste de perícia simples contra uma CD (1 natural falha, 20 passa), com bônus extra opcional. */
/** Linha de perícia da ficha que corresponde a uma perícia do catálogo (a ficha guarda ids próprios por linha). */
const skillRowOf = (a: Actor, catalogId: string): string | null => ((a.system as unknown as { skills?: { id: string; name: string }[] }).skills ?? []).find(r => catalogSkill(r.name)?.id === catalogId)?.id ?? null;
export async function rollSkillOf(target: unknown, skillId: string, dc: number, bonus = 0): Promise<{ natural: number; total: number; success: boolean }> {
  const row = skillRowOf(target as Actor, skillId);
  const sink: unknown[] = [], { base } = row ? checkBase(target as Actor, { kind: "skill", skillId: row } as never) : { base: 0 }, r = await d20(base + bonus, sink);
  return { natural: r.natural, total: r.total, success: saveSucceeds(r.natural, r.total, dc) };
}
/** Valor total de uma perícia (sem rolar), ou null se a ficha não permite calcular. */
export function skillBaseOf(target: unknown, skillId: string): number | null { const row = skillRowOf(target as Actor, skillId); if (!row) return null; try { return checkBase(target as Actor, { kind: "skill", skillId: row } as never).base; } catch { return null; } }
/** Arco do Impacto Profundo: dano de 18 ou mais pede teste de Força CD 27 do alvo (automático); o empurrão de 1,5 m é feito à mão (decisão de Lucas). */
export async function impactPush(targetIn: unknown, weaponName: string, final: number): Promise<void> {
  if (slugOf(weaponName) !== "arco-do-impacto-profundo" || final < 18) return;
  const target = targetIn as Actor, sink: unknown[] = [], { base } = checkBase(target, { kind: "ability", ability: "str" }), r = await d20(base, sink), ok = r.total >= 27;
  await post(target, `<p><strong>${esc(weaponName)}</strong> — ${esc(ts(ok ? "PushHeld" : "PushFailed", { name: target.name, total: r.total }))}</p>`, sink);
}
const post = (actor: Actor, content: string, rolls: unknown[] = [], flags?: Record<string, unknown>) => g().CONFIG.ChatMessage.documentClass.create({ content, rolls, speaker: speakerOf(actor), ...(flags ? { flags: { [NS]: flags } } : {}) });
const concentrationSkill = (actor: Actor) => actor.system.skills.find(s => skillKey(s.name) === "concentracao");
async function concentrationRoll(actor: Actor, dc: number, why: string, endOnFail = false): Promise<{ ok: boolean; natural: number; total: number } | null> {
  const sk = concentrationSkill(actor); if (!sk) { notify("warn", ts("NoConcentrationSkill")); return null; }
  const { base } = checkBase(actor, { kind: "skill", skillId: sk.id }); const sink: unknown[] = []; const r = await d20(base, sink);
  const ok = r.total >= dc; await post(actor, `<p><strong>${esc(ts("ConcentrationRoll", { why }))}</strong> ${esc(ts("CheckVsDc", { natural: r.natural, total: r.total, dc, result: ts(ok ? "Success" : "Failure") }))}</p>`, sink);
  if (!ok && endOnFail) await dropConcentration(actor);
  return { ok, ...r };
}
/** 0.87.7: falhou no teste de Concentração ao manter a magia: a magia de concentração termina. */
async function dropConcentration(actor: Actor): Promise<void> {
  const list = normalizeActive(actor.getFlag(NS, FLAG_ACTIVE)), lost = list.filter(a => a.concentration); if (!lost.length) return;
  await actor.setFlag(NS, FLAG_ACTIVE, list.filter(a => !a.concentration));
  await post(actor, `<p><strong>${esc(ts("ConcentrationLost", { name: lost.map(a => a.name).join(", ") }))}</strong></p>`);
}
const hpBefore = new Map<string, number>();
/** Mestre ativo: ao perder PV com magia de concentração ativa, rola o teste de Concentração para manter (CD 15 ou metade do dano, o maior) e encerra a magia se falhar. */
function activateConcentrationAuto(): void {
  Hooks.on("preUpdateActor", ((a: Actor, ch: unknown) => { if (foundry.utils.getProperty(ch as object, "system.hp.current") !== undefined) hpBefore.set(a.id!, Number((a.system as { hp?: { current?: number } }).hp?.current ?? 0)); }) as never);
  Hooks.on("updateActor", ((a: Actor, ch: unknown) => {
    if (!isActiveGm()) return; const now = foundry.utils.getProperty(ch as object, "system.hp.current"); if (now === undefined) return;
    const before = hpBefore.get(a.id!); hpBefore.delete(a.id!); if (before === undefined) return; const lost = before - Number(now); if (!(lost > 0)) return;
    const act = normalizeActive(a.getFlag(NS, FLAG_ACTIVE)).filter(x => x.concentration)[0]; if (!act) return;
    void concentrationRoll(a, maintainConcentrationDc(lost), ts("ConcKinds.maintain"), true).catch(e => console.error("dnd-concept concentração", e));
  }) as never);
}

// ───── Cartão (dados na mensagem) ─────
interface RowData { pointer: TokenPointer; name: string; /** a magia mira no PV de um objeto (não da criatura): o dano sai exato da caixa de durabilidade */ object?: { itemUuid: string; itemName: string }; defense: number | null; attack?: { natural: number; total: number; hit: boolean; crit: boolean; fumble: boolean }; save?: { natural: number; total: number; success: boolean; outcome: SaveOutcome };
  sr?: { natural: number; total: number; rm: number; passed: boolean }; save2?: { natural: number; total: number; success: boolean; condition: string }; dice: Record<string, number[]>; fx?: { applied: boolean; pending: boolean }; damage?: { final: number; applied: boolean; pending: boolean; review: boolean; dead: boolean; half: boolean; crit: boolean; opId?: string } }
interface CastData { minLevel: number; id: string; casterActorId: string; casterName: string; casterImg: string; spellName: string; circle: number; casterLevel: number; dc: number | null; flatBonus: number; srPen?: number; extraDice?: { count: number; sides: number }[]; spell: SpellData; lines: string[]; notes: string[]; rows: RowData[]; shared: Record<string, number[]>; fx?: string; fxEnds?: number | null; areaDone?: boolean; summons?: SummonStatBlock[]; summonDone?: boolean; specialist?: boolean; dispelDone?: boolean; heal?: { formula: string; stamina: boolean; note: string }; pair?: { actorId: string; name: string }; meta?: { maximize: boolean; extra: number; healHalfMax?: boolean; healTemp?: boolean; healMax?: boolean; guard?: boolean; healCure?: string[]; hits?: string[] } }
/** Alvo que a magia não afeta (etiqueta excluída, ex.: morto-vivo; ou Sabedoria acima do limite): texto do motivo, ou "" se afeta. */
function excludedFor(spellName: string, target: Actor): string {
  const r = ruleOf(normalizeTag(spellName)); if (!r || (!r.exclude && r.wisMax === undefined)) return "";
  const tags = viewOf(target).tags ?? [], bad = (r.exclude ?? "").split(/\s+/).filter(Boolean).find(x => tags.includes(normalizeTag(x)));
  if (bad) return ts("ExcludedTag", { tag: bad });
  if (r.wisMax !== undefined) { const sc = (target.system.derived.abilities?.wis as { score?: number | null } | undefined)?.score; if (typeof sc === "number" && sc > r.wisMax) return ts("ExcludedWis", { max: r.wisMax }); }
  return "";
}
/** Magia conjunta (Oratório Santificado, Div. p.33): o 2º conjurador precisa conhecer a magia e ter espaço do círculo; gasta o espaço e também concentra. Devolve o motivo da recusa, ou "" se deu certo. */
async function joinPair(pa: Actor, c: CastData): Promise<string> {
  if (!pa.items.contents.some(i => i.system.category === "spell" && normalizeTag(i.name) === normalizeTag(c.spellName))) return ts("PairNoSpell", { name: pa.name, spell: c.spellName });
  const cls = classOf(pa), total = cls ? slotBonusOf(pa as never, slotsAt(cls.system.classData, levelOf(pa))) : [], used = normalizeUsed(pa.getFlag(NS, FLAG_USED));
  if (!canSpend(total, used, c.circle)) return ts("PairNoSlot", { name: pa.name, circle: c.circle });
  await pa.setFlag(NS, FLAG_USED, usedToFlag(spend(used, c.circle)));
  const now = (g().game as unknown as { time: { worldTime: number } }).time.worldTime, { list } = addActive(normalizeActive(pa.getFlag(NS, FLAG_ACTIVE)), { id: c.id + ".par", name: c.spellName, circle: c.circle, casterLevel: c.casterLevel, concentration: true, endsAt: now + 60, note: "" }, 1);
  await pa.setFlag(NS, FLAG_ACTIVE, list); return "";
}
/** Magia conjunta: o dono do 2º conjurador (ou o Mestre) já aceitou? Vale uma mensagem de chat DELE com a marca da conjuração (sem sockets, ADR-041). */
function pairAccepted(c: CastData): boolean {
  if (!c.pair) return true;
  const gm = g().game as unknown as { users: { get(id: string): unknown }; actors: { get(id: string): unknown }; messages: { contents: MessageLike[] } };
  const pa = gm.actors.get(c.pair.actorId) as { testUserPermission(u: unknown, l: string): boolean } | undefined; if (!pa) return false;
  return gm.messages.contents.some(m => m.flags?.[NS]?.pairAccept === c.id && !!m.author && (m.author.isGM || pa.testUserPermission(gm.users.get(m.author.id), "OWNER")));
}
const castOf = (m: MessageLike): CastData | undefined => { const f = m.flags?.[NS]?.[FLAG_CAST] as CastData | undefined; return f && typeof f.id === "string" ? f : undefined; };
const summonsOf = (item: { system: unknown }): SummonStatBlock[] => blocksOfSpell((item.system as { description?: string }).description ?? "").ok;
const isArea = (s: SpellData) => s.areaShape !== "none" && s.areaShape !== "other" && s.areaMeters > 0;
/** O efeito da magia vale para este alvo? Só depois do resultado: ataque acertou, RM superada, teste de resistência falhou (sucesso anula, exceto quando o teste só reduz o dano). */
function fxDue(c: CastData, r: RowData): boolean {
  const s = c.spell; if (!c.fx) return false;
  if (s.attack !== "none" && !r.attack?.hit) return false;
  if (usesSr(s) && !r.sr?.passed) return false;
  if (s.save !== "none") { if (!r.save) return false; if (r.save.success && s.saveEffect !== "half") return false; }
  return true;
}
const usesSr = (s: SpellData) => s.spellResistance && !isArea(s);   // livro p.386: magias em área não precisam superar RM
const hasDamage = (s: SpellData) => s.damage.count > 0 || s.damage.flat > 0 || (s.damage.flatPerLevel ?? 0) > 0 || (s.damageExtra ?? []).some(x => x.count > 0 || x.flat > 0 || (x.flatPerLevel ?? 0) > 0);
function view(c: CastData, mine: boolean) {
  const s = c.spell;
  const rows: SpellRowView[] = c.rows.map((r, index) => {
    const buttons: SpellRowView["buttons"][number][] = [];
    if (mine) {
      const hit = s.attack === "none" || !!r.attack?.hit;
      if (s.attack !== "none" && !r.attack) buttons.push("attack");
      else if (hit && s.save !== "none" && !r.save) buttons.push("save");
      if (hit && ((s.secondSave && s.secondSave !== "none") || s.secondNeedsFail) && s.secondCondition && !r.save2 && (!s.secondNeedsFail || s.save === "none" || (r.save && !r.save.success)) && (s.save === "none" || r.save)) buttons.push("save2");
      if (hit && usesSr(s) && !r.sr && (s.save === "none" || r.save)) buttons.push("sr");
      const srOk = !usesSr(s) || !!r.sr?.passed, saveOk = s.save === "none" || !!r.save, negated = r.save?.outcome === "negated";
      if (hasDamage(s) && hit && srOk && saveOk && !negated && !(r.damage && (r.damage.applied || !r.damage.pending))) buttons.push("damage");
    }
    if (mine && !r.fx?.applied && r.fx?.pending === true && fxDue(c, r)) buttons.push("effect");
    const negated = (r.save?.outcome === "negated" || (r.sr && !r.sr.passed)) && hasDamage(s);
    return { index, name: r.name, attack: r.attack ?? null, save: r.save ?? null, sr: r.sr ? { natural: r.sr.natural, total: r.sr.total, passed: r.sr.passed } : null, save2: r.save2 ?? null, damage: r.damage ?? null, fx: r.fx ?? null, negated: !!negated, buttons };
  });
  const chips = [s.school ? opt("school", s.school) : "", s.durationKind === "concentration" ? ts("ChipConcentration") : "", hasDamage(s) && s.damage.type ? s.damage.type : "", isArea(s) ? opt("areaShape", s.areaShape) : ""].filter(Boolean);
  const saveAll = mine && s.save !== "none" && rows.some(r => r.buttons.includes("save")) ? { label: ts("SaveAllBtn", { save: opt("save", s.save), dc: c.dc ?? 0 }) } : null;
  const damageAll = mine && rows.filter(r => r.buttons.includes("damage")).length > 0 ? { label: ts("DamageAllBtn") } : null;
  const needsTargets = s.attack !== "none" || s.save !== "none" || hasDamage(s) || !!c.fx || !!healOf(c);
  const addTargets = mine && needsTargets && !c.summonDone ? { label: ts("AddTargetsBtn") } : null;
  return { chips, saveAll, damageAll, addTargets, pair: c.pair ? { label: ts("PairBtn", { name: c.pair.name }) } : null, summon: mine && c.summons?.length && !c.summonDone ? { label: c.summons.length > 1 ? ts("SummonVariants", { n: c.summons.length }) : c.summons[0]!.name } : null, dispel: mine && (dispelRuleOf(c.spellName) || clearsOf(c.spellName) || healOf(c)) && !c.dispelDone && c.rows.length ? { label: ts(healOf(c) ? "HealBtn" : clearsOf(c.spellName) ? "FreeBtn" : "DispelBtn", healOf(c) ? { f: healOf(c)!.formula } : {}) } : null, area: mine && s.areaShape !== "none" && s.areaMeters > 0 && !c.areaDone ? { label: opt("areaShape", s.areaShape) } : null, castId: c.id, casterName: c.casterName, casterImg: c.casterImg, spellName: c.spellName, circle: c.circle, casterLevel: c.casterLevel, dc: c.spell.save !== "none" ? c.dc : null, lines: c.lines, notes: c.notes, rows };
}
const cardHtml = (c: CastData, mine = true) => renderSpellCard(view(c, mine), t);
const saveCast = (m: MessageLike, c: CastData) => m.update!({ content: cardHtml(c), [`flags.${NS}.${FLAG_CAST}`]: c });

const opt = (field: string, v: string) => t(`DNDCONCEPT.Spell.Opt.${field}.${v}`);
function summaryLines(s: SpellData, cl: number): string[] {
  const comps = [s.verbal ? ts("CompV") : "", s.semantic ? ts("CompS") : "", s.material ? ts("CompM") : ""].filter(Boolean).join("/");
  const range = s.range === "meters" ? ts("RangeMeters", { n: s.rangeMeters }) : opt("range", s.range);
  const area = s.areaShape === "none" ? "" : ts("AreaLine", { shape: opt("areaShape", s.areaShape), n: s.areaMeters });
  const dur = s.durationSecret ? ts("DurationSecret") : s.durationKind === "rounds" || s.durationKind === "minutes" || s.durationKind === "hours" ? ts("DurationValue", { n: s.durationValue * (s.durationPerLevel ? cl : 1), unit: opt("durationKind", s.durationKind) }) : opt("durationKind", s.durationKind);
  return [ts("Line.Time", { v: opt("castTime", s.castTime) }), ts("Line.Components", { v: comps || "—" }), ts("Line.Range", { v: range }), ...(area ? [ts("Line.Area", { v: area })] : []), ts("Line.Duration", { v: dur }),
    ...(s.save !== "none" ? [ts("Line.Save", { v: `${t("DNDCONCEPT.Stat." + s.save)} (${opt("saveEffect", s.saveEffect)})` })] : []), ...(s.spellResistance ? [ts("Line.Sr")] : [])];
}

// ───── Conjurar ─────
/** `via`: magia do mundo conjurada por um ITEM (ADR-070): sem espaço, sem preparo, nível mínimo (regra de varinha); o conjurador pode não ter classe. */
export async function castSpell(actorIn: unknown, itemId: string, preparedId = "", via?: Item, viaAbility?: "int" | "sab" | "car"): Promise<void> {
  const actor = actorIn as Actor;
  try {
    requireOwner(actor);
    const item = via ?? actor.items.get(itemId); if (!item || item.system.category !== "spell") return notify("warn", ts("NotASpell"));
    const s = item.system.spellData, cls = classOf(actor), level = levelOf(actor);
    if (!cls && !via) return notify("warn", ts("NoCasterClass"));
    const total = cls ? slotBonusOf(actor as never, slotsAt(cls.system.classData, level)) : [], used = normalizeUsed(actor.getFlag(NS, FLAG_USED));
    const minLevel = cls ? minCasterLevel(cls.system.classData, s.circle) : Math.max(1, level), range = via ? (minLevel === null ? null : { min: Math.max(level, minLevel), max: Math.max(level, minLevel) }) : casterLevelRange(minLevel, level);
    if (!range) return notify("warn", ts("CircleUnavailable", { circle: s.circle, level }));
    const prepares = !via && preparesSpells(actor as never), entry = !via && preparedId ? preparedOf(actor as never).find(e => e.id === preparedId && e.itemId === itemId) : undefined;
    if (prepares && !entry) return notify("warn", ts("NotPrepared"));
    let slotCircle = entry?.circle ?? s.circle;
    const left = total[slotCircle] !== undefined ? (total[slotCircle] ?? 0) - (used[slotCircle] ?? 0) : 0;
    const circleOptions = entry ? [] : total.map((n, c) => ({ c, n })).filter(o => o.c >= s.circle && o.n > 0).map(o => o.c);
    // Livro p.276: armadura/escudo sem proficiência (sem talento adequado) = falha automática da magia (100%; a chance continua editável pelo Mestre).
    const autoFail = ((actor.system as unknown as { armor?: { spellFailure: readonly string[] } }).armor?.spellFailure ?? []);
    const sfx = spellFxFor((actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [], s);
    const sfxUses = usesFor(actor);
    const sfxHtml = sfx.choices.length ? `<fieldset><legend>${esc(ts("FxLegend"))}</legend>${sfx.choices.map(c => { const st = c.e.itemId ? sfxUses.get(c.e.itemId) : undefined; return `<div class="form-group"><label>${esc(c.label)}${st ? ` (${st.left ?? "?"}/${st.max ?? "?"})` : ""}</label><input type="checkbox" name="fx_${c.key}"></div>`; }).join("")}</fieldset>` : "";
    const condNames = activeConditionNames(actor as never), condFailPct = derivedEffects(condNames).castFailPct;
    const noble = !via && actor.items.contents.some(i => i.system.category === "feat" && normalizeTag(i.name) === "metamagia-nobre");   // Metamagia Nobre: -1 em todos os ajustes (mín. 1)
    const ownedMeta: MetaDef[] = via ? [] : actor.items.contents.filter(i => (i.system.category === "feat" && (i.system as { featData?: { group?: string } }).featData?.group === "metamagic") || slugOf(i.name) === "ritual-sombrio" || slugOf(i.name) === "magia-perfeita").flatMap(i => { const m = metaByFeatName(i.name); if (!m) return []; if ((m.id === "ritual-sombrio" || m.id === "perfeita") && (() => { const l = usesFor(actor as never).get(i.id)?.left; return l !== null && l !== undefined && l < 1; })()) return []; return [m]; }).map(m => noble && m.adj > 0 ? { ...m, adj: Math.max(1, m.adj - 1) } : m);
    // objetos com PV (durabilidade) das fichas alvo e do conjurador: a magia pode mirar neles
    type ObjOpt = { uuid: string; label: string; actorId: string };
    const objOpts: ObjOpt[] = (() => { const seen = new Set<string>(), out: ObjOpt[] = []; const addFrom = (a: Actor | undefined | null): void => { if (!a || seen.has(a.id)) return; seen.add(a.id); for (const i of (a as unknown as { items?: { contents: { uuid: string; name: string; system: { durability?: unknown } }[] } }).items?.contents ?? []) if (hasDurability(normDur(i.system.durability))) out.push({ uuid: i.uuid, label: `${a.name}: ${i.name}`, actorId: a.id }); };
      for (const k of (g().game.user as unknown as { targets: Set<{ document: { actor?: Actor | null } }> }).targets) addFrom(k.document.actor); addFrom(actor); return out; })();
    const objHtml = !via && objOpts.length && hasDamage(s) ? `<fieldset><legend>Objeto</legend><div class="form-group"><label>Mirar no PV de um objeto</label><select name="obj"><option value="">— criaturas —</option>${objOpts.map(o => `<option value="${esc(o.uuid)}">${esc(o.label)}</option>`).join("")}</select></div></fieldset>` : "";
    const metaHtml = ownedMeta.length ? `<fieldset><legend>${esc(ts("MetaLegend"))}</legend>${ownedMeta.map(m => `<div class="form-group"><label>${esc(m.name)} (+${m.adj})</label><input type="checkbox" name="mm_${m.id}"></div>`).join("")}</fieldset>` : "";
    const spellRule = (item.system as { effects?: string }).effects?.trim() ? null : ruleOf(normalizeTag(item.name));
    const form = via ? ({ wand: true, level: range.min, fail: 0 } as unknown as Awaited<ReturnType<typeof foundry.applications.api.DialogV2.input>>) : await foundry.applications.api.DialogV2.input({ window: { title: ts("CastTitle", { name: item.name }) }, modal: true, rejectClose: false, ok: { label: ts("Cast") },
      content: `<p>${esc(ts("CastIntro", { circle: slotCircle, left }))}</p>${entry ? `<p class="concept-note">${esc(ts("PreparedSlot", { circle: entry.circle }))}</p>` : circleOptions.length > 1 ? `<div class="form-group"><label>${esc(ts("SlotCircle"))}</label><select name="slotCircle">${circleOptions.map(c => `<option value="${c}" ${c === s.circle ? "selected" : ""}>${esc(t("DNDCONCEPT.Spell.CircleN", { n: c }))}</option>`).join("")}</select></div>` : ""}
        <div class="form-group"><label>${esc(ts("CasterLevel"))}</label><input type="number" name="level" min="${range.min}" max="${range.max}" step="1" value="${range.max}"></div>
        <div class="form-group"><label>${esc(ts("Wand"))}</label><input type="checkbox" name="wand"></div>
        <div class="form-group"><label>${esc(ts("Defensive"))}</label><input type="checkbox" name="defensive"></div>
        <div class="form-group"><label>${esc(ts("Specialist"))}</label><input type="checkbox" name="specialist"></div>${spellRule?.element ? `<div class="form-group"><label>${esc(ts("Element"))}</label><select name="element">${ELEMENTS.map(e => `<option value="${e}">${esc(e)}</option>`).join("")}</select></div>` : ""}
        <div class="form-group"><label>${esc(ts("FailChance"))}</label><input type="number" name="fail" min="0" max="100" step="5" value="${autoFail.length ? 100 : condFailPct}"></div>${condFailPct > 0 && !autoFail.length ? `<p class="concept-note">${esc(ts("CondFail", { pct: condFailPct }))}</p>` : ""}${autoFail.length ? `<p class="concept-note">${esc(ts("AutoFail", { names: autoFail.join(", ") }))}</p>` : ""}
        <div class="form-group"><label>${esc(ts("NoSlot"))}</label><input type="checkbox" name="noSlot"></div>
        <p class="concept-note">${esc(ts("CastHelp"))}</p>${sfxHtml}${metaHtml}${objHtml}` });
    if (!form) return;
    // Varinha/pergaminho: sempre o nível MÍNIMO da magia (decisão de Lucas, 18/12/2026); o bônus por nível só vale conjurando por espaço.
    const wand = form.wand === true, cl = wand ? range.min : Math.trunc(Number(form.level)), failPct = Math.trunc(Number(form.fail)) || 0;
    if (!Number.isSafeInteger(cl) || cl < range.min || cl > range.max) return notify("warn", ts("BadCasterLevel", { min: range.min, max: range.max }));
    if (!Number.isSafeInteger(failPct) || failPct < 0 || failPct > 100) return notify("warn", ts("BadFailChance"));
    const metaSel = ownedMeta.filter(m => form[`mm_${m.id}`] === true), mm = combineMeta(metaSel);
    for (const sid of ["ritual-sombrio", "perfeita"]) if (metaSel.some(m => m.id === sid)) { const rs = actor.items.contents.find(i => slugOf(i.name) === (sid === "perfeita" ? "magia-perfeita" : sid)); if (rs) await spendUse(actor, rs.id); }
    if (mm.error) return notify("warn", mm.error);
    const spendSlot = form.noSlot !== true && !wand;
    if (!entry && form.slotCircle !== undefined) { const c = Math.trunc(Number(form.slotCircle)); if (!circleOptions.includes(c)) return notify("warn", ts("CircleUnavailable", { circle: c, level })); slotCircle = c; }
    if (mm.adj > 0 && slotCircle < s.circle + mm.adj) return notify("warn", ts("MetaSlot", { need: s.circle + mm.adj, have: slotCircle }));
    if (spendSlot && !canSpend(total, used, slotCircle)) return notify("warn", ts("NoSlotLeft", { circle: slotCircle }));
    if (slotCircle > s.circle) { const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: ts("HigherTitle") }, modal: true, rejectClose: false, content: `<p>${esc(ts("HigherAsk", { name: item.name, spell: s.circle, slot: slotCircle }))}</p>` }); if (!ok) return; }
    const sink: unknown[] = []; let lost = "";
    if (failPct > 0) { const roll = await d100(sink); if (spellFails(roll, failPct)) lost = ts("LostFailChance", { roll, pct: failPct }); }
    if (!lost && form.defensive === true) {
      const r = await concentrationRoll(actor, concentrationDc("defensive", s.circle), ts("Defensive")); if (!r) return;
      if (!r.ok) lost = ts("LostDefensive");
    }
    if (!lost) for (const ck of castChecks(condNames)) {   // Desajeitado e Estupefato: teste de Concentração para conjurar
      const r = await concentrationRoll(actor, ck.dc + (ck.circle ? s.circle : 0), ck.condition); if (!r) return;
      if (!r.ok) { lost = ts("LostCondition", { name: ck.condition }); break; }
    }
    if (form.defensive !== true || lost === ts("LostDefensive")) void announceProvocation(actor as never, "conjurar").catch(e => console.error("dnd-concept oportunidade", e));   // conjurar sem defensiva (ou falhar nela) provoca (p.359)
    if (spendSlot) { await actor.setFlag(NS, FLAG_USED, usedToFlag(spend(used, slotCircle))); if (entry) await markUsed(actor as never, entry.id); }
    if (lost) { await post(actor, `<p><strong>${esc(item.name)}</strong> — ${esc(lost)}</p>`, sink); return notify("warn", lost); }
    const abl = actor.system.derived.abilities as Record<string, { value: number | null } | undefined> | undefined;
    const viaKey = via ? (viaAbility ? ({ int: "int", sab: "wis", car: "cha" } as const)[viaAbility] : (["wis", "int", "cha"] as const).reduce<string | null>((best, k) => abl?.[k]?.value == null ? best : best === null || (abl[k]!.value as number) > (abl[best]!.value as number) ? k : best, null)) : null;
    const picked = sfx.choices.filter(c => form[`fx_${c.key}`] === true), pickedUse = new Set<string>();
    for (const c of picked) if (c.e.itemId) { const st = sfxUses.get(c.e.itemId); if (!st || st.left === null || st.left < 1) return notify("warn", t("DNDCONCEPT.ItemUse.UsesNone", { name: c.label })); pickedUse.add(c.e.itemId); }
    for (const id of pickedUse) await spendUse(actor, id);
    const fxSum = sumSpellFx([...sfx.auto, ...picked.map(c => c.e)], slotCircle);
    const mod = via ? (viaKey ? abl?.[viaKey]?.value ?? null : null) : abl?.[castAbilityOf(actor as never, cls! as never)]?.value ?? null;
    if (mod === null) return notify("warn", ts("PendingAbility"));   // atributo ainda pendente (ex.: tamanho não definido): não inventar 0
    const specialist = form.specialist === true, viaNote = via ? ts("ViaAbility", { ability: t("DNDCONCEPT.Ability." + (viaKey ?? "wis")) }) : "";
    const clx = cl + fxSum.level, fxList = [...sfx.auto, ...picked.map(c => c.e)];
    const dc = spellDc(slotCircle, mod, specialist ? s.specialistDc : 0) + fxSum.dc, flat = (via ? 0 : mod) + (specialist ? s.specialistDamage : 0) + fxSum.damageFlat;   // modificador do atributo-chave entra UMA vez e só sem item/varinha/pergaminho (LJ p.386; ACH-803)
    const controlled = g().canvas?.tokens?.controlled.find(k => k.document.actor?.id === actor.id)?.document;
    const marked = [...((g().game.user as unknown as { targets: Set<{ document: { id: string; name: string; parent: { id: string } | null } }> }).targets)].map(k => k.document);
    // Magia pessoal sem área, ataque nem teste (Escudo Arcano…): o alvo é o próprio conjurador, sem precisar marcar (M-02 da revisão final)
    const selfOnly = s.range === "personal" && s.areaShape === "none" && s.attack === "none" && s.save === "none";
    const targets = marked.length === 0 && selfOnly && controlled ? [controlled as unknown as typeof marked[number]] : marked;
    const wisMod = actor.system.derived.abilities?.wis?.value ?? 0, healCap = spellRule?.heal ? healTargets(spellRule.heal, clx, wisMod) : null;
    let pair: { actorId: string; name: string; wis: number } | null = null;
    if (spellRule?.heal?.pair) {   // Magia conjunta: escolhe o 2º conjurador (o dono dele aceita depois, pelo cartão)
      const sc = (g() as unknown as { canvas?: { scene?: { tokens: Iterable<{ actor?: Actor | null }> } } }).canvas?.scene, seen = new Set<string>(), cands: Actor[] = [];
      const near = (t: unknown): boolean => { const cv = (g() as unknown as { canvas?: { grid?: { size: number; measurePath(p: { x: number; y: number }[]): { distance: number } } } }).canvas, me = controlled as unknown as { x: number; y: number; w?: number; h?: number } | null, o = t as { x: number; y: number; width: number; height: number }; if (!cv?.grid || !me) return true; const mid = (p: { x: number; y: number; width?: number; height?: number }) => ({ x: p.x + (p.width ?? 1) * cv.grid!.size / 2, y: p.y + (p.height ?? 1) * cv.grid!.size / 2 }); return cv.grid.measurePath([mid(me as never), mid(o)]).distance <= 1.5 + 0.001; };   // «a 1,5 m de outro conjurador»
      for (const k of sc ? [...sc.tokens] : []) { const a = k.actor; if (a && a.id !== actor.id && !seen.has(a.id) && near(k)) { seen.add(a.id); cands.push(a); } }
      if (!cands.length) return notify("warn", ts("PairNone"));
      const pf = await foundry.applications.api.DialogV2.input({ window: { title: ts("PairTitle") }, modal: true, rejectClose: false, ok: { label: ts("PairOk") }, content: `<div class="form-group"><label>${esc(ts("PairWho"))}</label><select name="who">${cands.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select></div><p class="concept-note">${esc(ts("PairHelp"))}</p>` });
      const pa = pf ? cands.find(a => a.id === pf.who) : undefined; if (!pa) return;
      pair = { actorId: pa.id, name: pa.name, wis: Math.trunc(Number(pa.system.derived.abilities?.wis?.value ?? 0)) || 0 };
    }
    const skipNotes: string[] = [];
    const rows: RowData[] = [], cap = healCap ?? (spellRule ? maxTargetsOf(spellRule, specialist) : null), capped = cap !== null && targets.length > cap;
    for (const doc of cap === null ? targets : targets.slice(0, cap)) {
      if (!doc.parent) continue; const p: TokenPointer = { sceneId: doc.parent.id, tokenId: doc.id }; let def: number | null = null;
      try { const why = excludedFor(item.name, tokenOf(p).actor as Actor); if (why) { skipNotes.push(`${doc.name}: ${why}`); continue; } } catch { /* alvo sem ficha */ }
      try { def = viewOf(tokenOf(p).actor).touchAC; } catch { /* alvo sem ficha: sem defesa conhecida */ }
      rows.push({ pointer: p, name: doc.name, defense: def, dice: {} });
    }
    const objPick = typeof form.obj === "string" ? objOpts.find(o => o.uuid === form.obj) : undefined;
    if (objPick) {   // a linha do dono do objeto (ou do conjurador) passa a mirar o objeto; sem ela, cria uma
      const picked = { itemUuid: objPick.uuid, itemName: objPick.label };
      let row = rows.find(w => { try { return tokenOf(w.pointer).actor.id === objPick.actorId; } catch { return false; } });
      if (!row) { const own = (actor as unknown as { getActiveTokens(): { document: { id: string; name: string; parent: { id: string } | null } }[] }).getActiveTokens()[0]?.document; if (own?.parent && objPick.actorId === actor.id) { row = { pointer: { sceneId: own.parent.id, tokenId: own.id }, name: own.name, defense: null, dice: {} }; rows.push(row); } }
      if (row) { row.object = picked; row.name = objPick.label; }
    }
    const cast: CastData = { specialist, ...(pair ? { pair: { actorId: pair.actorId, name: pair.name } } : {}), ...(spellRule?.heal ? { heal: { formula: healFormula(spellRule.heal, clx, wisMod, actor.system.derived.abilities?.wis?.score ?? 0) + (pair && pair.wis ? (pair.wis > 0 ? `+${pair.wis}` : `${pair.wis}`) : "") + (fxSum.healFlat ? `+${fxSum.healFlat}` : "") + fxSum.healDice.map(d => "+" + d).join(""), stamina: spellRule.heal.stamina === true, note: spellRule.heal.note ?? "" } } : {}), minLevel: range.min, id: foundry.utils.randomID(), casterActorId: actor.id, casterName: actor.name, casterImg: actor.img ?? item.img ?? "icons/svg/mystery-man.svg", spellName: item.name, circle: slotCircle, casterLevel: clx, dc, flatBonus: flat, ...(fxSum.pen ? { srPen: fxSum.pen } : {}), ...(fxSum.damageDice.length ? { extraDice: fxSum.damageDice.flatMap(d => { const m = /^(\d{1,2})d(\d{1,3})$/.exec(d); return m ? [{ count: Number(m[1]), sides: Number(m[2]) }] : []; }) } : {}),
      spell: JSON.parse(JSON.stringify(s)) as SpellData, lines: summaryLines(s, clx), notes: [viaNote, fxList.length ? ts("FxApplied", { list: fxList.map(e => e.source).join(", ") }) : "", spellRule?.manual ? ts("ManualRule", { why: spellRule.manual }) : "", capped ? ts("TargetCap", { n: cap! }) : "", specialist && (s.specialistDc || s.specialistDamage) ? ts("SpecialistApplied") : "", !rows.length ? ts("NoTargetsNote") : ""].filter(Boolean), rows, shared: {}, ...(summonsOf(item).length ? { summons: summonsOf(item) } : {}), ...(((item.system as { effects?: string }).effects ?? "").trim() || spellRule?.effects ? { fx: spellRule?.effects ? buildSpellFx(spellRule, String(form.element ?? ELEMENTS[0]), specialist, clx) : (item.system as { effects?: string }).effects!, fxEnds: s.durationSecret ? null : durationSeconds(s.durationKind, s.durationValue, s.durationPerLevel, clx) === null ? null : (g().game as unknown as { time: { worldTime: number } }).time.worldTime + durationSeconds(s.durationKind, s.durationValue, s.durationPerLevel, clx)! } : {}) };
    cast.notes.push(...skipNotes); if (pair) cast.notes.push(ts("PairNote", { name: pair.name, wis: pair.wis }));
    if (s.damage.flatAttr) { const sc = (actor.system.derived.abilities?.[s.damage.flatAttr] as { score?: number | null } | undefined)?.score; if (typeof sc === "number" && Number.isFinite(sc)) { cast.spell = { ...cast.spell, damage: { ...cast.spell.damage, flat: cast.spell.damage.flat + sc } }; cast.notes.push(ts("FlatAttrNote", { n: sc, attr: s.damage.flatAttr.toUpperCase() })); } }
    if (metaSel.length) {
      cast.dc = cast.dc === null ? null : cast.dc + mm.dc; cast.flatBonus += mm.flatPerCircle * s.circle; cast.notes.push(...mm.notes);
      if (mm.extraDice.length) cast.extraDice = [...(cast.extraDice ?? []), ...mm.extraDice.flatMap(d => { const x = /^(\d{1,2})d(\d{1,3})$/.exec(d); return x ? [{ count: Number(x[1]), sides: Number(x[2]) }] : []; })];
      if (mm.areaMult > 1) cast.spell = { ...cast.spell, areaMeters: cast.spell.areaMeters * mm.areaMult };
      if (mm.maximize || mm.extra || mm.healHalfMax || mm.healTemp || mm.guard || mm.healCure.length || mm.hits.length) cast.meta = { ...(mm.hits.length ? { hits: [...mm.hits] } : {}), maximize: mm.maximize, extra: mm.extra, ...(mm.guard ? { guard: true } : {}), ...(mm.healCure.length ? { healCure: [...mm.healCure] } : {}), ...(mm.healHalfMax ? { healHalfMax: true } : {}), ...(mm.healTemp ? { healTemp: true } : {}) };
      if (mm.durationMult > 1 && cast.fxEnds) { const t0 = (g().game as unknown as { time: { worldTime: number } }).time.worldTime; cast.fxEnds = t0 + (cast.fxEnds - t0) * mm.durationMult; }
    }
    const secs0 = s.durationSecret ? null : durationSeconds(s.durationKind, s.durationValue, s.durationPerLevel, clx), secs = secs0 === null ? null : secs0 * mm.durationMult;
    const concentration = s.durationKind === "concentration" && !s.durationSecret;
    if (secs !== null || concentration) {
      const prev = normalizeActive(actor.getFlag(NS, FLAG_ACTIVE)), now = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
      const { list, replaced } = addActive(prev, { id: cast.id, name: item.name, circle: s.circle, casterLevel: clx, concentration, endsAt: secs === null ? null : now + secs, note: "" }, actor.items.contents.some(i => slugOf(i.name) === "conjuracao-livre") ? 99 : 1);
      await actor.setFlag(NS, FLAG_ACTIVE, list); { const fdc = freeConcentrationDc(list); if (fdc !== null) cast.notes.push(`Conjuração Livre: ${list.filter(a => a.concentration).length} magias de concentração — teste de Concentração CD ${fdc} no início de cada turno; falhou, perde todas.`); } if (replaced.length) cast.notes.push(ts("ConcentrationReplaced", { name: replaced.map(r => r.name).join(", ") }));
    }
    if (cast.fx && /rajada-mistica/.test(cast.fx) && s.durationKind === "instant") {   // magia «linkada» numa rajada mística: fica no conjurador até o fim do turno (6 s) e a rajada a consome
      const nowT = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
      await actor.setFlag(NS, FLAG_FX, addFx(normalizeFx(actor.getFlag(NS, FLAG_FX)), { id: cast.id, spell: item.name, lines: cast.fx, endsAt: nowT + 6, casterName: actor.name }));
      cast.notes.push(ts("RajadaLinked")); delete cast.fx;
    }
    await autoFx(cast);
    await g().CONFIG.ChatMessage.documentClass.create({ content: cardHtml(cast), rolls: sink, speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never, ...(controlled ? { token: controlled as never } : {}) }), flags: { [NS]: { [FLAG_CAST]: cast } } });
  } catch (e) { notify("error", errText(e)); }
}

// ───── Botões do cartão ─────
const isAuthorOrGM = (m: MessageLike) => g().game.user.isGM || m.author?.id === g().game.user.id;
/** Grava o efeito de magia no alvo; sem permissão de escrita, fica pendente (o Mestre aplica depois, ADR-041). */
async function applyFx(c: CastData, row: RowData, target: Actor): Promise<void> {
  if (!c.fx || row.fx?.applied) return;
  if (!canWrite(target)) { row.fx = { applied: false, pending: true }; return; }
  const prev = normalizeFx(target.getFlag(NS, FLAG_FX));
  await target.setFlag(NS, FLAG_FX, addFx(prev, { id: c.id, spell: c.spellName, lines: c.fx, endsAt: c.fxEnds ?? null, casterName: c.casterName }));
  if (c.meta?.guard) { const t0 = (g().game as unknown as { time: { worldTime: number } }).time.worldTime; await target.setFlag(NS, FLAG_FX, addFx(normalizeFx(target.getFlag(NS, FLAG_FX)), { id: c.id + "mg", spell: "Magia Guardiã", lines: "ca +2 sorte\nresistencia +2 sorte\nrd 7", endsAt: t0 + 30, casterName: c.casterName })); }
  await giveSpellTemp(target, c.spellName, c.fx);
  await clearStatesFx(target, c);
  await reviveByFx(target, c);
  row.fx = { applied: true, pending: false };
}
/** Magia só de benefício (sem ataque nem teste): o efeito entra sozinho em quem for alvo, sem cartão de aceite (decisão de Lucas, 19/12/2026). */
async function autoFx(c: CastData): Promise<void> {
  if (!c.fx || c.spell.attack !== "none" || c.spell.save !== "none") return;
  for (const row of c.rows) { try { await applyFx(c, row, tokenOf(row.pointer).actor as Actor); } catch (e) { console.error("dnd-concept autoFx", e); } }
}
async function rowAction(message: MessageLike, action: "attack" | "save" | "save2" | "sr" | "damage" | "effect", index: number): Promise<void> {
  const c = structuredClone(castOf(message)); if (!c) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const row = c.rows[index]; if (!row) return;
  const caster = g().game.actors.get(c.casterActorId) as Actor | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const tk = tokenOf(row.pointer), target = tk.actor as Actor, sink: unknown[] = [], s = c.spell;
  if (action === "attack") {
    if (row.attack) return;
    const bba = caster.system.derived.bba?.value ?? null, dex = caster.system.derived.abilities?.dex?.value ?? null;
    if (bba === null || dex === null) return notify("warn", ts("PendingAttack"));
    const vs = ruleOf(normalizeTag(c.spellName))?.attackVsTag, bonus = bba + dex + (vs && !row.object && (viewOf(target).tags ?? []).includes(normalizeTag(vs.tag)) ? vs.bonus : 0);   // ex.: +3 de sorte contra armadura de metal (Atração Chocante)
    if (row.defense === null) return notify("warn", ts("NoDefense", { name: row.name }));
    const r = await d20(bonus, sink), fumble = r.natural === 1, threat = r.natural === 20;
    let hit = !fumble && (threat || r.total >= row.defense), crit = false;
    if (hit && threat) { const conf = await d20(bonus, sink); crit = conf.total >= row.defense; }   // margem 20/x2 (R95 p.381); confirmação como no golpe
    row.attack = { natural: r.natural, total: r.total, hit, crit, fumble };
    if (crit && !row.object) void import("./critical-tables.js").then(m => m.offerSpellCrit({ castId: c.id, target: row.pointer, targetName: row.name, spellName: c.spellName, casterActorId: c.casterActorId, types: [s.damage.type, ...(s.damageExtra ?? []).map(x => x.type)].filter((x): x is string => typeof x === "string" && x !== "") })).catch(e => console.error("dnd-concept crítico de magia", e));
    await post(caster, `<p><strong>${esc(c.spellName)}</strong> → ${esc(row.name)}: ${esc(ts(fumble ? "AttackFumbleLine" : crit ? "AttackCritLine" : hit ? "AttackHitLine" : "AttackMissLine", { natural: r.natural, total: r.total }))}</p>`, sink);
  } else if (action === "save") {
    if (row.save || s.save === "none") return;
    const { base } = checkBase(target, { kind: "save", save: s.save as "fortitude" | "reflex" | "will" }), r = await d20(base, sink);
    const success = saveSucceeds(r.natural, r.total, c.dc ?? 0);
    const evaLevel = evasionLevel(target), outcome = evasionOutcome(saveOutcome(s.save, s.saveEffect, success), s.save, s.saveEffect, success, isArea(s), evaLevel, hasResolute(target));
    row.save = { natural: r.natural, total: r.total, success, outcome };
    if (outcome !== saveOutcome(s.save, s.saveEffect, success)) c.notes.push(ts("EvasionApplied", { name: row.name }));
    await post(target, `<p><strong>${esc(c.spellName)}</strong> — ${esc(row.name)}: ${esc(ts("CheckVsDc", { natural: r.natural, total: r.total, dc: c.dc ?? 0, result: ts(success ? "Success" : "Failure") }))}</p>`, sink);
  } else if (action === "save2") {   // efeito secundário (surdez, queda, petrificação, atordoamento…): 2º teste contra a mesma CD
    const rolls = !!s.secondSave && s.secondSave !== "none"; if (row.save2 || !s.secondCondition || (!rolls && !s.secondNeedsFail)) return;
    const r = rolls ? await d20(checkBase(target, { kind: "save", save: s.secondSave as "fortitude" | "reflex" | "will" }).base, sink) : { natural: 0, total: 0 }, success = rolls ? saveSucceeds(r.natural, r.total, c.dc ?? 0) : false;   // sem 2º teste: a condição vem direto da falha no 1º (natural 0 = automático)
    const options = parseSecondOptions(s.secondCondition);
    let chosen = options[0] ?? [];
    if (!success && options.length > 1) { const pr = await new foundry.dice.Roll(`1d${options.length}`, {}).evaluate(); sink.push(pr); chosen = options[Math.min(options.length, Math.max(1, Number(pr.total ?? 1))) - 1] ?? pickSecond(options, Math.random()); }   // d4/d6 do livro: 1 = primeira alternativa…
    const cond = success ? options.map(describeSecond).join(" / ") : describeSecond(chosen);
    row.save2 = { natural: r.natural, total: r.total, success, condition: cond };
    if (rolls) await post(target, `<p><strong>${esc(c.spellName)}</strong> — ${esc(row.name)}: ${esc(ts("CheckVsDc", { natural: r.natural, total: r.total, dc: c.dc ?? 0, result: ts(success ? "Success" : "Failure") }))}</p>`, sink);
    if (!success) {
      if (!canWrite(target)) c.notes.push(ts("Save2Pending", { name: row.name, cond }));
      else for (const part of chosen) {
        if (part.kind === "damage") { const amount = part.amount + (c.specialist ? part.specialist : 0), { meta: _m, ...cBase } = c, tmp: CastData = { ...cBase, flatBonus: 0, extraDice: [], spell: { ...s, attack: "none", save: "none", saveEffect: "negates", secondCondition: "", damage: { ...s.damage, count: 0, perLevel: 0, flat: amount, flatPerLevel: 0, flatAttr: "", type: part.type, requireTag: "" }, damageExtra: [] } }; if (row.save) row.save = { ...row.save, outcome: "full" as SaveOutcome }; await rollAndApply(message, tmp, row, tk, caster, target); continue; }
        const rounds = Math.max(0, Math.trunc(part.rounds ?? s.secondRounds ?? 0)); if (await setCondition(target as never, part.name, true, c.spellName, rounds ? rounds * 6 : null)) c.notes.push(ts("Save2Applied", { name: row.name, cond: part.name, dur: rounds ? " (" + rounds + " rodada" + (rounds > 1 ? "s" : "") + ")" : "" }));
      }
    }
  } else if (action === "sr") {
    if (row.sr) return;
    const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("SrTitle", { name: row.name }) }, modal: true, rejectClose: false, ok: { label: ts("Roll") },
      content: `<div class="form-group"><label>${esc(ts("SrValue"))}</label><input type="number" name="rm" min="0" max="99" step="1" value="${Math.trunc(Number((target.system as { magicResistance?: number }).magicResistance ?? 0)) || 0}" autofocus></div><p class="concept-note">${esc(ts("SrHelp"))}</p>` });
    if (!form) return; const rm = Math.trunc(Number(form.rm)); if (!Number.isSafeInteger(rm) || rm < 0 || rm > 99) return notify("warn", ts("BadSr"));
    const pen = c.srPen ?? 0, r = await d20(c.casterLevel + pen, sink), passed = rm === 0 || beatsSpellResistance(r.natural, c.casterLevel + pen, rm);
    row.sr = { natural: r.natural, total: r.total, rm, passed };
    await post(caster, `<p><strong>${esc(c.spellName)}</strong> — ${esc(row.name)}: ${esc(ts(passed ? "SrPassedLine" : "SrBlockedLine", { natural: r.natural, total: r.total }))}</p>`, sink);
  } else if (action === "effect") {
    if (!c.fx || row.fx?.applied) return;
    await applyFx(c, row, target); if (row.fx?.pending) notify("info", t("DNDCONCEPT.Combat.PendingNotice"));
  } else {
    await rollAndApply(message, c, row, tk, caster, target);
    return;
  }
  if (action !== "effect" && fxDue(c, row) && !row.fx?.applied) { await applyFx(c, row, target); if (row.fx?.pending) notify("info", t("DNDCONCEPT.Combat.PendingNotice")); }
  await saveCast(message, c);
}
function stateOf(bt: PipelineTarget) { return { hp: { current: bt.hp.current, temp: bt.hp.temp }, maxHp: bt.maxHp, size: bt.size, con: bt.con, staminaMax: bt.staminaMax, flatExtra: bt.flatExtra, defenses: bt.defenses }; }
async function rollAndApply(message: MessageLike, c: CastData, row: RowData, tk: { doc: unknown; actor: RuntimeActor }, caster: Actor, target: Actor): Promise<void> {
  const s = c.spell, half = row.save?.outcome === "half", crit = row.attack?.crit === true;
  const pointer = row.pointer, ref = refOf(tk as never, pointer), built = row.object ? { status: "ok" as const, value: neutralTarget() } : buildTarget(viewOf(target), { ref, tokenId: pointer.tokenId, mutable: true });
  if (built.status === "invalid") return notify("error", built.message);
  const targetTags = row.object ? [] : (viewOf(target).tags ?? []), applicable = (s.damageExtra ?? []).filter(b => !b.requireTag || (normalizeTag(b.requireTag) === "especialista" ? c.specialist === true : targetTags.includes(normalizeTag(b.requireTag)))), regularBlocks = applicable.filter(b => !b.requireTag), exemptBlocks = applicable.filter(b => !!b.requireTag);
  const bt = built.value, reduce0 = row.object ? 0 : spellReductionOf(fxTextOf(target as never), c.rows.length === 1 && !isArea(s)), reduce = reduce0 + (row.object ? 0 : await improvedReduction(target as never, reduce0)), input: SpellHitInput = { damage: s.damage, extraBlocks: regularBlocks, casterLevel: c.casterLevel, minLevel: c.minLevel, flatBonus: c.flatBonus - reduce, extraDice: c.extraDice ?? [], critMultiplier: crit ? 2 : 1, half, target: stateOf(bt) };
  const plan = planSpellDamage(input); if (plan.status !== "ok") return notify("error", plan.message);
  const sink: unknown[] = [], dice: Record<string, number[]> = {};
  for (const q of plan.requests) {
    const shared = q.key === "spell:weapon" && !crit ? c.shared[q.key] : undefined, own = row.dice[q.key];
    const have = [shared, own].find(a => a && a.length === q.count);
    if (have) { dice[q.key] = have; continue; }
    const roll = new foundry.dice.Roll(`${q.count}d${q.sides}`, {}); await roll.evaluate(); sink.push(roll);
    const res = roll.dice[0]!.results.filter(r => r.active !== false).map(r => r.result); dice[q.key] = res;
    if (q.key === "spell:weapon" && !crit) c.shared[q.key] = res; else row.dice[q.key] = res;   // dados base são compartilhados por todos os alvos da mesma conjuração
  }
  if (hasLuckyCaster(caster)) for (const q of plan.requests) dice[q.key] = await Promise.all((dice[q.key] ?? []).map(async v => { if (v !== 1) return v; const x = new foundry.dice.Roll(`1d${q.sides}`, {}); await x.evaluate(); return x.total ?? 1; }));   // Conjurador Sortudo
  let input2 = input;
  if (c.meta) {
    if (c.meta.maximize) for (const q of plan.requests) dice[q.key] = Array.from({ length: q.count }, () => q.sides);
    const sum = Object.values(dice).reduce((a, arr) => a + arr.reduce((x, y) => x + y, 0), 0), extra = metaExtraDamage(sum, input.flatBonus, c.meta);
    if (extra) input2 = { ...input, flatBonus: input.flatBonus + extra };
  }
  let r = resolveSpellDamage(input2, dice); if (r.status !== "ok") return notify("error", r.message);
  if (s.tradition === "arcane" && r.damage.final > 0 && r.damage.final % 5 === 0 && caster.items?.contents.some(i => slugOf(i.name) === "aritmetica-curativa")) {   // Múltiplo de 5 (Professor): dano arcano final múltiplo de 5 soma +5d6
    const x = await new foundry.dice.Roll("5d6", {}).evaluate(); sink.push(x); const more = resolveSpellDamage({ ...input2, flatBonus: input2.flatBonus + (x.total ?? 0) }, dice);
    if (more.status === "ok") { r = more; notify("info", `Múltiplo de 5: +${x.total} de dano (5d6).`); }
  }
  if (exemptBlocks.length && r.status === "ok") {   // dano «sem testes» (ex.: +1d6 elétrico contra armadura de metal): rolado à parte, nunca reduzido à metade, aplicado depois do principal
    const dA = r.damage, st = { ...stateOf(bt), hp: { current: dA.hpAfter, temp: dA.tempAfter } }, inB: SpellHitInput = { damage: exemptBlocks[0]!, extraBlocks: exemptBlocks.slice(1), casterLevel: c.casterLevel, minLevel: c.minLevel, flatBonus: 0, extraDice: [], critMultiplier: crit ? 2 : 1, half: false, target: st };
    const planB = planSpellDamage(inB); if (planB.status !== "ok") return notify("error", planB.message);
    const diceB: Record<string, number[]> = {};
    for (const q of planB.requests) { const k2 = "x:" + q.key, have = row.dice[k2]; if (have && have.length === q.count) { diceB[q.key] = have; continue; } const roll = new foundry.dice.Roll(`${q.count}d${q.sides}`, {}); await roll.evaluate(); sink.push(roll); diceB[q.key] = roll.dice[0]!.results.filter(x => x.active !== false).map(x => x.result); row.dice[k2] = diceB[q.key]!; }
    const rB = resolveSpellDamage(inB, diceB); if (rB.status !== "ok") return notify("error", rB.message);
    r = { status: "ok", damage: { ...rB.damage, final: dA.final + rB.damage.final, absorbedPools: Object.fromEntries([...new Set([...Object.keys(dA.absorbedPools), ...Object.keys(rB.damage.absorbedPools)])].map(k => [k, (dA.absorbedPools[k] ?? 0) + (rB.damage.absorbedPools[k] ?? 0)])) } };
    c.notes.push(ts("ExemptDamage", { n: rB.damage.final }));
  }
  const d = (r as { damage: typeof r extends { damage: infer D } ? D : never }).damage, after = { current: d.hpAfter, temp: d.tempAfter, dead: bt.hp.dead || d.lifeState === "dead" };
  const base = { final: d.final, dead: d.lifeState === "dead", half, crit, review: false };
  if (row.object) {   // PV do OBJETO: o valor sai exato da caixa de durabilidade do item (sem dureza)
    const doc = (await (globalThis as unknown as { fromUuid(u: string): Promise<unknown> }).fromUuid(row.object.itemUuid)) as { name: string; parent?: Actor | null; system: { durability?: unknown }; update(d: unknown): Promise<unknown> } | null;
    if (!doc) { notify("warn", `${row.object.itemName}: objeto não encontrado.`); }
    else if (!doc.parent || !canWrite(doc.parent)) { row.damage = { ...base, applied: false, pending: true }; notify("info", `${doc.name}: sem permissão para alterar o objeto; peça ao dono ou ao Mestre aplicar ${d.final} à mão.`); }
    else { const res = damageObject(normDur(doc.system.durability), d.final, true); await doc.update({ "system.durability": res.durability }); row.damage = { ...base, applied: true, pending: false, dead: res.destroyed }; c.notes.push(`${doc.name}: -${res.applied} PV → ${res.durability.hp}/${res.durability.hpMax ?? 0}${res.destroyed ? " (DESTRUÍDO)" : ""}.`); }
  } else if (!bt.mutable) { row.damage = { ...base, applied: false, pending: false }; notify("info", ts("NotMutable", { name: row.name })); }
  else if (!canWrite(target)) { row.damage = { ...base, applied: false, pending: true }; notify("info", t("DNDCONCEPT.Combat.PendingNotice")); }
  else {
    const out = await commitHpOp(`spl.${c.id}.${row.pointer.tokenId}`, { attacker: caster.name, label: c.spellName, targetName: row.name }, bt, target as unknown as RuntimeActor, after);
    row.damage = { ...base, applied: out.status === "committed", pending: false, review: out.status !== "committed", opId: out.opId };
    { const dc = ruleOf(normalizeTag(c.spellName))?.damageCondition; if (dc && out.status === "committed" && d.final > 0 && !row.object) { if (await setCondition(target as never, dc, true, c.spellName, null)) c.notes.push(ts("Save2Applied", { name: row.name, cond: dc, dur: "" })); } }
    if (out.status === "committed") void settleAbsorption(target, d.absorbedPools).catch(e => console.error("dnd-concept absorção", e));
    if (out.status !== "committed") notify("warn", t("DNDCONCEPT.Combat.NeedsAttention", { status: t("DNDCONCEPT.Combat.Status." + out.status) }));
  }
  if (!row.object && c.meta?.hits?.length && d.final > 0) await metaAfterHit(c, row, target, d.final, sink);
  { const applied = row.damage?.applied === true, opId = row.damage?.opId;
    await post(caster, `<div class="concept-chat concept-spell-dmg"><h3>${esc(c.spellName)}</h3><p>${esc(t("DNDCONCEPT.Combat.Target"))}: <strong>${esc(row.name)}</strong></p><div class="concept-total concept-total-damage">${d.final}</div><p><small>${esc(ts(applied ? "DamageApplied" : row.damage?.pending ? "DamagePending" : row.damage?.review ? "DamageReview" : "DamageShown", { n: d.final }))}${half ? " · " + esc(ts("DamageHalfShort")) : ""}${crit ? " · " + esc(ts("DamageCritShort")) : ""}</small> <span class="concept-dmg-undo-slot"></span></p></div>`, sink, applied && opId && d.final > 0 ? { dmgUndo: { opId } } : undefined); }
  await saveCast(message, c);
}

const necroPick = new Map<string, string>();
/** Metamagias com efeito depois do dano (Antidefesa, Lentidão, Ecoante, Envenenada, Enredamento). */
async function metaAfterHit(c: CastData, row: RowData, target: Actor, dealt: number, sink: unknown[]): Promise<void> {
  const hits = c.meta!.hits!, t0 = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
  const give = async (tag: string, lines: string, secs: number): Promise<void> => { if (!canWrite(target)) return; await target.setFlag(NS, FLAG_FX, addFx(normalizeFx(target.getFlag(NS, FLAG_FX)), { id: c.id + tag + row.pointer.tokenId, spell: c.spellName, lines, endsAt: t0 + secs, casterName: c.casterName })); };
  const line = (k: string, p: Record<string, string | number> = {}): void => { c.notes.push(ts(k, { name: row.name, ...p })); };
  if (hits.includes("antidefesa") && dealt >= 10) { await give("ad", "ca -2", 18); line("MetaAntidefesa"); }
  if (hits.includes("lentidao") && dealt >= 10) { await give("ln", "deslocamento -3", 18); line("MetaLentidao"); }
  if (hits.includes("ecoante")) { const r = new foundry.dice.Roll("4d6", {}); await r.evaluate(); sink.push(r); line("MetaEcoante", { n: r.total ?? 0 }); }
  if (hits.includes("necromantico") && dealt > 0) {   // Necromântico: 1d6 de um atributo (escolha do conjurador, a mesma para todos os alvos) por 1 hora
    let attr = necroPick.get(c.id);
    if (!attr) { const AB: [string, string][] = [["for", "Força"], ["des", "Destreza"], ["con", "Constituição"], ["int", "Inteligência"], ["sab", "Sabedoria"], ["car", "Carisma"]];
      const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("NecroTitle", { name: c.spellName }) }, modal: true, rejectClose: false, ok: { label: ts("NecroOk") }, content: `<div class="form-group"><label>${esc(ts("NecroAttr"))}</label><select name="attr">${AB.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></div>` });
      attr = form && AB.some(([k]) => k === form.attr) ? String(form.attr) : "for"; necroPick.set(c.id, attr); }
    const r = new foundry.dice.Roll("1d6", {}); await r.evaluate(); sink.push(r); const n = Math.max(1, Number(r.total ?? 1));
    await give("nc", `atributo:${attr} -${n}`, 3600); line("MetaNecromantico", { n, attr: attr.toUpperCase() });
  }
  const save = async (dc: number): Promise<boolean> => { const { base } = checkBase(target, { kind: "save", save: hits.includes("envenenada") && dc === 22 ? "fortitude" : "reflex" }); const r = await d20(base, sink); return saveSucceeds(r.natural, r.total, dc); };
  if (hits.includes("envenenada") && !(await save(22))) line("MetaEnvenenada");
  if (hits.includes("enredamento") && !(await save(15 + Math.floor(c.casterLevel / 2)))) { await give("en", "deslocamento -99", 12); line("MetaEnredamento"); }
}

// ───── Magias ativas, descanso e Concentração ─────
/** PV temporários da magia («pv-temp N»): uma linha por magia na lista de PV temporários da ficha (a mesma magia refeita substitui). */
const tempSource = (spell: string): string => "spell-" + normalizeTag(spell).replace(/[^a-z0-9]+/g, "-").slice(0, 50);
const evasionLevel = (a: Actor): 0 | 1 | 2 => { const names = new Set((a as unknown as { items: { contents: { name: string }[] } }).items.contents.map(i => normalizeTag(i.name))); return names.has("evasao-aprimorada") ? 2 : names.has("evasao") ? 1 : 0; };
const hasResolute = (a: Actor): boolean => (a as unknown as { items: { contents: { name: string }[] } }).items.contents.some(i => normalizeTag(i.name) === "resoluto");
const hasLuckyCaster = (a: Actor): boolean => (a as unknown as { items: { contents: { name: string; system: { category?: string } }[] } }).items.contents.some(i => i.system.category === "feat" && normalizeTag(i.name) === "conjurador-sortudo");
async function giveSpellTemp(target: Actor, spell: string, lines: string): Promise<void> {
  const f = tempFormulaOf(lines); if (!f) return;
  const abil = (target as unknown as { system: { derived?: { abilities?: Record<string, { value: number | null }> } } }).system.derived?.abilities ?? {};
  const fm = f.replace(/mod:(str|dex|con|int|wis|cha)/g, (_m, k: string) => String(abil[k]?.value ?? 0));
  let amount = Number(fm); if (!Number.isFinite(amount)) { const r = new foundry.dice.Roll(fm, {}); await r.evaluate(); amount = Math.max(0, Math.trunc(r.total ?? 0)); }
  if (amount <= 0) return;
  const t = target as unknown as { system: { combat?: { temp?: { sourceId: string; amount: number }[] } }; update(d: Record<string, unknown>): Promise<unknown> }, cur = t.system.combat?.temp ?? [], sid = tempSource(spell);
  await t.update({ "system.combat.temp": [...cur.filter(r => r.sourceId !== sid), { sourceId: sid, amount }] });
}
/** «limpar <estado>»: encerra nos alvos os outros efeitos de magia que carregam esse estado (ex.: Quebrar Encantamento remove «compulsao»). */
async function clearStatesFx(target: Actor, c: CastData): Promise<void> {
  const kinds = clearedStates(c.fx ?? ""); if (!kinds.length) return;
  const list = normalizeFx(target.getFlag(NS, FLAG_FX)), gone = list.filter(f => f.id !== c.id && statesOf(f.lines).some(s => kinds.includes(s)));
  if (!gone.length) return;
  await target.setFlag(NS, FLAG_FX, list.filter(f => !gone.includes(f)));
  for (const f of gone) await dropSpellTemp(target, f.spell);
}
/** «reviver N»: devolve à vida um alvo morto com N% dos PV totais e perde os efeitos de magia ativos (Ressurreição, p. dos livros). Morto-vivo: falha. */
async function reviveByFx(target: Actor, c: CastData): Promise<void> {
  const pct = reviveShareOf(c.fx ?? ""); if (!pct) return;
  const t = target as unknown as { name: string; system: { combat?: { dead?: boolean }; derived?: { hpMax?: { value: number | null } }; identity?: { tags?: string } }; update(d: Record<string, unknown>): Promise<unknown>; setFlag(ns: string, k: string, v: unknown): Promise<unknown> };
  if (!t.system.combat?.dead) return;
  if (/morto-?\s?vivo|undead/i.test(String(t.system.identity?.tags ?? ""))) { notify("warn", ts("ReviveUndead", { name: t.name })); return; }
  const max = t.system.derived?.hpMax?.value ?? 1, hp = Math.max(1, Math.ceil(max * pct / 100));
  await t.setFlag(NS, FLAG_FX, [] as unknown); await t.update({ "system.combat.dead": false, "system.hp.current": hp });
  await post(target, `<p>${esc(ts("Revived", { name: t.name, hp }))}</p>`);
}
async function dropSpellTemp(target: Actor, spell: string): Promise<void> {
  const t = target as unknown as { system: { combat?: { temp?: { sourceId: string; amount: number }[] } }; update(d: Record<string, unknown>): Promise<unknown> }, cur = t.system.combat?.temp ?? [], sid = tempSource(spell);
  if (cur.some(r => r.sourceId === sid)) await t.update({ "system.combat.temp": cur.filter(r => r.sourceId !== sid) });
}
export async function endSpellEffect(actorIn: unknown, id: string): Promise<void> {
  const actor = actorIn as Actor; try { requireOwner(actor); const list = normalizeFx(actor.getFlag(NS, FLAG_FX)); await actor.setFlag(NS, FLAG_FX, removeFx(list, id)); const gone = list.find(f => f.id === id); if (gone) await dropSpellTemp(actor, gone.spell); } catch (e) { notify("error", errText(e)); }
}
export async function endActiveSpell(actorIn: unknown, id: string): Promise<void> {
  const actor = actorIn as Actor; try { requireOwner(actor); const list = normalizeActive(actor.getFlag(NS, FLAG_ACTIVE)); await actor.setFlag(NS, FLAG_ACTIVE, removeActive(list, id)); } catch (e) { notify("error", errText(e)); }
}
export async function restSpells(actorIn: unknown): Promise<void> { const actor = actorIn as Actor; if (typeof actor.unsetFlag === "function") await actor.unsetFlag(NS, FLAG_USED); }
/** 1.1.0: recuperar espaços de magia à mão (algo fora de item e descanso devolveu espaços). `circle` = um círculo ou null = todos; `all` = todos os gastos do círculo, senão só 1. Também desmarca magias preparadas já conjuradas desse círculo. Dono da ficha ou Mestre. */
export async function recoverSlots(actorIn: unknown, circle: number | null, all: boolean): Promise<void> {
  const actor = actorIn as Actor;
  try {
    requireOwner(actor);
    const used = normalizeUsed(actor.getFlag(NS, FLAG_USED)), next = [...used], circles = circle === null ? next.map((_, c) => c) : [circle];
    const usedIds = usedIdsOf(actor as never), entries = preparedOf(actor as never); let ids = [...usedIds]; let recovered = 0;
    for (const c of circles) {
      const n = all || circle === null ? next[c] ?? 0 : Math.min(1, next[c] ?? 0); if (n <= 0 && !(all || circle === null)) continue;
      next[c] = (next[c] ?? 0) - n; recovered += n;
      const mine = entries.filter(e => e.circle === c && ids.includes(e.id)).map(e => e.id), free = all || circle === null ? mine : mine.slice(-n);
      ids = ids.filter(id => !free.includes(id));
    }
    if (recovered === 0 && ids.length === usedIds.length) { notify("info", g().game.i18n.localize("DNDCONCEPT.Spell.RecoverNothing")); return; }
    await actor.setFlag(NS, FLAG_USED, usedToFlag(next));
    if (ids.length !== usedIds.length) await actor.setFlag(NS, FLAG_PREPARED_USED, ids);
    notify("info", g().game.i18n.format(circle === null ? "DNDCONCEPT.Spell.RecoveredAll" : all ? "DNDCONCEPT.Spell.RecoveredCircle" : "DNDCONCEPT.Spell.RecoveredOne", { name: actor.name, n: circle ?? 0 }));
  } catch (e) { notify("error", errText(e)); }
}
/** 1.1.0: janela para Mestre ou jogador corrigir à mão os espaços de magia: atual e máximo de cada círculo. Máximo igual ao automático volta a seguir a tabela. */
export async function editSlots(actorIn: unknown): Promise<void> {
  const actor = actorIn as Actor;
  try {
    requireOwner(actor);
    const cls = classOf(actor), auto = cls ? slotBonusAuto(actor as never, slotsAt(cls.system.classData, levelOf(actor))) : [], manual = normalizeSlotMax(actor.getFlag(NS, FLAG_SLOT_MAX));
    const total = cls ? slotBonusOf(actor as never, slotsAt(cls.system.classData, levelOf(actor))) : [], used = normalizeUsed(actor.getFlag(NS, FLAG_USED));
    const circles = Array.from({ length: 10 }, (_, c) => c).filter(c => (total[c] ?? 0) > 0 || (auto[c] ?? 0) > 0 || c === 0 || manual[c] !== null || c <= Math.max(0, total.length - 1));
    const row = (c: number) => `<tr><th scope="row">${esc(t("DNDCONCEPT.Spell.CircleN", { n: c }))}</th><td><input type="number" name="cur${c}" min="0" max="99" step="1" value="${Math.max(0, (total[c] ?? 0) - Math.min(used[c] ?? 0, total[c] ?? 0))}"></td><td><input type="number" name="max${c}" min="0" max="99" step="1" value="${total[c] ?? 0}"></td><td class="concept-note">${auto[c] !== undefined ? esc(t("DNDCONCEPT.Spell.SlotsAuto", { n: auto[c] ?? 0 })) : ""}</td></tr>`;
    const content = `<p class="concept-note">${esc(t("DNDCONCEPT.Spell.SlotsEditHelp"))}</p><table class="concept-slot-edit"><thead><tr><th></th><th>${esc(t("DNDCONCEPT.Current"))}</th><th>${esc(t("DNDCONCEPT.Maximum"))}</th><th></th></tr></thead><tbody>${circles.map(row).join("")}</tbody></table>`;
    const pick = await foundry.applications.api.DialogV2.wait({ window: { title: t("DNDCONCEPT.Spell.SlotsEditTitle") }, classes: ["dnd-concept"], modal: true, rejectClose: false, content, buttons: [
      { action: "save", label: t("DNDCONCEPT.Save"), default: true, callback: (_e: Event, _b: HTMLElement, d: { element: HTMLElement }) => ({ kind: "save", vals: Object.fromEntries([...d.element.querySelectorAll<HTMLInputElement>("input[type=number]")].map(i => [i.name, Number(i.value)])) }) },
      { action: "all", label: t("DNDCONCEPT.Spell.RecoverAll") }, { action: "cancel", label: t("DNDCONCEPT.Cancel") }] as never }) as { kind: string; vals: Record<string, number> } | string | null;
    if (pick === "all") { await recoverSlots(actor, null, true); return; }
    if (!pick || typeof pick === "string") return;
    const flagMax: Record<string, number> = {}, nextUsed = [...used]; let ids = usedIdsOf(actor as never); const entries = preparedOf(actor as never);
    for (const c of circles) {
      const mx = Math.max(0, Math.min(99, Math.trunc(Number(pick.vals[`max${c}`]))) || 0), cur = Math.max(0, Math.min(mx, Math.trunc(Number(pick.vals[`cur${c}`])) || 0));
      if (mx !== (auto[c] ?? 0)) flagMax[`c${c}`] = mx;
      nextUsed[c] = usedFromCurrent(mx, cur);
      if (nextUsed[c] === 0) ids = ids.filter(id => !entries.some(e => e.circle === c && e.id === id));
    }
    if (Object.keys(flagMax).length) await actor.setFlag(NS, FLAG_SLOT_MAX, flagMax); else await actor.unsetFlag(NS, FLAG_SLOT_MAX);
    await actor.setFlag(NS, FLAG_USED, usedToFlag(nextUsed));
    if (ids.length !== usedIdsOf(actor as never).length) await actor.setFlag(NS, FLAG_PREPARED_USED, ids);
    notify("info", t("DNDCONCEPT.Spell.SlotsEdited", { name: actor.name }));
  } catch (e) { notify("error", errText(e)); }
}
export async function concentrationCheck(actorIn: unknown): Promise<void> {
  const actor = actorIn as Actor;
  try {
    requireOwner(actor);
    const kinds: ConcentrationCase[] = ["injury", "weather", "violent", "defensive", "maintain" as never];
    const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("ConcTitle") }, modal: true, rejectClose: false, ok: { label: ts("Roll") },
      content: `<div class="form-group"><label>${esc(ts("ConcKind"))}</label><select name="kind">${kinds.map(k => `<option value="${k}">${esc(ts("ConcKinds." + k))}</option>`).join("")}</select></div>
        <div class="form-group"><label>${esc(ts("ConcCircle"))}</label><input type="number" name="circle" min="0" max="9" step="1" value="1"></div>
        <div class="form-group"><label>${esc(ts("ConcDamage"))}</label><input type="number" name="damage" min="0" step="1" value="0"></div><p class="concept-note">${esc(ts("ConcHelp"))}</p>` });
    if (!form) return;
    const circle = Math.trunc(Number(form.circle)), damage = Math.trunc(Number(form.damage)), kind = String(form.kind);
    if (!Number.isSafeInteger(circle) || circle < 0 || circle > 9 || !Number.isSafeInteger(damage) || damage < 0) return notify("warn", ts("BadConc"));
    const dc = kind === "maintain" ? maintainConcentrationDc(damage) : concentrationDc(kind as ConcentrationCase, circle, damage);
    await concentrationRoll(actor, dc, ts("ConcKinds." + kind), kind !== "defensive");
  } catch (e) { notify("error", errText(e)); }
}

/** Início do turno numa área de magia que dura (`areaTurn`): reabre a linha da criatura no cartão da magia para novo teste e dano. Só o Mestre executa. */
async function areaTurnTick(combat: { combatant?: { token?: { id: string; name: string; x: number; y: number; width: number; height: number; actor?: unknown; parent?: { grid: { size: number }; regions: { contents: { getFlag(s: string, k: string): unknown; shapes: { type: string; x: number; y: number; width: number; height: number }[] }[] } } } } }): Promise<void> {
  const gm = g().game as unknown as { user: { isGM: boolean }; time: { worldTime: number }; messages: { contents: MessageLike[] } }; if (!gm.user.isGM) return;
  const tk = combat.combatant?.token, scene = tk?.parent; if (!tk || !scene || !tk.actor) return;
  const size = scene.grid.size, cx = tk.x + tk.width * size / 2, cy = tk.y + tk.height * size / 2, now = gm.time.worldTime;
  for (const reg of scene.regions.contents) {
    const castId = reg.getFlag(NS, "areaCast") as string | undefined, ends = (reg.getFlag(NS, "endsAt") as number | null | undefined) ?? null; if (typeof castId !== "string" || (ends !== null && ends <= now)) continue;
    if (!reg.shapes.some(sh => sh.type === "rectangle" && cx >= sh.x && cx < sh.x + sh.width && cy >= sh.y && cy < sh.y + sh.height)) continue;
    const msg = gm.messages.contents.find(m => castOf(m)?.id === castId), c = msg ? castOf(msg) : undefined; if (!msg || !c || !c.spell.areaTurn) continue;
    { const why = excludedFor(c.spellName, tk.actor as Actor); if (why) continue; }
    const fresh: RowData = { pointer: { sceneId: (scene as unknown as { id: string }).id, tokenId: tk.id }, name: tk.name, defense: c.rows.find(r => r.pointer.tokenId === tk.id)?.defense ?? null, dice: {} };
    c.rows = [...c.rows.filter(r => r.pointer.tokenId !== tk.id), fresh]; c.shared = {}; c.notes.push(ts("AreaTurn", { name: tk.name }));
    await saveCast(msg, c);
    const who = (g().game as unknown as { actors: { get(id: string): Actor | undefined } }).actors.get(c.casterActorId) ?? (tk.actor as Actor);
    await post(who, `<p><strong>${esc(c.spellName)}</strong> — ${esc(ts("AreaTurnMsg", { name: tk.name }))}</p>`);
  }
}

/** Só tela: ícone da magia, descrição que abre/fecha ao clicar no cabeçalho e detalhes de cada alvo que abrem ao clicar no nome. */
function descriptionOf(item: { system?: { description?: string } } | undefined): string[] {
  const raw = String(item?.system?.description ?? "");
  return raw.replace(/<\s*br\s*\/?>|<\/p>|<\/li>|<\/h[1-6]>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").split(/\n+/).map(x => x.trim()).filter(Boolean);
}
function decorateSpellCard(c: CastData, root: HTMLElement): void {
  const caster = g().game.actors.get(c.casterActorId) as unknown as { items: { contents: { name: string; img?: string; type?: string; system?: { description?: string } }[] } } | undefined;
  const item = caster?.items.contents.find(i => i.name === c.spellName && (i as { system?: { category?: string } }).system?.category === "spell") ?? caster?.items.contents.find(i => i.name === c.spellName);
  const art = root.querySelector<HTMLImageElement>(".concept-spell-art");
  if (art && item) { const ico = imagemDoItem(item as never); if (ico.src) art.src = ico.src; for (const m of ico.attrs.matchAll(/data-([a-z-]+)="([^"]*)"/g)) art.setAttribute(`data-${m[1]}`, m[2]!); }
  const flip = (head: HTMLElement, panel: HTMLElement | null): void => { if (!panel) return; const open = !panel.classList.contains("is-open"); panel.classList.toggle("is-open", open); head.setAttribute("aria-expanded", String(open)); head.closest(".concept-spell-row, .concept-spell")?.classList.toggle("is-open", open); };
  const hero = root.querySelector<HTMLElement>(".concept-spell-hero"), desc = root.querySelector<HTMLElement>(".concept-spell-desc");
  if (hero && desc) {
    hero.setAttribute("role", "button"); hero.tabIndex = 0; hero.setAttribute("aria-expanded", "false");
    const open = (): void => { if (!desc.childElementCount) { const lines = descriptionOf(item); desc.innerHTML = (lines.length ? lines : [ts("DescEmpty")]).map(l => `<p>${esc(l)}</p>`).join(""); } flip(hero, desc); };
    hero.addEventListener("click", open); hero.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } });
  }
  if (g().game.user.isGM) root.querySelectorAll<HTMLElement>("li.concept-spell-row").forEach((li, i) => { const dm = c.rows[i]?.damage; if (!dm?.applied || !dm.opId || !(dm.final > 0)) return; const u = undoIconFor(li.ownerDocument, dm.opId); if (u) { u.classList.add("in-row"); li.append(u); } });
  root.querySelectorAll<HTMLElement>(".concept-row-head[data-spell-toggle=row]").forEach(h => { h.setAttribute("aria-expanded", "false"); h.addEventListener("click", () => flip(h, h.parentElement?.querySelector<HTMLElement>(".concept-row-detail") ?? null)); });
}
export function activateSpells(): void {
  activateConcentrationAuto();
  const tried = new Set<string>();   // 0.87.7: cada linha pendente é tentada uma vez por rolagem (evita laço se algo continuar pendente)
  Hooks.on("updateChatMessage", ((m: MessageLike) => {   // o jogador rolou dano/efeito contra alvo do Mestre: o Mestre ativo aplica sozinho
    if (!isActiveGm() || !autoApplyOn()) return; const c = castOf(m); if (!c) return;
    c.rows.forEach((r, i) => {
      for (const [kind, pending] of [["damage", r.damage?.pending === true && r.damage?.applied !== true], ["effect", r.fx?.pending === true && r.fx?.applied !== true]] as const) {
        if (!pending) continue; const key = m.id + ":" + c.id + ":" + i + ":" + kind + ":" + JSON.stringify(kind === "damage" ? r.damage : r.fx); if (tried.has(key)) continue; tried.add(key);
        void enqueue(async () => { const msg = g().game.messages.get(m.id) as MessageLike | undefined; if (msg) await rowAction(msg, kind, i); }).catch(e => console.error("dnd-concept aplicar magia sozinho", e));
      }
    });
  }) as never);
  Hooks.on("combatTurnChange", ((combat: never) => { void areaTurnTick(combat).catch(e => console.error("dnd-concept área por turno", e)); }) as never);
  Hooks.on("renderChatMessageHTML", (message, html) => {
    try {
      const m = message as unknown as MessageLike, c = castOf(m); if (!c) return;
      const mine = isAuthorOrGM(m);
      (html as HTMLElement).querySelectorAll<HTMLButtonElement>("button[data-spell-action]").forEach(btn => {
        if (btn.dataset.spellAction === "pairAccept") {   // só o dono do 2º conjurador (ou o Mestre) vê e clica
          const pa = c.pair ? g().game.actors.get(c.pair.actorId) as unknown as Actor | undefined : undefined;
          if (!pa || !canWrite(pa)) return void btn.remove();
          return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void joinPair(pa, c).then(why => { if (why) { btn.disabled = false; return void notify("warn", why); } return post(pa, `<p><strong>${esc(c.spellName)}</strong> — ${esc(ts("PairAccepted", { name: pa.name }))}</p>`, [], { pairAccept: c.id }); }).catch(e => { btn.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); });
        }
        if (!mine) return void btn.remove();
        const action = btn.dataset.spellAction as "attack" | "save" | "save2" | "sr" | "damage" | "effect" | "area" | "summon" | "dispel" | "saveAll" | "damageAll" | "addTargets", index = Number(btn.dataset.row);
        if (action === "saveAll" || action === "damageAll") return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void saveAll(m, action === "saveAll" ? "save" : "damage").catch(e => notify("error", String((e as Error)?.message ?? e))).finally(() => { btn.disabled = false; }); });
        if (action === "addTargets") return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void enqueue(() => addTargetsFlow(m)).catch(e => notify("error", String((e as Error)?.message ?? e))).finally(() => { btn.disabled = false; }); });
        if (action === "summon") return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void summonFlow(m).catch(e => notify("error", String((e as Error)?.message ?? e))).finally(() => { btn.disabled = false; }); });
        if (action === "dispel") return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void dispelFlow(m).catch(e => notify("error", String((e as Error)?.message ?? e))).finally(() => { btn.disabled = false; }); });
        if (action === "area") return void btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void placeArea(m).catch(e => notify("error", String((e as Error)?.message ?? e))).finally(() => { btn.disabled = false; }); });
        btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void enqueue(() => rowAction(m, action, index)).catch(e => { btn.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); });
      });
      decorateSpellCard(c, html as HTMLElement);
      if (g().game.user.isGM) c.rows.forEach((r, i) => { const el = (html as HTMLElement).querySelector<HTMLElement>(`[data-gm-spell-row="${i}"]`); if (!el) return;
        el.textContent = [r.defense !== null && s0(c).attack !== "none" ? ts("GmTouchAc", { ac: r.defense }) : "", r.sr ? ts("GmRm", { rm: r.sr.rm }) : ""].filter(Boolean).join(" · "); });
    } catch (e) { console.error("dnd-concept spell decorate", e); }
  });
  Hooks.on("renderChatMessageHTML", (message, html) => {   // custo ao fim da magia (Magma Opus): sacrificar espaços ou sofrer dano direto
    try {
      const m = message as unknown as MessageLike, ec = m.flags?.[NS]?.endCost as { spell: string; slots: number; damage: number; type: string; actorId: string } | undefined; if (!ec) return;
      const actor = g().game.actors.get(ec.actorId) as unknown as Actor | undefined;
      (html as HTMLElement).querySelectorAll<HTMLButtonElement>("button[data-end-cost]").forEach(btn => {
        if (!actor || !canWrite(actor) || g().game.messages.contents.some(x => x.flags?.[NS]?.endCostDone === m.id)) return void btn.remove();
        btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void endCostFlow(m, ec, actor, btn.dataset.endCost === "slots").catch(e => { btn.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); });
      });
    } catch (e) { console.error("dnd-concept end cost", e); }
  });
  Hooks.on("deleteChatMessage", ((m: MessageLike) => {
    const c = castOf(m); if (!c?.areaDone) return;
    const gm = g().game.users.activeGM; if (!gm || gm.id !== g().game.user.id) return;
    for (const sc of allScenes()) void removeAreaRegions(sc as never, id => id === c.id);
  }) as never);
  // Duração: quando o tempo do mundo avança (inclusive por rodadas do combate), só o Mestre ativo remove o que acabou e avisa no chat.
  Hooks.on("updateWorldTime", ((worldTime: number) => {
    const gm = g().game.users.activeGM; if (!gm || gm.id !== g().game.user.id) return;
    for (const sc of allScenes()) void removeAreaRegions(sc as never, (_id, endsAt) => endsAt !== null && endsAt <= worldTime);
    void import("./object-adjust.js").then(m => m.expireAdjusts(worldTime)).catch(e => console.error("dnd-concept adjust", e));
    void expireTempWeapons(worldTime).catch(e => console.error("dnd-concept tempWeapon", e));
    void removeExpiredSummons(worldTime).then(gone => { if (gone.length) notify("info", ts("SummonExpired", { names: gone.join(", ") })); }).catch(e => console.error("dnd-concept summons", e));
    for (const actor of g().game.actors as unknown as Iterable<Actor>) {
      const fxs = normalizeFx(actor.getFlag?.(NS, FLAG_FX)), fxSplit = splitExpiredFx(fxs, worldTime);
      if (fxs.some(f => typeof f.suppressedUntil === "number" && f.suppressedUntil <= worldTime)) void actor.setFlag(NS, FLAG_FX, fxSplit.keep.map(f => (typeof f.suppressedUntil === "number" && f.suppressedUntil <= worldTime ? { ...f, suppressedUntil: null } : f)));
      else if (fxSplit.expired.length) void actor.setFlag(NS, FLAG_FX, fxSplit.keep).then(() => Promise.all(fxSplit.expired.map(e => dropSpellTemp(actor, e.spell)))).then(() => post(actor, `<p>${esc(ts("Expired", { names: fxSplit.expired.map(e => e.spell).join(", ") }))}</p>`));
      const list = normalizeActive(actor.getFlag?.(NS, FLAG_ACTIVE)); if (!list.length) continue;
      const { keep, expired } = splitExpired(list, worldTime); if (!expired.length) continue;
      void actor.setFlag(NS, FLAG_ACTIVE, keep).then(() => post(actor, `<p>${esc(ts("Expired", { names: expired.map(e => e.name).join(", ") }))}</p>`));
      for (const e of expired) { const ec = ruleOf(normalizeTag(e.name))?.endCost; if (ec) void post(actor, `<p><strong>${esc(e.name)}</strong> — ${esc(ts("EndCostAsk", { n: ec.slots, dmg: ec.damage, type: ec.type }))}</p><p class="concept-strike-actions"><button type="button" data-end-cost="slots">${esc(ts("EndCostSlots", { n: ec.slots }))}</button><button type="button" data-end-cost="damage">${esc(ts("EndCostDamage", { dmg: ec.damage, type: ec.type }))}</button></p>`, [], { endCost: { spell: e.name, slots: ec.slots, damage: ec.damage, type: ec.type, actorId: actor.id } }); }
    }
  }) as never);
}
const s0 = (c: CastData) => c.spell;
const allScenes = (): unknown[] => [...((g().game as unknown as { scenes: Iterable<unknown> }).scenes)];

// ───── AUT-7: área de efeito (ADR-062). Quadrados pela figura do livro (engine/area); o Foundry só dá o clique, a grade e as posições dos tokens. ─────
interface TokDoc { id: string; name: string; x: number; y: number; width: number; height: number; elevation?: number; actor: unknown; hidden?: boolean; parent: { id: string } | null }
/** Botão "Invocar": escolhe a variante e a quantidade (o texto da magia manda; a rolagem de quantidade é manual por ora) e posiciona no mapa. */
/** Rola o teste de resistência de todos os alvos que o usuário controla (o Mestre, todos); os demais donos rolam no próprio botão. O resultado (e o efeito) entram na hora. */
/** Marca mais alvos depois de conjurar: usa os alvos selecionados no mapa que ainda não estão no cartão (mesmas exclusões e limite da conjuração). */
async function addTargetsFlow(message: MessageLike): Promise<void> {
  const c = structuredClone(castOf(message)); if (!c) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const docs = [...((g().game.user as unknown as { targets: Set<{ document: { id: string; name: string; parent: { id: string } | null } }> }).targets)].map(k => k.document).filter(d => d.parent && !c.rows.some(r => r.pointer.tokenId === d.id));
  if (!docs.length) return notify("warn", ts("AddTargetsNone"));
  const rule = ruleOf(normalizeTag(c.spellName)), cap = rule ? maxTargetsOf(rule, c.specialist === true) : null;
  let added = 0;
  for (const doc of docs) {
    if (cap !== null && c.rows.length >= cap) { c.notes.push(ts("TargetCap", { n: cap })); break; }
    const p: TokenPointer = { sceneId: doc.parent!.id, tokenId: doc.id }; let def: number | null = null;
    try { const why = excludedFor(c.spellName, tokenOf(p).actor as Actor); if (why) { c.notes.push(`${doc.name}: ${why}`); continue; } } catch { /* alvo sem ficha */ }
    try { def = viewOf(tokenOf(p).actor).touchAC; } catch { /* sem defesa conhecida */ }
    c.rows.push({ pointer: p, name: doc.name, defense: def, dice: {} }); added++;
  }
  if (!added) return;
  c.notes = c.notes.filter(n => n !== ts("NoTargetsNote")).filter((n, i, a) => a.indexOf(n) === i);
  await saveCast(message, c); notify("info", ts("AddTargetsDone", { n: added }));
}
async function saveAll(message: MessageLike, kind: "save" | "damage"): Promise<void> {
  const c0 = castOf(message); if (!c0) return;
  const idx = view(c0, true).rows.filter(r => r.buttons.includes(kind)).map(r => r.index);
  for (const i of idx) {
    const row = castOf(message)?.rows[i]; if (!row) continue;
    await enqueue(() => rowAction(message, kind, i));   // 0.87.7: o jogador rola também contra alvo do Mestre; o Mestre aplica sozinho
  }
}
async function endCostFlow(m: MessageLike, ec: { spell: string; slots: number; damage: number; type: string }, actor: Actor, slots: boolean): Promise<void> {
  if (g().game.messages.contents.some(x => x.flags?.[NS]?.endCostDone === m.id)) return;
  let line = "";
  if (slots) {
    const cls = classOf(actor), total = cls ? slotBonusOf(actor as never, slotsAt(cls.system.classData, levelOf(actor))) : [];
    let used = normalizeUsed(actor.getFlag(NS, FLAG_USED)); const avail = slotSummary(total, used).filter(x => x.total > x.used);
    if (!avail.length) return notify("warn", ts("EndCostNoSlots"));
    const opts = avail.map(x => `<option value="${x.circle}">${x.circle}º (${x.total - x.used})</option>`).join(""), picks = Array.from({ length: ec.slots }, (_v, i) => `<div class="form-group"><label>${esc(ts("EndCostPick", { i: i + 1 }))}</label><select name="c${i}">${opts}</select></div>`).join("");
    const f = await foundry.applications.api.DialogV2.input({ window: { title: ts("EndCostTitle", { spell: ec.spell }) }, modal: true, rejectClose: false, ok: { label: ts("EndCostOk") }, content: picks }); if (!f) return;
    const chosen = Array.from({ length: ec.slots }, (_v, i) => Math.trunc(Number(f[`c${i}`])));
    for (const circle of chosen) { if (!canSpend(total, used, circle)) return notify("warn", ts("NoSlotLeft", { circle })); used = spend(used, circle); }
    await actor.setFlag(NS, FLAG_USED, usedToFlag(used)); line = ts("EndCostPaidSlots", { name: actor.name, list: chosen.map(c => c + "º").join(", ") });
  } else {
    const hp = actor.system.hp as { current?: number | null; temp?: number | null }, temp = Math.max(0, Number(hp.temp ?? 0)), cur = Number(hp.current ?? 0), fromTemp = Math.min(temp, ec.damage), rest = ec.damage - fromTemp;
    await actor.update({ "system.hp.temp": temp - fromTemp, "system.hp.current": cur - rest }); line = ts("EndCostPaidDamage", { name: actor.name, dmg: ec.damage, type: ec.type });
  }
  await post(actor, `<p><strong>${esc(ec.spell)}</strong> — ${esc(line)}</p>`, [], { endCostDone: m.id });
}
async function summonFlow(message: MessageLike): Promise<void> {
  const c = structuredClone(castOf(message)); if (!c?.summons?.length || c.summonDone) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const caster = g().game.actors.get(c.casterActorId) as unknown as Parameters<typeof summonOnMap>[0]["caster"] | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const opts = c.summons.map((b, i) => `<option value="${i}">${esc(b.name)} (${esc(b.kind)}, ${b.level}º nível, ${b.hp} PV)</option>`).join("");
  const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("SummonTitle", { name: c.spellName }) }, modal: true, rejectClose: false, ok: { label: ts("SummonOk") },
    content: `<div class="form-group"><label>${esc(ts("SummonWhich"))}</label><select name="which">${opts}</select></div><div class="form-group"><label>${esc(ts("SummonCount"))}</label><input type="number" name="count" min="1" max="12" step="1" value="1"></div><div class="form-group"><label>${esc(ts("SummonDamage"))}</label><select name="dmg"><option value="">${esc(ts("SummonDamagePending"))}</option><option value="cortante">cortante</option><option value="perfurante">perfurante</option><option value="concussivo">concussivo</option></select></div><p class="concept-note">${esc(ts("SummonHelp"))}</p>` }) as { which: string; count: number; dmg: string } | null;
  if (!form) return;
  const block = c.summons[Number(form.which)], count = Math.trunc(Number(form.count));
  if (!block || !Number.isSafeInteger(count) || count < 1 || count > 12) return notify("warn", ts("SummonBadCount"));
  const s = c.spell, dur = s.durationSecret ? null : durationSeconds(s.durationKind, s.durationValue, s.durationPerLevel, c.casterLevel);
  const now = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
  const endsAt = s.durationKind === "instant" || s.durationKind === "concentration" || dur === null ? null : now + dur;
  notify("info", ts("SummonPick", { name: block.name }));
  const r = await summonOnMap({ damageType: ["cortante", "perfurante", "concussivo"].includes(form.dmg) ? form.dmg : "", block, count, caster, spellName: c.spellName, castId: c.id, endsAt, maxMeters: 0 });
  if (r === null) return notify("info", ts("AreaCancelled")); if (typeof r === "string") return notify("warn", t(r));
  c.summonDone = true; c.notes.push(ts("SummonResult", { names: r.names.join(", ") }), ...r.notes, ts(endsAt === null ? "SummonNoTimer" : "SummonTimer"));
  await saveCast(message, c);
}
const dispelRuleOf = (spellName: string) => { const k = dispelKey(normalizeTag(spellName)); return k ? DISPEL_RULES[k]! : null; };
const clearsOf = (spellName: string) => ruleOf(normalizeTag(spellName))?.clearsEffects === true;
const healOf = (c: CastData) => c.heal ?? null;
/** Dissipar Magia: para cada alvo marcado escolhe o efeito de magia e rola Inteligência contra a CD; sucesso suprime por 1 hora (ADR-067). */
async function dispelFlow(message: MessageLike): Promise<void> {
  const c = structuredClone(castOf(message)); if (!c || c.dispelDone) return;
  if (c.heal) return healFlow(message, c);
  if (clearsOf(c.spellName)) return freeFlow(message, c);
  const rule = dispelRuleOf(c.spellName); if (!rule) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const caster = g().game.actors.get(c.casterActorId) as unknown as Actor | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const spec = c.specialist === true, max = dispelMaxTargets(rule, spec), now = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
  const mod = caster.system.derived.abilities?.int?.value ?? null; if (mod === null) return notify("warn", ts("PendingAbility"));
  const picks: { row: RowData; actor: Actor; fx: ReturnType<typeof normalizeFx>; level: number }[] = [];
  for (const row of c.rows.slice(0, max)) { try { const a = tokenOf(row.pointer).actor as unknown as Actor; picks.push({ row, actor: a, fx: normalizeFx(a.getFlag(NS, FLAG_FX)).filter(f => !isSuppressed(f, now)), level: (a.system as unknown as { identity: { level?: number | null } }).identity.level ?? 0 }); } catch { /* alvo sem ficha */ } }
  const withFx = picks.filter(p => p.fx.length); const lines: string[] = [];
  for (const p of picks.filter(p => !p.fx.length)) lines.push(ts("DispelNone", { name: p.row.name }));
  if (withFx.length) {
    const form = await foundry.applications.api.DialogV2.input({ window: { title: ts("DispelTitle", { name: c.spellName }) }, modal: true, rejectClose: false, ok: { label: ts("Roll") },
      content: withFx.map((p, i) => `<div class="form-group"><label>${esc(p.row.name)} — ${esc(ts("DispelDc", { dc: dispelDc(rule, p.level, spec) }))}</label><select name="fx${i}">${p.fx.map(f => `<option value="${esc(f.id)}">${esc(f.spell)}</option>`).join("")}</select></div>`).join("") + `<p class="concept-note">${esc(ts("DispelHelp"))}</p>` });
    if (!form) return;
    for (const [i, p] of withFx.entries()) {
      const fxId = String(form[`fx${i}`]), fx = p.fx.find(f => f.id === fxId); if (!fx) continue; const dc = dispelDc(rule, p.level, spec);
      const roll = new foundry.dice.Roll(`1d20 + ${mod}`, {}); await roll.evaluate(); const total = roll.total ?? 0, ok = total >= dc;
      if (ok) {
        if (!canWrite(p.actor)) { lines.push(ts("DispelNoWrite", { name: p.row.name, fx: fx.spell, total, dc })); await post(caster, `<p>${esc(lines.at(-1)!)}</p>`, [roll]); continue; }
        const next = normalizeFx(p.actor.getFlag(NS, FLAG_FX)).map(f => f.id === fx.id ? { ...f, suppressedUntil: now + SUPPRESS_SECONDS } : f); await p.actor.setFlag(NS, FLAG_FX, next);
      }
      lines.push(ts(ok ? "DispelOk" : "DispelFail", { name: p.row.name, fx: fx.spell, total, dc })); await post(caster, `<p><strong>${esc(c.spellName)}</strong> → ${esc(lines.at(-1)!)}</p>`, [roll]);
    }
  } else await post(caster, lines.map(l => `<p>${esc(l)}</p>`).join(""));
  c.dispelDone = true; c.notes.push(...lines, ts("DispelItems")); await saveCast(message, c);
}
/** Cura de PV/estamina: uma rolagem para todos os alvos marcados (hipótese: o livro não diz se rola por alvo). */
async function healFlow(message: MessageLike, c: CastData): Promise<void> {
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  if (!pairAccepted(c)) return notify("warn", ts("PairWait", { name: c.pair?.name ?? "" }));
  const caster = g().game.actors.get(c.casterActorId) as unknown as Actor | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const h = c.heal!, roll = new foundry.dice.Roll(h.formula, {}); await roll.evaluate(); let amount = Math.max(0, roll.total ?? 0); const lines: string[] = [];
  if (hasLuckyCaster(caster)) {   // Conjurador Sortudo: todo 1 nos dados é rolado de novo uma vez
    for (const d of roll.dice) for (const r of d.results) if (r.active !== false && r.result === 1) { const x = new foundry.dice.Roll(`1d${d.faces}`, {}); await x.evaluate(); amount += (x.total ?? 1) - 1; }
    lines.push(ts("LuckyReroll"));
  }
  if (c.meta && (c.meta.maximize || c.meta.healHalfMax)) {   // Maximizar/Intensificar: todos os dados no máximo; Cura Assegurada: metade deles
    const all = roll.dice.flatMap(d => d.results.filter(r => r.active !== false).map(r => ({ sides: d.faces, result: r.result }))), k = c.meta.maximize ? all.length : Math.floor(all.length / 2);
    amount += all.slice(0, k).reduce((a, x) => a + (x.sides - x.result), 0); lines.push(ts("HealMeta", { n: amount }));
  }
  {   // Recuperação de Vida Matemática: cura total com a paridade escolhida na Matemática Mágica (par/ímpar) soma +1d4 x mod. de Int
    const its = (caster.items?.contents ?? []).map(i => slugOf(i.name));
    const par = its.find(n => /^matematica-magica-(par|impar)$/.test(n));
    if (its.includes("recuperacao-de-vida-matematica") && par && (amount % 2 === 0) === (par === "matematica-magica-par")) {
      const x = await new foundry.dice.Roll("1d4", {}).evaluate(), im = Math.max(0, Number((caster.system as unknown as { derived?: { abilities?: Record<string, { value?: number | null }> } }).derived?.abilities?.int?.value ?? 0)), more = (x.total ?? 0) * im;
      amount += more; lines.push(`Recuperação de Vida Matemática: +${more} (1d4 = ${x.total} × mod. Int ${im}).`);
    }
  }
  const byTag = ruleOf(normalizeTag(c.spellName))?.healByTag;
  for (const row of c.rows) { try { const a = tokenOf(row.pointer).actor; lines.push(await applyHeal(a, byTag ? ((viewOf(a as never).tags ?? []).includes(normalizeTag(byTag.tag)) ? byTag.with : byTag.without) : amount, h.stamina)); } catch { /* alvo sem ficha */ } }
  if (c.meta?.healCure?.length) {   // Magia Acolhedora: remove dos alvos os efeitos que carregam esses estados
    for (const row of c.rows) { try { const a = tokenOf(row.pointer).actor as unknown as Actor; if (!canWrite(a)) continue; const list = normalizeFx(a.getFlag(NS, FLAG_FX)), keep = list.filter(f => !statesOf(f.lines).some(x => c.meta!.healCure!.includes(x))); if (keep.length !== list.length) { await a.setFlag(NS, FLAG_FX, keep); lines.push(ts("HealCured", { name: row.name, n: list.length - keep.length })); } } catch { /* alvo sem ficha */ } }
  }
  if (c.meta?.healTemp && amount > 0) {   // Magia Temporária Vital: PV temporários = cura, 5 rodadas
    const t0 = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
    for (const row of c.rows) { try { const a = tokenOf(row.pointer).actor as unknown as Actor; if (!canWrite(a)) continue; const ln = `pv-temp ${amount}`; await a.setFlag(NS, FLAG_FX, addFx(normalizeFx(a.getFlag(NS, FLAG_FX)), { id: c.id + "tv", spell: "Magia Temporária Vital", lines: ln, endsAt: t0 + 30, casterName: c.casterName })); await giveSpellTemp(a, "Magia Temporária Vital", ln); } catch { /* alvo sem ficha */ } }
    lines.push(ts("HealTempVital", { n: amount }));
  }
  if (h.note) lines.push(h.note);
  await post(caster, `<p><strong>${esc(c.spellName)}</strong> — ${esc(String(amount))}</p>${lines.map(l => `<p>${esc(l)}</p>`).join("")}`, [roll]); c.dispelDone = true; c.notes.push(...lines); await saveCast(message, c);
}
/** Libertação: desfaz todos os efeitos de magia registrados na ficha de cada alvo (efeitos de itens passivos ficam). */
async function freeFlow(message: MessageLike, c: CastData): Promise<void> {
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const caster = g().game.actors.get(c.casterActorId) as unknown as Actor | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const lines: string[] = [];
  for (const row of c.rows) { try { const a = tokenOf(row.pointer).actor as unknown as Actor; const n = normalizeFx(a.getFlag(NS, FLAG_FX)).length;
    if (!canWrite(a)) lines.push(ts("FreeNoWrite", { name: row.name })); else { if (n) await a.setFlag(NS, FLAG_FX, []); lines.push(ts("FreeDone", { name: row.name, n })); } } catch { /* alvo sem ficha */ } }
  await post(caster, lines.map(l => `<p>${esc(l)}</p>`).join("")); c.dispelDone = true; c.notes.push(...lines); await saveCast(message, c);
}
async function placeArea(message: MessageLike): Promise<void> {
  const c = structuredClone(castOf(message)); if (!c) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const s = c.spell; if (!isArea(s) || c.areaDone) return;
  const view = areaView(); if (typeof view === "string") return notify("warn", t(view));
  const { scene, size } = view;
  const gridNote = Math.abs(scene.grid.distance - 1.5) > 1e-6;   // o livro mede em quadrados de 1,5 m; a conta usa quadrados, então segue assim e avisa no cartão
  const caster = g().game.actors.get(c.casterActorId) as Actor | undefined; if (!caster) return notify("error", t("DNDCONCEPT.Combat.ActorMissing"));
  const ctl = g().canvas?.tokens?.controlled.find(k => k.document.actor?.id === caster.id)?.document as unknown as TokDoc | undefined ?? (caster.getActiveTokens()[0]?.document as unknown as TokDoc | undefined);
  const scatter = s.areaShape === "scatter", shape = (scatter ? "burst" : s.areaShape) as AreaShape, directional = shape === "cone" || shape === "line";
  if (directional && !ctl) return notify("warn", ts("AreaNeedsToken"));
  const obstacles = foundryObstacles(size);
  const sqOf = (px: number, py: number) => ({ col: Math.floor(px / size), row: Math.floor(py / size) });
  const center = (d: TokDoc) => ({ x: d.x + (d.width * size) / 2, y: d.y + (d.height * size) / 2 });
  const compute = (pt: { x: number; y: number }) => {
    const origin = directional ? sqOf(center(ctl!).x, center(ctl!).y) : sqOf(pt.x, pt.y);
    const dir = directional ? snapDirection(pt.x - center(ctl!).x, pt.y - center(ctl!).y) : { dx: 1, dy: 0 };
    return areaSquares(shape, s.areaMeters, origin, dir, obstacles);
  };
  const preview = new AreaPreview(size, COLORS[scatter ? "scatter" : shape] ?? 0xff6a00);
  notify("info", ts("AreaPick", { shape: opt("areaShape", s.areaShape) }));
  let pt: { x: number; y: number } | null;
  try { pt = await pickOnMap(p => preview.show(compute(p))); } finally { preview.destroy(); }
  if (!pt) return notify("info", ts("AreaCancelled"));
  let area = compute(pt);
  if (scatter) {   // 1º clique = centro do raio; depois, um clique por quadrado (Esc termina antes do limite, se já houver algum)
    const within = area, chosen = new Set<string>(), want = Math.max(1, Math.trunc(s.areaPicks ?? 1)), pv = new AreaPreview(size, COLORS.scatter ?? 0x8a2be2);
    try {
      while (chosen.size < want) {
        notify("info", ts("AreaScatterPick", { n: chosen.size + 1, total: want }));
        const q = await pickOnMap(p => pv.show(new Set([...chosen, sqKey(sqOf(p.x, p.y))].filter(k => within.has(k)))));
        if (!q) break;
        const k = sqKey(sqOf(q.x, q.y)); if (!within.has(k)) { notify("warn", ts("AreaScatterOut")); continue; }
        chosen.add(k); pv.show(chosen);
      }
    } finally { pv.destroy(); }
    if (!chosen.size) return notify("info", ts("AreaCancelled"));
    area = chosen;
  }
  const baseElev = ctl?.elevation ?? 0, existing = new Set(c.rows.map(r => r.pointer.tokenId));
  let added = 0;
  for (const d of scene.tokens as Iterable<TokDoc>) {
    if (!d.actor || existing.has(d.id)) continue;
    if (!touches(area, footprint(Math.round(d.x / size), Math.round(d.y / size), d.width, d.height))) continue;
    if (!withinHeight(s.areaMeters, (d.elevation ?? 0) - baseElev)) continue;
    const p: TokenPointer = { sceneId: scene.id, tokenId: d.id }; let def: number | null = null;
    try { const why = excludedFor(c.spellName, tokenOf(p).actor as Actor); if (why) { c.notes.push(`${d.name}: ${why}`); continue; } } catch { /* alvo sem ficha */ }
    try { def = viewOf(tokenOf(p).actor).touchAC; } catch { /* alvo sem ficha */ }
    c.rows.push({ pointer: p, name: d.name, defense: def, dice: {} }); added++;
  }
  // Região visível a todos; some com a duração (ou 1 rodada, se instantânea) ou ao apagar o cartão.
  const now = (g().game as unknown as { time: { worldTime: number } }).time.worldTime;
  const dur = s.durationSecret ? null : durationSeconds(s.durationKind, s.durationValue, s.durationPerLevel, c.casterLevel);
  const endsAt = s.durationKind === "instant" ? now + 6 : dur === null ? null : now + dur;
  const made = await createAreaRegion(view, area, { name: `${c.spellName} (${opt("areaShape", s.areaShape)} ${s.areaMeters} m)`, shape, castId: c.id, endsAt });
  if (!made) c.notes.push(ts("AreaNoRegion"));
  if (gridNote) c.notes.push(ts("AreaGrid", { d: scene.grid.distance }));
  c.areaDone = true; c.notes.push(ts("AreaResult", { n: added, shape: opt("areaShape", s.areaShape), m: s.areaMeters }), ts(shape === "spread" ? "AreaSpreadNote" : shape === "burst" || shape === "emanation" ? "AreaBurstNote" : "AreaCutNote"));
  await autoFx(c);
  await saveCast(message, c);
}
export type { ActiveSpell, WeaponSheet };
void combatRevision;
