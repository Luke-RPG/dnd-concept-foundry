/**
 * F3-07/ADR-041 — Combate SEM Mestre obrigatório, como no PF2e: quem possui o atacante (ou o Mestre) rola acerto,
 * confirmação de crítico e dano no próprio cliente; alvo é opcional (sem alvo: só rolagens, nada é aplicado).
 * O estado do golpe vive na PRÓPRIA mensagem do chat (flags), não num registro oculto: jogadores não gravam em
 * documentos alheios. O PV é aplicado por quem tem permissão no alvo (Mestre, ou dono do alvo); se quem rolou não
 * tem, o dano fica "aguardando aplicação" e o Mestre aplica com um clique (replay das mesmas rolagens).
 * Honestidade: não há como impedir um cliente adulterado de rolar/forjar cartões (nível PF2e); CA/PV continuam
 * legíveis no console (sem sigilo por flags). NÃO comprovado no Foundry real até o teste de Lucas.
 */
import { combatIntent, type CombatAction, type TokenPointer } from "../engine/combat/intent.js";
import { resolveTargets } from "../engine/combat/targets.js";
import { makeRollFn, rollAttackStage, rollConfirmStage, rollDamageStage, StageError, type DamageStageResult, type PipelineTarget, type RollRecord, type Roller } from "../engine/combat/pipeline.js";
import type { AttackResult, ConfirmationResult } from "../engine/combat/attack.js";
import type { HpState } from "../engine/combat/ledger.js";
import { itemAuto, weaponRulesOf } from "../engine/items/automation.js";
import { planSplit } from "./damage-split.js";
import { postBonusDice } from "./bonus-dice.js";
import { fxTotal } from "./fx-sum.js";
import { spendArmed, weaponRulesWithArmed } from "./armed.js";
import { critFx, weaponFx } from "../engine/items/weapon-fx.js";
import { mergeRules } from "../engine/items/automation.js";
import { rulesFromText } from "../engine/items/spec.js";
import { evaluateRules } from "../engine/combat/item-rules.js";
import { damageParts, type DamagePart, type FxLine } from "../engine/combat/damage-parts.js";
import { openRollWindow, type RollWindowRow } from "./roll-window.js";
import { settleAbsorption, spendUse, usesFor } from "./item-use.js";
import { announceReactions } from "./reactions.js";
import type { ItemRules } from "../engine/combat/item-rules.js";
import { bonusStrikes } from "../engine/combat/bonus-strikes.js";
import { slugOf } from "../engine/items/automation.js";
import { missChanceOf } from "../engine/spells/fx-lines.js";
import { buildAttacker, buildTarget, combatRevision, neutralTarget, type WeaponSheet } from "../engine/combat/sheet-data.js";
import { CombatExecutor, type CommitStep, type OperationRecord, type ReceiptStatus } from "../services/combat/executor.js";
import { createFoundryCombatPort, fxTextOf, viewOf, ledgerOf, SYSTEM_ID, type ActorLike, type CombatHost, type OperationStore } from "./combat-port.js";
import { activeConditionNames } from "./conditions.js";
import { attackEffects } from "../engine/conditions/condition-rules.js";
import { esc, renderAttackCard, renderConfirmCard, renderDamageCard, type StrikeState, type T } from "./combat-card.js";
import { flankers } from "./opportunity.js";
import { checkDamageSeal, sealApplied, sealIdle } from "./strike-seal.js";
import { consumeAmmo, readyAmmo } from "./ammo.js";
import { poisonOnHit } from "./hazards.js";
import * as critical from "./critical-tables.js";

interface TokenDocLike { readonly id: string; readonly name: string; readonly actorLink: boolean; readonly actorId: string | null; readonly actor: RuntimeActor | null; readonly parent: { readonly id: string } | null }
interface ItemLike { readonly id: string; readonly name: string; readonly system: { readonly weapon: WeaponSheet; readonly gear?: { readonly kind?: string; readonly material?: string; readonly enhancement?: number; readonly handed?: string; readonly damageLarge?: string }; readonly rules?: ItemRules; readonly autoId?: string; readonly auto?: string; readonly effects?: string } }
interface UserLike { readonly id: string; readonly name: string; readonly isGM: boolean; readonly active: boolean }
export interface RuntimeActor extends ActorLike {
  readonly img?: string; readonly isOwner?: boolean;
  readonly items: { get(id: string): ItemLike | undefined };
  getActiveTokens(): { readonly document: TokenDocLike }[];
  testUserPermission(user: UserLike, level: string): boolean;
}
interface JournalLike { readonly flags?: Record<string, Record<string, unknown> | undefined>; update(data: Record<string, unknown>): Promise<unknown> }
export interface MessageLike { readonly id: string; readonly flags?: Record<string, Record<string, unknown> | undefined>; readonly author?: UserLike | null; update?(data: Record<string, unknown>): Promise<unknown> }
interface RollLike { evaluate(): Promise<RollLike>; readonly dice: { readonly results: { readonly result: number; readonly active?: boolean }[] }[] }
interface G {
  game: { journal: { contents: JournalLike[] }; user: UserLike; users: { contents: UserLike[]; get(id: string): UserLike | undefined; activeGM: UserLike | null }; actors: { get(id: string): RuntimeActor | undefined };
    scenes: { get(id: string): { readonly tokens: { get(id: string): TokenDocLike | undefined } } | undefined }; messages: { contents: MessageLike[]; get(id: string): MessageLike | undefined };
    settings: { get(ns: string, key: string): unknown; register(ns: string, key: string, data: Record<string, unknown>): void };
    i18n: { localize(key: string): string; format(key: string, data: Record<string, unknown>): string } };
  canvas?: { tokens?: { controlled: { readonly document: TokenDocLike }[] } };
  CONFIG: { ChatMessage: { documentClass: { create(data: Record<string, unknown>): Promise<{ readonly id: string } | undefined> } }; JournalEntry: { documentClass: { create(data: Record<string, unknown>): Promise<unknown> } } };
  foundry: { dice: { Roll: new (formula: string) => RollLike } };
  ui: { notifications: { info(m: string): void; warn(m: string): void; error(m: string): void } };
}
export const g = (): G => globalThis as unknown as G;
export const NS = SYSTEM_ID, OPS_LIMIT = 64;
export const t: T = (key, data) => data ? g().game.i18n.format(key, data) : g().game.i18n.localize(key);
export const notify = (level: "info" | "warn" | "error", message: string) => g().ui.notifications[level](message);
const ACTIONS: readonly CombatAction[] = ["attack", "full-attack", "charge"];

// ───── Dados do golpe (dentro da mensagem do chat) ─────
export interface StrikeData {
  id: string; requesterUserId: string; createdAt: number; attacker: TokenPointer; target: TokenPointer | null; weaponId: string; weaponName: string;
  attackerName: string; attackerImg: string; attackerActorId: string; targetName: string; action: CombatAction; position: string; charge: boolean; defense: number | null; noTarget: boolean;
  tags: { key: string; value: number }[]; attack: AttackResult; confirmation: ConfirmationResult | null; state: StrikeState; forcedCrit: boolean; damageMessageId: string | null; damageOpId: string | null; /** erro crítico já rolado (tabela de erro crítico) */ fumbleDone?: boolean;
  /** ADR-070: regras extras de efeitos (dano de itens/talentos e condicionais marcadas), separadas por « ; » */ fx?: string;
  /** 28/12: escolhas feitas na janela de dano — efeitos condicionais marcados (separados por « ; ») e ajuste manual de dano (+/−) */ dmgFx?: string; dmgAdj?: number;
}
interface HpReport { lifeState: string; final: number }   // 0.87.9 (D-20): a mensagem não guarda PV atual nem máximo, só o dano
interface StrikeFlag { id: string; kind: "attack" | "confirm" | "damage" | "critfx" | "benefit"; data?: StrikeData; attackMessageId?: string; status?: "pending" | "applied" | "review" | "unapplied"; rolls?: RollRecord[]; hp?: HpReport; opId?: string; step?: { actorId: string; stepId: string } }
export const strikeFlagOf = (m: MessageLike): StrikeFlag | undefined => { const f = m.flags?.[NS]?.strike as StrikeFlag | undefined; return f && typeof f.id === "string" ? f : undefined; };

