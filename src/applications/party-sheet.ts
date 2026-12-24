/**
 * Ficha do Grupo (pedido de Lucas, 21/12/2026; modelo: «The Party» do PF2e). Janela que junta os personagens da pasta «Party»; não cria ator novo.
 * Abas: Visão geral · Exploração (melhor em cada perícia, suprimentos, descanso longo) · Estoque (o que cada um carrega, com Usar) · Benefícios de equipe.
 * Não existe estoque de grupo: a aba só mostra quem carrega cada item. Jogadores veem tudo e usam os itens que são deles; o Mestre faz tudo.
 */
import { SKILL_CATALOG } from "../engine/progression/skills.js";
import { desiredBenefitFx, syncTeamFx } from "../engine/party/benefit-effects.js";
import { normalizeFx } from "../engine/spells/spell-fx.js";
import { BENEFIT_LEVELS, benefitPicks, benefitStatus, bestHolders, durationText, parsePrereq, supplyKind, supplyTotals, type SupplyItem } from "../engine/party/party.js";
import { activeConditionNames } from "../foundry/conditions.js";
import { longRest } from "../foundry/hit-die.js";
import { useItem } from "../foundry/item-use.js";
import { partyActors, type PartyActor } from "../foundry/party.js";
import { skillBaseOf } from "../foundry/spell-runtime.js";
import { hoursText, isExploring, needsAction, needsRows } from "../foundry/needs.js";
import { itemAuto } from "../engine/items/automation.js";
import { inventoryGroup } from "../engine/content/gear.js";

const NS = "dnd-concept", KEY = "partyBenefits";
const esc = (s: string): string => foundry.utils.escapeHTML(s);
const L = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Party." + k, d as never) : game.i18n.localize("DNDCONCEPT.Party." + k);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };
/** Descrição dos itens vem com marcação simples: **negrito** e quebras de linha. */
const md = (t: unknown): string => esc(String(t ?? "")).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
const flat = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
type Tab = "overview" | "explore" | "stock" | "benefits";
const TABS: readonly Tab[] = ["overview", "explore", "stock", "benefits"];
let app: PartySheet | null = null;

export function registerPartySheet(): void { game.settings.register(NS, KEY, { scope: "world", config: false, type: Array, default: [] } as never); }
const chosen = (): string[] => { const v = game.settings.get(NS, KEY); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; };
type SceneLike = { tokens?: { contents: { hidden?: boolean; actorId?: string | null }[] } };
type BenefitItem = { id: string; name: string; system: { description?: string; refData?: Record<string, any> } };
const worldBenefits = (): BenefitItem[] => ((game.items as unknown as { contents: BenefitItem[] }).contents).filter(i => i.system.refData?.kind === "teamBenefit");
const bar = (cur: number | null | undefined, max: number | null | undefined, cls: string): string => {
  const pct = typeof cur === "number" && typeof max === "number" && max > 0 ? Math.max(0, Math.min(100, Math.round((cur / max) * 100))) : 0;
  return `<div class="concept-tools-meter ${cls}"><span style="width:${pct}%"></span><b>${cur ?? "—"}<small>/${max ?? "—"}</small></b></div>`;
};
const classOf = (a: PartyActor): string => a.items.contents.find(i => i.system.category === "class")?.name ?? "";
const levelOf = (a: PartyActor): number => Number(a.system.identity?.level ?? 0) || 0;

