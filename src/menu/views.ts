/** Menu do sistema (ADR-089/091): telas Grupo, Lore (com as árvores genealógicas), Idiomas, Dramatis Personae (lista e janela do NPC) e Quests, mais o envio de um ator ao menu. */
import { ATTITUDES, attitudeOf, type Attitude, bookDescendants, bookPath, catChildren, catDescendants, catPath, childBooks, descendantIds, questRoots, type LoreBook, type LoreSection, type MenuNpc, type Quest } from "./data.js";
import { act, button, confirmar, editing, el, field, nav, perguntar, pickImage, select, shell, state, TIMELINE_SECTION, TREES_SECTION } from "./dom.js";
import { applyPos, FALLBACK_IMG, openFrame, POS_PICTURE, POS_PORTRAIT } from "./frame.js";
import { esc, G, isGM, notify, partyMembers, T, type Doc } from "./foundry.js";
import { loreText, mentionsBox, showPerson } from "./links.js";
import { Sound } from "./sound.js";
import { Store } from "./store.js";
import { renderTimeline } from "./timeline.js";
import { renderTrees } from "./tree.js";

const HERO_COLORS = ["#3b4f8a", "#7a3b2e", "#2f6b4f", "#8a6a2e", "#5a2a44", "#2a5a5a"];
const panel = (): HTMLElement => shell.panel as HTMLElement;
const newId = (): string => foundry.utils.randomID();

/* ---------------------------------------------------------------- Grupo */

export function renderGroup(): void {
  const members = partyMembers();
  if (!members.length) { panel().append(el("p", "km-note", T("Group.Empty"))); return; }
  const frames = Store.data.frames;

  if (editing()) {
    const row = el("div", "km-tools km-toprow");
    row.append(el("span", "km-note km-inlinelabel", T("Group.FrameLabel")));
    for (const actor of members) {
      row.append(button(actor.name, () => openFrame({
        title: T("Group.FrameTitle", { name: actor.name }), src: actor.img || FALLBACK_IMG, pos: frames[actor.id] ?? null, def: POS_PORTRAIT, aspect: "3/5",
        save: pos => Store.update(d => { d.frames[actor.id] = pos; })
      })));
    }
    panel().append(row);
  }

  const cards = el("div", "km-cards");
  members.forEach((actor, i) => {
    const card = el("button", "km-hero km-focus", null, { type: "button", "aria-label": T("Group.OpenSheet", { name: actor.name }) });
    card.style.setProperty("--c", HERO_COLORS[i % HERO_COLORS.length] ?? "#3b4f8a");
    card.style.setProperty("--i", String(i));
    const img = applyPos(el("img", "km-art", null, { alt: "", src: actor.img || FALLBACK_IMG }), frames[actor.id], POS_PORTRAIT);
    const id = actor.system["identity"] as { race?: string; className?: string; level?: number | null } | undefined;
    // Raça e classe vêm dos itens da ficha (como a própria ficha faz); os campos de texto da identidade ficam de reserva.
    const itemName = (cat: string): string => actor.items?.contents.find(i => i.system["category"] === cat)?.name ?? "";
    const race = itemName("race") || String(id?.race ?? "").trim(), cls = itemName("class") || String(id?.className ?? "").trim();
    const info = el("div", "km-info");
    if (race || cls) info.append(el("small", "km-rc", [race, cls].filter(Boolean).join(" · ")));
    if (id?.level) info.append(el("small", "km-lv", T("Group.Level", { n: id.level })));
    info.prepend(el("span", "km-nm", actor.name));
    card.append(img, info);
    card.addEventListener("mouseenter", () => Sound.hover());
    card.addEventListener("click", () => {
      if (actor.testUserPermission && !actor.testUserPermission(G().user, "OBSERVER")) { notify().warn(T("Group.NoPermission")); return; }
      Sound.ok();
      // A ficha abre POR CIMA do menu, que continua aberto (o menu fica em z-index 80; a janela sobe acima dele).
      void Promise.resolve(actor.sheet?.render({ force: true })).then(() => {
        const win = (actor.sheet as { element?: HTMLElement } | undefined)?.element;
        if (win?.style && (Number(win.style.zIndex) || 0) < 100) win.style.zIndex = "100";
      }).catch((err: unknown) => console.error("dnd-concept menu |", err));
    });
    cards.append(card);
  });
  panel().append(cards);
}

