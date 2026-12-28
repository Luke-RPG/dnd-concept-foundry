/**
 * Menu do sistema (ADR-092): linha do tempo da Lore, inspirada na do app Cythera: um eixo de anos com zoom e arrastar, marcadores clicáveis
 * (o Mestre clica no eixo para marcar um evento) e a lista dos eventos em ordem, com texto que aceita vínculos. Só anos por enquanto;
 * o campo «data» é texto livre e fica pronto para o calendário do jogo, quando ele existir.
 */
import { YEAR_LIMIT, type TimelineEvent } from "./data.js";
import { act, button, confirmar, editing, el, field, state } from "./dom.js";
import { notify, T, esc } from "./foundry.js";
import { loreText, mentionsBox } from "./links.js";
import { Sound } from "./sound.js";
import { Store } from "./store.js";
import { assignLanes, tickStep, yearText } from "./timeline-util.js";

const newId = (): string => foundry.utils.randomID();
const PPY_MIN = 0.02, PPY_MAX = 60;

async function edit(fn: (events: TimelineEvent[], t: { now: number | null }) => void): Promise<void> {
  await Store.update(d => { fn(d.timeline.events, d.timeline); d.timeline.events.sort((a, b) => a.year - b.year); });
}
const parseYear = (v: string): number | null => {
  const n = Number(v.replace(/\./g, "").replace(/[^\d−\-]/g, "").replace("−", "-"));
  return v.trim() !== "" && Number.isFinite(n) ? Math.max(-YEAR_LIMIT, Math.min(YEAR_LIMIT, Math.round(n))) : null;
};

/** Pergunta ano e título de um evento novo. */
async function askEvent(year?: number): Promise<{ year: number; title: string } | null> {
  const r = await foundry.applications.api.DialogV2.input({
    window: { title: T("Time.NewEvent") },
    content: `<div class="form-group"><label>${esc(T("Time.Year"))}</label><input type="number" name="year" step="1" value="${year ?? ""}" autofocus></div><div class="form-group"><label>${esc(T("Time.EventTitle"))}</label><input type="text" name="title"></div>`,
    ok: { label: T("Ok") }, rejectClose: false
  });
  if (!r) return null;
  const y = parseYear(String(r["year"] ?? "")), title = typeof r["title"] === "string" ? r["title"].trim() : "";
  return y == null || !title ? null : { year: y, title };
}

