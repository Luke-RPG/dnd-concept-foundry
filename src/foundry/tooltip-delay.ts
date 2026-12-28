/**
 * 1.1.0 — Tempo de espera da dica (tooltip) por elemento. O Foundry usa um tempo único (0,5 s);
 * aqui, um elemento com `data-tooltip-delay="1200"` espera esse tempo (em ms) antes de mostrar a dica.
 * Só muda o tempo de ativação enquanto o mouse está sobre o elemento; fora dele volta ao padrão.
 */
type TooltipClass = { TOOLTIP_ACTIVATION_MS: number };
export function installTooltipDelay(): void {
  const manager = (game as unknown as { tooltip?: { constructor: TooltipClass } }).tooltip?.constructor;
  if (!manager) return;
  const normal = manager.TOOLTIP_ACTIVATION_MS;
  const delayOf = (target: EventTarget | null): number | null => {
    const el = target instanceof Element ? target.closest("[data-tooltip-delay]") : null;
    const ms = Number(el?.getAttribute("data-tooltip-delay"));
    return Number.isFinite(ms) && ms >= 0 && ms <= 10000 && el ? ms : null;
  };
  document.addEventListener("pointerover", event => { manager.TOOLTIP_ACTIVATION_MS = delayOf(event.target) ?? normal; }, true);
  document.addEventListener("pointerout", () => { manager.TOOLTIP_ACTIVATION_MS = normal; }, true);
}