/* ---------------------------------------------------------------- Lore (abas de seções, cada uma com suas entradas) */

export function renderLore(): void {
  const P = panel();
  const sections = Store.data.lore.sections;
  const onTrees = state.section === TREES_SECTION, onTime = state.section === TIMELINE_SECTION, special = onTrees || onTime;
  const section: LoreSection = (special ? null : sections.find(s => s.id === state.section)) ?? sections[0]!;
  if (!special && section.id !== state.section) { state.section = section.id; state.book = null; state.page = 0; }
  const sid = section.id;

  // Abas das seções (ex.: Histórias, Personagens, Locais, Facções): o Mestre cria, renomeia e exclui
  const strip = el("div", "km-subtabs");
  for (const s of sections) {
    const b = el("button", `km-subtab${s.id === sid && !special ? " sel" : ""}`, s.title || T("Untitled"), { type: "button" });
    b.addEventListener("click", () => { if (s.id !== sid || special) { state.section = s.id; state.book = null; state.page = 0; state.flip = "fade"; nav.refresh(true); } });
    strip.append(b);
  }
  const treesTab = el("button", `km-subtab km-subtab-trees${onTrees ? " sel" : ""}`, T("Lore.Trees"), { type: "button" });
  treesTab.addEventListener("click", () => { if (!onTrees) { state.section = TREES_SECTION; state.flip = "fade"; nav.refresh(true); } });
  strip.append(treesTab);
  const timeTab = el("button", `km-subtab km-subtab-trees${onTime ? " sel" : ""}`, T("Lore.Timeline"), { type: "button" });
  timeTab.addEventListener("click", () => { if (!onTime) { state.section = TIMELINE_SECTION; state.flip = "fade"; nav.refresh(true); } });
  strip.append(timeTab);
  P.append(strip);
  if (onTrees) { renderTrees(P); return; }
  if (onTime) { renderTimeline(P); return; }
  if (editing()) {
    const row = el("div", "km-tools km-toprow");
    row.append(button(T("Lore.NewSection"), () => void act(async () => {
      const title = await perguntar(T("Lore.NewSectionTitle"), T("Lore.NewSectionLabel")); if (!title) return;
      const id = newId();
      await Store.update(d => { d.lore.sections.push({ id, title, books: [] }); });
      state.section = id; state.book = null; state.page = 0;
    })));
    row.append(button(T("Lore.RenameSection"), () => void act(async () => {
      const title = await perguntar(T("Lore.RenameSection"), T("NewName"), section.title);
      if (title) await Store.update(d => { const s = d.lore.sections.find(x => x.id === sid); if (s) s.title = title; });
    })));
    if (sections.length > 1) row.append(button(T("Lore.DeleteSection"), async () => {
      const n = section.books.length;
      if (await confirmar(T("Lore.DeleteSection"), T(n ? "Lore.DeleteSectionAsk2" : "Lore.DeleteSectionAsk", { name: section.title, n }))) {
        void act(async () => { await Store.update(d => { d.lore.sections = d.lore.sections.filter(s => s.id !== sid); }); state.section = null; state.book = null; state.page = 0; });
      }
    }, "km-btn km-danger"));
    P.append(row);
  }

  const books = section.books;
  const book: LoreBook | null = books.find(b => b.id === state.book) ?? childBooks(books, "")[0] ?? books[0] ?? null;
  if ((book?.id ?? null) !== state.book) { state.book = book?.id ?? null; state.page = 0; }
  for (let p = book; p?.parent;) { state.shelfOpen.add(p.parent); p = books.find(x => x.id === p!.parent) ?? null; }   // abre as pastas até a entrada aberta

  const wrap = el("div", "km-lore");
  const shelf = el("aside", "km-shelf");
  shelf.append(el("h3", null, section.title));
  // Toda entrada pode ser também uma «pasta»: as subentradas aparecem recuadas embaixo dela.
  const drawLevel = (parent: string, depth: number): void => {
    for (const b of childBooks(books, parent)) {
      const sub = childBooks(books, b.id), open = state.shelfOpen.has(b.id);
      const spine = el("button", `km-spine km-focus${b.id === book?.id ? " sel" : ""}${sub.length ? " km-haskids" : ""}`, null, { type: "button" });
      if (depth) { spine.style.marginLeft = `${depth * 14}px`; spine.style.width = `calc(100% - ${depth * 14}px)`; }
      if (sub.length) spine.append(el("span", "km-caret", open ? "▾" : "▸"));
      spine.append(document.createTextNode(b.title || T("Untitled")));
      spine.addEventListener("click", () => {
        const was = b.id === state.book;
        if (sub.length) { if (was && open) state.shelfOpen.delete(b.id); else state.shelfOpen.add(b.id); }   // 1.º clique abre; clicar de novo na aberta recolhe
        if (!was) { state.book = b.id; state.page = 0; state.flip = "fade"; Sound.page(); }
        nav.refresh(true);
      });
      shelf.append(spine);
      if (open) drawLevel(b.id, depth + 1);
    }
  };
  drawLevel("", 0);
  if (!books.length) shelf.append(el("p", "km-note", T("Lore.ShelfEmpty")));
  if (editing()) {
    shelf.append(button(T("Lore.NewEntry"), () => void act(async () => {
      const title = await perguntar(T("Lore.NewEntryTitle"), T("Lore.NewEntryLabel"), T("Lore.NewEntryDefault")); if (!title) return;
      const id = newId();
      await Store.update(d => { d.lore.sections.find(s => s.id === sid)?.books.push({ id, title, pages: [], parent: "" }); });   // começa em branco
      state.book = id; state.page = 0;
    }), "km-btn km-wide"));
  }
  wrap.append(shelf);

  const main = el("div", "km-lore-main");
  if (!book) { main.append(el("p", "km-note", isGM() ? T("Lore.EmptyGm") : T("Lore.EmptyPlayer"))); wrap.append(main); P.append(wrap); return; }
  const pages = book.pages, bid = book.id;
  const editBook = (fn: (b: LoreBook) => void): Promise<unknown> => Store.update(d => { const b = d.lore.sections.find(s => s.id === sid)?.books.find(x => x.id === bid); if (b) fn(b); });

  const head = el("div", "km-bookhead");
  head.append(field("h3", book.title, v => editBook(b => { b.title = v; }), { placeholder: T("TitlePh"), cls: "km-booktitle" }));
  if (editing()) {
    head.append(button(T("Lore.NewSub"), () => void act(async () => {
      const title = await perguntar(T("Lore.NewSub"), T("Lore.NewSubLabel", { name: book.title }), T("Lore.NewEntryDefault")); if (!title) return;
      const id = newId();
      await Store.update(d => { d.lore.sections.find(s => s.id === sid)?.books.push({ id, title, pages: [], parent: bid }); });
      state.shelfOpen.add(bid); state.book = id; state.page = 0;
    })));
    if (books.length > 1) head.append(button(T("Lore.MoveEntry"), () => void act(async () => {
      const blocked = bookDescendants(books, bid); blocked.add(bid);
      const opts: [string, string][] = [["", T("Lore.MoveRoot")], ...books.filter(b => !blocked.has(b.id)).map((b): [string, string] => [b.id, bookPath(books, b.id) || T("Untitled")])];
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: T("Lore.MoveEntry") },
        content: `<div class="form-group"><label>${esc(T("Lore.MoveTo"))}</label><select name="p">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === book.parent ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`,
        ok: { label: T("Ok") }, rejectClose: false
      });
      if (!r) return;
      const to = typeof r["p"] === "string" ? r["p"] : "";
      await editBook(b => { b.parent = to; });
      if (to) state.shelfOpen.add(to);
    })));
    head.append(button(T("Lore.DeleteEntry"), async () => {
      if (await confirmar(T("Lore.DeleteEntry"), T("Lore.DeleteEntryAsk", { name: book.title }))) {
        // As subentradas não somem: sobem para a pasta de quem foi excluído.
        void act(async () => { await Store.update(d => { const s = d.lore.sections.find(x => x.id === sid); if (!s) return; for (const b of s.books) if (b.parent === bid) b.parent = book.parent; s.books = s.books.filter(b => b.id !== bid); }); state.book = book.parent || null; state.page = 0; });
      }
    }, "km-btn km-danger"));
  }
  main.append(head);

  // O Mestre pode ir até uma folha em branco logo após a última página, para acrescentar outra.
  const maxPage = (): number => Math.max(0, pages.length - (editing() ? 0 : 1));
  state.page = Math.max(0, Math.min(state.page, maxPage()));
  state.page -= state.page % 2;                     // sempre começa numa página par (esquerda)

  const makePage = (idx: number): HTMLElement => {
    const page = el("div", "km-page"), p = pages[idx];
    if (!p) {
      page.classList.add("km-blank");
      if (editing() && idx === pages.length) page.append(button(T("Lore.AddPage"), () => void act(async () => {
        await editBook(b => { b.pages.push({ title: T("Lore.NewPage"), text: "", img: "", imgPos: null }); });
        state.page = idx - (idx % 2);
      })));
      return page;
    }
    page.append(field("h3", p.title, v => editBook(b => { const x = b.pages[idx]; if (x) x.title = v; }), { placeholder: T("TitlePh") }));
    if (p.img) {
      const pic = el("div", "km-pageimg"), inner = el("div", "km-pageimg-in");          // máscara de bordas irregulares + mistura com o papel
      inner.append(applyPos(el("img", "km-sepia", null, { alt: "", src: p.img }), p.imgPos, POS_PICTURE));
      pic.append(inner); page.append(pic);
    }
    const txt = loreText(p.text, v => editBook(b => { const x = b.pages[idx]; if (x) x.text = v; }), T("Lore.TextPh"));
    page.append(txt.box);
    if (editing()) {
      const row = el("div", "km-tools");
      if (txt.tools) row.append(...txt.tools.children);
      row.append(button(p.img ? T("Lore.ChangeImage") : T("Lore.AddImage"), () => pickImage(p.img, path => void act(() => editBook(b => { const x = b.pages[idx]; if (x) { x.img = path; x.imgPos = null; } })))));
      if (p.img) {
        row.append(button(T("Frame.Button"), () => openFrame({
          title: T("Lore.FrameTitle"), src: p.img, pos: p.imgPos, def: POS_PICTURE, aspect: "16/10", paper: true,
          save: pos => editBook(b => { const x = b.pages[idx]; if (x) x.imgPos = pos; })
        })));
        row.append(button(T("Lore.RemoveImage"), () => void act(() => editBook(b => { const x = b.pages[idx]; if (x) { x.img = ""; x.imgPos = null; } }))));
      }
      row.append(button(T("Lore.DeletePage"), async () => {
        if (await confirmar(T("Lore.DeletePage"), T("Lore.DeletePageAsk", { name: p.title }))) void act(() => editBook(b => { b.pages.splice(idx, 1); }));
      }, "km-btn km-danger"));
      page.append(row);
    }
    page.append(el("p", "km-pg", String(idx + 1)));
    return page;
  };

  // A página que vira depende do sentido: para a frente a nova página da esquerda vem «de cima da direita»; para trás, a da direita vem «de cima da esquerda».
  const flip = state.flip ?? "none";
  state.flip = null;
  const bookEl = el("div", `km-book km-turn-${flip}`);
  bookEl.append(makePage(state.page), makePage(state.page + 1));
  const pager = el("div", "km-pager");
  const go = (d: number): void => {
    const x = Math.max(0, Math.min(maxPage(), state.page + d));
    if (x - (x % 2) !== state.page) { state.flip = d > 0 ? "next" : "prev"; state.page = x - (x % 2); Sound.page(); nav.refresh(true); }
  };
  const prev = button(T("Lore.Prev"), () => go(-2)), next = button(T("Lore.Next"), () => go(2));
  prev.classList.add("km-focus"); next.classList.add("km-focus");
  prev.disabled = state.page <= 0;
  next.disabled = state.page + 2 > maxPage();
  pager.append(prev, next);
  main.append(bookEl, pager);
  wrap.append(main);
  P.append(wrap);
}