// ───── Registro de operações (só Mestre grava; jogadores não têm acesso) — usado pelo painel e pelo "retomar" ─────
interface OpMeta { readonly requesterUserId: string; readonly createdAt: number; readonly attacker: string; readonly weapon: string; readonly action: string; readonly targets: readonly { readonly actorId: string; readonly name: string }[] }
interface StoredOp extends OpMeta { record: OperationRecord; status: ReceiptStatus }
const pendingMeta = new Map<string, OpMeta>();
const storeEntry = () => g().game.journal.contents.find(j => j.flags?.[NS]?.combatStore === true);
const opsOf = (): Record<string, StoredOp> => { const raw = storeEntry()?.flags?.[NS]?.combatOpsJson; try { return typeof raw === "string" ? JSON.parse(raw) as Record<string, StoredOp> : {}; } catch { return {}; } };
async function ensureStore(): Promise<JournalLike> {
  const found = storeEntry(); if (found) return found;
  await g().CONFIG.JournalEntry.documentClass.create({ name: "D&D Concept — registro de combate (não apague)", ownership: { default: 0 }, flags: { [NS]: { combatStore: true, combatOpsJson: "{}" } } });
  const created = storeEntry(); if (!created) throw new Error("combat-store-missing"); return created;
}
const store: OperationStore = { async save(operationId, record, status) {
  if (!g().game.user.isGM) return true;   // jogadores não gravam registros; o ledger do Actor continua sendo a garantia de idempotência
  const meta = pendingMeta.get(operationId) ?? opsOf()[operationId]; if (!meta) return true;
  try { const entry = await ensureStore(), ops = opsOf(); ops[operationId] = { ...meta, record, status };
    const kept = Object.fromEntries(Object.entries(ops).sort((a, b) => b[1].createdAt - a[1].createdAt).slice(0, OPS_LIMIT));
    await entry.update({ [`flags.${NS}.combatOpsJson`]: JSON.stringify(kept) }); return true; } catch { return false; }
} };
let queue: Promise<unknown> = Promise.resolve();
/** Um clique por vez neste cliente: evita corridas entre revisões lidas e escritas. */
export const enqueue = <R>(job: () => Promise<R>): Promise<R> => { const next = queue.then(job, job); queue = next.catch(() => undefined); return next; };
const executor = new CombatExecutor();
export const canWrite = (actor: ActorLike): boolean => { const u = g().game.user; return u.isGM || (actor as RuntimeActor).testUserPermission(u, "OWNER"); };
const host = (): CombatHost => ({ userId: g().game.user.id, isGM: g().game.user.isGM, activeGMUserId: g().game.users.activeGM?.id ?? null, actor: id => g().game.actors.get(id), canWrite,
  tokenActor: (sceneId, tokenId, actorId) => { const tk = g().game.scenes.get(sceneId)?.tokens.get(tokenId); return tk && !tk.actorLink && tk.actor && tk.actor.id === actorId ? tk.actor : undefined; } });
const port = () => createFoundryCombatPort(host(), store);

/** 0.87.7 (pedido de Lucas): o Mestre aplica sozinho o que o jogador rolou contra alvo que ele não controla. Desligável no mundo. */
export const autoApplyOn = (): boolean => { try { return g().game.settings.get(NS, "autoApplyPending") !== false; } catch { return true; } };
export const isActiveGm = (): boolean => g().game.user.isGM && g().game.users.activeGM?.id === g().game.user.id;
export function registerCombatSettings(): void {
  g().game.settings.register(NS, "autoApplyPending", { name: "DNDCONCEPT.Combat.AutoApplyName", hint: "DNDCONCEPT.Combat.AutoApplyHint", scope: "world", config: true, type: Boolean, default: true } as never);
}
export function activateCombat(): void {
  Hooks.on("createChatMessage", ((m: MessageLike) => {   // dano e efeito de crítico rolados pelo jogador contra alvo do Mestre: o Mestre ativo aplica na hora (o selo de dano continua conferido)
    if (!isActiveGm() || !autoApplyOn()) return; const f = strikeFlagOf(m); if (!f || f.status !== "pending") return;
    if (f.kind === "damage") void enqueue(async () => { await sealIdle(); const msg = g().game.messages.get(m.id), ff = msg && strikeFlagOf(msg); if (!msg || !ff || ff.status !== "pending" || checkDamageSeal(msg as never) !== "ok") return; await applyPending(msg, ff); }).catch(e => console.error("dnd-concept aplicar sozinho", e));
    else if ((f.kind as string) === "critfx") void enqueue(() => critical.applyPending(m)).catch(e => console.error("dnd-concept aplicar crítico sozinho", e));
  }) as never);
  Hooks.on("renderChatMessageHTML", (message, html) => { try { const du = (message as MessageLike).flags?.[NS]?.dmgUndo as { opId?: string } | undefined; if (du?.opId) { const slot = (html as HTMLElement).querySelector(".concept-dmg-undo-slot"); const u = slot ? undoIconFor((html as HTMLElement).ownerDocument ?? document, du.opId) : null; if (slot && u) slot.append(u); } } catch (e) { console.error("dnd-concept undo", e); }
    try { decorate(message as MessageLike, html as HTMLElement); } catch (e) { console.error("dnd-concept combat decorate", e); } });
}

// ───── Auxiliares ─────
export function tokenOf(p: TokenPointer): { doc: TokenDocLike; actor: RuntimeActor } {
  const doc = g().game.scenes.get(p.sceneId)?.tokens.get(p.tokenId); if (!doc) throw new Error(t("DNDCONCEPT.Combat.TokenMissing"));
  const actor = doc.actorLink && doc.actorId ? g().game.actors.get(doc.actorId) : doc.actor; if (!actor) throw new Error(t("DNDCONCEPT.Combat.ActorMissing"));
  return { doc, actor };
}
export const refOf = (k: { doc: TokenDocLike; actor: RuntimeActor }, p: TokenPointer) => k.doc.actorLink ? { kind: "actor" as const, actorId: k.actor.id } : { kind: "synthetic" as const, actorId: k.actor.id, sceneId: p.sceneId, tokenId: p.tokenId };
export function rollerInto(sink: RollLike[]): Roller {
  return async ({ count, sides }) => { const roll = await new (g().foundry.dice.Roll)(`${count}d${sides}`).evaluate(); sink.push(roll); return roll.dice[0]!.results.filter(r => r.active !== false).map(r => r.result); };
}
/** Reaproveita rolagens já feitas (aplicação pelo Mestre): se o alvo mudou a ponto de exigir dados diferentes, falha em vez de rerrolar. */
function replayRoller(recorded: readonly RollRecord[]): Roller {
  return async ({ key, count, sides }) => { const r = recorded.find(x => x.key === key && x.sides === sides && x.results.length === count); if (!r) throw new StageError("state-changed", t("DNDCONCEPT.Combat.StateChanged")); return r.results; };
}
export const speakerOf = (actor: { readonly id: string }) => foundry.documents.ChatMessage.getSpeaker({ actor: actor as unknown as ConceptActorDocument });
const attackCardOf = (s: StrikeData) => renderAttackCard({ strikeId: s.id, attackerActorId: s.attackerActorId, attackerName: s.attackerName, attackerImg: s.attackerImg, weaponName: s.weaponName,
  actionLabel: t("DNDCONCEPT.Combat.Action." + s.action), position: s.position, targetName: s.targetName, attack: s.attack, confirmation: s.confirmation, state: s.state, noTarget: s.noTarget, ...(s.fumbleDone ? { fumbleDone: true } : {}),
  tags: s.tags.map(x => ({ label: t("DNDCONCEPT.Combat.Tag." + x.key), value: x.value })) }, t);
export const saveAttack = (m: MessageLike, s: StrikeData) => m.update!({ content: attackCardOf(s), [`flags.${NS}.strike.data`]: s });
const isAuthorOrGM = (m: MessageLike) => g().game.user.isGM || m.author?.id === g().game.user.id;

