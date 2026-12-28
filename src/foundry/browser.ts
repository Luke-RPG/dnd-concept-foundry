/**
 * ADR-065/066 — "Navegar": janela de busca (luneta) dos itens do mundo de um tipo (classe, raça, talento, habilidade, magia, equipamento).
 * Filtros por tipo (círculo/escola/tradição, grupo/classe do talento…), busca, descrição que abre ao clicar, botão Detalhes e «Adicionar»
 * (copia o item para a ficha; as concessões da classe/raça rodam como no arrastar-e-soltar). Para talentos, o filtro «só os que posso pegar» começa ligado
 * e usa os pré-requisitos lidos do texto (engine/feats/prereq.ts). Só adaptador.
 */
import { allowedFeatKinds, featKindOf, featSlotsOf } from "./feat-slots.js";
import { normalizeTag } from "../engine/combat/item-rules.js";
import { checkPrereq, norm, parsePrereq, prereqText, type PrereqContext } from "../engine/feats/prereq.js";
import { notify } from "./combat-runtime.js";
import { imagemDoItem } from "./icon-frame.js";
import { inventoryGroup } from "../engine/content/gear.js";
import { detailPanelHtml, panelModel, portraitSrc, wirePanelImages } from "./detail-panel.js";

export type BrowseKind = "class" | "race" | "feat" | "feature" | "spell" | "equipment";
interface WorldItem { id: string; name: string; img?: string; system: { category: string; description?: string; spellData?: { circle: number; school?: string; tradition?: string }; featData?: { group?: string; prerequisite?: string; classes?: string; races?: string }; refData?: { sourceName?: string; level?: number | null }; gear?: { kind?: string; group?: string } }; toObject(): Record<string, unknown> }
interface ActorLike {
  id: string; isOwner: boolean; items: { contents: { name: string; system: { category: string } }[] };
  system: { identity?: { level?: number | null }; derived?: { bba?: { value: number | null }; abilities?: Record<string, { score: number | null }> }; skills?: { name: string; ranks: number | null }[] };
  createEmbeddedDocuments(type: string, data: Record<string, unknown>[]): Promise<unknown>;
}
interface Facet { key: string; title: string; values(i: WorldItem): string[]; label(v: string): string; numeric?: boolean }
const T = (k: string, d?: Record<string, unknown>) => d ? game.i18n.format("DNDCONCEPT.Browse." + k, d) : game.i18n.localize("DNDCONCEPT.Browse." + k);
const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const plain = (h: string) => h.replace(/<\/(p|div|li|h\d)>/g, "\n").replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
const worldItems = () => (game as unknown as { items: { contents: WorldItem[] } }).items.contents;
const lab = (key: string, v: string) => { const k = key + v; const r = game.i18n.localize(k); return r === k ? v : r; };

function facetsFor(kind: BrowseKind): Facet[] {
  if (kind === "spell") return [
    { key: "circle", title: T("Circles"), values: i => [String(i.system.spellData?.circle ?? 0)], label: v => game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: v }), numeric: true },
    { key: "school", title: T("Schools"), values: i => i.system.spellData?.school ? [i.system.spellData.school] : [], label: v => lab("DNDCONCEPT.Spell.Opt.school.", v) },
    { key: "trad", title: T("Traditions"), values: i => i.system.spellData?.tradition ? [i.system.spellData.tradition] : [], label: v => lab("DNDCONCEPT.Spell.Opt.tradition.", v) }];
  if (kind === "feat") return [
    { key: "group", title: T("FeatType"), values: i => i.system.featData?.group ? [i.system.featData.group] : [], label: v => lab("DNDCONCEPT.Lore.FeatGroupOption.", v) },
    { key: "classes", title: T("Classes"), values: i => (i.system.featData?.classes ?? "").split(",").map(s => s.trim()).filter(Boolean), label: v => v }];
  if (kind === "feature") return [
    { key: "origin", title: T("Origin"), values: i => i.system.refData?.sourceName ? [i.system.refData.sourceName] : [], label: v => v },
    { key: "level", title: T("LevelF"), values: i => i.system.refData?.level ? [String(i.system.refData.level)] : [], label: v => game.i18n.format("DNDCONCEPT.Browse.LevelN", { n: v }), numeric: true }];
  if (kind === "equipment") return [
    { key: "kind", title: T("ItemType"), values: i => i.system.gear?.kind ? [i.system.gear.kind] : [], label: v => lab("DNDCONCEPT.Gear.KindOption.", v) },
    { key: "grp", title: T("ItemGroup"), values: i => i.system.gear?.group ? [i.system.gear.group] : [], label: v => v }];
  return [];
}
function prereqContext(actor: ActorLike): PrereqContext {
  const abil: Record<string, number | null> = {}; for (const [k, v] of Object.entries(actor.system.derived?.abilities ?? {})) abil[k] = (v as { baseScore?: number | null } | undefined)?.baseScore ?? v?.score ?? null;   // 1.1.0: pré-requisito de talento pelo valor base (item não libera talento permanente)
  const ranks = new Map<string, number>(); for (const s of actor.system.skills ?? []) if (s.ranks !== null) ranks.set(norm(s.name).replace(/ /g, ""), s.ranks);
  const items = actor.items.contents;
  return { level: actor.system.identity?.level ?? null, bba: actor.system.derived?.bba?.value ?? null, abilities: abil, ranks,
    owned: new Set(items.filter(i => i.system.category === "feat").map(i => norm(i.name))), knownFeats: new Set(worldItems().filter(i => i.system.category === "feat").map(i => norm(i.name))),
    className: items.find(i => i.system.category === "class")?.name ?? "", raceNames: items.filter(i => i.system.category === "race").map(i => i.name) };
}