/* ---------------------------------------------------------------- Idiomas (reservado: ainda sem conteúdo) */

export function renderLanguages(): void {
  const box = el("div", "km-soon");
  box.append(el("div", "km-soon-ico", "✎"), el("p", "km-note", T("Lang.Soon")));
  panel().append(box);
}

/* ---------------------------------------------------------------- Dramatis Personae (abas) */

export function renderNpcs(): void {
  const P = panel();
  const cats = Store.data.npcCats, list = Store.allNpcs();
  // Jogadores só veem abas que tenham alguém revelado (uma aba vazia entregaria que há segredos); uma pasta aparece se algo dentro dela aparece.
  const own = (id: string): number => list.filter(n => n.cat === id).length;
  const total = (id: string): number => own(id) + [...catDescendants(cats, id)].reduce((a, c) => a + own(c), 0);
  const gm = isGM();
  const shown = gm ? cats : cats.filter(c => total(c.id) > 0);
  if (!shown.some(c => c.id === state.npcCat)) state.npcCat = shown.find(c => !c.parent)?.id ?? shown[0]?.id ?? null;

  // Uma fileira de abas para cada nível aberto: as principais, depois as de dentro da aba escolhida, e assim por diante.
  const chain: string[] = [];
  for (let c = cats.find(x => x.id === state.npcCat); c && chain.length < 20; c = cats.find(x => x.id === c!.parent)) chain.unshift(c.id);
  const levels: string[] = [""];
  for (const id of chain) levels.push(id);
  for (const parent of levels) {
    const row = shown.filter(c => c.parent === parent);
    if (!row.length) continue;
    const strip = el("div", `km-subtabs${parent ? " km-treetabs-in" : ""}`);
    for (const c of row) {
      const kids = catChildren(cats, c.id).some(k => shown.includes(k));
      const b = el("button", `km-subtab${chain.includes(c.id) ? " sel" : ""}${kids ? " km-folder" : ""}`, `${kids ? "📁 " : ""}${c.name} (${total(c.id)})`, { type: "button" });
      b.addEventListener("click", () => { if (c.id !== state.npcCat) { state.npcCat = c.id; nav.refresh(true); } });
      strip.append(b);
    }
    P.append(strip);
  }

  if (editing()) {
    const row = el("div", "km-tools km-toprow");
    row.append(button(T("Npc.NewTab"), () => void act(async () => {
      const name = await perguntar(T("Npc.NewTabTitle"), T("Npc.NewTabLabel"));
      if (name) state.npcCat = await Store.addCat(name);
    })));
    const cat = cats.find(c => c.id === state.npcCat);
    if (cat) {
      row.append(button(T("Npc.NewSubTab"), () => void act(async () => {
        const name = await perguntar(T("Npc.NewSubTab"), T("Npc.NewSubTabLabel", { name: cat.name }));
        if (name) state.npcCat = await Store.addCat(name, cat.id);
      })));
      if (cats.length > 1) row.append(button(T("Npc.MoveTab"), () => void act(async () => {
        const blocked = catDescendants(cats, cat.id); blocked.add(cat.id);
        const opts: [string, string][] = [["", T("Npc.MoveTabRoot")], ...cats.filter(c => !blocked.has(c.id)).map((c): [string, string] => [c.id, catPath(cats, c.id)])];
        const r = await foundry.applications.api.DialogV2.input({
          window: { title: T("Npc.MoveTab") },
          content: `<div class="form-group"><label>${esc(T("Npc.MoveTabTo"))}</label><select name="p">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === cat.parent ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`,
          ok: { label: T("Ok") }, rejectClose: false
        });
        if (!r) return;
        const to = typeof r["p"] === "string" ? r["p"] : "";
        await Store.update(d => { const c = d.npcCats.find(x => x.id === cat.id); if (c) c.parent = d.npcCats.some(x => x.id === to) ? to : ""; });
      })));
      row.append(button(T("Npc.RenameTab"), () => void act(async () => {
        const name = await perguntar(T("Npc.RenameTab"), T("NewName"), cat.name);
        if (name) await Store.update(d => { const c = d.npcCats.find(x => x.id === cat.id); if (c) c.name = name; });
      })));
      if (cats.length > 1) row.append(button(T("Npc.DeleteTab"), async () => {
        if (await confirmar(T("Npc.DeleteTab"), T("Npc.DeleteTabAsk", { name: cat.name }))) void act(async () => { await Store.deleteCat(cat.id); state.npcCat = null; });
      }, "km-btn km-danger"));
    }
    row.append(button(T("Npc.Blank"), () => void act(async () => { const opts: Partial<MenuNpc> = state.npcCat ? { cat: state.npcCat } : {}; state.modal = { npc: await Store.addNpc(opts) }; })));
    row.append(button(T("Npc.FromActor"), () => void act(async () => {
      const npcs = G().actors.contents.filter(a => a.type === "creature").sort((a, b) => a.name.localeCompare(b.name));
      if (!npcs.length) { notify().info(T("Npc.NoCreatures")); return; }
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: T("Npc.AddTitle") },
        content: `<div class="form-group"><label>${esc(T("Npc.Actor"))}</label><select name="actor">${npcs.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("")}</select></div>`,
        ok: { label: T("Npc.Add") }, rejectClose: false
      });
      const a = r && G().actors.get(String(r["actor"]));
      if (a) { const opts: Partial<MenuNpc> = { name: a.name, img: a.img ?? "", actorId: a.id }; if (state.npcCat) opts.cat = state.npcCat; state.modal = { npc: await Store.addNpc(opts) }; }   // só nome e imagem; nada da ficha
    })));
    P.append(row);
  }

  const mine = list.filter(n => n.cat === state.npcCat);
  if (!mine.length) {
    const hasKids = catChildren(cats, state.npcCat ?? "").length > 0;
    P.append(el("p", "km-note", hasKids ? T("Npc.FolderHint") : editing() ? T("Npc.EmptyGm") : T("Npc.EmptyPlayer"))); return;
  }
  const grid = el("div", "km-npcs");
  mine.forEach((n, i) => {
    const c = el("button", `km-npc km-focus${n.revealed ? "" : " km-hid"}${attitudeOf(n) ? ` km-att-${attitudeOf(n)}` : ""}`, null, { type: "button" });
    c.style.setProperty("--i", String(i));
    const pic = el("div", "km-npc-img");
    pic.append(applyPos(el("img", null, null, { alt: "", src: n.img || FALLBACK_IMG }), n.imgPos, POS_PORTRAIT));
    c.append(pic, el("span", null, n.name + (n.revealed ? "" : T("Npc.HiddenSuffix"))));
    c.addEventListener("mouseenter", () => Sound.hover());
    c.addEventListener("click", () => { Sound.ok(); state.modal = { npc: n.id }; nav.renderModal(); });
    grid.append(c);
  });
  P.append(grid);
}

