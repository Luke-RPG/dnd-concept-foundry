/**
 * Aba lateral «Ferramentas do Mestre» (pedido de Lucas, 21/12/2026, ADR-080): só o Mestre vê. Hoje reúne o relógio do mundo (atalhos de tempo e o calendário, que só existe aqui),
 * o resumo da cena (PV, estamina, CA e condições de cada token), o descanso longo do grupo, a sincronização da visão dos tokens e o painel de combate.
 * Novas ferramentas entram aqui, uma seção por vez.
 */
import { ADVANCE_PRESETS } from "../engine/calendar/calendar.js";
import { advanceClock } from "../foundry/calendar.js";
import { groupByFolder, type FolderNode } from "../engine/scene/folder-groups.js";
import { CLOCK_ACTIONS, clockRunHtml, refreshLive } from "./clock-ui.js";
import { openCalendar } from "./calendar-app.js";
import { openPartySheet } from "./party-sheet.js";
import { rollSkillOf } from "../foundry/spell-runtime.js";
import { openCombatPanel } from "./combat-panel.js";
import { activeConditionNames } from "../foundry/conditions.js";
import { longRest } from "../foundry/hit-die.js";
import { syncAllVision } from "../foundry/vision.js";
import { isExploring, setExploring } from "../foundry/needs.js";

const esc = (s: string): string => foundry.utils.escapeHTML(s);
const L = (k: string): string => game.i18n.localize("DNDCONCEPT.Tools." + k);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };
type FolderLike = { id: string; name: string; sort?: number; folder?: FolderLike | null };
type ActorLike = { id: string; folder?: FolderLike | null; name: string; type: string; hasPlayerOwner?: boolean; isOwner: boolean; sheet?: { render(o: object): unknown }; system: { hp?: { current: number | null }; stamina?: { current: number | null }; derived?: { hpMax?: { value: number | null }; staminaMax?: { value: number | null }; ac?: { value: number | null } } } };
type TokenLike = { id: string; name: string; hidden?: boolean; actor?: ActorLike | null };
const PRESETS = ADVANCE_PRESETS.filter(p => ["m10", "h1", "h8", "d1"].includes(p.id));

const num = (v: number | null | undefined): string => (typeof v === "number" ? String(v) : "—");
const bar = (cur: number | null | undefined, max: number | null | undefined, cls: string): string => {
  const pct = typeof cur === "number" && typeof max === "number" && max > 0 ? Math.max(0, Math.min(100, Math.round((cur / max) * 100))) : 0;
  return `<div class="concept-tools-meter ${cls}" title="${num(cur)} / ${num(max)}"><span style="width:${pct}%"></span><b>${num(cur)}<small>/${num(max)}</small></b></div>`;
};

