/**
 * Menu do sistema (ADR-091): árvores genealógicas dentro da Lore. Várias árvores; pessoas compartilhadas entre elas; posição automática por geração;
 * zoom e arrastar; três estilos (Diagrama, Retrato, Banner). Só o Mestre (modo edição) altera; jogadores leem. Os dados ficam no mundo (menuData).
 */
import { catPath, relatives, type MenuData, type Person, type Tree, type TreeFolder, type TreeStyle } from "./data.js";
import { act, button, confirmar, editing, el, field, nav, perguntar, pickImage, select, state } from "./dom.js";
import { applyPos, FALLBACK_IMG, POS_PORTRAIT } from "./frame.js";
import { esc, notify, T } from "./foundry.js";
import { loreText, mentionsBox, openRef } from "./links.js";
import { Sound } from "./sound.js";
import { Store } from "./store.js";
import { pickKey, type PickCategory } from "./links.js";
import { plainText } from "./refs.js";
import { layoutTree, type Dims } from "./tree-layout.js";
import { addToTree, blankPerson, bringFamily, candidates, deletePerson, importNpc, relate, removeFromTree, unlink, type Graph, type Kind } from "./tree-ops.js";

/** Só o estilo banner: retrato em cima, nome e títulos COMPLETOS embaixo (o cartão cresce em largura e altura para caber). */
const DIMS: Record<TreeStyle, Dims> = {
  banner: { w: 176, h: 330, gapX: 52, gapY: 80, partnerGap: 40 }
};
const PAD = 60, Z_MIN = 0.25, Z_MAX = 2.5;
/** Cores das linhas de cada família (a cor vem de quem origina a linha; sempre a mesma para a mesma pessoa). */
const LINE_COLORS = ["#d5b681", "#e0705c", "#6fb4d6", "#8cc07a", "#c88ad8", "#e8a24c", "#5fc2b0", "#d9798f"];
const autoColor = (id: string): string => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return LINE_COLORS[h % LINE_COLORS.length]!; };
/** Cor da família: a escolhida, senão uma automática estável. */
const familyColor = (t: Tree): string => t.lineColor || autoColor(t.id);
/** Cor de uma linha: a dela, senão a do grupo de irmãos, senão a da família. */
const colorOf = (t: Tree, key: string, parent?: string): string => t.lines[key] ?? (parent ? t.lines[parent] : undefined) ?? familyColor(t);
const newId = (): string => foundry.utils.randomID();

/* ---------------------------------------------------------------- desfazer / refazer (só nesta sessão do Mestre) */

type Snap = { people: Person[]; trees: Tree[]; treeFolders: TreeFolder[] };
type Gr = Graph & { treeFolders: TreeFolder[] };
const hist = { undo: [] as Snap[], redo: [] as Snap[] };
const snap = (d: MenuData): Snap => structuredClone({ people: d.people, trees: d.trees, treeFolders: d.treeFolders });

/** Aplica uma edição de árvore. `fn` devolve a chave de erro (Tree.Err.*) para recusar sem gravar nada. */
async function mutate(fn: (g: Gr) => string | null | void): Promise<boolean> {
  const probe = structuredClone(Store.data) as Gr;
  const err = fn(probe);
  if (err) { notify().warn(T(err)); return false; }
  hist.undo.push(snap(Store.data)); hist.redo.length = 0;
  if (hist.undo.length > 60) hist.undo.shift();
  await Store.update(d => { fn(d); });
  return true;
}
async function travel(from: Snap[], to: Snap[]): Promise<void> {
  const s = from.pop(); if (!s) return;
  to.push(snap(Store.data));
  await Store.update(d => { d.people = structuredClone(s.people); d.trees = structuredClone(s.trees); d.treeFolders = structuredClone(s.treeFolders); });
}

/* ---------------------------------------------------------------- escolher / criar pessoa */