/** Texto da janela do NPC com vínculos; os botões «Vincular/Desvincular» ficam logo abaixo do texto (só no modo edição). */
function npcText(value: string, onSave: (v: string) => unknown, placeholder: string): DocumentFragment {
  const { box, tools } = loreText(value, onSave, placeholder);
  const frag = document.createDocumentFragment();
  frag.append(box);
  if (tools) frag.append(tools);
  return frag;
}

/** Janela do NPC: imagem à esquerda; «Quem é» e «História» à direita. Tudo editável pelo Mestre. */
export function renderNpcModal(id: string): void {
  const root = shell.root; if (!root) return;
  const n = Store.allNpcs().find(x => x.id === id);
  if (!n) { state.modal = null; return; }                // sumiu (ocultado ou excluído): fecha

  const back = el("div", "km-modal");
  back.addEventListener("click", e => { if (e.target === back) { Sound.back(); nav.closeModal(); } });
  const win = el("div", "km-win"), left = el("div", "km-win-img"), pic = el("div", "km-frame km-frame-static");
  pic.append(applyPos(el("img", null, null, { alt: "", src: n.img || FALLBACK_IMG }), n.imgPos, POS_PORTRAIT));
  left.append(pic);
  const save = (patch: Partial<MenuNpc>): Promise<void> => Store.updateNpc(id, patch);
  if (editing()) {
    const row = el("div", "km-tools");
    row.append(button(T("Npc.ChangeImage"), () => pickImage(n.img, path => void act(async () => { await save({ img: path, imgPos: null }); nav.renderModal(); }, false))));
    row.append(button(T("Frame.Button"), () => openFrame({
      title: T("Group.FrameTitle", { name: n.name }), src: n.img || FALLBACK_IMG, pos: n.imgPos, def: POS_PORTRAIT, aspect: "4/5",
      back: { npc: id }, save: pos => save({ imgPos: pos })
    })));
    left.append(row);
  }
  const right = el("div", "km-win-text");
  right.append(
    field("h3", n.name, v => save({ name: v }), { placeholder: T("Npc.NamePh") }),
    el("h4", null, T("Npc.Who")), npcText(n.who, v => save({ who: v }), T("Npc.WhoPh")),
    el("h4", null, T("Npc.History")), npcText(n.history, v => save({ history: v }), T("Npc.HistoryPh"))
  );
  const twin = Store.data.people.find(p => p.npc === id && Store.data.trees.some(t => t.members.includes(p.id)));
  if (twin) right.append(button(T("Npc.ViewInTree"), () => { nav.closeModal(); showPerson(twin.id); }, "km-btn km-wide km-focus"));
  const cited = mentionsBox("npc", id);
  if (cited) right.append(cited);
  const tools = el("div", "km-tools");
  if (editing()) {
    tools.append(select(Store.data.npcCats.map((c): [string, string] => [c.id, catPath(Store.data.npcCats, c.id)]), n.cat, v => void act(async () => { await save({ cat: v }); state.npcCat = v; }), "km-select km-inline"));
    tools.append(select([["", T("Npc.Att.none")], ...ATTITUDES.map((a): [string, string] => [a, T(`Npc.Att.${a}`)])], attitudeOf(n), v => void act(() => save({ attitude: v as "" | Attitude })), "km-select km-inline km-attsel"));
    tools.append(button(n.revealed ? T("Npc.Hide") : T("Npc.Reveal"), () => { Sound.ok(); void act(async () => { await Store.setRevealed(id, !n.revealed); nav.renderModal(); }); }));
    tools.append(button(T("Delete"), async () => {
      if (await confirmar(T("Npc.Delete"), T("Npc.DeleteAsk", { name: n.name }))) void act(async () => { await Store.deleteNpc(id); state.modal = null; nav.renderModal(); });
    }, "km-btn km-danger"));
  }
  tools.append(button(T("Back"), () => { Sound.back(); nav.closeModal(); }));
  right.append(tools);
  win.append(left, right);
  back.append(win);
  root.append(back);
}

