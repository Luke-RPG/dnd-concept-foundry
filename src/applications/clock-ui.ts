/**
 * Textos «ao vivo» e controles do relógio do mundo, compartilhados pela faixa do chat, pela janela do calendário e pela aba Ferramentas do Mestre
 * (pedido de Lucas, 21/12/2026). Não importa nenhuma janela, para não criar ciclos de importação.
 */
import { MONTH_SHORT, SEASON_IDS, seasonOfMonth } from "../engine/calendar/calendar.js";
import { clockRunning, clockSync, currentClockState, setClockRunning, setClockSync } from "../foundry/clock-run.js";
import { dateText, now, type Now } from "../foundry/calendar.js";
const esc = (s: string): string => foundry.utils.escapeHTML(s);
const L$ = (k: string): string => game.i18n.localize("DNDCONCEPT.Calendar." + k);
const pad = (n: number): string => String(n).padStart(2, "0");
export const MOON_ICON = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"] as const;
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };

export const clockText = (n: Now): string => `${pad(n.hour)}:${pad(n.minute)}:${pad(n.second)}`;
export const shortDateText = (n: Now): string => `${n.weekday.slice(0, 3)}, ${n.date.day} ${MONTH_SHORT[n.date.month - 1]} · ${L$("Year").toLowerCase()} ${n.date.year}`;
const stateText = (): string => {
  const s = currentClockState();
  return s === "running" ? L$("StateRunning") : L$("State" + s[0]!.toUpperCase() + s.slice(1));
};

/** Botões do relógio rodando (só Mestre): rodar/pausar, pausar junto com o Foundry, velocidade, e o estado atual. */
export function clockRunHtml(): string {
  const on = clockRunning(), sync = clockSync();
  return `<div class="concept-clock-run"><button type="button" data-action="toggleClock" class="run-btn${on ? " on" : ""}" aria-pressed="${on}" title="${esc(L$("RunHelp"))}"><i class="fa-solid ${on ? "fa-pause" : "fa-play"}"></i> ${esc(on ? L$("Pause") : L$("Run"))}</button>` +
    `<button type="button" data-action="toggleClockSync" aria-pressed="${sync}" title="${esc(L$("SyncHelp"))}"><i class="fa-solid ${sync ? "fa-link" : "fa-link-slash"}"></i> ${esc(L$("Sync"))}: ${esc(sync ? L$("Yes") : L$("No"))}</button>` +
    `<span class="concept-clock-state" data-live="state"></span></div>`;
}
/** Ações compartilhadas por quem mostra `clockRunHtml()`. */
export const CLOCK_ACTIONS = {
  toggleClock: function () { run(() => setClockRunning(!clockRunning())); },
  toggleClockSync: function () { run(() => setClockSync(!clockSync())); }
};

/** Atualiza só os textos «ao vivo» (data, hora, estação, lua, estado) de todos os lugares que os mostram, sem redesenhar janelas. */
export function refreshLive(): void {
  const n = now(), st = currentClockState(), on = clockRunning();
  const vals: Record<string, string> = { dateShort: shortDateText(n), dateFull: `${n.weekday}, ${dateText(n.date)}`, time: clockText(n), season: n.season, moon: `${MOON_ICON[n.moon.index]} ${n.moon.name}`, moonIcon: MOON_ICON[n.moon.index] ?? "", moonName: n.moon.name, state: stateText() };
  for (const el of document.querySelectorAll<HTMLElement>("[data-live]")) { const v = vals[el.dataset.live ?? ""]; if (v !== undefined && el.textContent !== v) el.textContent = v; }
  for (const w of document.querySelectorAll<HTMLElement>(".concept-world-clock")) {
    w.dataset.season = SEASON_IDS[seasonOfMonth(n.date.month)]; w.dataset.state = st;
    const i = w.querySelector<HTMLElement>(".wc-run i"); if (i) i.className = "fa-solid " + (on ? "fa-pause" : "fa-play");
    const b = w.querySelector<HTMLElement>(".wc-run"); if (b) { b.title = on ? L$("Pause") : L$("Run"); b.classList.toggle("on", on); const l = b.querySelector<HTMLElement>(".wc-run-label"); if (l) l.textContent = on ? L$("Pause") : L$("Run"); }
  }
}