export class MasterToolsTab extends (foundry.applications.sidebar.AbstractSidebarTab as unknown as new (o?: object) => foundry.applications.api.ApplicationV2) {
  static tabName = "masterTools";
  static DEFAULT_OPTIONS = {
    id: "{id}", tag: "section", classes: ["tab", "sidebar-tab", "concept-master-tools"], window: { frame: false, positioned: false, title: "DNDCONCEPT.Tools.Tab" },
    actions: {
      ...CLOCK_ACTIONS,
      advance: function (_e: Event, t: HTMLElement) { run(() => advanceClock(t.dataset.unit as never, Number(t.dataset.n))); },
      openCalendar: function () { openCalendar(); },
      openParty: function () { openPartySheet(); },
      stabilize: function (this: { render(o?: object): unknown }, _e: Event, t: HTMLElement) { run(async () => {
        const target = tokenActor(t.dataset.token ?? "") as unknown as { id: string; name: string; setFlag(s: string, k: string, v: unknown): Promise<unknown> } | null;
        const helper = ((canvas as unknown as { tokens?: { controlled: { id: string; actor?: { id: string; name: string } }[] } }).tokens?.controlled ?? []).find(c => c.id !== t.dataset.token)?.actor;
        if (!target || !helper) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Vitals.StabilizeNeedHelper"));
        const r = await rollSkillOf(helper, "medicina", 18);
        if (r.success) await target.setFlag("dnd-concept", "stabilized", true);
        await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: "<p>" + esc(game.i18n.format("DNDCONCEPT.Vitals." + (r.success ? "Stabilized" : "StabilizeFail"), { helper: helper.name, name: target.name, total: r.total, natural: r.natural })) + "</p>" });
        void this.render();
      }); },
      openCombatPanel: function () { openCombatPanel(); },
      openSheet: function (_e: Event, t: HTMLElement) { const a = tokenActor(t.dataset.token ?? ""); void a?.sheet?.render({ force: true }); },
      partyRest: function () { run(partyRest); },
      toggleExploring: function (this: { render(o?: object): unknown }) { run(async () => { await setExploring(!isExploring()); void this.render(); }); },
      syncVision: function () { run(async () => { const n = await syncAllVision(); ui.notifications.info(game.i18n.format("DNDCONCEPT.Tools.VisionDone", { n })); }); },
      refreshTools: function (this: { render(o?: object): unknown }) { void this.render(); }
    } as never
  };
  /** Jogadores não renderizam a aba (nem pelo código): o resumo da cena é só do Mestre. */
  _canRender(): boolean | void { if (!game.user.isGM) return false; }
  protected override async _renderHTML(): Promise<HTMLElement> {
    const root = document.createElement("div"); root.className = "concept-tools-body";
    const clock = `<section><h3>${esc(L("Clock"))}</h3><p class="concept-tools-date"><strong data-live="dateFull"></strong><br><span><b data-live="time"></b> · <span data-live="season"></span> · <span data-live="moon"></span></span></p>` +
      clockRunHtml() + `<div class="concept-tools-buttons">${PRESETS.map(p => `<button type="button" data-action="advance" data-unit="${p.unit}" data-n="${p.n}">+ ${esc(p.label)}</button>`).join("")}</div><div class="concept-tools-buttons"><button type="button" class="concept-tools-calendar" data-action="openCalendar"><i class="fa-solid fa-calendar-days"></i> ${esc(L("OpenCalendar"))}</button><button type="button" class="concept-tools-explore${isExploring() ? " on" : ""}" data-action="toggleExploring" aria-pressed="${isExploring()}" title="${esc(L("ExploringHelp"))}"><i class="fa-solid fa-person-hiking"></i> ${esc(L("Exploring"))}: ${esc(isExploring() ? game.i18n.localize("DNDCONCEPT.Calendar.Yes") : game.i18n.localize("DNDCONCEPT.Calendar.No"))}</button></div></section>`;
    const toks = (canvas?.scene?.tokens?.contents ?? []) as unknown as TokenLike[], rows = toks.filter(t => t.actor && (t.actor.type === "character" || t.actor.type === "creature"));
    const groups = groupByFolder(rows.map(t => ({ item: t, name: t.name, folder: folderPath(t.actor!.folder), player: isPlayerCharacter(t.actor!) })), L("NoFolder"));
    const row = (t: TokenLike, player: boolean): string => {
      const a = t.actor!, s = a.system, conds = activeConditionNames(a as never);
      return `<tr class="${a.type}${player ? " player" : ""}"><td><button type="button" class="concept-link" data-action="openSheet" data-token="${esc(t.id)}">${player ? '<i class="fa-solid fa-user-shield" title="' + esc(L("PlayerCharacter")) + '"></i> ' : ""}${esc(t.name)}${t.hidden ? ` <small>(${esc(L("Hidden"))})</small>` : ""}</button>${conds.includes("Morrendo") ? `<button type="button" data-action="stabilize" data-token="${esc(t.id)}">${esc(game.i18n.localize("DNDCONCEPT.Vitals.Stabilize"))}</button>` : ""}${conds.length ? `<small class="concept-tools-conds" title="${esc(conds.join(", "))}">${esc(conds.join(", "))}</small>` : ""}</td>` +
        `<td>${bar(s.hp?.current, s.derived?.hpMax?.value, "hp")}</td><td>${bar(s.stamina?.current, s.derived?.staminaMax?.value, "st")}</td><td class="ac">${num(s.derived?.ac?.value)}</td></tr>`;
    };
    const head = `<thead><tr><th>${esc(L("Name"))}</th><th>${esc(game.i18n.localize("DNDCONCEPT.HP"))}</th><th>${esc(game.i18n.localize("DNDCONCEPT.Stamina"))}</th><th>${esc(L("AC"))}</th></tr></thead>`;
    const table = groups.length ? groups.map(g => `<table class="concept-tools-table${g.party ? " party" : ""}"><caption class="concept-tools-folder${g.party ? " party" : ""}"><i class="fa-solid ${g.party ? "fa-users" : "fa-folder"}"></i> ${esc(g.title)} <small>${g.entries.length}</small></caption>${head}<tbody>${g.entries.map(e => row(e.item, e.player)).join("")}</tbody></table>`).join("") : `<p class="concept-empty">${esc(L("NoTokens"))}</p>`;
    const scene = `<section><h3>${esc(L("Scene"))}${canvas?.scene ? ` <small>${esc(canvas.scene.name ?? "")}</small>` : ""}</h3>${table}</section>`;
    const tools = `<section><h3>${esc(L("Tools"))}</h3><div class="concept-tools-buttons"><button type="button" data-action="partyRest" title="${esc(L("PartyRestHelp"))}">${esc(L("PartyRest"))}</button><button type="button" data-action="syncVision" title="${esc(L("SyncVisionHelp"))}">${esc(L("SyncVision"))}</button><button type="button" data-action="openParty">${esc(L("OpenParty"))}</button><button type="button" data-action="openCombatPanel">${esc(L("CombatPanel"))}</button></div></section>`;
    root.innerHTML = `<header><h2>${esc(L("Title"))}</h2><button type="button" data-action="refreshTools" aria-label="${esc(L("Refresh"))}" title="${esc(L("Refresh"))}"><i class="fa-solid fa-rotate"></i></button></header>` + clock + scene + tools; return root;
  }
  protected override _replaceHTML(result: HTMLElement, content: HTMLElement): void { content.replaceChildren(result); refreshLive(); }
}
/** Caminho das pastas de um ator (da raiz até a pasta dele). */
const folderPath = (f: FolderLike | null | undefined): FolderNode[] | null => { const path: FolderNode[] = []; for (let cur = f, n = 0; cur && n < 12; cur = cur.folder, n++) path.unshift({ id: cur.id, name: cur.name, sort: cur.sort ?? 0 }); return path.length ? path : null; };
/** Personagem de jogador: ficha do tipo personagem com algum jogador como dono. */
const isPlayerCharacter = (a: ActorLike): boolean => a.type === "character" && a.hasPlayerOwner === true;
const tokenActor = (id: string): ActorLike | null => ((canvas?.scene?.tokens?.get(id) as unknown as TokenLike | undefined)?.actor) ?? null;