// ───── Passo 1: pedir o ataque (qualquer dono do atacante ou o Mestre) ─────
export async function startWeaponAttack(actor: RuntimeActor, itemId: string): Promise<void> {
  const item = actor.items.get(itemId);
  if (!item || !item.system.weapon.enabled) return notify("warn", t("DNDCONCEPT.Combat.NotAWeapon"));
  if (!g().game.user.isGM && !actor.testUserPermission(g().game.user, "OWNER")) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  { const am = readyAmmo(actor as never, item as never); if (am && "reason" in am) return notify("warn", t(am.reason === "empty" ? "DNDCONCEPT.Combat.AmmoEmpty" : "DNDCONCEPT.Combat.AmmoNone", { weapon: item.name })); }   // 0.87.9: arma à distância só atira com munição
  const controlled = g().canvas?.tokens?.controlled.find(k => k.document.actor?.id === actor.id)?.document ?? actor.getActiveTokens()[0]?.document;
  if (!controlled?.parent) return notify("warn", t("DNDCONCEPT.Combat.NoAttackerToken"));
  const targets = [...((g().game.user as unknown as { targets: Set<{ document: TokenDocLike }> }).targets)].map(k => k.document);
  if (!targets.length) {   // alvo é opcional; lembrete ANTES de rolar
    const go = await foundry.applications.api.DialogV2.wait({ window: { title: t("DNDCONCEPT.Combat.NoTargetTitle") }, modal: true, rejectClose: false,
      content: `<p>${esc(t("DNDCONCEPT.Combat.NoTargetBody"))}</p>`, buttons: [{ action: "go", label: t("DNDCONCEPT.Combat.RollNoTarget"), default: true }, { action: "cancel", label: t("DNDCONCEPT.Cancel") }] });
    if (go !== "go") return;
  }
  const itemFxAll = (actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [], wfx = weaponFx(itemFxAll, item.name);
  const fxChoices = wfx.choices.filter(c => !/^(dano|dados)\s/.test(c.text));   // 28/12: condicionais de DANO são escolhidas na janela de dano; aqui só as de ataque
  // Janela de ataque (28/12): tabela com a origem do bônus, condicionais, ajuste manual, vantagem/desvantagem e tipo de ataque — no estilo da janela de perícias.
  const baseRows: RollWindowRow[] = [];
  try {
    const rules = mergeRules(await weaponRulesWithArmed(actor as never, weaponRulesOf(item), "attack"), wfx.auto.filter(x => !x.startsWith("bonusdado:")).flatMap(x => rulesFromText(x) ?? [])).rules, b = buildAttacker(viewOf(actor), item.system.weapon, item.name, "attack", { rules, targetTags: null, gear: item.system.gear });
    if (b.status === "ok") for (const p of b.value.parts) if (p.value !== 0 || p.key === "bba") baseRows.push({ id: "p_" + p.key, label: t("DNDCONCEPT.Combat.Tag." + p.key), tag: t("DNDCONCEPT.RollUi.TypeBase"), value: p.value });
  } catch { /* sem pré-visualização: a janela abre só com as escolhas */ }
  const attackNum = (x: string): number | null => { const m = /^ataque\s+([+-]?\d+)/.exec(x); return m ? Number(m[1]) : null; };
  const win = await openRollWindow({ title: t("DNDCONCEPT.Combat.AttackTitle", { weapon: item.name }), mode: true, okLabel: t("DNDCONCEPT.Combat.Parts.RollAttack"), note: t("DNDCONCEPT.Combat.Parts.AttackNote"),
    intro: `<p>${esc(t("DNDCONCEPT.Combat.AttackDialog", { attacker: actor.name, targets: "" }))}<strong>${targets.length ? targets.map(k => esc(k.name)).join(", ") : esc(t("DNDCONCEPT.Combat.NoTargetName"))}</strong></p>`,
    actions: ACTIONS.map(id => ({ id, label: t("DNDCONCEPT.Combat.Action." + id) })),
    rows: [...baseRows, ...fxChoices.map(c => { const st = c.itemId ? usesFor(actor).get(c.itemId) : undefined; return { id: c.key, label: `${c.label}${st ? ` (${st.left ?? "?"}/${st.max ?? "?"})` : ""}`, tag: t("DNDCONCEPT.Combat.Parts.Conditional"), value: attackNum(c.text), text: attackNum(c.text) === null ? c.text : "", toggle: true, on: false }; })] });
  if (!win) return;
  const picked = { id: win.action ?? "attack", sel: win.on, mode: win.mode, custom: win.custom };
  if (!ACTIONS.includes(picked.id as CombatAction)) return;
  const chosen = fxChoices.filter(c => picked.sel.includes(c.key));
  const left = new Map<string, number>(); for (const c of chosen) if (c.itemId) { const st = usesFor(actor).get(c.itemId); if (st && (st.left === null || st.left - (left.get(c.itemId) ?? 0) < 1)) return notify("warn", t("DNDCONCEPT.ItemUse.UsesNone", { name: c.label })); if (st) left.set(c.itemId, (left.get(c.itemId) ?? 0) + 1); }
  for (const id of new Set(chosen.flatMap(c => c.itemId ? [c.itemId] : []))) await spendUse(actor, id);
  const parsed = combatIntent({ intentId: foundry.utils.randomID(), action: picked.id, weaponId: item.id,
    attacker: { sceneId: controlled.parent.id, tokenId: controlled.id }, targets: targets.map(k => ({ sceneId: k.parent?.id ?? "", tokenId: k.id })) });
  if (parsed.status !== "ok") return notify("error", parsed.diagnostics[0]?.message ?? t("DNDCONCEPT.Combat.InternalError"));
  const manual = picked.custom.reduce((n, m) => n + m.value, 0);   // ajustes manuais do ataque entram como «ataque ±N»
  await enqueue(() => rollStrikes(parsed.intent, `s.${parsed.intent.intentId}`, [...chosen.map(c => c.text), ...(manual !== 0 ? [`ataque ${manual > 0 ? "+" : ""}${manual}`] : [])], false, picked.mode));
}

/** Arma de brinde dos golpes extras (Haste, Finalização): uma por tipo, criada na 1ª vez e com o dado atualizado a cada uso. */
async function ensureBonusWeapon(actor: RuntimeActor, s: { key: string; name: string; count: number; sides: number }): Promise<string | null> {
  const doc = actor as unknown as { items: { contents: { id: string; getFlag(a: string, b: string): unknown; update(d: unknown): Promise<unknown> }[] }; createEmbeddedDocuments(k: string, d: unknown[]): Promise<{ id: string }[]> };
  const have = doc.items.contents.find(i => i.getFlag(NS, "bonusWeapon") === s.key), patch = { "system.weapon.count": s.count, "system.weapon.sides": s.sides };
  if (have) { await have.update(patch); return have.id; }
  const made = await doc.createEmbeddedDocuments("Item", [{ name: s.name, type: "basic", flags: { [NS]: { bonusWeapon: s.key } }, system: { category: "equipment", description: "<p>Golpe extra de um talento; criada sozinha, o dado muda a cada uso.</p>", weapon: { enabled: true, count: s.count, sides: s.sides, flat: 0, attackAbility: "str", damageAbility: "str", attackBonus: 0, critMin: 20, critMultiplier: 2, damageType: "concussivo", damageCategory: "physical" } } }]);
  return made[0]?.id ?? null;
}
/** Arma mágica (refinamento > 0): «falha N» (Nublar etc.) só vale contra ataques não mágicos. */
const weaponIsMagic = (w: { system: unknown }): boolean => Number((w.system as { gear?: { enhancement?: number } }).gear?.enhancement ?? 0) > 0;
/** Rola os acertos (um cartão por golpe) neste cliente. Nada é aplicado ao PV aqui. */
export async function rollStrikes(intent: { action: CombatAction; weaponId: string; attacker: TokenPointer; targets: readonly TokenPointer[] }, base: string, fxPicked: readonly string[] = [], isBonus = false, pickMode: "advantage" | "disadvantage" | "normal" = "normal"): Promise<void> {
  try {
    const user = g().game.user, attackerToken = tokenOf(intent.attacker);
    if (!user.isGM && !attackerToken.actor.testUserPermission(user, "OWNER")) return notify("error", t("DNDCONCEPT.Combat.NotOwner"));
    const weapon = attackerToken.actor.items.get(intent.weaponId); if (!weapon) return notify("error", t("DNDCONCEPT.Combat.NotAWeapon"));
    const fxText = [...weaponFx((attackerToken.actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [], weapon.name).auto, ...fxPicked];
    const bonusDice = fxText.flatMap(x => { const m = /^bonusdado:(\d{1,2}d\d{1,3}):(.*)$/.exec(x); return m ? [{ dice: m[1]!, label: m[2]! }] : []; });
    const strikeRules = mergeRules(await weaponRulesWithArmed(attackerToken.actor, weaponRulesOf(weapon), "attack"), fxText.filter(x => !x.startsWith("bonusdado:")).flatMap(x => rulesFromText(x) ?? [])).rules; let strikeCount = 0; const bonusQueue: { slot: number; strike: import("../engine/combat/bonus-strikes.js").BonusStrike }[] = [];
    const builtFor = (tags: readonly string[] | null) => buildAttacker(viewOf(attackerToken.actor), weapon.system.weapon, weapon.name, intent.action, { rules: strikeRules, targetTags: tags, gear: weapon.system.gear });
    const check = builtFor(null); if (check.status === "invalid") return notify("error", check.message);
    type Slot = { pointer: TokenPointer | null; name: string; target: PipelineTarget; defense: number | null; tags: readonly string[] | null; miss: number };
    let slots: Slot[];
    if (intent.targets.length === 0) slots = [{ pointer: null, name: "", target: neutralTarget(), defense: null, tags: null, miss: 0 }];
    else {
      const tokens = intent.targets.map(tokenOf);
      const snap = (k: { doc: TokenDocLike; actor: RuntimeActor }, p: TokenPointer) => ({ sceneId: p.sceneId, tokenId: p.tokenId, actorId: k.actor.id, linked: k.doc.actorLink, revision: combatRevision(viewOf(k.actor)) });
      const res = resolveTargets({ attacker: snap(attackerToken, intent.attacker), targets: intent.targets.map((p, i) => snap(tokens[i]!, p)) });
      if (res.status === "invalid") return notify("error", res.diagnostics[0]?.message ?? t("DNDCONCEPT.Combat.InternalError"));
      if (res.status === "no-target") return notify("warn", t("DNDCONCEPT.Combat.NoTarget"));
      const byToken = new Map(intent.targets.map((p, i) => [p.tokenId, { token: tokens[i]!, pointer: p }]));
      const melee = !String((weapon.system as { gear?: { rangeText?: string } }).gear?.rangeText ?? "").trim();
      slots = res.targets.map(rt => { const k = byToken.get(rt.tokenId)!; const flank = melee ? flankers(attackerToken.doc as never, k.token.doc as never) : []; if (flank.length) notify("info", t("DNDCONCEPT.Opportunity.Flank", { names: flank.join(", ") })); const ce = attackEffects(activeConditionNames(attackerToken.actor as never), activeConditionNames(k.token.actor as never), melee); if (ce.adv.length || ce.dis.length || ce.notes.length) notify("info", [ce.adv.length ? t("DNDCONCEPT.Conditions.AttackAdv", { list: ce.adv.join(", ") }) : "", ce.dis.length ? t("DNDCONCEPT.Conditions.AttackDis", { list: ce.dis.join(", ") }) : "", ...ce.notes].filter(Boolean).join(" · "));
        const bt = buildTarget(viewOf(k.token.actor), { advantage: ce.adv.length > 0 || pickMode === "advantage", disadvantage: ce.dis.length > 0 || pickMode === "disadvantage" || (check.value.disadvantage === true), defenseDelta: ce.defenseDelta > 0 ? ce.defenseDelta : Math.min(ce.defenseDelta, flank.length ? -2 : 0), ignoreRd: fxTotal(attackerToken.actor, "ignoreRd"), ignoreArmor: fxTotal(attackerToken.actor, "ignoreArmor") > 0, ref: rt.ref, tokenId: rt.tokenId, mutable: rt.mutable || rt.ref.kind === "synthetic" });
        if (bt.status === "invalid") throw new Error(`${k.token.actor.name}: ${bt.message}`); return { pointer: k.pointer, name: k.token.actor.name, target: bt.value, defense: bt.value.defense.value, tags: viewOf(k.token.actor).tags ?? [], miss: missChanceOf(fxTextOf(k.token.actor as never)) }; });
    }
    for (const [ti, x] of slots.entries()) { const built = builtFor(x.tags); if (built.status === "invalid") throw new Error(built.message); const b = built.value; let firstHit = false, made = 0; for (const [i, pa] of b.plan.attacks.entries()) {
      const rolls: RollLike[] = [], charge = b.attacker.charge && i === 0;
      const raw = await rollAttackStage(b.attacker, x.target, pa.bonus, charge, makeRollFn(rollerInto(rolls), []), `s${ti}.${i}`);
      let attack: AttackResult = x.pointer === null ? { ...raw, brutal: false, brutalRange: null } : raw;
      if (x.miss > 0 && attack.hit && !weaponIsMagic(weapon)) { const d = new foundry.dice.Roll("1d100", {}); await d.evaluate(); rolls.push(d as unknown as RollLike); if ((d.total ?? 101) <= x.miss) { attack = { ...attack, hit: false, threat: false, needsConfirmation: false, brutal: false }; notify("info", t("DNDCONCEPT.Combat.MissChance", { name: x.name, chance: x.miss, roll: d.total ?? 0 })); } }   // sem alvo não há margem sobre a defesa: nunca brutal
      const delta = pa.bonus - b.baseBonus, tags = [...b.parts.map(p => ({ key: p.key as string, value: p.value })),
        ...(delta !== 0 ? [{ key: pa.note === "two-weapon" ? "twoWeapon" : "natural", value: delta }] : []), ...(charge ? [{ key: "charge", value: 2 }] : [])];
      const data: StrikeData = { id: `${base}.${ti}.${i}`, requesterUserId: user.id, createdAt: Date.now(), attacker: intent.attacker, target: x.pointer, weaponId: weapon.id, weaponName: weapon.name,
        attackerName: attackerToken.actor.name, attackerImg: attackerToken.actor.img ?? "icons/svg/mystery-man.svg", attackerActorId: attackerToken.actor.id, targetName: x.name, action: intent.action,
        position: b.plan.attacks.length > 1 ? `${i + 1}/${b.plan.attacks.length}` : "", charge, defense: x.defense, noTarget: x.pointer === null, tags, attack, confirmation: null, state: "attacked", forcedCrit: false, damageMessageId: null, damageOpId: null, ...(fxText.length ? { fx: fxText.join(" ; ") } : {}) };
      await g().CONFIG.ChatMessage.documentClass.create({ content: attackCardOf(data), rolls, speaker: speakerOf(attackerToken.actor), flags: { [NS]: { strike: { id: data.id, kind: "attack", data } } } }); strikeCount++;
      await postBonusDice(attackerToken.actor, bonusDice, t("DNDCONCEPT.BonusDice.Attack"));
      made++; if (i === 0) firstHit = attack.hit === true;
    }
    if (!isBonus && x.pointer) {   // golpes extras de talentos (Armas de Haste, Finalização Esmagadora)
      const feats = new Set<string>(((attackerToken.actor as unknown as { items: { contents?: { name: string }[] } }).items.contents ?? []).map(it => slugOf(it.name))), ws = weapon.system.weapon as { count?: number; sides?: number };
      const hp = x.target.hp.current, mx = x.target.maxHp;
      for (const strike of bonusStrikes({ feats, weaponName: weapon.name, action: intent.action, attacksMade: made, firstHit, targetHp: typeof hp === "number" ? hp : null, targetMax: mx, weaponDice: ws.count && ws.sides ? { count: ws.count, sides: ws.sides } : null })) bonusQueue.push({ slot: ti, strike });
    } }
    await spendArmed(attackerToken.actor, strikeCount);
    if (!isBonus && strikeCount > 0) { const am = readyAmmo(attackerToken.actor as never, weapon as never); if (am && "item" in am) await consumeAmmo(am.item, strikeCount); }   // cada disparo gasta 1 munição escolhida
    let bn = 0; for (const q of bonusQueue) {
      const slot = slots[q.slot]!, bw = await ensureBonusWeapon(attackerToken.actor, q.strike);
      if (bw && slot.pointer) await rollStrikes({ action: "attack", weaponId: bw, attacker: intent.attacker, targets: [slot.pointer] }, `${base}.b${bn++}`, [], true);
    }
  } catch (e) { notify("error", String((e as Error)?.message ?? t("DNDCONCEPT.Combat.InternalError"))); }
}

// ───── Passos 2/3: botões do cartão ─────
type Action = "damage" | "damage-crit" | "confirm" | "apply" | "crit-table" | "fumble-table" | "apply-critfx" | "apply-benefit";
async function handleAction(message: MessageLike, action: Action): Promise<void> {
  const f = strikeFlagOf(message); if (!f) return;
  try {
    if (action === "apply") { if (!g().game.user.isGM) return notify("warn", t("DNDCONCEPT.Combat.GmOnly")); return await applyPending(message, f); }
    if (action === "apply-critfx") return await critical.applyPending(message);
    if (action === "apply-benefit") return await (await import("../applications/party-sheet.js")).PartySheet.applyRequest(message as never);
    if (action === "crit-table") { if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner")); return await critical.rollCriticalTable(message); }
    if (f.kind !== "attack" || !f.data) return;
    if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
    const s = structuredClone(f.data);
    if (s.state !== "attacked") return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
    if (action === "fumble-table") return await critical.rollFumbleTable(message, s);
    if (action === "confirm") return await confirmCrit(message, s);
    // Decisão de Lucas: com ameaça de crítico e alvo, o dano só depois de confirmar (ou falhar a confirmação); sem ameaça, dano direto.
    if (!s.noTarget && s.attack.needsConfirmation && !s.confirmation && action !== "damage-crit") return notify("warn", t("DNDCONCEPT.Combat.ConfirmFirst"));
    const opts = await askDamage(s, action === "damage-crit"); if (!opts) return;   // 28/12: janela de dano (condicionais + ajuste manual)
    s.dmgFx = opts.fx; s.dmgAdj = opts.adj;
    await rollDamage(message, s, action === "damage-crit");
  } catch (e) { notify("error", e instanceof Error ? e.message : t("DNDCONCEPT.Combat.InternalError")); }
}
const partLabels = (): Parameters<typeof damageParts>[0]["labels"] => ({ weapon: t("DNDCONCEPT.Combat.Parts.Weapon"), flat: t("DNDCONCEPT.Combat.Parts.Flat"), manual: t("DNDCONCEPT.Combat.Parts.Manual"), extraDice: t("DNDCONCEPT.Combat.Parts.ExtraDice"), other: t("DNDCONCEPT.Combat.Parts.Other"), crit: t("DNDCONCEPT.Combat.Parts.CritOther") });
/** Janela de dano: mostra as parcelas previstas, deixa marcar efeitos condicionais de dano e aceita ajuste manual. null = cancelou. */
async function askDamage(s: StrikeData, forceCrit: boolean): Promise<{ fx: string; adj: number } | null> {
  const c = await context(s, forceCrit), actor = c.at.actor, weapon = actor.items.get(s.weaponId)!, ex = c.explain;
  const itemFx = (actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [];
  const taken = new Set((s.fx ?? "").split(" ; ")), choices = weaponFx(itemFx, weapon.name).choices.filter(ch => !taken.has(ch.text) && /^(dano|dados)\s/.test(ch.text));
  const crit = forceCrit || s.forcedCrit || s.confirmation?.confirmed === true;
  const parts = damageParts({ weapon: ex.dmg?.dice ?? null, weaponRolled: null, weaponFlat: ex.dmg?.weaponFlat ?? 0, strLabel: ex.strLabel, strValue: ex.dmg?.strValue ?? 0, lines: ex.lines, manual: 0, extraRolled: null, critical: crit, brutal: s.attack.brutal === true, caused: null, labels: partLabels() });
  const dmgNum = (x: string): number | null => { const m = /^dano\s+([+-]?\d+)\s*$/.exec(x.split("|")[0]!.trim()); return m ? Number(m[1]) : null; };
  const rows: RollWindowRow[] = [...parts.map(p => ({ id: "d_" + p.label, label: p.label, tag: t("DNDCONCEPT.RollUi.TypeBase"), value: p.value, text: p.text })), ...choices.map(ch => { const st = ch.itemId ? usesFor(actor).get(ch.itemId) : undefined; return { id: ch.key, label: `${ch.label}${st ? ` (${st.left ?? "?"}/${st.max ?? "?"})` : ""}`, tag: t("DNDCONCEPT.Combat.Parts.Conditional"), value: dmgNum(ch.text), text: dmgNum(ch.text) === null ? ch.text : "", toggle: true, on: false }; })];
  const w = await openRollWindow({ title: t("DNDCONCEPT.Combat.DamageTitle", { weapon: s.weaponName }), mode: false, okLabel: t("DNDCONCEPT.Combat.Parts.Roll"), note: t("DNDCONCEPT.Combat.Parts.AdjustHelp"), rows,
    intro: `<p>${esc(t("DNDCONCEPT.Combat.Parts.Target"))}: <strong>${esc(s.noTarget ? t("DNDCONCEPT.Combat.NoTargetName") : s.targetName)}</strong>${crit ? ` · <em>${esc(t("DNDCONCEPT.Combat.Critical"))}</em>` : ""}</p>` });
  const r = w ? { sel: w.on, adj: w.custom.reduce((n, m) => n + m.value, 0) } : null;
  if (!r) return null;
  const chosen = choices.filter(ch => r.sel.includes(ch.key)), left = new Map<string, number>();
  for (const ch of chosen) if (ch.itemId) { const st = usesFor(actor).get(ch.itemId); if (st && (st.left === null || st.left - (left.get(ch.itemId) ?? 0) < 1)) { notify("warn", t("DNDCONCEPT.ItemUse.UsesNone", { name: ch.label })); return null; } if (st) left.set(ch.itemId, (left.get(ch.itemId) ?? 0) + 1); }
  for (const id of new Set(chosen.flatMap(ch => ch.itemId ? [ch.itemId] : []))) await spendUse(actor, id);
  return { fx: chosen.map(ch => ch.text).join(" ; "), adj: r.adj };
}
export async function context(s: StrikeData, forceCrit = false) {
  const at = tokenOf(s.attacker), weapon = at.actor.items.get(s.weaponId); if (!weapon) throw new Error(t("DNDCONCEPT.Combat.NotAWeapon"));
  const gearInfo = (weapon.system as unknown as { gear?: { rangeText?: string } }).gear, ranged = !!(gearInfo?.rangeText ?? "").trim();
  const critNow = { crit: forceCrit || s.forcedCrit || s.confirmation?.confirmed === true, brutal: s.attack.brutal === true, ranged };   // crítico confirmado ou brutal: efeitos «em acerto crítico/brutal» entram sozinhos
  const critText = critNow.crit || critNow.brutal ? critFx((at.actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [], critNow) : [];
  const wsheet = (weapon.system as unknown as { weapon?: { count?: number; sides?: number; damageType?: string } }).weapon, doubled = (s.fx ?? "").split(" ; ").filter(x => /^dobrar(:\d+)?$/.test(x)).flatMap(x => wsheet?.count && wsheet.sides ? Array.from({ length: Number(x.split(":")[1] ?? 1) }, () => `dados ${wsheet.count}d${wsheet.sides} ${(wsheet.damageType ?? "concussivo").split("/")[0]}`) : []);   // «dobra-dados»: o dado base da arma conta de novo
  const extraDice = itemAuto(weapon as never)?.extraDice ?? 0;   // ADR-086: Impactante = +1 dado da arma por degrau (entra na contagem de dados da arma, não gasta espaço de regra)
  const baseRules = await weaponRulesWithArmed(at.actor, weaponRulesOf(weapon), "damage");
  const dmgFxTexts = (s.dmgFx ?? "").split(" ; ").filter(Boolean), adj = Math.max(-99, Math.min(99, Math.trunc(Number(s.dmgAdj) || 0))), adjText = adj !== 0 ? [`dano ${adj > 0 ? "+" : ""}${adj}`] : [];
  const dmgRules = mergeRules(baseRules, [...(s.fx ?? "").split(" ; ").filter(Boolean), ...critText, ...doubled, ...dmgFxTexts, ...adjText].flatMap(x => rulesFromText(x) ?? [])).rules;
  const rulesFor = (tags: readonly string[] | null) => { const built = buildAttacker(viewOf(at.actor), extraDice > 0 && weapon.system.weapon ? { ...weapon.system.weapon, count: weapon.system.weapon.count + extraDice } : weapon.system.weapon, weapon.name, s.action, { rules: dmgRules, targetTags: tags, gear: weapon.system.gear }); if (built.status === "invalid") throw new Error(built.message); return built.value; };
  const itemFxAll = (at.actor.system as unknown as { itemEffects?: readonly import("../engine/effects/item-effects.js").SourcedEffect[] }).itemEffects ?? [], srcs = weaponFx(itemFxAll, weapon.name).sources, dtype = String(wsheet?.damageType ?? "concussivo").split("/")[0]!.trim() || "concussivo";
  const explain = (tags: readonly string[] | null, b: { dmg?: { weaponFlat: number; strValue: number; strMode: string; dice: { count: number; sides: number } } }) => {
    const lineOf = (label: string, r: ItemRules | null | undefined): FxLine | null => { if (!r) return null; try { const ev = evaluateRules(r, tags, { selfTags: viewOf(at.actor).tags ?? [], action: s.action, weaponDamageType: dtype }); return { label, flat: ev.flat + ev.typedFlat.reduce((a, f) => a + f.value, 0), dice: ev.dice.filter(d => !d.critOnly || critNow.crit).map(d => ({ count: d.count, sides: d.sides })), critFlat: ev.critFlat, brutalFlat: ev.brutalFlat }; } catch { return null; } };
    const texts: [string, string][] = [...(s.fx ?? "").split(" ; ").filter(Boolean).map(x => [srcs[x] ?? x, x] as [string, string]), ...critText.map(x => [t("DNDCONCEPT.Combat.Parts.Crit"), x] as [string, string]), ...doubled.map(x => [t("DNDCONCEPT.Combat.Parts.Doubled"), x] as [string, string]), ...dmgFxTexts.map(x => [srcs[x] ?? x, x] as [string, string])];
    const lines = [lineOf(t("DNDCONCEPT.Combat.Parts.Rules"), baseRules), ...texts.map(([l, x]) => lineOf(l, rulesFromText(x)))].filter((x): x is FxLine => x !== null);
    return { dmg: b.dmg ?? null, lines, adj, strLabel: t(b.dmg?.strMode === "str15" ? "DNDCONCEPT.Combat.Parts.Str15" : "DNDCONCEPT.Combat.Parts.Str") };
  };
  if (s.noTarget || !s.target) { const b = rulesFor(null); return { at, tt: null, attacker: b.attacker, target: neutralTarget(), explain: explain(null, b) }; }
  const tt = tokenOf(s.target), ref = refOf(tt, s.target), tags = viewOf(tt.actor).tags ?? [], built = rulesFor(tags), attacker = built.attacker, bt = buildTarget(viewOf(tt.actor), { ignoreRd: fxTotal(at.actor, "ignoreRd"), ignoreArmor: fxTotal(at.actor, "ignoreArmor") > 0, ref, tokenId: tt.doc.id, mutable: true });
  if (bt.status === "invalid") throw new Error(bt.message);
  return { at, tt, attacker, target: bt.value, explain: explain(tags, built) };
}
async function confirmCrit(message: MessageLike, s: StrikeData): Promise<void> {
  if (!s.attack.needsConfirmation || s.confirmation || s.noTarget) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const c = await context(s), sink: RollLike[] = [], conf = await rollConfirmStage(c.attacker, c.target, s.attack.total - s.attack.natural, false, makeRollFn(rollerInto(sink), []), "confirm");
  s.confirmation = conf; await saveAttack(message, s);
  const trauma = conf.confirmed && c.tt ? await critical.imposeTrauma(s).catch(e => { console.error("dnd-concept trauma do crítico", e); return ""; }) : "";   // todo crítico confirmado soma um nível de Trauma
  await g().CONFIG.ChatMessage.documentClass.create({ content: renderConfirmCard({ strikeId: s.id, attackerName: s.attackerName, attackerImg: s.attackerImg, targetName: s.targetName, natural: conf.natural, total: conf.total, confirmed: conf.confirmed, critButton: conf.confirmed, trauma }, t),
    rolls: sink, speaker: speakerOf(c.at.actor), flags: { [NS]: { strike: { id: s.id, kind: "confirm" } } } });
}
/** Espada Curta da Sorte (Livro dos Itens Mágicos): 1×/dia, ação rápida, refaz um ataque que errou e fica com a nova jogada. */
const REROLL_SLUG = "espada-curta-da-sorte";
const rerollItemOf = (actor: unknown): { id: string; left: number } | null => {
  const it = (actor as { items?: { contents: { id: string; name: string }[] } }).items?.contents.find(i => slugOf(i.name) === REROLL_SLUG); if (!it) return null;
  const st = usesFor(actor).get(it.id); return st && st.left !== null && st.left >= 1 ? { id: it.id, left: st.left } : null;
};
async function rerollAttack(message: MessageLike): Promise<void> {
  const f = strikeFlagOf(message); if (!f || f.kind !== "attack" || !f.data) return;
  if (!isAuthorOrGM(message)) return notify("warn", t("DNDCONCEPT.Combat.NotOwner"));
  const s = structuredClone(f.data); if (s.state !== "attacked" || s.attack.hit || s.noTarget) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const c = await context(s), mine = rerollItemOf(c.at.actor); if (!mine) return notify("warn", t("DNDCONCEPT.Combat.RerollNone"));
  await spendUse(c.at.actor, mine.id);
  const sink: RollLike[] = [], bonus = s.attack.total - s.attack.natural, old = s.attack.total;
  const target = { ...c.target, advantage: s.attack.mode === "advantage", disadvantage: s.attack.mode === "disadvantage" };
  s.attack = await rollAttackStage(c.attacker, target, bonus, false, makeRollFn(rollerInto(sink), []), "reroll"); s.confirmation = null; await saveAttack(message, s);
  await g().CONFIG.ChatMessage.documentClass.create({ content: `<p><strong>${s.attackerName}</strong> — ${t("DNDCONCEPT.Combat.RerollDone", { old, natural: s.attack.natural, total: s.attack.total, result: t(s.attack.hit ? "DNDCONCEPT.Combat.Hit" : "DNDCONCEPT.Combat.Miss") })}</p>`, rolls: sink, speaker: speakerOf(c.at.actor) });
}
const strikeInput = (s: StrikeData, noTarget: boolean) => ({ attack: noTarget ? { ...s.attack, hit: true } : s.attack,
  confirmation: s.forcedCrit ? { status: "ok" as const, confirmed: true, natural: s.attack.natural, total: s.attack.total, mode: s.attack.mode } : s.confirmation, charge: s.charge, neutral: noTarget });
async function rollDamage(message: MessageLike, s: StrikeData, forceCrit: boolean): Promise<void> {
  if (forceCrit && !s.noTarget) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const c = await context(s, forceCrit);
  s.forcedCrit = forceCrit; s.state = "damaging"; await saveAttack(message, s);   // trava duplo clique antes de rolar
  const sink: RollLike[] = [], records: RollRecord[] = [];
  let r: DamageStageResult;
  const inner = rollerInto(sink), maxWeapon = (s.fx ?? "").includes("maximizar");   // «maximiza-dados»: só os dados da própria arma saem no máximo
  const halfUp = s.charge && (s.fx ?? "").includes("metade-cima");   // Arrancada Demolidora: na investida o dado da arma nunca sai abaixo da metade da face
  const dmgRoller: Roller = halfUp ? async a => { const v = await inner(a); return a.key.endsWith(":weapon") ? v.map(x => Math.max(x, Math.ceil(a.sides / 2))) : v; } : maxWeapon ? async a => a.key.endsWith(":weapon") ? Array.from({ length: a.count }, () => a.sides) : inner(a) : inner;
  try { r = await rollDamageStage(c.attacker, c.target, strikeInput(s, s.noTarget), makeRollFn(dmgRoller, records), "dmg"); }
  catch (e) { s.state = "attacked"; s.forcedCrit = false; await saveAttack(message, s).catch(() => undefined); throw e; }
  const flagBase = { id: s.id, kind: "damage" as const, attackMessageId: message.id };
  const sumRec = (f: (k: string) => boolean): number => records.filter(x => f(x.key)).reduce((a, x) => a + x.results.reduce((p, q) => p + q, 0), 0), ex = c.explain;
  const parts: readonly DamagePart[] = damageParts({ weapon: ex.dmg?.dice ?? null, weaponRolled: records.find(x => x.key.endsWith(":weapon"))?.results ?? null, weaponFlat: ex.dmg?.weaponFlat ?? 0, strLabel: ex.strLabel, strValue: ex.dmg?.strValue ?? 0, lines: ex.lines, manual: ex.adj,
    extraRolled: sumRec(k => k.includes(":extra") || k.includes("target-extra")) - sumRec(k => k.includes("attacker-penalty") || k.includes("cond-penalty")), critical: r.critical || s.forcedCrit, brutal: r.brutal, caused: r.damage.breakdown.reduce((a, x) => a + x.caused, 0), labels: partLabels() });
  const card = (extra: { applied: boolean; pending: boolean }) => renderDamageCard({ strikeId: s.id, attackerName: s.attackerName, attackerImg: s.attackerImg, weaponName: s.weaponName,
    targetName: s.noTarget ? t("DNDCONCEPT.Combat.NoTargetName") : s.targetName, total: r.damage.final, caused: r.damage.breakdown.reduce((a, x) => a + x.caused, 0), parts, critical: r.critical || s.forcedCrit, brutal: r.brutal, massiveSurvived: r.massiveSurvived, dead: !s.noTarget && r.state.dead, ...extra }, t);
  if (s.noTarget) {   // sem alvo: só rolagens, nada é aplicado
    s.state = "damaged"; await saveAttack(message, s);
    await g().CONFIG.ChatMessage.documentClass.create({ content: card({ applied: false, pending: false }).replace(t("DNDCONCEPT.Combat.Blocked"), t("DNDCONCEPT.Combat.NothingApplied")), rolls: sink, speaker: speakerOf(c.at.actor), flags: { [NS]: { strike: { ...flagBase, status: "unapplied" } } } });
    return;
  }
  if (!c.tt || !c.target.mutable || !canWrite(c.tt.actor)) {   // quem rolou não pode escrever no alvo: fica aguardando o Mestre
    s.state = "pending"; await saveAttack(message, s);
    const m = await g().CONFIG.ChatMessage.documentClass.create({ content: card({ applied: false, pending: true }).replace(t("DNDCONCEPT.Combat.Blocked"), ""), rolls: sink, speaker: speakerOf(c.at.actor), flags: { [NS]: { strike: { ...flagBase, status: "pending", rolls: records } } } });
    s.damageMessageId = m?.id ?? null; if (s.damageMessageId) await saveAttack(message, s);
    return notify("info", t("DNDCONCEPT.Combat.PendingNotice"));
  }
  const sp = s.target ? await planSplit(s.target, r, c.target, c.tt.actor as never, s.weaponName, c.at.actor.name) : null;   // ADR-070: dano dividido com o companheiro
  const outcome = await commitDamage(s, sp ? sp.r : r, c.target, c.tt.actor, c.at.actor); if (sp) await sp.after();
  s.state = outcome.status === "committed" ? "damaged" : "review"; s.damageOpId = outcome.opId; await saveAttack(message, s);
  await g().CONFIG.ChatMessage.documentClass.create({ content: card({ applied: true, pending: false }), rolls: sink, speaker: speakerOf(c.at.actor),
    flags: { [NS]: { strike: { ...flagBase, status: outcome.status === "committed" ? "applied" : "review", opId: outcome.opId, hp: outcome.hp, step: outcome.step } } } });
  if (outcome.status !== "committed") notify("warn", t("DNDCONCEPT.Combat.NeedsAttention", { status: t("DNDCONCEPT.Combat.Status." + outcome.status) }));
}
/** F6: grava a mudança de PV de uma magia pelo MESMO executor/ledger do dano de arma (idempotente por operationId). */
export async function commitHpOp(operationId: string, meta: { attacker: string; label: string; targetName: string }, bt: PipelineTarget, targetActor: RuntimeActor, after: HpState) {
  const op = operationId.slice(0, 128), changed = JSON.stringify(after) !== JSON.stringify(bt.hp), stepId = `hp.${bt.tokenId}`.slice(0, 128);
  const steps: CommitStep[] = changed && bt.mutable ? [{ operationId: op, stepId, before: bt.hp, after, subject: bt.ref, expectedRevision: bt.revision }] : [];
  const record: OperationRecord = { operationId: op, requesterId: g().game.user.id, kind: "attack", compensates: null, steps, fingerprint: JSON.stringify([op, steps]) };
  pendingMeta.set(op, { requesterUserId: g().game.user.id, createdAt: Date.now(), attacker: meta.attacker, weapon: meta.label, action: "damage", targets: [{ actorId: targetActor.id, name: meta.targetName }] });
  try { const receipt = await executor.commit(record, port()); return { status: receipt.status, opId: op, step: bt.ref.kind === "actor" ? { actorId: targetActor.id, stepId } : undefined as never }; }
  finally { pendingMeta.delete(op); }
}
async function commitDamage(s: StrikeData, r: DamageStageResult, bt: PipelineTarget, targetActor: RuntimeActor, attackerActor: RuntimeActor) {
  const operationId = `dmg.${s.id}`.slice(0, 128), changed = JSON.stringify(r.state) !== JSON.stringify(bt.hp), stepId = `hp.${bt.tokenId}`.slice(0, 128);
  const steps: CommitStep[] = changed && bt.mutable ? [{ operationId, stepId, before: bt.hp, after: r.state, subject: bt.ref, expectedRevision: bt.revision }] : [];
  const record: OperationRecord = { operationId, requesterId: g().game.user.id, kind: "attack", compensates: null, steps, fingerprint: JSON.stringify([s.id, steps]) };
  pendingMeta.set(operationId, { requesterUserId: g().game.user.id, createdAt: Date.now(), attacker: attackerActor.name, weapon: s.weaponName, action: "damage", targets: [{ actorId: targetActor.id, name: s.targetName }] });
  try { const receipt = await executor.commit(record, port());
    if (receipt.status === "committed") void settleAbsorption(targetActor, r.damage.absorbedPools).catch(e => console.error("dnd-concept absorção", e));
    if (receipt.status === "committed" && r.damage.final >= 18) void import("./spell-runtime.js").then(m => m.impactPush(targetActor, s.weaponName, r.damage.final)).catch(e => console.error("dnd-concept empurrão", e));
    if (receipt.status === "committed" && r.damage.final > 0) void announceReactions(targetActor, ["dano", ...(r.critical ? ["critico"] : []), ...(r.brutal ? ["brutal"] : []), ...(r.massiveSurvived ? ["maciço"] : []), ...(r.state.dead ? ["morte"] : []), ...(["30", "10"] as const).filter(pc => bt.hp.current > Math.floor(bt.maxHp * Number(pc) / 100) && r.state.current <= Math.floor(bt.maxHp * Number(pc) / 100) && !r.state.dead).map(pc => "pv-" + pc)], `${r.damage.final} de dano`).catch(() => undefined);
    return { status: receipt.status, opId: operationId, step: bt.ref.kind === "actor" ? { actorId: targetActor.id, stepId } : undefined as never, hp: { lifeState: r.damage.lifeState, final: r.damage.final } as HpReport };
  } finally { pendingMeta.delete(operationId); }
}
/** Mestre aplica um dano que o jogador rolou: reaproveita as rolagens guardadas sobre o estado ATUAL do alvo. */
async function applyPending(damageMsg: MessageLike, f: StrikeFlag): Promise<void> {
  const seal = checkDamageSeal(damageMsg as never);   // S-01: o jogador é autor da mensagem e pode editá-la; o Mestre confere contra a cópia fiel
  if (seal === "altered") return notify("error", t("DNDCONCEPT.Combat.SealAltered"));
  if (seal === "already-applied") return notify("warn", t("DNDCONCEPT.Combat.SealApplied"));
  if (seal === "unsealed") notify("warn", t("DNDCONCEPT.Combat.SealMissing"));
  if (f.kind !== "damage" || f.status !== "pending" || !f.rolls || !f.attackMessageId) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const attackMsg = g().game.messages.get(f.attackMessageId), s0 = attackMsg && strikeFlagOf(attackMsg)?.data;
  if (!attackMsg || !s0 || s0.state !== "pending") return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const s = structuredClone(s0), c = await context(s); if (!c.tt) return;
  s.state = "damaging"; await saveAttack(attackMsg, s);
  let r: DamageStageResult;
  try { r = await rollDamageStage(c.attacker, c.target, strikeInput(s, false), makeRollFn(replayRoller(f.rolls), []), "dmg"); }
  catch (e) { s.state = "pending"; await saveAttack(attackMsg, s).catch(() => undefined); throw e; }
  const sp = s.target ? await planSplit(s.target, r, c.target, c.tt.actor as never, s.weaponName, c.at.actor.name) : null;
  const outcome = await commitDamage(s, sp ? sp.r : r, c.target, c.tt.actor, c.at.actor); if (sp) await sp.after();
  s.state = outcome.status === "committed" ? "damaged" : "review"; s.damageOpId = outcome.opId; await saveAttack(attackMsg, s);
  if (outcome.status === "committed" && s.target) await poisonOnHit(c.at.actor as never, s.weaponId, c.tt.actor as never).catch(e => console.error("dnd-concept veneno na arma", e));
  const content = renderDamageCard({ strikeId: s.id, attackerName: s.attackerName, attackerImg: s.attackerImg, weaponName: s.weaponName, targetName: s.targetName, total: r.damage.final,
    critical: r.critical, brutal: r.brutal, massiveSurvived: r.massiveSurvived, dead: r.state.dead, applied: true }, t);
  await damageMsg.update!({ content, [`flags.${NS}.strike`]: { ...f, status: outcome.status === "committed" ? "applied" : "review", opId: outcome.opId, hp: outcome.hp, step: outcome.step } });
  if (outcome.status === "committed") await sealApplied(damageMsg.id);
  if (outcome.status !== "committed") notify("warn", t("DNDCONCEPT.Combat.NeedsAttention", { status: t("DNDCONCEPT.Combat.Status." + outcome.status) }));
}

// ───── Renderização no chat: botões só para quem pode; dados ocultos só para o Mestre ─────
function decorate(message: MessageLike, html: HTMLElement): void {
  const f = strikeFlagOf(message); if (!f) return;
  const isGM = g().game.user.isGM, mine = isAuthorOrGM(message);
  html.querySelectorAll<HTMLButtonElement>("button[data-combat-action]").forEach(btn => {
    const act = btn.dataset.combatAction as Action;
    if (act === "apply" || act === "apply-critfx" || act === "apply-benefit" ? !isGM : !mine) return void btn.remove();
    btn.addEventListener("click", ev => { ev.preventDefault(); btn.disabled = true; void enqueue(() => handleAction(message, act)).catch(e => { btn.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); });
  });
  if (f.kind === "attack" && f.data && mine && !f.data.attack.hit && !f.data.noTarget && f.data.state === "attacked") {   // Espada Curta da Sorte
    const who = (() => { try { return tokenOf(f.data.attacker).actor; } catch { return null; } })();
    if (who && rerollItemOf(who)) { const b = (html.ownerDocument ?? document).createElement("button"); b.type = "button"; b.textContent = t("DNDCONCEPT.Combat.RerollBtn"); b.addEventListener("click", () => { b.disabled = true; void enqueue(() => rerollAttack(message)).catch(e => { b.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); }); (html.querySelector(".message-content") ?? html).append(b); }
  }
  if (!isGM) return;
  const put = (sel: string, text: string) => { const el = html.querySelector<HTMLElement>(sel); if (el) el.textContent = text; };
  if (f.kind === "attack" && f.data) {
    const s = f.data;
    if (s.defense !== null) put("[data-gm-defense]", t("DNDCONCEPT.Combat.GmDefense", { ac: s.defense }));
    if (!s.noTarget && s.attack.hit && s.attack.threat && !s.attack.needsConfirmation) put("[data-gm-note]", "· " + t("DNDCONCEPT.Combat.GmCritImmune"));
  }
  if (f.kind === "damage" && f.hp) {
    put("[data-gm-hp]", `${t("DNDCONCEPT.Combat.HpChange")} · ${t("DNDCONCEPT.Combat.Life." + f.hp.lifeState)}`);
    if (f.status === "applied" && f.opId && f.hp.final > 0) { const u = undoIconFor(html.ownerDocument ?? document, f.opId); if (u) html.querySelector("[data-gm-hp]")?.append(" ", u); }
  }
}

// ───── Desfazer / retomar (Mestre) ─────
type UndoSubject = { kind: "actor"; actorId: string } | { kind: "synthetic"; actorId: string; sceneId: string; tokenId: string };
const subjectActor = (sub: UndoSubject): RuntimeActor | undefined => sub.kind === "actor" ? g().game.actors.get(sub.actorId) as RuntimeActor | undefined : (() => { try { return tokenOf({ sceneId: sub.sceneId, tokenId: sub.tokenId } as TokenPointer).actor; } catch { return undefined; } })();
async function undoSteps(operationId: string, steps: readonly { subject: UndoSubject; stepId: string }[], meta: OpMeta): Promise<void> {
  let index = 0;
  for (const step of steps) {
    const actor = subjectActor(step.subject); if (!actor) continue;
    const entry = ledgerOf(actor as never).find(e => e.operationId === operationId && e.stepId === step.stepId);
    if (!entry || entry.status === "compensated") continue;
    const base = { original: operationId, stepId: step.stepId, subject: step.subject, requesterId: g().game.user.id };
    const newId = `undo.${index++}.${operationId}`.slice(0, 128);
    let plan = await executor.planUndo({ ...base, newOperationId: newId, mode: "exact" }, port());
    if (plan.status === "conflict" && plan.code === "state-changed") {
      const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: t("DNDCONCEPT.Combat.UndoConflictTitle") }, modal: true, rejectClose: false, content: `<p>${esc(t("DNDCONCEPT.Combat.UndoConflictBody"))}</p>` });
      if (ok) plan = await executor.planUndo({ ...base, newOperationId: newId, mode: "delta" }, port());
    }
    if (plan.status !== "ok") { notify("warn", t("DNDCONCEPT.Combat.UndoRefused", { code: plan.code })); continue; }
    pendingMeta.set(newId, { ...meta, createdAt: Date.now(), action: "undo" });
    const receipt = await executor.commit(plan.record, port());
    pendingMeta.delete(newId);
    notify(receipt.status === "committed" ? "info" : "warn", t("DNDCONCEPT.Combat.UndoResult", { status: t("DNDCONCEPT.Combat.Status." + receipt.status) }));
  }
}
export async function undoDamage(operationId: string, step: { actorId: string; stepId: string }): Promise<void> {
  if (!g().game.user.isGM) return notify("warn", t("DNDCONCEPT.Combat.GmOnly"));
  await undoSteps(operationId, [{ subject: { kind: "actor", actorId: step.actorId }, stepId: step.stepId }], { requesterUserId: g().game.user.id, createdAt: Date.now(), attacker: "", weapon: "", action: "undo", targets: [{ actorId: step.actorId, name: g().game.actors.get(step.actorId)?.name ?? "" }] });
}
export async function undoOperation(operationId: string): Promise<void> {
  if (!g().game.user.isGM) return notify("warn", t("DNDCONCEPT.Combat.GmOnly"));
  const stored = opsOf()[operationId]; if (!stored) return notify("error", t("DNDCONCEPT.Combat.OpMissing"));
  await undoSteps(operationId, stored.record.steps.map(x => ({ subject: x.subject as UndoSubject, stepId: x.stepId })), stored);
}
/** «ready» = dá para reverter; «done» = já revertido; «none» = nada a reverter (sem registro, sem mudança de PV ou não é o Mestre). */
export function undoStateOf(operationId: string): "none" | "ready" | "done" {
  if (!g().game.user.isGM) return "none";
  const o = opsOf()[operationId]; if (!o || o.record.kind !== "attack" || o.status !== "committed" || !o.record.steps.length) return "none";
  const states = o.record.steps.map(st => { const a = subjectActor(st.subject as UndoSubject); const e = a ? ledgerOf(a as never).find(x => x.operationId === operationId && x.stepId === st.stepId) : undefined; return e?.status === "compensated"; });
  return states.every(Boolean) ? "done" : "ready";
}
/** Ícone «reverter dano» (só Mestre). Devolve o botão ou null. */
export function undoIconFor(doc: Document, operationId: string, onDone?: () => void): HTMLButtonElement | null {
  const st = undoStateOf(operationId); if (st === "none") return null;
  const b = doc.createElement("button"); b.type = "button"; b.className = "concept-undo-icon"; b.innerHTML = '<i class="fa-solid fa-rotate-left" aria-hidden="true"></i>';
  const label = t("DNDCONCEPT.Combat.UndoDamage"); b.title = label; b.setAttribute("aria-label", label);
  if (st === "done") { b.disabled = true; b.classList.add("is-done"); b.title = t("DNDCONCEPT.Combat.UndoneDamage"); return b; }
  b.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); b.disabled = true; void enqueue(() => undoOperation(operationId)).then(() => { if (undoStateOf(operationId) === "done") { b.classList.add("is-done"); b.title = t("DNDCONCEPT.Combat.UndoneDamage"); onDone?.(); } else b.disabled = false; }).catch(e => { b.disabled = false; notify("error", String((e as Error)?.message ?? e)); }); });
  return b;
}
export async function resumeOperation(operationId: string): Promise<void> {
  if (!g().game.user.isGM) return notify("warn", t("DNDCONCEPT.Combat.GmOnly"));
  const stored = opsOf()[operationId]; if (!stored) return notify("error", t("DNDCONCEPT.Combat.OpMissing"));
  const receipt = await executor.commit(stored.record, port(), { resume: true });
  notify(receipt.status === "committed" ? "info" : "warn", t("DNDCONCEPT.Combat.Status." + receipt.status) + " · " + receipt.code);
}
/** Mantido por compatibilidade com o painel: não há mais fila de intenções (ADR-041). */
export async function processPendingMessage(_messageId: string): Promise<void> { notify("info", t("DNDCONCEPT.Combat.NoQueue")); }
export function panelRows(): { pending: { id: string; text: string }[]; ops: { id: string; status: ReceiptStatus; text: string; canResume: boolean; canUndo: boolean }[] } {
  const pending = g().game.messages.contents.flatMap(m => { const f = strikeFlagOf(m); return f?.kind === "damage" && f.status === "pending" ? [{ id: m.id, text: f.id }] : []; });
  return { pending, ops: Object.entries(opsOf()).sort((a, b) => b[1].createdAt - a[1].createdAt).map(([id, o]) => ({ id, status: o.status, canResume: o.status === "partial" || o.status === "needsReview" || o.status === "committing",
    canUndo: o.record.kind === "attack" && o.status === "committed" && o.record.steps.length > 0, text: `${o.attacker} · ${o.weapon} · ${o.action} · ${o.targets.map(x => x.name).join(", ")}` })) };
}

/** Ponto de entrada serializado dos botões (também usado pelos testes). */
export const strikeAction = (message: MessageLike, action: Action): Promise<void> => enqueue(() => handleAction(message, action));
