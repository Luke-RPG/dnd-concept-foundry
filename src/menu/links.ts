/**
 * Menu do sistema (ADR-091): vínculos no texto da Lore. O Mestre seleciona um trecho e o liga a um NPC, a uma pessoa da árvore, a uma entrada ou página
 * da Lore ou a uma quest; todos clicam no trecho para ir até lá. Também monta o bloco «citado em» das fichas (a teia de lore).
 */
import { TAB, TIMELINE_SECTION, TREES_SECTION, button, editing, el, nav, shell, state } from "./dom.js";
import { bookPath } from "./data.js";
import { notify, T } from "./foundry.js";
import { cleanLabel, findMentionsAny, makeToken, parseRef, parseSegments, refExists, refKey, type Ref, type RefType } from "./refs.js";
import { Sound } from "./sound.js";
import { Store } from "./store.js";
import { yearText } from "./timeline-util.js";

/* ---------------------------------------------------------------- ir até o alvo de um vínculo */

let sound = true;
/** Mostra a pessoa na árvore em que ela está. */
export function showPerson(id: string): void {
  const data = Store.data, tree = data.trees.find(t => t.members.includes(id));
  if (!tree) { notify().info(T("Link.NoTree")); return; }
  if (state.tree.id !== tree.id) state.tree.view = null;
  state.tree.id = tree.id; state.tree.sel = id; state.section = TREES_SECTION; state.flip = "fade";
  nav.setTab(TAB.LORE);
}

export function openRef(ref: Ref): void {
  const data = Store.data;
  if (sound) Sound.ok();
  sound = true;
  switch (ref.type) {
    case "npc": {
      const npc = Store.allNpcs().find(n => n.id === ref.id);
      if (!npc) {
        const alt = data.people.find(p => p.npc === ref.id);            // o jogador não vê o NPC, mas a pessoa da árvore ligada a ele é pública
        if (alt) { showPerson(alt.id); return; }
        notify().info(T("Link.Gone")); return;
      }
      state.npcCat = npc.cat;
      nav.setTab(TAB.NPCS);
      state.modal = { npc: npc.id };
      nav.renderModal();
      return;
    }
    case "person": {
      const person = data.people.find(p => p.id === ref.id);
      if (!person) { notify().info(T("Link.NoTree")); return; }
      if (person.npc && Store.allNpcs().some(n => n.id === person.npc)) { sound = false; openRef({ type: "npc", id: person.npc }); return; }   // é um personagem do Dramatis: vai para lá
      showPerson(ref.id);
      return;
    }
    case "book": {
      const sec = data.lore.sections.find(s => s.books.some(b => b.id === ref.id));
      if (!sec) { notify().info(T("Link.Gone")); return; }
      const n = ref.n ?? 0;
      state.section = sec.id; state.book = ref.id; state.page = n - (n % 2); state.flip = "fade";
      nav.setTab(TAB.LORE);
      return;
    }
    case "event": {
      if (!data.timeline.events.some(e => e.id === ref.id)) { notify().info(T("Link.Gone")); return; }
      state.timeline.sel = ref.id; state.section = TIMELINE_SECTION; state.flip = "fade";
      nav.setTab(TAB.LORE);
      return;
    }
    case "quest": {
      const byId = new Map(data.quests.map(q => [q.id, q] as const));
      if (!byId.has(ref.id)) { notify().info(T("Link.Gone")); return; }
      for (let q = byId.get(ref.id); q?.parent; q = byId.get(q.parent)) state.open.add(q.parent);   // abre os desdobramentos até chegar nela
      nav.setTab(TAB.QUESTS);
      return;
    }
  }
}

export type PickEntry = { key: string; label: string; sub?: string; badge?: string };
export type PickCategory = { id: string; label: string; items: PickEntry[] };
type Entry = PickEntry;
type Category = PickCategory;