export function renderTimeline(P: HTMLElement): void {
  const data = Store.data, tl = data.timeline, events = tl.events, canEdit = editing();

  if (canEdit) {
    const row = el("div", "km-tools km-toprow");
    row.append(button(T("Time.NewEvent"), () => void act(async () => {
      const ev = await askEvent(); if (!ev) return;
      const id = newId();
      await edit(list => { list.push({ id, year: ev.year, end: null, date: "", title: ev.title, text: "" }); });
      state.timeline.sel = id;
    })));
    row.append(button(tl.now == null ? T("Time.SetNow") : T("Time.NowIs", { year: yearText(tl.now) }), () => void act(async () => {
      const r = await foundry.applications.api.DialogV2.input({
        window: { title: T("Time.SetNow") },
        content: `<p>${esc(T("Time.NowHelp"))}</p><div class="form-group"><label>${esc(T("Time.Year"))}</label><input type="number" name="year" step="1" value="${tl.now ?? ""}" autofocus></div>`,
        ok: { label: T("Ok") }, rejectClose: false
      });
      if (!r) return;
      const y = parseYear(String(r["year"] ?? ""));
      await edit((_l, t) => { t.now = y; });
    })));
    P.append(row);
  }

  if (!events.length && tl.now == null) { P.append(el("p", "km-note", canEdit ? T("Time.EmptyGm") : T("Time.EmptyPlayer"))); return; }

  // ---- eixo
  const wrap = el("div", "km-timeline");
  const axis = el("div", "km-axis"), bar = el("div", "km-axisbar");
  const years = [...events.flatMap(e => e.end != null ? [e.year, e.end] : [e.year]), ...(tl.now != null ? [tl.now] : [])];
  const minY = Math.min(...years), maxY = Math.max(...years);
  const view = (): { left: number; ppy: number } => state.timeline.view ?? (state.timeline.view = { left: minY - 10, ppy: 1 });
  const fit = (): void => {
    const w = axis.clientWidth || 800, span = Math.max(20, maxY - minY), pad = span * 0.06;
    state.timeline.view = { left: minY - pad, ppy: Math.max(PPY_MIN, Math.min(PPY_MAX, (w - 60) / (span + pad * 2))) };
    draw();
  };
  const xOf = (y: number): number => (y - view().left) * view().ppy;
  const yearAtX = (x: number): number => Math.round(view().left + x / view().ppy);

  const draw = (): void => {
    const v = view(), w = axis.clientWidth || 800;
    axis.replaceChildren(el("div", "km-axisline"));
    const step = tickStep(v.ppy), first = Math.ceil(v.left / step) * step;
    for (let y = first; xOf(y) < w; y += step) {
      const t = el("div", "km-tick"); t.style.left = `${xOf(y)}px`;
      t.append(el("span", null, y.toLocaleString("pt-BR")));
      axis.append(t);
    }
    // períodos (barras), depois marcadores
    for (const e of events) if (e.end != null) {
      const b = el("div", `km-span${e.id === state.timeline.sel ? " sel" : ""}`); b.style.left = `${xOf(e.year)}px`; b.style.width = `${Math.max(4, (e.end - e.year) * v.ppy)}px`; b.title = `${e.title} (${yearText(e.year)} – ${yearText(e.end)})`;
      axis.append(b);
    }
    const xs = events.map(e => xOf(e.year)), lanes = assignLanes(xs, 156, 4);
    events.forEach((e, i) => {
      const x = xs[i]!;
      if (x < -140 || x > w + 140) return;
      const m = el("button", `km-mark km-lane${lanes[i]}${e.id === state.timeline.sel ? " sel" : ""}`, null, { type: "button", "aria-label": e.title });
      m.style.left = `${x}px`; m.title = `${yearText(e.year)} — ${e.title}`;
      m.append(el("i"), el("b", null, yearText(e.year)), el("span", null, e.title));
      m.addEventListener("click", ev => { ev.stopPropagation(); Sound.ok(); select(e.id); });
      axis.append(m);
    });
    if (tl.now != null) {
      const n = el("div", "km-now"); n.style.left = `${xOf(tl.now)}px`; n.append(el("span", null, T("Time.Now")));
      axis.append(n);
    }
    zoomLabel.textContent = T("Time.Zoom", { n: v.ppy >= 1 ? v.ppy.toFixed(v.ppy >= 10 ? 0 : 1) : v.ppy.toFixed(2) });
  };

  const zoomLabel = el("span", "km-zoomlabel", "");
  const zoomAt = (f: number, cx?: number): void => {
    const v = view(), x = cx ?? axis.clientWidth / 2, year = v.left + x / v.ppy;
    v.ppy = Math.max(PPY_MIN, Math.min(PPY_MAX, v.ppy * f)); v.left = year - x / v.ppy; draw(); syncFocus();
  };
  axis.addEventListener("wheel", ev => { ev.preventDefault(); zoomAt(ev.deltaY < 0 ? 1.2 : 1 / 1.2, ev.clientX - axis.getBoundingClientRect().left); }, { passive: false });
  let drag: { x: number; left: number; moved: boolean } | null = null;
  axis.addEventListener("pointerdown", ev => { if (ev.button !== 0 || (ev.target as HTMLElement).closest(".km-mark")) return; drag = { x: ev.clientX, left: view().left, moved: false }; axis.setPointerCapture(ev.pointerId); axis.classList.add("grab"); });
  axis.addEventListener("pointermove", ev => { if (!drag) return; const dx = ev.clientX - drag.x; if (Math.abs(dx) > 3) drag.moved = true; view().left = drag.left - dx / view().ppy; draw(); syncFocus(); });
  const end = (ev: PointerEvent): void => {
    if (!drag) return;
    const moved = drag.moved; drag = null; axis.classList.remove("grab");
    try { axis.releasePointerCapture(ev.pointerId); } catch { /* já solto */ }
    if (!moved && canEdit && ev.type === "pointerup") {          // clique no eixo (sem arrastar): o Mestre marca um evento ali
      const year = yearAtX(ev.clientX - axis.getBoundingClientRect().left);
      void act(async () => {
        const e = await askEvent(year); if (!e) return;
        const id = newId();
        await edit(list => { list.push({ id, year: e.year, end: null, date: "", title: e.title, text: "" }); });
        state.timeline.sel = id;
      });
    }
  };
  axis.addEventListener("pointerup", end); axis.addEventListener("pointercancel", end);
  const mini = (txt: string, tip: string, fn: () => void): HTMLButtonElement => { const b = button(txt, fn, "km-btn km-icon"); b.title = tip; return b; };
  bar.append(el("span", "km-treecount", T("Time.Count", { n: events.length })), mini("⌂", T("Tree.Fit"), () => { fit(); syncFocus(); }), mini("−", T("Tree.ZoomOut"), () => zoomAt(1 / 1.3)), zoomLabel, mini("+", T("Tree.ZoomIn"), () => zoomAt(1.3)));
  wrap.append(axis, bar);
  if (canEdit) wrap.append(el("p", "km-note km-axishint", T("Time.Hint")));
  P.append(wrap);

  // ---- cartões: o evento em foco no centro e até 2 vizinhos de cada lado. Os outros ficam ocultos até o eixo passar perto deles.
  const strip = el("div", "km-evstrip"), nav2 = el("div", "km-evnav");
  const plain = (t: string, n: number): string => { const x = t.replace(/\[\[([^\]|]*)\|[^\]]*\]\]/g, "$1").replace(/\s+/g, " ").trim(); return x.length > n ? `${x.slice(0, n).trimEnd()}…` : x; };
  const nearest = (year: number): number => { let best = 0; events.forEach((e, i) => { if (Math.abs(e.year - year) < Math.abs(events[best]!.year - year)) best = i; }); return best; };
  const midYear = (): number => view().left + (axis.clientWidth || 800) / 2 / view().ppy;
  const focusIndex = (): number => {
    const i = events.findIndex(e => e.id === state.timeline.sel);
    if (i >= 0) return i;
    const k = nearest(tl.now ?? (minY + maxY) / 2);
    state.timeline.sel = events[k]?.id ?? null;
    return k;
  };

  const focusCard = (e: TimelineEvent): HTMLElement => {
    const card = el("article", "km-event sel");
    const head = el("div", "km-event-head");
    head.append(
      field("p", String(e.year), v => { const y = parseYear(v); return y == null ? notify().warn(T("Time.BadYear")) : edit(l => { const x = l.find(z => z.id === e.id); if (x) { x.year = y; if (x.end != null && x.end <= y) x.end = null; } }); }, { placeholder: T("Time.Year"), cls: "km-event-year" }),
      field("h3", e.title, v => edit(l => { const x = l.find(z => z.id === e.id); if (x) x.title = v.trim() || x.title; }), { placeholder: T("TitlePh") })
    );
    card.append(head);
    if (canEdit || e.date) card.append(field("p", e.date, v => edit(l => { const x = l.find(z => z.id === e.id); if (x) x.date = v; }), { placeholder: T("Time.DatePh"), cls: "km-sub" }));
    if (e.end != null && !canEdit) card.append(el("p", "km-sub", `${yearText(e.year)} – ${yearText(e.end)}`));
    const { box, tools } = loreText(e.text, v => edit(l => { const x = l.find(z => z.id === e.id); if (x) x.text = v; }), T("Time.TextPh"));
    card.append(box);
    if (tools) card.append(tools);
    const cited = mentionsBox("event", e.id, true); if (cited) card.append(cited);
    if (canEdit) {
      const row = el("div", "km-tools");
      row.append(button(e.end == null ? T("Time.MakeSpan") : T("Time.MakeSingle"), () => void act(async () => {
        if (e.end != null) { await edit(l => { const x = l.find(z => z.id === e.id); if (x) x.end = null; }); return; }
        const r = await foundry.applications.api.DialogV2.input({ window: { title: T("Time.MakeSpan") }, content: `<div class="form-group"><label>${esc(T("Time.EndYear"))}</label><input type="number" name="end" step="1" value="${e.year + 1}" autofocus></div>`, ok: { label: T("Ok") }, rejectClose: false });
        const y = r ? parseYear(String(r["end"] ?? "")) : null;
        if (y == null || y <= e.year) { if (r) notify().warn(T("Time.BadEnd")); return; }
        await edit(l => { const x = l.find(z => z.id === e.id); if (x) x.end = y; });
      })));
      row.append(button(T("Delete"), async () => {
        if (await confirmar(T("Time.DeleteEvent"), T("Time.DeleteAsk", { name: e.title }))) void act(async () => { await edit(l => { const i = l.findIndex(z => z.id === e.id); if (i >= 0) l.splice(i, 1); }); if (state.timeline.sel === e.id) state.timeline.sel = null; });
      }, "km-btn km-danger"));
      card.append(row);
    }
    return card;
  };
  const sideCard = (e: TimelineEvent, dist: number): HTMLElement => {
    const c = el("button", `km-event km-side km-dist${dist}`, null, { type: "button" });
    c.append(el("b", "km-event-year", yearText(e.year)), el("h3", null, e.title));
    const txt = plain(e.text, 110); if (txt) c.append(el("p", "km-sub", txt));
    c.addEventListener("click", () => { Sound.ok(); select(e.id); });
    return c;
  };

  function renderStrip(): void {
    strip.replaceChildren(); nav2.replaceChildren();
    const i = focusIndex();
    for (let k = i - 2; k <= i + 2; k++) {
      const e = events[k];
      if (!e) { strip.append(el("div", `km-evgap km-dist${Math.abs(k - i)}`)); continue; }
      strip.append(k === i ? focusCard(e) : sideCard(e, Math.abs(k - i)));
    }
    const go = (d: number): void => { const t = events[Math.max(0, Math.min(events.length - 1, i + d))]; if (t) { Sound.hover(); select(t.id); } };
    const prev = button("◀", () => go(-1), "km-btn km-icon"), next = button("▶", () => go(1), "km-btn km-icon");
    prev.disabled = i <= 0; next.disabled = i >= events.length - 1;
    nav2.append(prev, el("span", "km-treecount", `${i + 1} / ${events.length}`), next);
  }
  /** O eixo foi arrastado ou aproximado: o evento mais perto do centro vira o foco. */
  function syncFocus(): void {
    if (!events.length) return;
    const id = events[nearest(midYear())]!.id;
    if (id !== state.timeline.sel) { state.timeline.sel = id; renderStrip(); }
  }
  /** Leva o eixo, em um deslize curto, até deixar o ano no centro. */
  function glide(year: number): void {
    const from = view().left, to = year - (axis.clientWidth || 800) / 2 / view().ppy, t0 = performance.now();
    const step = (now: number): void => {
      const k = Math.min(1, (now - t0) / 260), ease = 1 - (1 - k) ** 3;
      view().left = from + (to - from) * ease; draw();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function select(id: string): void {
    const e = events.find(x => x.id === id); if (!e) return;
    state.timeline.sel = id; renderStrip();
    glide(e.end != null ? (e.year + e.end) / 2 : e.year);
  }
  if (events.length) { renderStrip(); P.append(strip, nav2); }
  // câmera: mantém a anterior; senão ajusta tudo na tela depois que o eixo tiver largura
  if (state.timeline.view) requestAnimationFrame(draw); else requestAnimationFrame(fit);
}
