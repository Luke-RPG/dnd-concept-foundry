/**
 * F5 — Adaptador do Foundry para progressão (ADR-045): subir de nível, perícias do livro, Forçar, descanso e assistente de criação.
 * A matemática e as regras estão em `engine/progression/*` (puras). Aqui só há diálogo, Documents e chat. Sem IA, sem script de conteúdo.
 */
import { ABILITIES, type ActorData } from "../data/contracts.js";
import { levelUpPlan, rowAt, type ClassData } from "../engine/progression/class-table.js";
import { SKILL_CATALOG, ineptPenaltyFor, addForceFailure, emptyForce, forcePenaltyForSave, forcePenaltyForSkill, skillGroupOf, FORCE_SAVE, FORCE_STATUS, type ForceState, type SkillGroup } from "../engine/progression/skills.js";
import { makeCheck, type CheckPart } from "../engine/checks.js";
import { normalizeTag } from "../engine/combat/item-rules.js";

const NS = "dnd-concept", FLAG = "force";
type Flaggable = { getFlag(scope: string, key: string): unknown; setFlag(scope: string, key: string, value: unknown): Promise<unknown>; unsetFlag(scope: string, key: string): Promise<unknown> };
type ActorLike = ConceptActorDocument & Flaggable & { id: string; name: string; update(data: Record<string, unknown>): Promise<unknown> };
const t = (key: string, data?: Record<string, unknown>) => data ? game.i18n.format("DNDCONCEPT.Progress." + key, data) : game.i18n.localize("DNDCONCEPT.Progress." + key);
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const notify = (kind: "info" | "warn" | "error", message: string) => (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(message);
const G = () => globalThis as unknown as { CONFIG: { ChatMessage: { documentClass: { create(d: Record<string, unknown>): Promise<unknown> } } }; foundry: typeof foundry };
const signed = (n: number) => (n >= 0 ? "+" : "−") + Math.abs(n);

export const forceStateOf = (actor: unknown): ForceState => {
  const raw = (typeof (actor as Flaggable).getFlag === "function" ? (actor as Flaggable).getFlag(NS, FLAG) : undefined) as Partial<Record<SkillGroup, unknown>> | undefined;
  const n = (v: unknown) => (typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : 0);
  return { physical: n(raw?.physical), mental: n(raw?.mental), social: n(raw?.social) };
};
const classItem = (actor: ActorLike) => (actor.items.contents as unknown as { name: string; system: { category: string; classData: ClassData } }[]).find(i => i.system.category === "class");
const say = (actor: ActorLike, content: string) => G().CONFIG.ChatMessage.documentClass.create({ content, speaker: G().foundry.documents.ChatMessage.getSpeaker({ actor }) });
const requireOwner = (actor: ActorLike) => { if (!actor.isOwner) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorPermission")); };

/** Pontos de perícia/forçar para as rolagens comuns: penalidade de Forçar (−2 por falha acumulada no grupo; R95 p.36). */
export function forceAdjust(actor: unknown, kind: "skill" | "save", key: string): CheckPart[] {
  const state = forceStateOf(actor);
  const v = kind === "skill" ? forcePenaltyForSkill(state, skillGroupOf(key)) : forcePenaltyForSave(state, key as "fortitude" | "reflex" | "will");
  return v === 0 ? [] : [{ labelKey: "DNDCONCEPT.Progress.ForcePenalty", value: v }];
}

/** Inepto: penalidade do grupo para perícia sem graduação (valor digitado na ficha). */
export function ineptAdjust(actor: unknown, skillId: string): CheckPart[] {
  const sys = (actor as ConceptActorDocument).system, row = (sys.skills ?? []).find(s => s.id === skillId);
  const v = row ? ineptPenaltyFor(sys.inept, skillGroupOf(row.name), row.ranks) : 0;
  return v === 0 ? [] : [{ labelKey: "DNDCONCEPT.Progress.IneptPenalty", value: v }];
}
/** Zera os marcadores de descanso. Em token NÃO vinculado, apagar a chave (`-=`) não esconde o valor do ator-base; por isso grava zeros/lista vazia (Lucas, descanso longo do "ts"). */
export async function resetRestFlags(actor: ActorLike): Promise<void> {
  const flags = (actor as unknown as { flags?: Record<string, Record<string, unknown> | undefined> }).flags?.[NS] ?? {};
  const upd: Record<string, unknown> = {};
  for (const k of [FLAG, "spellUsed"]) { const v = flags[k]; if (v && typeof v === "object" && !Array.isArray(v)) upd[`flags.${NS}.${k}`] = Object.fromEntries(Object.keys(v).map(x => [x, 0])); }
  const p = flags.preparedUsed; if (Array.isArray(p) && p.length) upd[`flags.${NS}.preparedUsed`] = [];
  if (Object.keys(upd).length) await (actor as unknown as { update(d: object): Promise<unknown> }).update(upd);
}
export async function restFully(actor: ActorLike): Promise<void> {
  requireOwner(actor); await resetRestFlags(actor); notify("info", t("Rested"));
}

export async function seedBookSkills(actor: ActorLike): Promise<void> {
  requireOwner(actor);
  const have = new Set(actor.system.skills.map(s => normalizeTag(s.name)));
  const rows = SKILL_CATALOG.filter(s => !have.has(normalizeTag(s.name))).map(s => ({ id: G().foundry.utils.randomID(), name: s.name, ability: s.ability, ranks: 0, base: 0, notes: s.note ?? "", trained: false }));
  if (!rows.length) return notify("info", t("SkillsAlready"));
  await actor.update({ "system.skills": [...actor.system.skills, ...rows] }); notify("info", t("SkillsAdded", { n: rows.length }));
}

/** Subir de nível: mostra o que muda (tabela da classe + tabela geral), pede o dado de vida e grava nível + concessão de PV de uma vez. */
export async function levelUp(actor: ActorLike): Promise<void> {
  requireOwner(actor);
  const cls = classItem(actor), level = actor.system.identity.level;
  if (!cls) return notify("warn", t("NoClass"));
  if (level === null || !Number.isSafeInteger(level)) return notify("warn", t("NoLevel"));
  const plan = levelUpPlan(cls.system.classData, level);
  if (!plan) return notify("warn", t("MaxLevel"));
  const last = [...actor.system.hpGrants].reverse().find(g => g.origin === "level" && g.faces !== null), faces0 = last?.faces ?? "";
  const g = plan.grant, lines = [
    `<li>BBA ${signed(plan.delta.bba)} · Fort. ${signed(plan.delta.fortitude)} · Ref. ${signed(plan.delta.reflex)} · Von. ${signed(plan.delta.will)}</li>`,
    plan.features ? `<li>${esc(t("FeaturesNew"))}: ${esc(plan.features)}</li>` : "",
    g.talent ? `<li>${esc(t("GrantTalent"))}</li>` : "", g.racialTalent ? `<li>${esc(t("GrantRacialTalent"))}</li>` : "", g.classTalent ? `<li>${esc(t("GrantClassTalent"))}</li>` : "",
    g.attributeOrTalent ? `<li>${esc(t("GrantAttribute"))}</li>` : "", g.training ? `<li>${esc(t("GrantTraining"))}</li>` : "", g.extraAttack ? `<li>${esc(t("GrantExtraAttack", { n: g.extraAttack }))}</li>` : ""].join("");
  const values = await G().foundry.applications.api.DialogV2.input({ window: { title: t("LevelUpTitle", { from: level, to: plan.to }) }, modal: true, rejectClose: false, ok: { label: t("LevelUpConfirm") },
    content: `<p>${esc(t("LevelUpIntro", { cls: cls.name, to: plan.to }))}</p><ul>${lines}</ul><label>${esc(t("HitDieFaces"))}<input name="faces" type="number" step="1" min="2" max="100" value="${esc(String(faces0))}" required></label>
      <label>${esc(t("HitDieResult"))}<input name="result" type="number" step="1" min="1" max="100" placeholder="${esc(t("HitDieAuto"))}"></label><p class="concept-note">${esc(t("HitDieHelp"))}</p>` });
  if (!values) return;
  const faces = Number(values.faces), manual = String(values.result ?? "").trim() === "" ? null : Number(values.result);
  if (!Number.isSafeInteger(faces) || faces < 2 || faces > 100) throw new Error(t("BadFaces"));
  if (manual !== null && (!Number.isSafeInteger(manual) || manual < 1 || manual > faces)) throw new Error(t("BadResult", { faces }));
  if (actor.system.identity.level !== level) throw new Error(t("LevelChanged"));   // outra pessoa mudou o nível enquanto o diálogo estava aberto
  let result = manual;
  if (result === null) { const roll = new foundry.dice.Roll(`1d${faces}`, {}); await roll.evaluate({ allowInteractive: false }); result = roll.total ?? null; }
  if (result === null) throw new Error(t("BadResult", { faces }));
  const grant = { id: G().foundry.utils.randomID(), source: t("GrantSource", { cls: cls.name, to: plan.to }), origin: "level", level: plan.to, count: 1, faces, results: [result], policy: "subsequent" };
  if (actor.system.identity.level !== level) throw new Error(t("LevelChanged"));
  await actor.update({ "system.identity.level": plan.to, "system.hpGrants": [...actor.system.hpGrants, grant] });
  await say(actor, `<div class="dnd-concept"><h3>${esc(t("LevelUpTitle", { from: level, to: plan.to }))}</h3><ul>${lines}<li>${esc(t("HitDieRolled", { faces, result }))}</li></ul></div>`);
}

/** Forçar (R95 p.36): rerrola a perícia com +1d6; falhou de novo → status do grupo (−2 por falha, acumulativo, até o descanso completo). */
export async function forceSkill(actor: ActorLike, skillId: string): Promise<void> {
  requireOwner(actor);
  const data = actor.system.toObject() as ActorData, skill = data.skills.find(s => s.id === skillId);
  if (!skill) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorSkillMissing"));
  let group = skillGroupOf(skill.name);
  if (!group) {
    const pick = await G().foundry.applications.api.DialogV2.wait({ window: { title: t("ForceGroupTitle") }, modal: true, rejectClose: false, content: `<p>${esc(t("ForceGroupIntro", { skill: skill.name }))}</p>`,
      buttons: [{ action: "physical", label: t("Group.physical") }, { action: "mental", label: t("Group.mental") }, { action: "social", label: t("Group.social") }, { action: "cancel", label: game.i18n.localize("DNDCONCEPT.Content.Cancel") }] });
    if (pick !== "physical" && pick !== "mental" && pick !== "social") return; group = pick;
  }
  const state = forceStateOf(actor), adjust: CheckPart[] = [...(forcePenaltyForSkill(state, group) === 0 ? [] : [{ labelKey: "DNDCONCEPT.Progress.ForcePenalty", value: forcePenaltyForSkill(state, group) }]), ...ineptAdjust(actor, skillId)];
  const values = await G().foundry.applications.api.DialogV2.input({ window: { title: t("ForceTitle", { skill: skill.name }) }, modal: true, rejectClose: false, ok: { label: t("ForceRoll") },
    content: `<p>${esc(t("ForceIntro"))}</p><label>${esc(t("ForceDc"))}<input name="dc" type="number" step="1" required></label><label>${esc(game.i18n.localize("DNDCONCEPT.Situational"))}<input name="situational" type="number" step="1" value="0"></label>` });
  if (!values) return;
  const dc = Number(values.dc), situational = Number(values.situational ?? 0);
  if (!Number.isSafeInteger(dc) || !Number.isSafeInteger(situational)) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorInteger"));
  const spec = makeCheck(data, { kind: "skill", skillId }, { mode: "normal", dc, situational }, actor.system.derived);
  const penalty = adjust.reduce((n, p) => n + p.value, 0), base = spec.base + penalty;
  const roll = new foundry.dice.Roll("1d20 + 1d6 + @base + @situational", { base, situational });
  await roll.evaluate({ allowInteractive: true });
  const d20 = roll.dice[0]!.results[0]!.result, d6 = roll.dice[1]!.results[0]!.result, total = roll.total ?? 0;
  if (total !== d20 + d6 + base + situational) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorRollMismatch"));
  const ok = total >= dc;
  let status = "";
  if (!ok) { await actor.setFlag(NS, FLAG, addForceFailure(state, group)); const n = (forceStateOf(actor)[group]); status = t("ForceFailed", { status: t("Status." + FORCE_STATUS[group]), n, penalty: n * 2, save: game.i18n.localize("DNDCONCEPT.Stat." + FORCE_SAVE[group]), group: t("Group." + group) }); }
  const diceHTML = await roll.render();
  await roll.toMessage({ speaker: G().foundry.documents.ChatMessage.getSpeaker({ actor }), content: `<div class="dnd-concept concept-chat"><h3>${esc(t("ForceCard", { skill: skill.name }))}</h3>${diceHTML}<p><strong>${esc(t(ok ? "ForceOk" : "ForceFail"))}</strong></p>${status ? `<p class="concept-warning">${esc(status)}</p>` : ""}</div>` }, { messageMode: "public" });
}

/** Assistente de criação (F5-03): cria o personagem com classe e raça/subtipo escolhidas entre os itens do mundo. */
export async function createCharacterWizard(): Promise<void> {
  const items = (game as unknown as { items: { contents: { id: string; name: string; system: { category: string } }[] } }).items.contents;
  const classes = items.filter(i => i.system.category === "class"), races = items.filter(i => i.system.category === "race");
  if (!classes.length) return notify("warn", t("WizardNoClass"));
  const opts = (list: { id: string; name: string }[], none = false) => (none ? `<option value="">${esc(t("WizardNoRace"))}</option>` : "") + list.map(i => `<option value="${esc(i.id)}">${esc(i.name)}</option>`).join("");
  const abilityInputs = ABILITIES.map(id => `<label>${esc(game.i18n.localize("DNDCONCEPT.Ability." + id))}<input name="a_${id}" type="number" step="1" required></label>`).join("");
  const values = await G().foundry.applications.api.DialogV2.input({ window: { title: t("WizardTitle") }, modal: true, rejectClose: false, ok: { label: t("WizardCreate") }, position: { width: 460 },
    content: `<p>${esc(t("WizardIntro"))}</p><label>${esc(game.i18n.localize("DNDCONCEPT.Name"))}<input name="name" type="text" required maxlength="100"></label>
      <label>${esc(t("WizardClass"))}<select name="cls">${opts(classes)}</select></label><label>${esc(t("WizardRace"))}<select name="race">${opts(races, true)}</select></label>
      <fieldset><legend>${esc(t("WizardAbilities"))}</legend>${abilityInputs}</fieldset>
      <label>${esc(t("HitDieFaces"))}<input name="faces" type="number" step="1" min="2" max="100" required></label><p class="concept-note">${esc(t("WizardHelp"))}</p>` });
  if (!values) return;
  const name = String(values.name ?? "").trim(); if (!name) throw new Error(t("WizardNeedName"));
  const faces = Number(values.faces); if (!Number.isSafeInteger(faces) || faces < 2 || faces > 100) throw new Error(t("BadFaces"));
  const abilities = Object.fromEntries(ABILITIES.map(id => { const v = Number(values["a_" + id]); if (!Number.isSafeInteger(v) || v < 1 || v > 99) throw new Error(t("WizardBadAbility")); return [id, { base: v }]; }));
  const cls = classes.find(i => i.id === values.cls), race = races.find(i => i.id === values.race) ?? null; if (!cls) throw new Error(t("WizardNoClass"));
  const ActorCls = (globalThis as unknown as { Actor: { create(d: Record<string, unknown>): Promise<ActorLike | undefined> } }).Actor;
  const skills = SKILL_CATALOG.map(s => ({ id: G().foundry.utils.randomID(), name: s.name, ability: s.ability, ranks: 0, base: 0, notes: s.note ?? "", trained: false }));
  const actor = await ActorCls.create({ name, type: "character", system: { identity: { className: cls.name, race: race?.name ?? "", level: 1, size: "medium" }, abilities, skills, bbaMode: "base", hpMode: "grants",
    hpGrants: [{ id: G().foundry.utils.randomID(), source: t("GrantSource", { cls: cls.name, to: 1 }), origin: "level", level: 1, count: 1, faces, results: [], policy: "first" }] } });
  if (!actor) throw new Error(t("WizardFailed"));
  const embed = [cls, ...(race ? [race] : [])].map(i => { const o = (i as unknown as { toObject(): Record<string, unknown> }).toObject(); delete o._id; return o; });
  await (actor as unknown as { createEmbeddedDocuments(t: string, d: object[]): Promise<unknown> }).createEmbeddedDocuments("Item", embed);
  notify("info", t("WizardDone", { name })); void (actor as unknown as { sheet: { render(f: boolean): unknown } }).sheet.render(true);
}
export function activateWizardButton(): void {
  Hooks.on("renderActorDirectory", (_app: unknown, html: unknown) => {
    const bar = (html as HTMLElement).querySelector<HTMLElement>(".header-actions");
    if (!bar || bar.querySelector("[data-concept-wizard]") || !(game.user as unknown as { can(p: string): boolean }).can("ACTOR_CREATE")) return;
    const b = document.createElement("button"); b.type = "button"; b.dataset.conceptWizard = "1"; b.textContent = t("WizardButton");
    b.addEventListener("click", ev => { ev.preventDefault(); void createCharacterWizard().catch(e => notify("error", e instanceof Error ? e.message : String(e))); }); bar.append(b);
  });
}
void rowAt; void emptyForce;

/**
 * Progressão automática (pedido de Lucas, 18/12/2026): (1) ficha nova já nasce com as perícias do livro (graduação 0);
 * (2) ao AUMENTAR o nível (por quem editou), cada nível novo ganha sua concessão de Dado de Vida — o dado é o último usado
 * (rolado na hora); sem dado anterior, avisa e não inventa. BBA/resistências/habilidades já derivam do nível pela classe.
 * (3) O botão Forçar vive no cartão de chat da perícia (só para quem é dono do personagem).
 */
export function activateAutoProgress(): void {
  Hooks.on("preCreateActor", (...args: unknown[]) => {
    const [actor, data] = args as [{ type: string; updateSource(d: Record<string, unknown>): void }, { system?: { skills?: unknown[] } }];
    if (!["character", "creature"].includes(actor.type) || (Array.isArray(data.system?.skills) && data.system.skills.length)) return;
    actor.updateSource({ "system.skills": SKILL_CATALOG.map(s => ({ id: G().foundry.utils.randomID(), name: s.name, ability: s.ability, ranks: 0, base: 0, notes: s.note ?? "", trained: false })) });
  });
  // Dado de vida ao subir de nível: botão "Rolar dado de vida" (foundry/hit-die.ts, ADR-065); a rolagem automática antiga foi removida.
  Hooks.on("renderChatMessageHTML", (...args: unknown[]) => {
    const [message, html] = args as [{ flags?: Record<string, { check?: { actorId: string; skillId: string } } | undefined> }, HTMLElement];
    const info = message.flags?.[NS]?.check; if (!info) return;
    const button = html.querySelector<HTMLButtonElement>("[data-chat-force]"); if (!button) return;
    const actor = (game as unknown as { actors: { get(id: string): ActorLike | undefined } }).actors.get(info.actorId);
    if (!actor || !(actor as unknown as { isOwner: boolean }).isOwner) { button.remove(); return; }
    button.addEventListener("click", ev => { ev.preventDefault(); void forceSkill(actor, info.skillId).catch(e => notify("error", e instanceof Error ? e.message : String(e))); });
  });
}