/** Alvos que o Mestre pode escolher, em categorias: Pessoas (Dramatis Personae e árvores, sem repetir quem é o mesmo), cada seção da Lore (Locais, Facções…) e Quests. */
function categories(): Category[] {
  const d = Store.data, npcs = Store.allNpcs(), usedPeople = new Set<string>();
  const people: Entry[] = npcs.map(n => {
    const twin = d.people.find(p => p.npc === n.id);
    if (twin) usedPeople.add(twin.id);
    return { key: refKey({ type: "npc", id: n.id }), label: n.name + (n.revealed ? "" : T("Npc.HiddenSuffix")), sub: twin?.titles || twin?.house || "", badge: T(twin ? "Link.Badge.both" : "Link.Badge.npc") };
  });
  for (const p of d.people) if (!usedPeople.has(p.id)) people.push({ key: refKey({ type: "person", id: p.id }), label: p.name, sub: p.titles || p.house, badge: T("Link.Badge.person") });
  people.sort((x, y) => x.label.localeCompare(y.label));
  const cats: Category[] = [{ id: "people", label: T("Link.CatPeople"), items: people }];
  for (const s of d.lore.sections) {
    const items = s.books.flatMap(bk => {
      const path = bookPath(s.books, bk.id) || T("Untitled");
      return [
        { key: refKey({ type: "book", id: bk.id }), label: path, badge: T("Link.Badge.entry") },
        ...bk.pages.map((p, i) => ({ key: refKey({ type: "book", id: bk.id, n: i }), label: `${path} › ${i + 1}. ${p.title || T("Untitled")}`, badge: T("Link.Badge.page") }))
      ];
    });
    cats.push({ id: `s:${s.id}`, label: s.title || T("Untitled"), items });
  }
  cats.push({ id: "events", label: T("Lore.Timeline"), items: d.timeline.events.map(e => ({ key: refKey({ type: "event", id: e.id }), label: e.title || T("Untitled"), sub: e.date || yearText(e.year), badge: yearText(e.year) })) });
  cats.push({ id: "quests", label: T("Tab.Quests"), items: d.quests.map(q => ({ key: refKey({ type: "quest", id: q.id }), label: q.title || T("Untitled"), badge: q.done ? T("Link.Badge.done") : T("Link.Badge.active") })) });
  return cats;
}

/** Caixa grande para escolher o alvo do vínculo: categorias em abas, busca e lista. */
function pickTarget(label: string): Promise<Ref | null> {
  return pickKey(T("Link.PickTitle"), T("Link.PickHelp", { text: label }), categories()).then(k => (k ? parseRef(k) : null));
}

/** Caixa grande com busca e abas de categoria; devolve a `key` do item escolhido (ou null). Usada pelos vínculos e por «Trazer do Dramatis». */
export function pickKey(title: string, help: string, cats: Category[]): Promise<string | null> {
  const root = shell.root;
  if (!root || !cats.some(c => c.items.length)) { notify().info(T("Link.NoTargets")); return Promise.resolve(null); }
  return new Promise(resolve => {
    let cat = cats.find(c => c.items.length)!.id, q = "";
    const back = el("div", "km-modal km-picker-back"), box = el("div", "km-picker");
    const done = (r: string | null): void => { back.remove(); resolve(r); };
    back.addEventListener("click", e => { if (e.target === back) done(null); });
    box.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); done(null); } });
    const search = el("input", "km-picker-search", null, { type: "search", placeholder: T("Link.Search"), autocomplete: "off" });
    const tabs = el("div", "km-subtabs km-picker-tabs"), list = el("div", "km-picker-list");
    const draw = (): void => {
      tabs.replaceChildren(); list.replaceChildren();
      const needle = q.trim().toLocaleLowerCase();
      for (const c of cats) {
        const n = needle ? c.items.filter(i => i.label.toLocaleLowerCase().includes(needle)).length : c.items.length;
        const b = el("button", `km-subtab${c.id === cat ? " sel" : ""}${n ? "" : " km-dim"}`, `${c.label} (${n})`, { type: "button" });
        b.addEventListener("click", () => { cat = c.id; draw(); });
        tabs.append(b);
      }
      const cur = cats.find(c => c.id === cat), shown = (cur?.items ?? []).filter(i => !needle || i.label.toLocaleLowerCase().includes(needle));
      if (!shown.length) list.append(el("p", "km-note", T(needle ? "Link.NoMatch" : "Link.EmptyCat")));
      for (const i of shown) {
        const row = el("button", "km-pick km-focus", null, { type: "button" });
        row.append(el("span", "km-pick-name", i.label));
        if (i.sub) row.append(el("small", "km-pick-sub", i.sub));
        if (i.badge) row.append(el("span", "km-pick-badge", i.badge));
        row.addEventListener("click", () => done(i.key));
        list.append(row);
      }
    };
    search.addEventListener("input", () => { q = search.value; draw(); });
    const head = el("div", "km-picker-head");
    head.append(el("h3", null, title), el("p", "km-note", help));
    const foot = el("div", "km-tools"); foot.append(button(T("Link.Cancel"), () => done(null)));
    box.append(head, search, tabs, list, foot);
    back.append(box); root.append(back);
    draw(); search.focus();
  });
}