export async function browseItems(actorIn: unknown, kind: BrowseKind, slotKind?: string): Promise<void> {
  const actor = actorIn as ActorLike;
  if (!actor.isOwner) return notify("warn", game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  let list = worldItems().filter(i => i.system.category === kind).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  // Talentos: só os tipos com espaço livre (cada nível dá um tipo). O Mestre não é restringido.
  const slotInfo = kind === "feat" && !game.user?.isGM ? featSlotsOf(actor) : null;
  if (slotInfo) {
    const ok = allowedFeatKinds(slotInfo, slotKind);
    if (!ok.some(k => slotInfo.free[k] > 0 || slotKind)) return notify("warn", game.i18n.localize("DNDCONCEPT.Slots.NoneFree"));
    list = list.filter(i => ok.includes(featKindOf(i.system.featData?.group)));
  }
  if (kind === "equipment" && slotKind) list = list.filter(i => inventoryGroup(i.system.gear?.kind ?? "", i.system.gear?.kind === "weapon") === slotKind);   // 0.77.0: vindo de um tipo do inventário, lista só aquele tipo
  if (!list.length) return notify("info", T("None", { kind: T("Kind." + kind) }));
  const facets = facetsFor(kind), isSpell = kind === "spell", isFeat = kind === "feat", hasPanel = kind === "class" || kind === "race";
  const circ = (i: WorldItem) => i.system.spellData?.circle ?? 0;
  if (isSpell) list.sort((x, y) => circ(x) - circ(y) || x.name.localeCompare(y.name, "pt-BR"));
  const pctx = isFeat ? prereqContext(actor) : null;
  const status = (i: WorldItem) => !pctx ? { status: "ok", failed: [] as readonly string[] } : checkPrereq(parsePrereq(prereqText(i.system.description ?? "")), pctx, { classes: i.system.featData?.classes, races: i.system.featData?.races });
  const row = (i: WorldItem) => {
    const st = status(i), desc = plain(i.system.description ?? ""), preview = hasPanel ? (panelModel(kind as "class" | "race", i.name, i.system.description ?? "").sections[0]?.paragraphs[0] ?? "") : desc, meta = facets.flatMap(f => f.values(i).map(f.label)).join(" · ");
    const fattrs = facets.map(f => `data-ff-${f.key}="${esc(f.values(i).join("|"))}"`).join(" ");
    const ico = imagemDoItem(i as never);
    return `<li data-id="${esc(i.id)}" data-circle="${isSpell ? circ(i) : ""}" ${fattrs} data-pre="${st.status}" data-search="${esc(normalizeTag(i.name + " " + desc.slice(0, 400)))}"><img src="${esc(hasPanel ? portraitSrc(kind as "class" | "race", i.name) : ico.src)}"${hasPanel ? "" : ico.attrs} alt=""><div><strong class="concept-expand" data-toggle>${esc(i.name)}</strong>${meta ? `<small>${esc(meta)}</small>` : ""}${st.status === "fail" ? `<small class="concept-warning">${esc(T("PrereqFail", { list: st.failed.join("; ") }))}</small>` : st.status === "unknown" ? `<small>${esc(T("PrereqUnknown"))}</small>` : ""}<p>${esc(preview.slice(0, 160))}</p>${hasPanel ? "" : `<div class="concept-expand-body">${esc(desc.slice(0, 6000))}</div>`}</div><span class="concept-browse-btns"><button type="button" data-details="${esc(i.id)}">${esc(T("Details"))}</button><button type="button" data-add="${esc(i.id)}">${esc(T("Add"))}</button></span></li>`;
  };
  let rows = "", last = -1;
  for (const i of list) { if (isSpell && circ(i) !== last) { last = circ(i); rows += `<li class="concept-browse-head" data-head="${last}">${esc(game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: last }))}</li>`; } rows += row(i); }
  const fieldset = (f: Facet) => {
    const vs = [...new Set(list.flatMap(i => f.values(i)))].sort((a, b) => f.numeric ? Number(a) - Number(b) : f.label(a).localeCompare(f.label(b), "pt-BR"));
    return vs.length ? `<fieldset><legend>${esc(f.title)}</legend>${vs.map(v => `<label><input type="checkbox" data-f="${f.key}" value="${esc(v)}"> ${esc(f.label(v))}</label>`).join("")}</fieldset>` : "";
  };
  const can = isFeat ? `<label class="concept-browse-can"><input type="checkbox" data-can checked> ${esc(T("CanTake"))}</label>` : "";
  const side = facets.length || isFeat ? `<aside class="concept-browse-filters">${can}${facets.map(fieldset).join("")}<button type="button" data-clear>${esc(T("Clear"))}</button></aside>` : "";
  const inner = `<div class="concept-browse ${side ? "with-filters" : ""}">${side}<section class="concept-browse-main"><label class="concept-filter"><span class="concept-sr-only">${esc(T("Search"))}</span><input type="search" data-browse-filter placeholder="${esc(T("Search"))}" autocomplete="off"></label><p class="concept-caption" data-browse-count>${esc(T("Count", { n: list.length }))}</p><ul class="concept-browse-list">${rows}</ul></section></div>`;
  const content = hasPanel ? `<div class="concept-aba-split"><div class="concept-aba-list">${inner}</div><div class="concept-aba-slot" data-aba-slot></div></div>` : inner;
  await foundry.applications.api.DialogV2.wait({ window: { title: T("Title", { kind: T("Kind." + kind) }), resizable: true }, classes: ["dnd-concept", "concept-browse-dialog"], position: hasPanel ? { width: Math.min(1380, Math.max(900, window.innerWidth - 40)), height: Math.min(820, Math.max(640, window.innerHeight - 40)) } : { width: side ? 900 : 600, height: 680 }, modal: false, rejectClose: false, content,
    buttons: [{ action: "close", label: T("Close"), default: true }],
    render: ((_e: Event, dialog: { element: HTMLElement; close(): Promise<unknown>; setPosition(p: Record<string, unknown>): unknown }) => {
      const root = dialog.element, input = root.querySelector<HTMLInputElement>("[data-browse-filter]")!, count = root.querySelector<HTMLElement>("[data-browse-count]")!;
      const canBox = root.querySelector<HTMLInputElement>("[data-can]");
      const stripe = (): void => { let k = 0; root.querySelectorAll<HTMLElement>(".concept-browse-list li[data-id]").forEach(li => { if (!li.hidden) li.dataset.stripe = String(k++ % 2); }); };   // zebra só visual: alterna o fundo entre os itens visíveis
      const apply = () => {
        const q = normalizeTag(input.value), chosen = new Map(facets.map(f => [f.key, [...root.querySelectorAll<HTMLInputElement>(`input[data-f="${f.key}"]:checked`)].map(x => x.value)] as const));
        let n = 0; const shown = new Set<string>();
        root.querySelectorAll<HTMLElement>(".concept-browse-list li[data-id]").forEach(li => {
          let show = !q || (li.dataset.search ?? "").includes(q);
          for (const f of facets) { const c = chosen.get(f.key)!; if (show && c.length) { const mine = (li.getAttribute(`data-ff-${f.key}`) ?? "").split("|"); show = c.some(v => mine.includes(v)); } }
          if (show && canBox?.checked && li.dataset.pre === "fail") show = false;
          li.hidden = !show; if (show) { n++; shown.add(li.dataset.circle ?? ""); }
        });
        root.querySelectorAll<HTMLElement>(".concept-browse-head").forEach(h => { h.hidden = !shown.has(h.dataset.head ?? ""); });
        count.textContent = T("Count", { n }); stripe();
      };
      stripe();
      input.addEventListener("input", apply); canBox?.addEventListener("change", apply); root.querySelectorAll("input[data-f]").forEach(x => x.addEventListener("change", apply));
      root.querySelector("[data-clear]")?.addEventListener("click", () => { root.querySelectorAll<HTMLInputElement>("input[data-f]").forEach(x => { x.checked = false; }); if (canBox) canBox.checked = true; input.value = ""; apply(); });
      const select = (li: HTMLElement): void => {
        const src = worldItems().find(i => i.id === li.dataset.id); const slot = root.querySelector<HTMLElement>("[data-aba-slot]"); if (!src || !slot) return;
        root.querySelectorAll<HTMLElement>(".concept-browse-list li.aba-sel").forEach(x => x.classList.remove("aba-sel")); li.classList.add("aba-sel");
        slot.innerHTML = detailPanelHtml(kind === "class" ? "class" : "race", src.name, src.system.description ?? "", { addLabel: game.i18n.localize("DNDCONCEPT.Browse.Panel.AddToSheet") });
        wirePanelImages(slot); slot.querySelector(".aba-body")?.scrollTo(0, 0);
        slot.querySelector("[data-aba-add]")?.addEventListener("click", () => li.querySelector<HTMLButtonElement>("button[data-add]")?.click());
        slot.querySelector("[data-aba-details]")?.addEventListener("click", () => li.querySelector<HTMLButtonElement>("button[data-details]")?.click());
        const split = root.querySelector<HTMLElement>(".concept-aba-split");
        split?.classList.add("tem-aba");
      };
      if (hasPanel) { root.querySelectorAll<HTMLElement>(".concept-browse-list li[data-id]").forEach(li => li.addEventListener("click", ev => { if ((ev.target as HTMLElement).closest("button")) return; select(li); })); const first = root.querySelector<HTMLElement>(".concept-browse-list li[data-id]"); if (first) select(first); }
      else root.querySelectorAll<HTMLElement>("[data-toggle]").forEach(t => t.addEventListener("click", () => t.closest("li")?.classList.toggle("concept-expanded")));
      root.querySelectorAll<HTMLButtonElement>("button[data-details]").forEach(d => d.addEventListener("click", ev => { ev.preventDefault(); const it = worldItems().find(i => i.id === d.dataset.details) as unknown as { sheet?: { render(o: unknown): unknown } } | undefined; void it?.sheet?.render({ force: true }); }));
      root.querySelectorAll<HTMLButtonElement>("button[data-add]").forEach(b => b.addEventListener("click", async ev => {
        ev.preventDefault(); const src = worldItems().find(i => i.id === b.dataset.add); if (!src) return;
        if ((kind === "class" || kind === "race") && actor.items.contents.some(i => i.system.category === kind)) return notify("warn", T("AlreadyHas", { kind: T("Kind." + kind) }));
        if (actor.items.contents.some(i => i.system.category === kind && i.name === src.name) && kind !== "equipment") return notify("warn", T("Duplicate", { name: src.name }));
        if (slotInfo && kind === "feat") { const cur = featSlotsOf(actor), k = featKindOf(src.system.featData?.group); if (cur && cur.free[k] <= 0) return notify("warn", game.i18n.format("DNDCONCEPT.Slots.Blocked", { name: src.name, kind: game.i18n.localize("DNDCONCEPT.Slots.Kind." + k).toLowerCase(), free: (["general", "racial", "class"] as const).filter(x => cur.free[x] > 0).map(x => game.i18n.localize("DNDCONCEPT.Slots.Kind." + x).toLowerCase()).join(", ") || "—" })); }
        b.disabled = true;
        try { await actor.createEmbeddedDocuments("Item", [src.toObject()]); notify("info", T("Added", { name: src.name })); if (kind === "class" || kind === "race") await dialog.close(); }
        catch (e) { b.disabled = false; notify("error", String((e as Error)?.message ?? e)); }
      }));
      apply();
    }) as never } as never);
}
