/**
 * Calendário e relógio do mundo (ADR-080, pedido de Lucas 21/12/2026). O Foundry 14 já guarda o tempo do mundo (`game.time.worldTime`, em segundos) e
 * as durações de magias/efeitos olham para ele; aqui o calendário recebe os nomes de mês do mundo, o Mestre ganha avançar/voltar/definir a data e os
 * eventos ficam numa configuração do mundo. Em combate o relógio fica parado: cada rodada soma 6 s ao terminar (`CONFIG.time.roundTime`, dnd-concept.ts).
 */
import { ADVANCE_PRESETS, MONTH_NAMES, SECONDS, SEASONS, WEEKDAYS, calendarConfig, dayOfYear, daysInMonth, eventSecondOfDay, eventsOnDate, moonPhase, normalizeEvents, shiftDate, validDate, type CalendarEvent, type DateParts } from "../engine/calendar/calendar.js";

const NS = "dnd-concept", KEY = "calendarEvents";
type Time = { worldTime: number; components: { year: number; month: number; dayOfMonth: number; day: number; hour: number; minute: number; second: number; dayOfWeek: number; season?: number }; advance(d: number): Promise<number>; set(t: number | object): Promise<number>; calendar: { componentsToTime(c: object): number; timeToComponents(t: number): { year: number; month: number; dayOfMonth: number } } };
const time = (): Time => (game as unknown as { time: Time }).time;
const ui$ = (): { calendarApp?: { render(o?: object): unknown; rendered: boolean }; masterTools?: { render(o?: object): unknown; rendered: boolean } } => ui as never;

const PUSH = (): void => { Hooks.callAll("dndConceptClock"); };
export function registerCalendar(): void {
  (CONFIG as unknown as { time: { worldCalendarConfig: unknown } }).time.worldCalendarConfig = calendarConfig();
  // Relógio rodando (pedido de Lucas, 21/12/2026): ligado/desligado e sincronia com a pausa do Foundry (sempre em tempo real, 1×). Só o Mestre muda.
  game.settings.register(NS, "clockRunning", { name: "Relógio do mundo rodando", scope: "world", config: false, type: Boolean, default: false, onChange: PUSH } as never);
  game.settings.register(NS, "clockSync", { name: "Pausar o relógio junto com o Foundry", scope: "world", config: false, type: Boolean, default: true, onChange: PUSH } as never);
  game.settings.register(NS, KEY, { name: "Eventos do calendário", scope: "world", config: false, type: Array, default: [], onChange: () => { ui$().calendarApp?.rendered && ui$().calendarApp!.render(); } } as never);
}
export const calendarEvents = (): CalendarEvent[] => normalizeEvents(game.settings.get(NS, KEY));
export async function saveCalendarEvents(list: readonly CalendarEvent[]): Promise<void> {
  if (!game.user.isGM) throw new Error(game.i18n.localize("DNDCONCEPT.Combat.GmOnly"));
  await game.settings.set(NS, KEY, normalizeEvents(list as never));
}

export interface Now { readonly date: DateParts; readonly hour: number; readonly minute: number; readonly second: number; readonly weekday: string; readonly season: string; readonly seconds: number; readonly moon: ReturnType<typeof moonPhase> }
export const dateOf = (seconds: number): DateParts => { const c = time().calendar.timeToComponents(seconds); return { year: c.year, month: c.month + 1, day: c.dayOfMonth + 1 }; };
export function now(): Now {
  const c = time().components, s = time().worldTime;
  return { date: { year: c.year, month: c.month + 1, day: c.dayOfMonth + 1 }, hour: c.hour, minute: c.minute, second: c.second, weekday: WEEKDAYS[c.dayOfWeek] ?? "", season: c.season === undefined ? "" : SEASONS[c.season] ?? "", seconds: s, moon: moonPhase(s) };
}
const pad = (n: number): string => String(n).padStart(2, "0");
export const dateText = (d: DateParts): string => `${d.day} de ${MONTH_NAMES[d.month - 1]}, ano ${d.year}`;
export const timeText = (n: Now): string => `${pad(n.hour)}:${pad(n.minute)}${n.second ? ":" + pad(n.second) : ""}`;
/** Segundos do mundo para uma data e hora (a hora conta desde 0:00). */
export const secondsOf = (d: DateParts, hour = 0, minute = 0, second = 0): number => time().calendar.componentsToTime({ year: d.year, day: dayOfYear(d), hour, minute, second });