/* ---------------------------------------------------------------- texto com vínculos */

const REF_ICON: Record<RefType, string> = { npc: "◈", person: "❖", book: "❡", quest: "⚑", event: "⌛" };

function linkNode(label: string, ref: Ref, edit: boolean): HTMLElement {
  const n = el(edit ? "span" : "button", `km-link km-link-${ref.type}`, label);
  n.dataset["ref"] = refKey(ref);
  n.title = T(`Link.Type.${ref.type}`);
  if (edit) n.contentEditable = "false";
  else { (n as HTMLButtonElement).type = "button"; n.addEventListener("click", ev => { ev.stopPropagation(); openRef(ref); }); n.addEventListener("mouseenter", () => Sound.hover()); }
  n.style.setProperty("--ico", `"${REF_ICON[ref.type]}"`);
  return n;
}

/** Texto do campo → texto guardado (com os marcadores). */
function serialize(root: HTMLElement): string {
  let out = "";
  const walk = (node: Node, first: boolean): void => {
    if (node.nodeType === Node.TEXT_NODE) { out += (node.textContent ?? "").replace(/\u00a0/g, " "); return; }
    if (!(node instanceof HTMLElement)) return;
    if (node.dataset["ref"]) { const ref = parseRef(node.dataset["ref"]); const t = cleanLabel(node.textContent ?? ""); out += ref && t ? makeToken(t, ref) : t; return; }
    if (node.tagName === "BR") { out += "\n"; return; }
    const block = node.tagName === "DIV" || node.tagName === "P";
    if (block && !first && !out.endsWith("\n")) out += "\n";
    node.childNodes.forEach((c, i) => walk(c, i === 0 && first));
  };
  root.childNodes.forEach((c, i) => walk(c, i === 0));
  return out.replace(/\n+$/, "");
}