export class PartySheet extends foundry.applications.api.ApplicationV2 {
  tab: Tab = "overview";
  /** Benefícios abertos e busca: guardados aqui para não se perderem quando a janela é redesenhada. */
  openBenefits = new Set<string>(); benefitQuery = "";
  static override DEFAULT_OPTIONS = {
    id: "dnd-concept-party", classes: ["dnd-concept", "concept-party"], position: { width: 760, height: 640 }, window: { resizable: true, icon: "fa-solid fa-users" },
    actions: {
      setTab: function (this: PartySheet, _e: Event, t: HTMLElement) { this.tab = t.dataset.tab as Tab; void this.render(); },
      openActor: function (_e: Event, t: HTMLElement) { void partyActors().find(x => x.id === t.dataset.actor)?.sheet?.render({ force: true }); },
      useStock: function (this: PartySheet, _e: Event, t: HTMLElement) { const a = partyActors().find(x => x.id === t.dataset.actor); if (a) run(async () => { await useItem(a, t.dataset.item ?? ""); void this.render(); }); },
      needsAct: function (this: PartySheet, _e: Event, t: HTMLElement) { run(async () => { await needsAction(t.dataset.act as never); void this.render(); }); },
      groupRest: function (this: PartySheet) { run(async () => { await this.groupRest(); void this.render(); }); },
      pickBenefit: function (this: PartySheet, _e: Event, t: HTMLElement) { run(async () => { const id = t.dataset.id ?? "", cur = chosen(); await game.settings.set(NS, KEY, cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]); void this.render(); }); }
    } as never
  };
  override get title(): string { return L("Title"); }
  async groupRest(): Promise<void> {
    if (!game.user.isGM) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.GmOnly"));
    const party = partyActors(); if (!party.length) return void ui.notifications.warn(L("Empty"));
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: L("GroupRest") }, content: `<p>${esc(L("GroupRestConfirm", { names: party.map(a => a.name).join(", ") }))}</p>`, rejectClose: false }); if (!ok) return;
    const lines: string[] = []; for (const a of party) lines.push(`${a.name}: ${await longRest(a as never, { quiet: true })}`);
    await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p><strong>${esc(L("GroupRest"))}</strong></p><ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` });
  }
  protected override async _renderHTML(): Promise<HTMLElement> {
    const party = partyActors(), root = document.createElement("div"); root.className = "concept-party-body";
    const tabs = `<nav class="concept-party-tabs">${TABS.map(t => `<button type="button" data-action="setTab" data-tab="${t}" class="${t === this.tab ? "active" : ""}">${esc(L("Tab_" + t))}</button>`).join("")}</nav>`;
    if (!party.length) { root.innerHTML = `<p class="concept-empty">${esc(L("Empty"))}</p>`; return root; }
    root.innerHTML = tabs + `<div class="concept-party-pane">${this.tab === "overview" ? this.overview(party) : this.tab === "explore" ? this.explore(party) : this.tab === "stock" ? this.stock(party) : this.benefits(party)}</div>`;
    return root;
  }
  protected override _replaceHTML(result: HTMLElement, content: HTMLElement): void {
    const scroll = content.querySelector<HTMLElement>(".concept-party-pane")?.scrollTop ?? 0; content.replaceChildren(result);
    const pane = content.querySelector<HTMLElement>(".concept-party-pane"); if (pane) pane.scrollTop = scroll;
    const apply = (q: string): void => content.querySelectorAll<HTMLElement>(".concept-party-benefit").forEach(d => { d.hidden = !!q && !(d.dataset.name ?? "").includes(q); });
    const search = content.querySelector<HTMLInputElement>("[data-benefit-search]"); if (search) { apply(flat(this.benefitQuery.trim())); search.addEventListener("input", () => { this.benefitQuery = search.value; apply(flat(search.value.trim())); }); }
    this.bindDrop(content);
    content.querySelectorAll<HTMLDetailsElement>("details[data-benefit]").forEach(d => d.addEventListener("toggle", () => { const id = d.dataset.benefit ?? ""; if (d.open) this.openBenefits.add(id); else this.openBenefits.delete(id); }));
  }
  private overview(party: PartyActor[]): string {
    const langs = new Map<string, string[]>();
    const cards = party.map(a => {
      const d = a.system.derived ?? {}, conds = activeConditionNames(a as never), ls = ((a.system.traits?.languages ?? []) as { name: string }[]).map(l => l.name);
      for (const l of ls) langs.set(l, [...(langs.get(l) ?? []), a.name]);
      const save = (x: { value?: number | null } | undefined): string => typeof x?.value === "number" ? (x.value >= 0 ? "+" : "") + x.value : "—";
      const tile = (lab: string, val: string, cls = ""): string => `<span class="pc-tile ${cls}"><small>${esc(lab)}</small><b>${esc(val)}</b></span>`;
      return `<article class="concept-party-card"><div class="pc-pic"><img src="${esc(a.img ?? "icons/svg/mystery-man.svg")}" alt=""><span class="pc-pframe" aria-hidden="true"></span></div><div class="pc-body"><header><button type="button" class="concept-link" data-action="openActor" data-actor="${esc(a.id)}"><strong>${esc(a.name)}</strong></button><small>${esc(classOf(a))} ${levelOf(a) || ""}</small></header>` +
        bar(a.system.hp?.current, d.hpMax?.value, "hp") + bar(a.system.stamina?.current, d.staminaMax?.value, "st") +
        `<div class="pc-tiles">${tile(L("AC"), String(d.ac?.value ?? "—"), "ca")}${tile(L("Fort"), save(d.fortitude))}${tile(L("Ref"), save(d.reflex))}${tile(L("Will"), save(d.will))}</div>` +
        (conds.length ? `<div class="pc-chips">${conds.map(c => `<span class="pc-chip">${esc(c)}</span>`).join("")}</div>` : "") + `</div></article>`;
    }).join("");
    const groupLangs = [...langs.entries()].sort((x, y) => y[1].length - x[1].length).map(([n, who]) => `<li><strong>${esc(n)}</strong> <small>${esc(who.join(", "))}</small></li>`).join("");
    return `<div class="concept-party-cards">${cards}</div><h3>${esc(L("Languages"))}</h3><ul class="concept-party-langs">${groupLangs || `<li class="concept-empty">—</li>`}</ul>`;
  }
  /** Só o Mestre: lembretes de comida, sono e aventura (ligados pelo botão «Explorando» do relógio do mundo). */
  private needsGm(): string {
    if (!game.user.isGM) return "";
    const nl = (key: string): string => game.i18n.localize("DNDCONCEPT.Needs." + key);
    if (!isExploring()) return `<section class="concept-party-needs"><h3>${esc(nl("Section"))}</h3><p class="concept-note">${esc(nl("ExploringOff"))}</p></section>`;
    return `<section class="concept-party-needs"><h3>${esc(nl("Section"))}</h3><ul class="concept-tools-needs">${needsRows().map(r => `<li><strong>${esc(nl("Kind_" + r.kind))}</strong> <span>${r.on ? (r.inSeconds === null ? esc(nl("Done")) : esc(game.i18n.format("DNDCONCEPT.Needs.NextIn", { time: hoursText(r.inSeconds) }))) : esc(nl("Off"))}</span></li>`).join("")}</ul>` +
      `<div class="concept-tools-buttons"><button type="button" data-action="needsAct" data-act="ate">${esc(nl("Ate"))}</button><button type="button" data-action="needsAct" data-act="slept">${esc(nl("Slept"))}</button><button type="button" data-action="needsAct" data-act="town">${esc(nl("Town"))}</button></div></section>`;
  }
  private explore(party: PartyActor[]): string {
    const ids = SKILL_CATALOG.map(s => s.id), members = party.map(a => ({ id: a.id, name: a.name, values: Object.fromEntries(ids.map(id => [id, skillBaseOf(a, id)])) as Record<string, number | null> }));
    const best = bestHolders(members, ids), icons: Record<string, string> = { physical: "fa-dumbbell", mental: "fa-brain", social: "fa-comments" };
    const rows = (["physical", "mental", "social"] as const).map(g => `<tr class="concept-party-sg" data-g="${g}"><th colspan="3"><i class="fa-solid ${icons[g]}"></i> ${esc(game.i18n.localize("DNDCONCEPT.Progress.Group." + g))}</th></tr>` + best.flatMap((b, i) => SKILL_CATALOG[i]!.group === g ? [`<tr data-g="${g}"><td>${esc(SKILL_CATALOG[i]!.name)}</td><td class="num">${b.value === null ? "—" : (b.value >= 0 ? "+" : "") + b.value}</td><td>${esc(b.names.join(", "))}</td></tr>`] : []).join("")).join("");
    const sup = supplyTotals(this.supplyItems(party), party.length), unit = (s: (typeof sup)[number]): string => `${s.units} ${esc(L("Units"))} → <strong>${esc(durationText(s.groupHours))}</strong> ${esc(L("ForGroup"))}${s.estimated ? ` <small title="${esc(L("EstimatedHelp"))}">(${esc(L("Estimated"))})</small>` : ""}`;
    const supply = `<section class="concept-party-supply"><h3>${esc(L("Supplies"))}</h3><ul><li><i class="fa-solid fa-drumstick-bite"></i> ${esc(L("Food"))}: ${unit(sup[0]!)}</li><li><i class="fa-solid fa-bottle-water"></i> ${esc(L("Water"))}: ${unit(sup[1]!)}</li></ul><p class="concept-note">${esc(L("SuppliesHelp", { n: party.length }))}</p></section>`;
    const rest = game.user.isGM ? `<button type="button" data-action="groupRest"><i class="fa-solid fa-bed"></i> ${esc(L("GroupRest"))}</button>` : "";
    return this.needsGm() + supply + rest + `<h3>${esc(L("BestSkills"))}</h3><table class="concept-party-table"><thead><tr><th>${esc(L("Skill"))}</th><th>${esc(L("Bonus"))}</th><th>${esc(L("Best"))}</th></tr></thead><tbody>${rows}</tbody></table>`;
  }
  private supplyItems(party: PartyActor[]): SupplyItem[] {
    return party.flatMap(a => a.items.contents.filter(i => supplyKind(i.name) !== null && i.system.category === "equipment").map(i => ({ owner: a.name, ownerId: a.id, itemId: i.id, name: i.name, quantity: Number(i.system.quantity ?? 1) || 0, description: String(i.system.description ?? "").replace(/<[^>]+>/g, " ") })));
  }
  private stock(party: PartyActor[]): string {
    type Row = { a: PartyActor; i: PartyActor["items"]["contents"][number] };
    const rows: Row[] = party.flatMap(a => a.items.contents.filter(i => i.system.category === "equipment" && !(i.getFlag(NS, "unarmed") === true) && i.name !== "Golpe Desarmado").map(i => ({ a, i })));
    rows.sort((x, y) => x.i.name.localeCompare(y.i.name, "pt-BR"));
    const kindOf = (i: Row["i"]): string => String((i.system as unknown as { gear?: { kind?: string } }).gear?.kind ?? "");
    const groups = (["weapons", "armor", "accessories", "consumables", "treasure", "other"] as const).map(id => ({ id, items: rows.filter(r => inventoryGroup(kindOf(r.i), r.i.system.weapon?.enabled === true) === id) })).filter(g => g.items.length);
    const label: Record<string, string> = { weapons: "Weapons", armor: "Armor", accessories: "Accessories", consumables: "Consumables", treasure: "Treasure", other: "Other" };
    const line = ({ a, i }: Row): string => { const usable = !!itemAuto(i as never)?.use, mine = a.isOwner || game.user.isGM; return `<tr><td>${esc(i.name)}</td><td class="num">${Number(i.system.quantity ?? 1) || 1}</td><td><button type="button" class="concept-link" data-action="openActor" data-actor="${esc(a.id)}"><img class="concept-party-mini" src="${esc(a.img ?? "icons/svg/mystery-man.svg")}" alt=""> ${esc(a.name)}</button></td><td>${usable && mine ? `<button type="button" data-action="useStock" data-actor="${esc(a.id)}" data-item="${esc(i.id)}">${esc(L("Use"))}</button>` : ""}</td></tr>`; };
    const body = groups.map(g => `<tr class="concept-party-group"><th colspan="4">${esc(game.i18n.localize("DNDCONCEPT.Inventory." + label[g.id]))} <small>${g.items.length}</small></th></tr>` + g.items.map(line).join("")).join("");
    return `<p class="concept-note">${esc(L("StockHelp"))}</p><table class="concept-party-table"><thead><tr><th>${esc(L("Item"))}</th><th>${esc(L("Qty"))}</th><th>${esc(L("Carrier"))}</th><th></th></tr></thead><tbody>${body || `<tr><td colspan="4" class="concept-empty">—</td></tr>`}</tbody></table>`;
  }
  /** Pré-requisitos conferidos com as fichas atuais: o nível do grupo é o do personagem de MAIOR nível. */
  private static benefitState(party: PartyActor[]) {
    const members = party.map(a => {
      const items = a.items.contents, ab = (a.system.derived?.abilities ?? {}) as Record<string, { score?: number | null }>;
      return { name: a.name, ranks: Object.fromEntries(((a.system.skills ?? []) as { name: string; ranks: number | null }[]).map(s => [flat(s.name).replace(/[^a-z0-9]/g, ""), Number(s.ranks ?? 0) || 0])) as Record<string, number>,
        abilities: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, typeof ab[k]?.score === "number" ? ab[k]!.score! : null])) as Record<string, number | null>,
        identity: [...items.filter(i => ["race", "subtype", "class"].includes(String(i.system.category))).map(i => i.name), String(a.system.identity?.race ?? ""), String(a.system.identity?.className ?? "")].filter(Boolean),
        size: String(a.system.effectiveSize ?? a.system.identity?.size ?? ""), owned: items.filter(i => ["feat", "feature", "class", "race"].includes(String(i.system.category))).map(i => i.name), alignment: String(a.system.identity?.alignment ?? "") };
    });
    const lvl = Math.max(0, ...party.map(levelOf)), picks = benefitPicks(lvl), list = worldBenefits().sort((x, y) => x.name.localeCompare(y.name, "pt-BR"));
    const status = (b: BenefitItem) => { const r = b.system.refData ?? {}; return benefitStatus(parsePrereq(String(r.leaderPrereq ?? "")), parsePrereq(String(r.memberPrereq ?? "")), members); };
    return { lvl, picks, list, status };
  }
  /** Arrastar um benefício de equipe (Diretório de Itens ou ficha) para a janela: o Mestre escolhe na hora; jogador deixa um pedido para o Mestre. */
  private bindDrop(content: HTMLElement): void {
    if (content.dataset.dropBound) return; content.dataset.dropBound = "1";
    content.addEventListener("dragover", ev => ev.preventDefault());
    content.addEventListener("drop", ev => {
      ev.preventDefault(); let d: { type?: string; uuid?: string } = {}; try { d = JSON.parse(ev.dataTransfer?.getData("text/plain") ?? "{}"); } catch { return; }
      if (d.type !== "Item" || !d.uuid) return; run(() => this.dropBenefit(d.uuid!));
    });
  }
  /** Confere o item solto (é benefício, cabe no limite, cumpre os pré-requisitos). Devolve o benefício ou null (avisando o motivo). */
  private static checkDrop(it: BenefitItem | null): BenefitItem | null {
    const warn = (k: string, d?: Record<string, unknown>): null => { ui.notifications.warn(L(k, d)); return null; };
    if (!it) return warn("DropNotBenefit");
    const list = worldBenefits(), b = list.find(x => x.id === it.id) ?? list.find(x => flat(x.name) === flat(it.name));
    if (!b) return warn("DropNotBenefit");
    const party = partyActors(); if (!party.length) return warn("Empty");
    const { picks, status } = PartySheet.benefitState(party), have = chosen();
    if (have.includes(b.id)) return warn("DropAlready", { name: b.name });
    if (have.length >= picks) return warn("DropNoSlot", { name: b.name });
    const st = status(b); if (!st.available) return warn("DropPrereq", { name: b.name, missing: st.missing.join(", ") || L("NoLeader") });
    return b;
  }
  async dropBenefit(uuid: string): Promise<void> {
    const it = (await (foundry.utils as unknown as { fromUuid(u: string): Promise<unknown> }).fromUuid(uuid)) as BenefitItem | null, b = PartySheet.checkDrop(it); if (!b) return;
    if (game.user.isGM) { await game.settings.set(NS, KEY, [...chosen(), b.id]); ui.notifications.info(L("Picked", { name: b.name })); void this.render(); return; }
    const users = (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents, me = game.user.id;
    await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({
      content: `<div class="dnd-concept concept-strike-card"><p class="concept-strike-action">${esc(L("RequestTitle"))}</p><p>${esc(L("RequestBody", { user: (game.user as unknown as { name?: string }).name ?? "", name: b.name }))}</p><footer class="concept-strike-buttons"><button type="button" data-combat-action="apply-benefit">${esc(L("RequestApply"))}</button></footer></div>`,
      whisper: [...users.filter(u => u.isGM).map(u => u.id), me], flags: { [NS]: { strike: { id: "benefit." + b.id + "." + foundry.utils.randomID(), kind: "benefit", status: "pending", benefitId: b.id } } } });
    ui.notifications.info(L("RequestSent", { name: b.name }));
  }
  /** Botão «Escolher» do cartão que o jogador deixou: só o Mestre; confere de novo antes de gravar. */
  static async applyRequest(message: { id?: string; content?: string; update?(d: object): Promise<unknown>; flags?: Record<string, any> }): Promise<void> {
    if (!game.user.isGM) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.GmOnly"));
    const f = message.flags?.[NS]?.strike as { benefitId?: string; status?: string } | undefined; if (!f?.benefitId || f.status !== "pending") return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.StrikeBusy"));
    const b = PartySheet.checkDrop(worldBenefits().find(x => x.id === f.benefitId) ?? null); if (!b) return;
    await game.settings.set(NS, KEY, [...chosen(), b.id]);
    await message.update?.({ content: `<div class="dnd-concept concept-strike-card"><p class="concept-strike-action">${esc(L("RequestTitle"))}</p><p><small>${esc(L("Picked", { name: b.name }))}</small></p></div>`, [`flags.${NS}.strike.status`]: "applied" });
  }
  /** Quem está na cena ativa (token visível): base das regras de presença que ligam os benefícios sozinhos. */
  private static onScene(): Set<string> {
    const sc = (game.scenes as unknown as { active?: SceneLike | null; viewed?: SceneLike | null });
    const scene = sc.active ?? sc.viewed ?? null;
    return new Set((scene?.tokens?.contents ?? []).filter(t => !t.hidden && t.actorId).map(t => t.actorId as string));
  }
  /** Cada ficha do grupo recebe (ou perde) o efeito de cada benefício escolhido, na lista de efeitos; só grava o que mudou.
   *  Linhas que o livro liga só pela presença na cena (grupo inteiro / líder / aliado) entram sem «quando», valendo sozinhas. */
  static async syncFx(party: PartyActor[], ids: readonly string[], list: readonly BenefitItem[], leadersOf: (b: BenefitItem) => readonly string[] = () => []): Promise<void> {
    const here = PartySheet.onScene(), allHere = party.length > 0 && party.every(a => here.has(a.id));
    const picked = ids.flatMap(id => { const b = list.find(x => x.id === id); return b ? [{ b, leaders: leadersOf(b) }] : []; });
    for (const a of party) {
      const me = here.has(a.id), others = party.filter(o => o.id !== a.id && here.has(o.id));
      const want = desiredBenefitFx(picked.map(({ b, leaders }) => ({ id: b.id, name: b.name, body: String(b.system.description ?? "").split(/\*\*Benef[íi]cio:?\*\*:?/i).pop() ?? "", isLeader: leaders.includes(a.name), leaderHere: party.some(o => leaders.includes(o.name) && here.has(o.id)) })),
        { present: { grupo: me && allHere, lider: me, aliado: me && others.length > 0 }, companions: Math.max(1, party.length - 1) });
      const doc = a as unknown as { getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown> };
      const next = syncTeamFx(normalizeFx(doc.getFlag(NS, "spellFx")), want, L("FxCaster")); if (next) await doc.setFlag(NS, "spellFx", next);
    }
  }
  /** Só o Mestre ativo: quem perdeu o pré-requisito (ou passou do limite de escolhas) perde o benefício. */
  static async prune(party: PartyActor[]): Promise<void> {
    if (!party.length) return;
    const { picks, list, status } = PartySheet.benefitState(party), have = chosen();
    const keep = have.filter(id => { const b = list.find(x => x.id === id); return !!b && status(b).available; }).slice(0, picks);
    await PartySheet.syncFx(party, keep.length === have.length ? have : keep, list, b => status(b).leaders);
    if (keep.length === have.length) return;
    const lost = have.filter(id => !keep.includes(id)).map(id => list.find(x => x.id === id)?.name ?? id);
    await game.settings.set(NS, KEY, keep);
    await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p><strong>${esc(L("Title"))}</strong>: ${esc(L("BenefitLost", { names: lost.join(", ") }))}</p>`, whisper: (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents.filter(u => u.isGM).map(u => u.id) });
  }
  private benefits(party: PartyActor[]): string {
    const { lvl, picks, list, status } = PartySheet.benefitState(party), have = chosen(), gm = game.user.isGM, free = Math.max(0, picks - have.length);
    const open = (id: string): string => this.openBenefits.has(id) ? " open" : "";
    const slots = BENEFIT_LEVELS.map((lv, i) => {
      const id = have[i], b = id ? list.find(x => x.id === id) : undefined;
      if (b) return `<li class="filled"><span class="lv">${esc(L("SlotLevel", { n: lv }))}</span><details data-benefit="${esc(b.id)}"${open(b.id)}><summary><strong>${esc(b.name)}</strong>${gm ? ` <button type="button" data-action="pickBenefit" data-id="${esc(b.id)}">${esc(L("Unpick"))}</button>` : ""}</summary><div>${md(b.system.description)}</div></details></li>`;
      return `<li class="${lv <= lvl ? "open" : "locked"}"><span class="lv">${esc(L("SlotLevel", { n: lv }))}</span><em>${esc(L(lv <= lvl ? "SlotFree" : "SlotLocked"))}</em></li>`;
    }).join("");
    const rows = list.filter(b => !have.includes(b.id)).flatMap(b => {
      const st = status(b); if (!st.available) return [];
      const r = b.system.refData ?? {}, badge = st.manual ? `<b class="ok">${esc(L("Maybe"))}</b>` : "";
      const who = st.leaders.length ? `${esc(L("Leader"))}: ${esc(st.leaders.join(", "))}` : "";
      return [`<details class="concept-party-benefit" data-benefit="${esc(b.id)}" data-name="${esc(flat(b.name))}"${open(b.id)}><summary><strong>${esc(b.name)}</strong> ${badge}${gm && free > 0 ? ` <button type="button" data-action="pickBenefit" data-id="${esc(b.id)}">${esc(L("Pick"))}</button>` : ""}</summary><p><small>${who}</small></p><p><small>${esc(L("LeaderReq"))}: ${esc(String(r.leaderPrereq || "—"))}<br>${esc(L("MemberReq"))}: ${esc(String(r.memberPrereq || "—"))}</small></p><div>${md(b.system.description)}</div></details>`];
    }).join("");
    return `<p class="concept-note">${esc(L("BenefitsHelp", { picks, used: have.length, level: lvl }))}</p><p class="concept-note"><small>${esc(L("DropHint"))}</small></p><ul class="concept-party-slots">${slots}</ul><h3>${esc(L("BenefitsList"))}</h3><input type="search" class="concept-party-search" data-benefit-search placeholder="${esc(L("Search"))}" value="${esc(this.benefitQuery)}">${rows || `<p class="concept-empty">${esc(L("NoBenefits"))}</p>`}`;
  }
}
/** Redesenha a janela quando algo do grupo muda (fichas, itens, relógio). */
export function activatePartySheet(): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const refresh = (): void => { clearTimeout(timer); timer = setTimeout(() => { if (game.users.activeGM?.id === game.user.id) void PartySheet.prune(partyActors()).catch(e => console.error("dnd-concept benefícios", e)); const w = (ui as unknown as { partySheet?: PartySheet }).partySheet; if ((w as unknown as { rendered?: boolean } | undefined)?.rendered) void w!.render(); }, 200); };
  /** Ícone da Ficha do Grupo no cabeçalho da pasta «Party» do diretório de atores. */
  Hooks.on("renderActorDirectory", ((_app: unknown, html: HTMLElement | { 0?: HTMLElement }) => {
    const el = html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]; if (!el) return;
    for (const f of el.querySelectorAll<HTMLElement>(".directory-item.folder, li.folder")) {
      const name = f.querySelector<HTMLElement>(":scope > header .folder-name, :scope > header h3, :scope > .folder-header h3, :scope > header")?.textContent?.trim().toLowerCase();
      const head = f.querySelector<HTMLElement>(":scope > header, :scope > .folder-header"); if (name !== "party" || !head || head.querySelector(".concept-party-icon")) continue;
      const a = document.createElement("a"); a.className = "concept-party-icon create-button"; a.title = game.i18n.localize("DNDCONCEPT.Party.Title"); a.innerHTML = '<i class="fa-solid fa-users"></i>';
      a.addEventListener("click", ev => { ev.preventDefault(); ev.stopPropagation(); openPartySheet(); }); head.append(a);
    }
  }) as never);
  for (const h of ["updateActor", "createItem", "updateItem", "deleteItem", "updateSetting", "createToken", "deleteToken", "canvasReady", "updateScene"]) Hooks.on(h, refresh);
  Hooks.on("updateToken", ((_t: unknown, change: Record<string, unknown>) => { if ("hidden" in change) refresh(); }) as never);
}
export function openPartySheet(): void { app ??= new PartySheet(); (ui as unknown as { partySheet?: PartySheet }).partySheet = app; void app.render({ force: true }); }