/** Avança (ou volta, se negativo) o relógio do mundo. Meses e anos respeitam o tamanho de cada mês. Só o Mestre. */
export async function advanceClock(unit: "second" | "minute" | "hour" | "day" | "week" | "month" | "year", n: number): Promise<void> {
  if (!game.user.isGM) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.GmOnly"));
  if (!Number.isFinite(n) || n === 0) return;
  if (unit === "month" || unit === "year") {
    const cur = now(), next = shiftDate(cur.date, unit, Math.trunc(n));
    return void await time().set(secondsOf(next, cur.hour, cur.minute, cur.second));
  }
  await time().advance(Math.trunc(n) * SECONDS[unit]);
}
export async function setClock(d: DateParts, hour: number, minute: number, second = 0): Promise<string | null> {
  if (!game.user.isGM) return game.i18n.localize("DNDCONCEPT.Combat.GmOnly");
  if (!validDate(d) || !Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) return game.i18n.localize("DNDCONCEPT.Calendar.BadDate");
  await time().set(secondsOf(d, hour, minute, second)); return null;
}

/** Lembra o Mestre, em sussurro e com aviso sonoro (hook `createChatMessage` abaixo), dos eventos cujo horário passou quando o tempo avançou (só o Mestre ativo cria; no máximo 8 por vez). Jogadores não recebem nada. */
async function announce(prev: number, cur: number): Promise<void> {
  if (cur <= prev) return;
  const events = calendarEvents(); if (!events.length) return;
  const a = dateOf(prev), b = dateOf(cur), hits: { e: CalendarEvent; at: number }[] = [];
  for (let y = a.year; y <= Math.min(b.year, a.year + 200); y++) for (const e of events) {
    if (e.year !== null && e.year !== y) continue;
    const d: DateParts = { year: y, month: e.month, day: Math.min(e.day, daysInMonth(y, e.month)) };
    const at = secondsOf(d) + eventSecondOfDay(e); if (at > prev && at <= cur) hits.push({ e, at });
  }
  hits.sort((x, y) => x.at - y.at);
  for (const h of hits.slice(0, 8)) {
    const d = dateOf(h.at), body = `<p><strong>🔔 ${foundry.utils.escapeHTML(h.e.title)}</strong> — ${foundry.utils.escapeHTML(dateText(d))}${h.e.time ? " " + h.e.time : ""}</p>${h.e.notes ? `<p>${foundry.utils.escapeHTML(h.e.notes)}</p>` : ""}`;
    const gms = game.users.contents.filter(u => u.isGM).map(u => u.id);
    await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: body, whisper: gms, flags: { [NS]: { calendarEvent: true } } });
  }
}
/** Toca o som de aviso (o mesmo de notificação do Foundry) quando chega um lembrete de evento. Só no Mestre. */
function remindSound(): void {
  const src = (CONFIG as unknown as { sounds?: { notification?: string } }).sounds?.notification; if (!src) return;
  void (foundry as unknown as { audio: { AudioHelper: { play(d: object, socket: boolean): unknown } } }).audio.AudioHelper.play({ src, volume: 0.8, autoplay: true, loop: false }, false);
}
export function activateCalendar(): void {
  Hooks.on("createChatMessage", ((msg: { flags?: Record<string, Record<string, unknown> | undefined> }) => { if (game.user.isGM && (msg.flags?.[NS]?.["calendarEvent"] === true || msg.flags?.[NS]?.["needsAlert"] === true)) remindSound(); }) as never);
  Hooks.on("updateWorldTime", ((worldTime: number, dt: number) => {
    const gm = game.users.activeGM; if (!gm || gm.id !== game.user.id || dt <= 0) return;
    void announce(worldTime - dt, worldTime).catch(e => console.error("dnd-concept calendário", e));
  }) as never);
}
export { ADVANCE_PRESETS, eventsOnDate };
