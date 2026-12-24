/**
 * Relógio do mundo rodando (pedido de Lucas, 21/12/2026), sempre em tempo real (1 s do mundo por 1 s real). Só o Mestre ativo avança o relógio (1 passo por segundo real)
 * e só quando o estado é «running»: ligado e fora de combate (em combate cada rodada soma 6 s). Com a sincronia ligada (padrão) o relógio e a pausa do Foundry andam juntos
 * nos dois sentidos: rodar o tempo despausa o jogo, pausar o tempo pausa o jogo, e o botão de pausa do Foundry liga/desliga o relógio.
 * As opções são configurações do mundo (`clockRunning`, `clockSync`).
 */
import { clockState, tickSeconds, type ClockState } from "../engine/calendar/calendar.js";

const NS = "dnd-concept";
type TimeApi = { advance(d: number): Promise<number> };
type GameApi = { togglePause(pause?: boolean, push?: boolean): unknown };
export const clockRunning = (): boolean => game.settings.get(NS, "clockRunning") === true;
export const clockSync = (): boolean => game.settings.get(NS, "clockSync") !== false;
export const currentClockState = (): ClockState => clockState({ running: clockRunning(), syncPause: clockSync(), foundryPaused: game.paused === true, inCombat: game.combat?.started === true });

const gmOnly = (): boolean => { if (game.user.isGM) return true; ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.GmOnly")); return false; };
const foundryPause = async (paused: boolean): Promise<void> => { if (game.paused !== paused) await (game as unknown as GameApi).togglePause(paused, true); };
/** Liga/desliga o relógio; com a sincronia ligada, despausa/pausa o jogo junto. */
export async function setClockRunning(on: boolean): Promise<void> {
  if (!gmOnly()) return;
  await game.settings.set(NS, "clockRunning", on);
  if (clockSync()) await foundryPause(!on);
}
/** Liga/desliga a sincronia; ao ligar, o relógio passa a seguir o estado atual da pausa do Foundry. */
export async function setClockSync(on: boolean): Promise<void> {
  if (!gmOnly()) return;
  await game.settings.set(NS, "clockSync", on);
  if (on) await reconcileClock();
}
/** Com a sincronia ligada, o relógio roda se e somente se o jogo não está pausado. Só o Mestre ativo decide (evita duas escritas). */
export async function reconcileClock(): Promise<void> {
  if (!clockSync() || game.users.activeGM?.id !== game.user.id) return;
  const want = game.paused !== true; if (clockRunning() !== want) await game.settings.set(NS, "clockRunning", want);
}

/** Liga o relógio: um intervalo de 1 s em cada cliente de Mestre; só o Mestre ativo avança (o tempo decorrido real vale, com fração acumulada). */
export function activateClockTicker(): void {
  let last = performance.now(), carry = 0;
  setInterval(() => {
    const t = performance.now(), elapsed = t - last; last = t;
    if (!game.user.isGM || game.users.activeGM?.id !== game.user.id || currentClockState() !== "running") { carry = 0; return; }
    const r = tickSeconds(elapsed, carry); carry = r.carry;
    if (r.whole > 0) void (game as unknown as { time: TimeApi }).time.advance(r.whole).catch(e => console.error("dnd-concept relógio", e));
  }, 1000);
  Hooks.on("pauseGame", (() => { void reconcileClock().catch(e => console.error("dnd-concept relógio", e)); }) as never);
  Hooks.once("ready", () => { void reconcileClock().catch(e => console.error("dnd-concept relógio", e)); });
}