/* ---------------------------------------------------------------- Quests (lista em escada) */

export function renderQuests(): void {
  const P = panel(), quests = Store.data.quests, byId = new Map(quests.map(q => [q.id, q] as const));
  const kids = (id: string): Quest[] => quests.filter(q => q.parent === id);

  if (editing()) {
    const row = el("div", "km-tools km-toprow");
    row.append(button(T("Quest.New"), () => void act(() => Store.update(d => { d.quests.push({ id: newId(), title: T("Quest.NewTitle"), text: "", done: false, parent: "" }); }))));
    P.append(row);
  }
  const patch = (id: string, fn: (q: Quest) => void): Promise<unknown> => Store.update(d => { const q = d.quests.find(x => x.id === id); if (q) fn(q); });

  const node = (q: Quest, col: boolean, depth: number, seen: Set<string>): HTMLElement => {
    const children = kids(q.id), open = state.open.has(q.id);
    const card = el("div", `km-q${q.done ? " km-done" : ""}`);
    card.style.setProperty("--depth", String(depth));
    const head = el("div", "km-qhead");
    if (children.length) {
      const t = el("button", "km-fold km-focus", `${open ? "▾" : "▸"} ${children.length}`, { type: "button", "aria-expanded": String(open), "aria-label": open ? T("Quest.Collapse") : T("Quest.Expand") });
      t.addEventListener("click", ev => { ev.stopPropagation(); Sound.paper(); if (open) state.open.delete(q.id); else state.open.add(q.id); nav.refresh(); });
      head.append(t);
    } else head.append(el("span", "km-fold km-nofold", "◆"));
    head.append(field("h4", q.title, v => patch(q.id, x => { x.title = v; }), { placeholder: T("TitlePh") }));
    if (q.done !== col) head.append(el("span", "km-badge", q.done ? T("Quest.Done") : T("Quest.Active")));
    card.append(head);

    // Raiz da coluna com origem em outra coluna: diz de onde veio.
    const parent = byId.get(q.parent);
    if (parent && depth === 0) card.append(el("p", "km-origin", T("Quest.Origin", { name: parent.title || T("Untitled") })));
    card.append(field("p", q.text, v => patch(q.id, x => { x.text = v; }), { placeholder: T("Quest.TextPh"), cls: "km-text" }));

    if (editing()) {
      const tools = el("div", "km-tools");
      tools.append(button(q.done ? T("Quest.Reopen") : T("Quest.Finish"), () => { Sound.paper(); void act(() => patch(q.id, x => { x.done = !x.done; })); }));
      tools.append(button(T("Quest.Branch"), () => { state.open.add(q.id); void act(() => Store.update(d => { d.quests.push({ id: newId(), title: T("Quest.NewTitle"), text: "", done: false, parent: q.id }); })); }));
      tools.append(button(T("Delete"), async () => {
        if (await confirmar(T("Quest.Delete"), T("Quest.DeleteAsk", { name: q.title }))) {
          void act(() => Store.update(d => { for (const x of d.quests) if (x.parent === q.id) x.parent = q.parent || ""; d.quests = d.quests.filter(x => x.id !== q.id); }));
        }
      }, "km-btn km-danger"));
      card.append(tools);
      const blocked = descendantIds(quests, q.id);
      const opts: [string, string][] = [["", T("Quest.NoOrigin")], ...quests.filter(x => x.id !== q.id && !blocked.has(x.id)).map((x): [string, string] => [x.id, x.title || T("Untitled")])];
      const org = el("div", "km-origin-edit");
      org.append(el("label", "km-label", T("Quest.OriginLabel")), select(opts, q.parent, v => void act(() => patch(q.id, x => { x.parent = v; }))));
      card.append(org);
    }

    if (open && children.length && !seen.has(q.id) && depth < 12) {
      const sub = el("div", "km-subquests"), next = new Set(seen).add(q.id);
      for (const c of children) sub.append(node(c, col, depth + 1, next));
      card.append(sub);
    }
    return card;
  };

  const wrap = el("div", "km-quests");
  for (const [done, title] of [[false, T("Quest.ActiveCol")], [true, T("Quest.DoneCol")]] as const) {
    const col = el("section");
    col.append(el("h3", null, title));
    const roots = questRoots(quests, done);
    if (!roots.length) col.append(el("p", "km-note", done ? T("Quest.NoneDone") : T("Quest.NoneActive")));
    for (const q of roots) col.append(node(q, done, 0, new Set()));
    wrap.append(col);
  }
  P.append(wrap);
}

