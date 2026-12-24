/**
 * Relógio do mundo à vista de todos (pedido de Lucas, 21/12/2026): faixa com data, hora (com segundos), estação e lua no topo do chat, para Mestre e
 * jogadores, atualizada em tempo real. Clicar abre o calendário (jogadores só leem); o Mestre também roda/pausa o tempo daqui.
 */
import { clockRunning, setClockRunning } from "../foundry/clock-run.js";
import { now } from "../foundry/calendar.js";
import { openCalendar } from "./calendar-app.js";
import { refreshLive } from "./clock-ui.js";

const esc = (s: string): string => foundry.utils.escapeHTML(s);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };
const widgetHtml = (gm: boolean): string =>
  `<button type="button" class="wc-open" data-wc="open" title="${esc(game.i18n.localize("DNDCONCEPT.Calendar.OpenHelp"))}"><i class="fa-solid fa-calendar-days"></i><span class="wc-text"><strong data-live="dateShort"></strong><span class="wc-line"><b data-live="time"></b> · <span data-live="season"></span> · <span data-live="moonIcon" class="wc-moon"></span></span></span></button>` +
  (gm ? `<button type="button" class="wc-run" data-wc="toggle" aria-label="${esc(game.i18n.localize("DNDCONCEPT.Calendar.RunHelp"))}"><i class="fa-solid fa-play"></i></button>` : "") + `<span class="wc-state" data-live="state"></span>`;

/** Coloca a faixa no topo do chat (e no chat destacado), se ainda não estiver. */
export function mountWorldClock(): void {
  const chat = (ui as unknown as { chat?: { element?: HTMLElement; popout?: { element?: HTMLElement } } }).chat;
  for (const el of [chat?.element, chat?.popout?.element]) {
    if (!el || el.querySelector(":scope > .concept-world-clock")) continue;
    const box = document.createElement("div"); box.className = "concept-world-clock"; box.innerHTML = widgetHtml(game.user.isGM);
    box.addEventListener("click", ev => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-wc]"); if (!b) return;
      if (b.dataset.wc === "open") openCalendar(); else run(() => setClockRunning(!clockRunning()));
    });
    el.prepend(box);
  }
  refreshLive();
}

export function activateWorldClock(): void {
  let key = "";
  const dayKey = (): string => { const d = now().date; return `${d.year}-${d.month}-${d.day}`; };
  const redrawApps = (): void => { const u = ui as unknown as { calendarApp?: { rendered: boolean; render(o?: object): unknown }; masterTools?: { rendered: boolean; render(o?: object): unknown } }; if (u.calendarApp?.rendered) void u.calendarApp.render(); if (u.masterTools?.rendered) void u.masterTools.render(); };
  Hooks.on("renderChatLog", () => mountWorldClock());
  Hooks.on("updateWorldTime", (() => { if (!document.querySelector(".concept-world-clock")) mountWorldClock(); else refreshLive(); const k = dayKey(); if (k !== key) { key = k; redrawApps(); } }) as never);
  for (const h of ["pauseGame", "createCombat", "updateCombat", "deleteCombat"]) Hooks.on(h, (() => refreshLive()) as never);
  Hooks.on("dndConceptClock", (() => { refreshLive(); redrawApps(); }) as never);
  Hooks.once("ready", () => { key = dayKey(); mountWorldClock(); });
}