type Pick = { id: string } | { name: string } | null;
/** Pergunta «quem?»: alguém que já existe ou um nome novo (como no Cythera). */
async function askPerson(title: string, text: string, pool: Person[]): Promise<Pick> {
  const opts = [`<option value="">${esc(T("Tree.NewPersonOpt"))}</option>`, ...pool.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`)].join("");
  const r = await foundry.applications.api.DialogV2.input({
    window: { title },
    content: `<p>${esc(text)}</p>${pool.length ? `<div class="form-group"><label>${esc(T("Tree.Existing"))}</label><select name="id">${opts}</select></div>` : ""}<div class="form-group"><label>${esc(T("Tree.NewName"))}</label><input type="text" name="name" autofocus></div>`,
    ok: { label: T("Ok") }, rejectClose: false
  });
  if (!r) return null;
  const id = typeof r["id"] === "string" ? r["id"] : "", name = typeof r["name"] === "string" ? r["name"].trim() : "";
  if (name) return { name };            // um nome digitado vale mais que a lista
  return id ? { id } : null;
}

/* ---------------------------------------------------------------- tela */

export function renderTrees(P: HTMLElement): void {
  const data = Store.data, trees = data.trees, edit = editing();

  // Abas das árvores (como as abas de Lore); o Mestre cria, renomeia e exclui.
  // Pastas (ex.: «Alexandria» reúne as casas da cidade): a primeira fileira tem as pastas e as árvores soltas; a segunda, as árvores da pasta aberta.
  const folders = data.treeFolders;
  const loose = trees.filter(t => !folders.some(f => f.id === t.folder));
  // Sem árvores soltas, a primeira pasta já vem aberta (senão a tela ficaria vazia).
  const folder = folders.find(f => f.id === state.tree.folder) ?? (loose.length ? null : folders[0] ?? null);
  state.tree.folder = folder?.id ?? null;
  const tabBtn = (label: string, sel: boolean, go: () => void, cls = ""): HTMLElement => {
    const b = el("button", `km-subtab${sel ? " sel" : ""}${cls}`, label, { type: "button" });
    b.addEventListener("click", () => { Sound.ok(); go(); });
    return b;
  };
  const pickTree = (t: Tree): void => { state.tree.id = t.id; state.tree.folder = folders.some(f => f.id === t.folder) ? t.folder : null; state.tree.sel = null; state.tree.view = null; nav.refresh(true); };
  const inFolder = folder ? trees.filter(t => t.folder === folder.id) : [];
  const tree: Tree | null = folder
    ? (inFolder.find(t => t.id === state.tree.id) ?? inFolder[0] ?? null)
    : (loose.find(t => t.id === state.tree.id) ?? loose[0] ?? null);
  if ((tree?.id ?? null) !== state.tree.id) { state.tree.id = tree?.id ?? null; state.tree.sel = null; state.tree.view = null; }
  if (folders.length || trees.length) {
    const strip = el("div", "km-subtabs km-treetabs");
    for (const f of folders) strip.append(tabBtn(`📁 ${f.name || T("Untitled")}`, f.id === folder?.id, () => { state.tree.folder = f.id; state.tree.id = null; state.tree.sel = null; state.tree.view = null; nav.refresh(true); }, " km-folder"));
    for (const t of loose) strip.append(tabBtn(t.name || T("Untitled"), !folder && t.id === tree?.id, () => { state.tree.folder = null; pickTree(t); }));
    P.append(strip);
    if (folder) {
      const sub = el("div", "km-subtabs km-treetabs km-treetabs-in");
      for (const t of inFolder) sub.append(tabBtn(t.name || T("Untitled"), t.id === tree?.id, () => pickTree(t)));
      if (!inFolder.length) sub.append(el("span", "km-note", T("Tree.FolderEmpty")));
      P.append(sub);
    }
  }

  if (edit) {
    const row = el("div", "km-tools km-toprow");
    row.append(button(T("Tree.NewTree"), () => void act(async () => {
      const name = await perguntar(T("Tree.NewTree"), T("Tree.NewTreeLabel")); if (!name) return;
      const id = newId();
      const into = folder?.id ?? "";
      await mutate(g => { g.trees.push({ id, name, style: "banner", members: [], colors: true, folder: into, lineColor: "", lines: {} }); });
      state.tree.id = id; state.tree.sel = null; state.tree.view = null;
    })));
    row.append(button(T("Tree.NewFolder"), () => void act(async () => {
      const name = await perguntar(T("Tree.NewFolder"), T("Tree.FolderLabel")); if (!name) return;
      const id = newId();
      await mutate(g => { g.treeFolders.push({ id, name }); });
      state.tree.folder = id; state.tree.id = null; state.tree.sel = null; state.tree.view = null;
    })));
    if (folder) {
      row.append(button(T("Tree.RenameFolder"), () => void act(async () => {
        const name = await perguntar(T("Tree.RenameFolder"), T("NewName"), folder.name);
        if (name) await mutate(g => { const f = g.treeFolders.find(x => x.id === folder.id); if (f) f.name = name; });
      })));
      row.append(button(T("Tree.DeleteFolder"), async () => {
        if (await confirmar(T("Tree.DeleteFolder"), T("Tree.DeleteFolderAsk", { name: folder.name }))) void act(async () => {
          await mutate(g => { g.treeFolders = g.treeFolders.filter(f => f.id !== folder.id); for (const t of g.trees) if (t.folder === folder.id) t.folder = ""; });
          state.tree.folder = null; state.tree.id = null;
        });
      }, "km-btn km-danger"));
    }
    if (tree) {
      row.append(button(T("Tree.RenameTree"), () => void act(async () => {
        const name = await perguntar(T("Tree.RenameTree"), T("NewName"), tree.name);
        if (name) await mutate(g => { const t = g.trees.find(x => x.id === tree.id); if (t) t.name = name; });
      })));
      if (folders.length) row.append(button(T("Tree.MoveTree"), () => void act(async () => {
        const opts: [string, string][] = [["", T("Tree.NoFolder")], ...folders.map((f): [string, string] => [f.id, f.name])];
        const r = await foundry.applications.api.DialogV2.input({
          window: { title: T("Tree.MoveTree") },
          content: `<div class="form-group"><label>${esc(T("Tree.MoveTo"))}</label><select name="f">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === tree.folder ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></div>`,
          ok: { label: T("Ok") }, rejectClose: false
        });
        if (!r) return;
        const to = typeof r["f"] === "string" ? r["f"] : "";
        await mutate(g => { const t = g.trees.find(x => x.id === tree.id); if (t) t.folder = g.treeFolders.some(f => f.id === to) ? to : ""; });
        state.tree.folder = to || null;
      })));
      row.append(button(T("Tree.DeleteTree"), async () => {
        if (await confirmar(T("Tree.DeleteTree"), T("Tree.DeleteTreeAsk", { name: tree.name }))) void act(async () => { await mutate(g => { g.trees = g.trees.filter(t => t.id !== tree.id); }); state.tree.id = null; });
      }, "km-btn km-danger"));
      row.append(button(T("Tree.NewPerson"), () => void act(async () => {
        const pick = await askPerson(T("Tree.NewPerson"), T("Tree.NewPersonAsk"), data.people.filter(p => !tree.members.includes(p.id))); if (!pick) return;
        const id = "id" in pick ? pick.id : newId();
        await mutate(g => { if ("name" in pick) g.people.push(blankPerson(id, pick.name)); addToTree(g, tree.id, id); });
        state.tree.sel = id;
      })));
      row.append(button(T("Tree.FromNpc"), () => void act(async () => {
        const have = new Set(data.people.filter(p => tree.members.includes(p.id)).map(p => p.npc).filter(Boolean));
        const pool = Store.allNpcs().filter(n => !have.has(n.id));
        if (!pool.length) { notify().info(T("Tree.NoNpcLeft")); return; }
        // Mesma caixa grande dos vínculos: uma aba por categoria do Dramatis, com busca.
        const entry = (n: typeof pool[number]) => ({ key: n.id, label: n.name, sub: plainText(n.who).replace(/\s+/g, " ").slice(0, 110), badge: n.revealed ? "" : T("Npc.HiddenSuffix").trim().replace(/^\(|\)$/g, "") });
        const cats: PickCategory[] = [{ id: "all", label: T("Tree.AllNpcs"), items: pool.map(entry) }];
        for (const c of data.npcCats) { const items = pool.filter(n => n.cat === c.id).map(entry); if (items.length) cats.push({ id: c.id, label: catPath(data.npcCats, c.id), items }); }
        const key = await pickKey(T("Tree.FromNpc"), T("Tree.FromNpcAsk"), cats);
        const npc = pool.find(n => n.id === key);
        if (!npc) return;
        const pid = newId();
        let got = pid;
        await mutate(g => { got = importNpc(g, tree.id, npc, pid); });
        state.tree.sel = got;
      })));
    }
    row.append(button("↶", () => void act(() => travel(hist.undo, hist.redo)), "km-btn km-icon"), button("↷", () => void act(() => travel(hist.redo, hist.undo)), "km-btn km-icon"));
    const [undoB, redoB] = [row.children[row.children.length - 2], row.children[row.children.length - 1]] as HTMLButtonElement[];
    undoB!.disabled = !hist.undo.length; redoB!.disabled = !hist.redo.length;
    undoB!.title = T("Tree.Undo"); redoB!.title = T("Tree.Redo");
    P.append(row);
  }

  if (!tree) { P.append(el("p", "km-note", edit ? T("Tree.EmptyGm") : T("Tree.EmptyPlayer"))); return; }

  const members = tree.members.map(id => data.people.find(p => p.id === id)).filter((p): p is Person => !!p);
  if (state.tree.sel && !members.some(p => p.id === state.tree.sel)) state.tree.sel = null;

  const dims = DIMS[tree.style];
  const lay = layoutTree(data.people, tree.members, dims);
  const wrap = el("div", "km-treewrap");
  const stage = el("div", "km-treestage");
  const vp = el("div", `km-tree-vp km-ts-${tree.style}`);
  const world = el("div", "km-tree-world");
  const W = lay.width + PAD * 2, H = lay.height + PAD * 2;
  world.style.width = `${W}px`; world.style.height = `${H}px`;

  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "km-tree-lines"); svg.setAttribute("width", String(W)); svg.setAttribute("height", String(H));
  const g = document.createElementNS(svgNS, "g"); g.setAttribute("transform", `translate(${PAD} ${PAD})`);
  const popHost = el("div", "km-linepop-host");
  for (const p of lay.paths) {
    const path = document.createElementNS(svgNS, "path"); path.setAttribute("d", p.d); path.setAttribute("class", p.kind === "partner" ? "km-ln km-ln-partner" : "km-ln");
    if (tree.colors) path.style.stroke = colorOf(tree, p.key, p.parent);
    g.append(path);
    if (edit) {       // faixa larga e invisível por cima: clicar na linha abre as opções de cor dela
      const hit = document.createElementNS(svgNS, "path"); hit.setAttribute("d", p.d); hit.setAttribute("class", "km-ln-hit");
      hit.addEventListener("click", ev => { ev.stopPropagation(); Sound.ok(); openLinePop(ev as MouseEvent, p.key, p.parent); });
      hit.addEventListener("mouseenter", () => Sound.hover());
      g.append(hit);
    }
  }
  svg.append(g); world.append(svg);

  const nodes = new Map<string, HTMLElement>();
  for (const n of lay.nodes) {
    const person = data.people.find(p => p.id === n.id); if (!person) continue;
    const node = personNode(person, tree.style);
    node.style.left = `${n.x + PAD}px`; node.style.top = `${n.y + PAD}px`; node.style.width = `${dims.w}px`; node.style.height = `${dims.h}px`;
    if (person.id === state.tree.sel) node.classList.add("sel");
    node.addEventListener("click", ev => { ev.stopPropagation(); Sound.ok(); choose(person.id); });
    node.addEventListener("mouseenter", () => Sound.hover());
    nodes.set(person.id, node); world.append(node);
  }
  vp.append(world);

  const side = el("aside", "km-treeside");
  const fill = (): void => { side.replaceChildren(); renderSide(side, state.tree.sel, tree, members); };
  function choose(id: string | null): void {
    state.tree.sel = id;
    for (const [pid, node] of nodes) node.classList.toggle("sel", pid === id);
    fill();
  }
  vp.addEventListener("click", () => { if (state.tree.sel) choose(null); });

  // Câmera: arrastar o fundo move; a roda e os botões dão zoom; o botão «centralizar» ajusta tudo na tela.
  const view = (): { x: number; y: number; z: number } => state.tree.view ?? (state.tree.view = { x: 0, y: 0, z: 1 });
  const apply = (): void => { const v = view(); world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`; zoomLabel.textContent = `${Math.round(v.z * 100)}%`; };
  const fit = (): void => {
    const r = vp.getBoundingClientRect(); if (!r.width || !r.height) return;
    const z = Math.max(Z_MIN, Math.min(1, r.width / W, r.height / H));
    state.tree.view = { z, x: (r.width - W * z) / 2, y: (r.height - H * z) / 2 };
    apply();
  };
  const zoomAt = (f: number, cx?: number, cy?: number): void => {
    const v = view(), r = vp.getBoundingClientRect(), mx = cx ?? r.width / 2, my = cy ?? r.height / 2;
    const z = Math.max(Z_MIN, Math.min(Z_MAX, v.z * f));
    v.x = mx - (mx - v.x) * z / v.z; v.y = my - (my - v.y) * z / v.z; v.z = z; apply();
  };
  vp.addEventListener("wheel", ev => { ev.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(ev.deltaY < 0 ? 1.12 : 1 / 1.12, ev.clientX - r.left, ev.clientY - r.top); }, { passive: false });
  let drag: { x: number; y: number; vx: number; vy: number; moved: boolean } | null = null;
  vp.addEventListener("pointerdown", ev => {
    if (ev.button !== 0 || (ev.target as HTMLElement).closest(".km-tn")) return;
    drag = { x: ev.clientX, y: ev.clientY, vx: view().x, vy: view().y, moved: false };
    // O ponteiro só é «capturado» quando de fato arrasta: capturar já no clique faria o navegador entregar o clique ao painel e não à linha/ao cartão.
  });
  vp.addEventListener("pointermove", ev => {
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 3) { drag.moved = true; vp.classList.add("grab"); try { vp.setPointerCapture(ev.pointerId); } catch { /* ponteiro já solto */ } }
    if (!drag.moved) return;
    view().x = drag.vx + dx; view().y = drag.vy + dy; apply();
  });
  const endDrag = (ev: PointerEvent): void => { if (!drag) return; const moved = drag.moved; drag = null; vp.classList.remove("grab"); if (moved) vp.addEventListener("click", e => e.stopPropagation(), { capture: true, once: true }); try { vp.releasePointerCapture(ev.pointerId); } catch { /* já solto */ } };
  vp.addEventListener("pointerup", endDrag); vp.addEventListener("pointercancel", endDrag);

  /** Janelinha ao clicar numa linha: escolher a cor só dela, ou voltar à cor da família. */
  const tr: Tree = tree;
  function openLinePop(ev: MouseEvent, key: string, parent?: string): void {
    popHost.replaceChildren();
    const own = tr.lines[key];
    const box = el("div", "km-linepop");
    const r = stage.getBoundingClientRect();
    box.style.left = `${Math.max(8, Math.min(ev.clientX - r.left + 8, r.width - 250))}px`; box.style.top = `${Math.max(8, Math.min(ev.clientY - r.top + 8, r.height - 200))}px`;
    box.addEventListener("click", e => e.stopPropagation()); box.addEventListener("pointerdown", e => e.stopPropagation());
    box.append(el("h4", null, T("Tree.LineColor")));
    const cur = colorOf(tr, key, parent);
    const setLine = (c: string | null): void => void act(async () => {
      await mutate(gr => { const t = gr.trees.find(x => x.id === tr.id); if (!t) return; if (c) t.lines[key] = c; else delete t.lines[key]; });
      popHost.replaceChildren();
    });
    const sw = el("div", "km-swatches");
    for (const c of LINE_COLORS) { const b = el("button", `km-swatch${c === cur ? " sel" : ""}`, null, { type: "button", title: c }); b.style.background = c; b.addEventListener("click", () => setLine(c)); sw.append(b); }
    const pick = el("input", "km-colorin", null, { type: "color", value: cur, title: T("Tree.CustomColor") });
    pick.addEventListener("change", () => setLine(pick.value));
    box.append(sw, el("label", "km-colorrow", T("Tree.CustomColor")), pick);
    const reset = button(T("Tree.UseFamily"), () => setLine(null)); reset.disabled = own === undefined; box.append(reset);
    box.append(button(T("Tree.CloseLine"), () => popHost.replaceChildren()));
    popHost.append(box);
  }
  vp.addEventListener("click", () => popHost.replaceChildren());

  const bar = el("div", "km-treebar");
  bar.append(el("span", "km-treecount", T("Tree.Count", { n: members.length, g: lay.generations })));
  const zoomLabel = el("span", "km-zoomlabel", "100%");
  const mini = (txt: string, tip: string, fn: () => void): HTMLButtonElement => { const b = button(txt, fn, "km-btn km-icon"); b.title = tip; return b; };
  if (edit) {
    const fam = el("input", "km-colorin km-famcolor", null, { type: "color", value: familyColor(tree), title: T("Tree.FamilyColor") });
    fam.addEventListener("change", () => void act(() => mutate(gr => { const t = gr.trees.find(x => x.id === tree.id); if (t) t.lineColor = fam.value; })));
    const reset = mini("↺", T("Tree.ResetColors"), () => void act(async () => {
      if (!Object.keys(tree.lines).length && !tree.lineColor) return;
      if (await confirmar(T("Tree.ResetColors"), T("Tree.ResetColorsAsk"))) await mutate(gr => { const t = gr.trees.find(x => x.id === tree.id); if (t) { t.lines = {}; t.lineColor = ""; } });
    }));
    bar.append(fam, reset);
  }
  if (edit) bar.append(mini("◐", T("Tree.ColorLines"), () => void act(() => mutate(gr => { const t = gr.trees.find(x => x.id === tree.id); if (t) t.colors = !t.colors; }))));
  bar.append(mini("⌂", T("Tree.Fit"), fit), mini("−", T("Tree.ZoomOut"), () => zoomAt(1 / 1.2)), zoomLabel, mini("+", T("Tree.ZoomIn"), () => zoomAt(1.2)));
  stage.append(vp, bar, popHost);
  if (!members.length) stage.append(el("p", "km-note km-treeempty", edit ? T("Tree.NoPeopleGm") : T("Tree.NoPeoplePlayer")));
  wrap.append(stage, side);
  P.append(wrap);
  fill();
  if (state.tree.view) apply(); else requestAnimationFrame(fit);
}