/** Parágrafo da Lore: jogadores veem os trechos vinculados clicáveis; o Mestre (modo edição) edita e vincula. */
export function loreText(value: string, onSave: (v: string) => unknown, placeholder: string): { box: HTMLElement; tools: HTMLElement | null } {
  const data = Store.data, npcIds = new Set(Store.allNpcs().map(n => n.id)), edit = editing();
  const e = el("p", "km-text");
  for (const seg of parseSegments(value)) {
    if (seg.ref && (edit || refExists(data, seg.ref, npcIds))) e.append(linkNode(seg.text, seg.ref, edit));
    else e.append(document.createTextNode(seg.text));      // alvo que o leitor não pode ver (ou que sumiu): texto simples, sem entregar que havia vínculo
  }
  if (!edit) { if (!value) e.classList.add("km-empty"); return { box: e, tools: null }; }

  e.contentEditable = "plaintext-only";
  e.spellcheck = true;
  e.dataset["ph"] = placeholder;
  e.classList.add("km-editable");
  let saved = value;
  const save = async (v: string): Promise<void> => {
    if (v === saved) return;
    saved = v;
    try { await onSave(v); } catch (err) { console.error("dnd-concept menu |", err); notify().error(T("Err.Save", { msg: (err as Error).message })); }
  };
  e.addEventListener("keydown", ev => { ev.stopPropagation(); if (ev.key === "Escape") { ev.preventDefault(); e.blur(); } });
  e.addEventListener("blur", () => { void save(serialize(e)); });
  e.addEventListener("click", ev => {          // no modo edição, clicar num vínculo o seleciona (para «Desvincular»)
    const t = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-ref]");
    if (t) { const r = document.createRange(); r.selectNode(t); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
  });

  const range = (): Range | null => {
    const s = getSelection(); if (!s || !s.rangeCount) return null;
    const r = s.getRangeAt(0);
    return e.contains(r.commonAncestorContainer) ? r : null;
  };
  const tools = el("div", "km-tools km-linktools");
  const keepSelection = (b: HTMLElement): void => { b.addEventListener("mousedown", ev => ev.preventDefault()); };
  const link = button(T("Link.Make"), () => void (async () => {
    const r = range();
    if (!r || r.collapsed) { notify().warn(T("Link.SelectFirst")); return; }
    const label = cleanLabel(r.toString());
    if (!label) { notify().warn(T("Link.SelectFirst")); return; }
    if ([...e.querySelectorAll("[data-ref]")].some(n => r.intersectsNode(n))) { notify().warn(T("Link.Overlap")); return; }
    const keep = r.cloneRange();
    const ref = await pickTarget(label);
    if (!ref) return;
    const s = getSelection(); s?.removeAllRanges(); s?.addRange(keep);
    keep.deleteContents();
    keep.insertNode(linkNode(label, ref, true));
    e.normalize();
    Sound.ok();
    await save(serialize(e));
    nav.refresh();
  })());
  const unlink = button(T("Link.Remove"), () => void (async () => {
    const r = range(); if (!r) { notify().warn(T("Link.SelectFirst")); return; }
    const hit = [...e.querySelectorAll<HTMLElement>("[data-ref]")].filter(n => r.intersectsNode(n));
    if (!hit.length) { notify().warn(T("Link.SelectFirst")); return; }
    for (const n of hit) n.replaceWith(document.createTextNode(n.textContent ?? ""));
    e.normalize();
    await save(serialize(e));
    nav.refresh();
  })());
  keepSelection(link); keepSelection(unlink);
  tools.append(link, unlink);
  return { box: e, tools };
}

/** Bloco «citado em» de uma ficha: as páginas da Lore que mencionam o alvo, cada uma clicável. Null se ninguém cita. */
export function mentionsBox(type: RefType, id: string, collapsed = false): HTMLElement | null {
  const d = Store.data;
  const targets: { type: RefType; id: string }[] = [{ type, id }];
  if (type === "npc") for (const p of d.people) { if (p.npc === id) targets.push({ type: "person", id: p.id }); }
  if (type === "person") { const npc = d.people.find(p => p.id === id)?.npc; if (npc) targets.push({ type: "npc", id: npc }); }
  const list = findMentionsAny(d, targets);
  if (!list.length) return null;
  // «Citado em» recolhido (linha do tempo): só abre quando alguém clica.
  const box = el(collapsed ? "details" : "div", "km-mentions");
  box.append(collapsed ? el("summary", null, `${T("Link.MentionedIn")} (${list.length})`) : el("h4", null, T("Link.MentionedIn")));
  for (const m of list) box.append(button(`${m.bookTitle || T("Untitled")} › ${m.page + 1}. ${m.pageTitle || T("Untitled")}`, () => openRef({ type: "book", id: m.bookId, n: m.page }), "km-mention km-focus"));
  return box;
}