/* ---------------------------------------------------------------- enviar ator ao menu */

/** Usado pelo menu de contexto e pelo botão da ficha. Só o Mestre. */
export async function sendActorToMenu(actor: Doc | undefined): Promise<void> {
  if (!isGM() || !actor) return;
  if (Store.allNpcs().some(n => n.actorId === actor.id)) { notify().info(T("Send.Already", { name: actor.name })); return; }
  const cats = Store.data.npcCats;
  const r = await foundry.applications.api.DialogV2.input({
    window: { title: T("Send.Title", { name: actor.name }) },
    content: `
      <div class="form-group"><label>${esc(T("Send.Tab"))}</label><select name="cat">${cats.map(c => `<option value="${esc(c.id)}">${esc(catPath(cats, c.id))}</option>`).join("")}<option value="__new">${esc(T("Send.NewTabOption"))}</option></select></div>
      <div class="form-group"><label>${esc(T("Send.NewTabName"))}</label><input type="text" name="newcat" placeholder="${esc(T("Send.NewTabPh"))}"></div>
      <div class="form-group"><label>${esc(T("Send.Reveal"))}</label><input type="checkbox" name="reveal"></div>`,
    ok: { label: T("Send.Ok") }, rejectClose: false
  });
  if (!r) return;
  try {
    let cat = String(r["cat"]);
    if (cat === "__new") {
      const name = String(r["newcat"] ?? "").trim();
      if (!name) { notify().warn(T("Send.NeedName")); return; }
      cat = await Store.addCat(name);
    }
    await Store.addNpc({ name: actor.name, img: actor.img ?? "", actorId: actor.id, cat }, !!r["reveal"]);
    state.npcCat = cat;
    const tab = Store.data.npcCats.find(c => c.id === cat)?.name ?? "";
    notify().info(T(r["reveal"] ? "Send.DoneRevealed" : "Send.DoneHidden", { name: actor.name, tab }));
    nav.refresh();
  } catch (err) {
    console.error("dnd-concept menu |", err);
    notify().error(T("Err.Send", { msg: (err as Error).message }));
  }
}