/** Descanso longo de todos os personagens de jogadores do mundo (com confirmação). */
async function partyRest(): Promise<void> {
  const party = (game.actors.contents as unknown as ActorLike[]).filter(isPlayerCharacter);
  if (!party.length) return void ui.notifications.warn(L("NoParty"));
  const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: L("PartyRest") }, content: `<p>${esc(game.i18n.format("DNDCONCEPT.Tools.PartyRestConfirm", { n: party.length, names: party.map(a => a.name).join(", ") }))}</p>`, rejectClose: false });
  if (!ok) return;
  const lines: string[] = []; for (const a of party) lines.push(`${a.name}: ${await longRest(a as never, { quiet: true })}`);
  await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p><strong>${esc(L("PartyRest"))}</strong></p><ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` });
}

/** Registra a aba (antes da interface ser criada) e mantém o resumo da cena em dia. */
export function registerMasterTools(): void {
  const Sidebar = foundry.applications.sidebar.Sidebar as unknown as { TABS: Record<string, object> };
  const entries = Object.entries(Sidebar.TABS), at = entries.findIndex(([k]) => k === "combat") + 1;
  entries.splice(at > 0 ? at : entries.length, 0, ["masterTools", { tooltip: "DNDCONCEPT.Tools.Tab", icon: "fa-solid fa-hat-wizard", gmOnly: true }]);
  Sidebar.TABS = Object.fromEntries(entries);
  (CONFIG as unknown as { ui: Record<string, unknown> }).ui["masterTools"] = MasterToolsTab;
}
/** Cria a pasta «Party» (só para personagens de jogadores) no diretório de atores, se ainda não existir. Só o Mestre ativo; não mexe em nenhuma ficha. */
export async function ensurePartyFolder(): Promise<void> {
  if (game.users.activeGM?.id !== game.user.id) return;
  const folders = game.folders.contents as unknown as { type: string; name: string }[];
  if (folders.some(f => f.type === "Actor" && f.name.trim().toLowerCase() === "party")) return;
  await (CONFIG as unknown as { Folder: { documentClass: { create(d: object): Promise<unknown> } } }).Folder.documentClass.create({ name: "Party", type: "Actor", color: "#8a6d2f" });
}
export function activateMasterTools(): void {
  Hooks.once("ready", () => { void ensurePartyFolder().catch(e => console.error("dnd-concept Party", e)); });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const refresh = (): void => { if (!game.user.isGM) return; clearTimeout(timer); timer = setTimeout(() => { const tab = (ui as unknown as { masterTools?: { rendered: boolean; render(o?: object): unknown } }).masterTools; if (tab?.rendered) void tab.render(); }, 150); };
  for (const h of ["updateActor", "updateToken", "createToken", "deleteToken", "canvasReady", "updateScene", "createActiveEffect", "deleteActiveEffect"]) Hooks.on(h, refresh);
}
export function openMasterTools(): void { (ui as unknown as { sidebar: { changeTab(t: string, g: string): void; expand(): void; expanded: boolean } }).sidebar.changeTab("masterTools", "primary"); }