/** Cartão de uma pessoa, no estilo da árvore. */
function personNode(p: Person, style: TreeStyle): HTMLElement {
  const node = el("button", `km-tn km-tn-${style}`, null, { type: "button", "aria-label": p.name });
  const hasImg = !!p.img;
  const art = el("span", "km-tn-art");
  if (hasImg) art.append(applyPos(el("img", null, null, { alt: "", src: p.img }), p.imgPos, POS_PORTRAIT));
  else art.append(el("b", null, (p.name.trim()[0] ?? "?").toUpperCase()));
  const txt = el("span", "km-tn-txt");
  txt.append(el("span", "km-tn-name", p.name));
  if (p.titles) txt.append(el("small", "km-tn-title", p.titles));
  node.append(art, txt);
  return node;
}

/* ---------------------------------------------------------------- painel lateral: a ficha da pessoa */

function renderSide(side: HTMLElement, id: string | null, tree: Tree, members: Person[]): void {
  const data = Store.data, edit = editing();
  const p = id ? data.people.find(x => x.id === id) : undefined;
  if (!p) { side.append(el("p", "km-note", T("Tree.PickHint"))); return; }
  const save = (patch: Partial<Person>): Promise<unknown> => mutate(g => { const x = g.people.find(y => y.id === p.id); if (x) Object.assign(x, patch); });

  const head = el("div", "km-sidehead");
  const pic = el("div", "km-frame km-frame-static km-sidepic");
  pic.append(applyPos(el("img", null, null, { alt: "", src: p.img || FALLBACK_IMG }), p.imgPos, POS_PORTRAIT));
  head.append(pic);
  const names = el("div", "km-sidenames");
  names.append(field("h3", p.name, v => save({ name: v.trim() || p.name }), { placeholder: T("Npc.NamePh") }));
  names.append(el("p", "km-sub", p.titles || ""));
  head.append(names);
  side.append(head);
  if (edit) {
    const row = el("div", "km-tools");
    row.append(button(p.img ? T("Lore.ChangeImage") : T("Lore.AddImage"), () => pickImage(p.img, path => void act(() => save({ img: path, imgPos: null })))));
    if (p.img) row.append(button(T("Lore.RemoveImage"), () => void act(() => save({ img: "", imgPos: null }))));
    side.append(row);
  }

  const facts = el("div", "km-facts");
  facts.append(el("h4", null, T("Tree.Titles")), field("p", p.titles, v => save({ titles: v }), { placeholder: T("Tree.TitlesPh") }));
  facts.append(el("h4", null, T("Tree.House")), field("p", p.house, v => save({ house: v }), { placeholder: T("Tree.HousePh") }));
  facts.append(el("h4", null, T("Tree.Age")), field("p", p.age, v => save({ age: v }), { placeholder: T("Tree.AgePh") }));
  side.append(facts);

  side.append(el("h4", null, T("Tree.About")));
  const { box, tools } = loreText(p.text, v => save({ text: v }), T("Tree.AboutPh"));
  side.append(box);
  if (tools) side.append(tools);

  // Dramatis Personae: a pessoa pode ser a mesma de um NPC (só aparece para quem pode ver esse NPC).
  const npcs = Store.allNpcs(), npc = npcs.find(n => n.id === p.npc);
  if (npc) side.append(button(T("Tree.OpenNpc", { name: npc.name }), () => openRef({ type: "npc", id: npc.id }), "km-btn km-wide km-focus"));
  if (edit) {
    const row = el("div", "km-tools");
    row.append(el("span", "km-note km-inlinelabel", T("Tree.NpcLabel")));
    row.append(select([["", T("Tree.NoNpc")], ...npcs.map((n): [string, string] => [n.id, n.name])], p.npc, v => void act(() => save({ npc: v })), "km-select km-inline"));
    side.append(row);
  }

  // Parentes (clicar leva até a pessoa; quem não está nesta árvore aparece para o Mestre poder trazer).
  const kin = relatives(data.people, p.id).map(x => data.people.find(y => y.id === x)).filter((x): x is Person => !!x);
  if (kin.length) {
    side.append(el("h4", null, T("Tree.Relatives")));
    const list = el("div", "km-kin");
    for (const k of kin) {
      const role = p.parents.includes(k.id) ? T("Tree.Role.parent") : p.partners.includes(k.id) ? T("Tree.Role.partner") : k.parents.includes(p.id) ? T("Tree.Role.child") : T("Tree.Role.sibling");
      const here = members.some(m => m.id === k.id);
      const chip = button(`${role}: ${k.name}`, () => { if (here) { state.tree.sel = k.id; nav.refresh(); } else if (edit) void act(() => mutate(g => addToTree(g, tree.id, k.id))); }, `km-chip${here ? "" : " off"}`);
      const direct = p.parents.includes(k.id) || p.partners.includes(k.id) || k.parents.includes(p.id);       // irmãos vêm dos pais em comum: não têm vínculo próprio
      if (edit && direct) {
        const x = button("×", () => void act(() => mutate(g => { unlink(g, p.id, k.id); })), "km-chipx");
        x.title = T("Tree.Unlink", { name: k.name });
        const wrapChip = el("span", "km-chipw"); wrapChip.append(chip, x); list.append(wrapChip);
      } else list.append(chip);
    }
    side.append(list);
  }

  const m = mentionsBox("person", p.id);
  if (m) side.append(m);

  if (edit) {
    side.append(el("h4", null, T("Tree.AddRelative")));
    const row = el("div", "km-tools km-addrow");
    const add = (label: string, kind: Kind): void => {
      row.append(button(label, () => void act(async () => {
        const g0 = Store.data as Graph;
        const pool = candidates(g0, p.id);
        const pick = await askPerson(label, T(`Tree.Ask.${kind}`, { name: p.name }), pool); if (!pick) return;
        let withPartner = "";
        if (kind === "child" && p.partners.length) {      // nem todo filho é do casal: pergunta quem são os pais
          const opts = p.partners.map(x => data.people.find(y => y.id === x)).filter((x): x is Person => !!x);
          const r = await foundry.applications.api.DialogV2.input({
            window: { title: label },
            content: `<div class="form-group"><label>${esc(T("Tree.WhichParents"))}</label><select name="w"><option value="">${esc(T("Tree.OnlyOne", { name: p.name }))}</option>${opts.map(o => `<option value="${esc(o.id)}">${esc(T("Tree.BothOf", { a: p.name, b: o.name }))}</option>`).join("")}</select></div>`,
            ok: { label: T("Ok") }, rejectClose: false
          });
          if (!r) return;
          withPartner = typeof r["w"] === "string" ? r["w"] : "";
        }
        const other = "id" in pick ? pick.id : newId();
        const ok = await mutate(g => {
          if ("name" in pick) g.people.push(blankPerson(other, pick.name));
          const err = relate(g, p.id, kind, other, withPartner);
          if (err) return err;
          addToTree(g, tree.id, other);
          if (withPartner) addToTree(g, tree.id, withPartner);
          return null;
        });
        if (ok) state.tree.sel = other;
      })));
    };
    add(T("Tree.Add.parent"), "parent"); add(T("Tree.Add.partner"), "partner"); add(T("Tree.Add.child"), "child"); add(T("Tree.Add.sibling"), "sibling");
    row.append(button(T("Tree.BringFamily"), () => void act(async () => {
      let n = 0;
      await mutate(g => { n = bringFamily(g, tree.id, p.id); });
      if (!n) notify().info(T("Tree.NoFamily"));
    })));
    side.append(row);

    const del = el("div", "km-tools");
    del.append(button(T("Tree.RemoveFromTree"), () => void act(async () => { await mutate(g => removeFromTree(g, tree.id, p.id)); state.tree.sel = null; })));
    del.append(button(T("Tree.DeletePerson"), async () => {
      if (await confirmar(T("Tree.DeletePerson"), T("Tree.DeletePersonAsk", { name: p.name }))) void act(async () => { await mutate(g => deletePerson(g, p.id)); state.tree.sel = null; });
    }, "km-btn km-danger"));
    side.append(del);
  }
}
