/**
 * Janela do calendário (ADR-080). O Mestre avança/volta o relógio (de segundos a anos), define a data e cria eventos; os jogadores só veem a
 * data, as luas e os eventos que não são secretos. A lógica de datas está em `engine/calendar`; o relógio é o do Foundry (`game.time`).
 */
import { ADVANCE_PRESETS, MONTH_NAMES, SEASON_IDS, UNIT_LABEL, WEEKDAYS, daysInMonth, seasonOfMonth, eventsOnDate, moonPhase, validDate, weekdayOf, type CalendarEvent, type DateParts } from "../engine/calendar/calendar.js";
import { advanceClock, calendarEvents, dateText, now, saveCalendarEvents, secondsOf, setClock } from "../foundry/calendar.js";
import { CLOCK_ACTIONS, MOON_ICON, clockRunHtml, clockText, refreshLive } from "./clock-ui.js";

const esc = (s: string): string => foundry.utils.escapeHTML(s);
const L = (k: string): string => game.i18n.localize("DNDCONCEPT.Calendar." + k);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };
let app: CalendarApp | null = null;

export class CalendarApp extends foundry.applications.api.ApplicationV2 {
  viewYear = 0; viewMonth = 1; selected: DateParts | null = null; private followToday = true;
  static override DEFAULT_OPTIONS = {
    id: "dnd-concept-calendar", classes: ["dnd-concept", "concept-calendar"], position: { width: 560 }, window: { resizable: true, icon: "fa-solid fa-calendar-days" },
    actions: {
      ...CLOCK_ACTIONS,
      prevMonth: function (this: CalendarApp) { this.shiftView(-1); }, nextMonth: function (this: CalendarApp) { this.shiftView(1); },
      prevYear: function (this: CalendarApp) { this.followToday = false; this.viewYear -= 1; void this.render(); }, nextYear: function (this: CalendarApp) { this.followToday = false; this.viewYear += 1; void this.render(); },
      today: function (this: CalendarApp) { this.goToday(); },
      selectDay: function (this: CalendarApp, _e: Event, t: HTMLElement) { this.followToday = false; this.selected = { year: this.viewYear, month: this.viewMonth, day: Number(t.dataset.day) }; void this.render(); },
      advance: function (this: CalendarApp, _e: Event, t: HTMLElement) { run(() => advanceClock(t.dataset.unit as never, Number(t.dataset.n))); },
      advanceCustom: function (this: CalendarApp, _e: Event, t: HTMLElement) {
        const n = Math.trunc(Number((this.element.querySelector<HTMLInputElement>("[name=amount]"))?.value)), unit = this.element.querySelector<HTMLSelectElement>("[name=unit]")?.value ?? "day";
        if (!Number.isFinite(n) || n <= 0) return void ui.notifications.warn(L("BadAmount")); run(() => advanceClock(unit as never, n * Number(t.dataset.sign)));
      },
      editDate: function (this: CalendarApp) { run(() => this.editDate()); },
      setToday: function (this: CalendarApp) { const d = this.selected; if (d) run(async () => { const n = now(); const err = await setClock(d, n.hour, n.minute, n.second); if (err) ui.notifications.warn(err); }); },
      newEvent: function (this: CalendarApp) { run(() => this.editEvent(null)); },
      editEvent: function (this: CalendarApp, _e: Event, t: HTMLElement) { run(() => this.editEvent(t.dataset.id ?? "")); },
      deleteEvent: function (this: CalendarApp, _e: Event, t: HTMLElement) { run(() => this.deleteEvent(t.dataset.id ?? "")); }
    } as never
  };
  override get title(): string { return L("Title"); }
  shiftView(n: number): void { this.followToday = false; let m = this.viewMonth + n, y = this.viewYear; if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; } this.viewMonth = m; this.viewYear = y; void this.render(); }
  goToday(): void { this.followToday = true; const d = now().date; this.viewYear = d.year; this.viewMonth = d.month; this.selected = d; void this.render(); }
  protected override async _renderHTML(): Promise<HTMLElement> {
    if (this.followToday) { const d = now().date; this.viewYear = d.year; this.viewMonth = d.month; this.selected = d; }
    const gm = game.user.isGM, n = now(), events = calendarEvents(), root = document.createElement("div"); root.className = "concept-cal"; root.dataset.season = SEASON_IDS[seasonOfMonth(this.viewMonth)];
    const moon = n.moon;
    const head = `<header class="concept-cal-head"><div><strong class="concept-cal-now" data-live="dateFull">${esc(n.weekday)}, ${esc(dateText(n.date))}</strong><span><b class="concept-cal-time" data-live="time">${esc(clockText(n))}</b> · <span data-live="season">${esc(n.season)}</span></span></div>` +
      `<div class="concept-cal-moon" title="${esc(L("Moon"))}">${MOON_ICON[moon.index]} ${esc(moon.name)} <small>${Math.round(moon.illumination * 100)}%</small></div></header>`;
    const clock = gm ? `<section class="concept-cal-clock">${clockRunHtml()}<div class="concept-cal-presets">${ADVANCE_PRESETS.map(p => `<button type="button" data-action="advance" data-unit="${p.unit}" data-n="${p.n}">+ ${esc(p.label)}</button>`).join("")}</div>` +
      `<div class="concept-cal-custom"><input type="number" name="amount" min="1" step="1" value="1" aria-label="${esc(L("Amount"))}"><select name="unit">${Object.entries(UNIT_LABEL).map(([k, v]) => `<option value="${k}" ${k === "day" ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>` +
      `<button type="button" data-action="advanceCustom" data-sign="1">${esc(L("Forward"))}</button><button type="button" data-action="advanceCustom" data-sign="-1">${esc(L("Back"))}</button><button type="button" data-action="editDate">${esc(L("SetDate"))}</button></div>` +
      `<p class="concept-note">${esc(L("CombatNote"))}</p></section>` : "";
    const first = weekdayOf({ year: this.viewYear, month: this.viewMonth, day: 1 }), dim = daysInMonth(this.viewYear, this.viewMonth);
    const cells: string[] = []; for (let i = 0; i < first; i++) cells.push(`<td class="concept-cal-empty"></td>`);
    let prevPhase = moonPhase(secondsOf({ year: this.viewYear, month: this.viewMonth, day: 1 }) - 43200).index;
    for (let d = 1; d <= dim; d++) {
      const date = { year: this.viewYear, month: this.viewMonth, day: d }, evs = eventsOnDate(events, date, gm), ph = moonPhase(secondsOf(date) + 43200).index, change = ph !== prevPhase; prevPhase = ph;
      const isToday = n.date.year === date.year && n.date.month === date.month && n.date.day === d, sel = this.selected && this.selected.year === date.year && this.selected.month === date.month && this.selected.day === d;
      cells.push(`<td><button type="button" data-action="selectDay" data-day="${d}" class="concept-cal-day-btn${isToday ? " today" : ""}${sel ? " selected" : ""}${evs.length ? " has-events" : ""}" ${evs.length ? `title="${esc(evs.map(e => e.title).join(" · "))}"` : ""}>` +
        `<span class="d">${d}</span>${change ? `<span class="m" title="${esc(moonPhase(secondsOf(date) + 43200).name)}">${MOON_ICON[ph]}</span>` : ""}${evs.length ? `<span class="e">${"<i></i>".repeat(Math.min(3, evs.length))}</span>` : ""}</button></td>`);
    }
    const rows: string[] = []; for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join("")}${"<td class=\"concept-cal-empty\"></td>".repeat(Math.max(0, i + 7 - cells.length))}</tr>`);
    const nav = `<nav class="concept-cal-nav"><button type="button" data-action="prevYear" title="${esc(L("PrevYear"))}">«</button><button type="button" data-action="prevMonth" title="${esc(L("PrevMonth"))}">‹</button>` +
      `<strong>${esc(MONTH_NAMES[this.viewMonth - 1]!)} · ${esc(L("Year"))} ${this.viewYear}</strong><button type="button" data-action="nextMonth" title="${esc(L("NextMonth"))}">›</button><button type="button" data-action="nextYear" title="${esc(L("NextYear"))}">»</button><button type="button" data-action="today">${esc(L("Today"))}</button></nav>`;
    const grid = `<table class="concept-cal-grid"><thead><tr>${WEEKDAYS.map(w => `<th>${esc(w.slice(0, 3))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
    const sel = this.selected; let day = "";
    if (sel) {
      const evs = eventsOnDate(events, sel, gm), m = moonPhase(secondsOf(sel) + 43200), wd = WEEKDAYS[weekdayOf(sel)]!;
      day = `<section class="concept-cal-day"><h3>${esc(wd)}, ${esc(dateText(sel))} <small>${MOON_ICON[m.index]} ${esc(m.name)}</small></h3><ul>` + (evs.map(e => `<li${e.secret ? ' class="secret"' : ""}><strong>${esc(e.title)}</strong>${e.time ? ` <small>${e.time}</small>` : ""}${e.secret ? ` <small>(${esc(L("Secret"))})</small>` : ""}${e.year === null ? ` <small>(${esc(L("Yearly"))})</small>` : ""}${e.notes ? `<br><span class="concept-note">${esc(e.notes)}</span>` : ""}` +
        (gm ? ` <span class="concept-cal-evbtn"><button type="button" data-action="editEvent" data-id="${esc(e.id)}">${esc(L("Edit"))}</button><button type="button" data-action="deleteEvent" data-id="${esc(e.id)}" aria-label="${esc(L("Delete"))}">🗑</button></span>` : "") + `</li>`).join("") || `<li class="concept-empty">${esc(L("NoEvents"))}</li>`) + `</ul>` +
        (gm ? `<div class="concept-cal-dayactions"><button type="button" data-action="newEvent">${esc(L("NewEvent"))}</button><button type="button" data-action="setToday">${esc(L("MakeToday"))}</button></div>` : "") + `</section>`;
    }
    const legend = `<p class="concept-cal-legend"><span class="lg today">${esc(L("Today"))}</span><span class="lg ev">${esc(L("LegendEvent"))}</span><span class="lg sel">${esc(L("LegendSelected"))}</span></p>`;
    root.innerHTML = head + clock + nav + grid + legend + day; return root;
  }
  protected override _replaceHTML(result: HTMLElement, content: HTMLElement): void { content.replaceChildren(result); this.element.dataset.season = result.dataset.season ?? ""; refreshLive(); }
  async editDate(): Promise<void> {
    const n = now(), opts = MONTH_NAMES.map((m, i) => `<option value="${i + 1}" ${i + 1 === n.date.month ? "selected" : ""}>${esc(m)}</option>`).join("");
    const f = await foundry.applications.api.DialogV2.input({ window: { title: L("SetDate") }, modal: true, rejectClose: false, ok: { label: L("Apply") },
      content: `<div class="form-group"><label>${esc(L("Year"))}</label><input type="number" name="year" step="1" value="${n.date.year}"></div><div class="form-group"><label>${esc(L("Month"))}</label><select name="month">${opts}</select></div>` +
        `<div class="form-group"><label>${esc(L("Day"))}</label><input type="number" name="day" min="1" max="31" step="1" value="${n.date.day}"></div><div class="form-group"><label>${esc(L("Time"))}</label><input type="number" name="hour" min="0" max="23" step="1" value="${n.hour}" style="width:4.5em"> : <input type="number" name="minute" min="0" max="59" step="1" value="${n.minute}" style="width:4.5em"></div>` +
        `<p class="concept-note">${esc(L("SetDateHelp"))}</p>` }) as Record<string, string> | null;
    if (!f) return; const d: DateParts = { year: Number(f.year), month: Number(f.month), day: Number(f.day) };
    if (!validDate(d)) return void ui.notifications.warn(L("BadDate"));
    const err = await setClock(d, Number(f.hour), Number(f.minute), 0); if (err) ui.notifications.warn(err);
  }
  async editEvent(id: string | null): Promise<void> {
    const list = calendarEvents(), cur = id ? list.find(e => e.id === id) : null; if (id && !cur) return;
    const base: DateParts = this.selected ?? now().date, e0 = cur ?? { id: "", title: "", notes: "", year: base.year, month: base.month, day: base.day, time: "", secret: false } as CalendarEvent;
    const opts = MONTH_NAMES.map((m, i) => `<option value="${i + 1}" ${i + 1 === e0.month ? "selected" : ""}>${esc(m)}</option>`).join("");
    const f = await foundry.applications.api.DialogV2.input({ window: { title: cur ? L("EditEvent") : L("NewEvent") }, modal: true, rejectClose: false, ok: { label: L("Save") },
      content: `<div class="form-group"><label>${esc(L("EventTitle"))}</label><input type="text" name="title" maxlength="80" value="${esc(e0.title)}" autofocus></div>` +
        `<div class="form-group"><label>${esc(L("Day"))}</label><input type="number" name="day" min="1" max="31" step="1" value="${e0.day}" style="width:4.5em"> <select name="month">${opts}</select> <input type="number" name="year" step="1" value="${e0.year ?? base.year}" style="width:6em"></div>` +
        `<div class="form-group"><label>${esc(L("Yearly"))}</label><input type="checkbox" name="yearly" ${e0.year === null ? "checked" : ""}></div>` +
        `<div class="form-group"><label>${esc(L("TimeOptional"))}</label><input type="time" name="time" value="${e0.time}"></div>` +
        `<div class="form-group"><label>${esc(L("Notes"))}</label><textarea name="notes" rows="3" maxlength="1000">${esc(e0.notes)}</textarea></div>` +
        `<div class="form-group"><label>${esc(L("SecretLabel"))}</label><input type="checkbox" name="secret" ${e0.secret ? "checked" : ""}></div>` }) as Record<string, unknown> | null;
    if (!f) return;
    const title = String(f.title ?? "").trim(); if (!title) return void ui.notifications.warn(L("NeedTitle"));
    const month = Number(f.month), day = Number(f.day), year = f.yearly === true ? null : Number(f.year);
    if (!Number.isInteger(month) || !Number.isInteger(day) || day < 1 || day > 31 || (year !== null && !Number.isInteger(year))) return void ui.notifications.warn(L("BadDate"));
    const ev: CalendarEvent = { id: cur?.id ?? foundry.utils.randomID(), title, notes: String(f.notes ?? ""), year, month, day, time: String(f.time ?? ""), secret: f.secret === true };
    await saveCalendarEvents(cur ? list.map(e => (e.id === cur.id ? ev : e)) : [...list, ev]);
    if (year !== null) { this.followToday = false; this.selected = { year, month, day: Math.min(day, daysInMonth(year, month)) }; this.viewYear = year; this.viewMonth = month; }
    void this.render();
  }
  async deleteEvent(id: string): Promise<void> {
    const list = calendarEvents(), e = list.find(x => x.id === id); if (!e) return;
    const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: L("Delete") }, content: `<p>${esc(game.i18n.format("DNDCONCEPT.Calendar.ConfirmDelete", { title: e.title }))}</p>`, rejectClose: false });
    if (ok) { await saveCalendarEvents(list.filter(x => x.id !== id)); void this.render(); }
  }
}
export function openCalendar(): void { app ??= new CalendarApp(); (ui as unknown as { calendarApp?: CalendarApp }).calendarApp = app; void app.render({ force: true }); }
