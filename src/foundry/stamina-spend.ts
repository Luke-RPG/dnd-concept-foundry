/**
 * Gastar estamina (Livro do Jogador p.13, ADR-080): janela com todas as opções do livro. Gastar é ação livre; o efeito entra na ficha como efeito
 * temporário (lista `spellFx`, mesma de magias e condições) que dura 1 rodada (6 s do relógio do mundo) e some sozinho quando o tempo passa.
 * Os bônus entram nas rolagens pela linguagem de efeitos (ADR-061); opções sem número (evitar efeito de crítico, % de livramento) só avisam no chat.
 */
import { SPEND_OPTIONS, SPEND_SECONDS, planSpend, spendOption, validSpend, type SpendOption } from "../engine/combat/stamina-spend.js";
import { addFx, normalizeFx } from "../engine/spells/spell-fx.js";

const NS = "dnd-concept";
type SActor = { id: string; name: string; isOwner: boolean; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; update(d: Record<string, unknown>): Promise<unknown>; system: { stamina?: { current: number | null }; derived?: { staminaMax?: { value: number | null } } } };
const esc = (s: string): string => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Spend." + k, d as never) : game.i18n.localize("DNDCONCEPT.Spend." + k);
const now = (): number => (game as unknown as { time: { worldTime: number } }).time.worldTime;

/** Gasta os pontos: desconta, aplica o efeito e avisa no chat. Devolve texto de erro (ou null se deu certo). */
export async function spendStamina(actor: SActor, optionId: string, points: number, choice: string): Promise<string | null> {
  if (!actor.isOwner) return game.i18n.localize("DNDCONCEPT.ErrorPermission");
  const o = spendOption(optionId); if (!o) return T("Unknown");
  const have = actor.system.stamina?.current ?? null, bad = validSpend(o, points, have);
  if (bad) return T(bad === "saldo" ? "NoStamina" : "BadPoints", { have: have ?? 0 });
  const plan = planSpend(o, points, choice, have as number);
  await actor.update({ "system.stamina.current": plan.remaining });
  if (plan.lines) {
    const list = normalizeFx(actor.getFlag(NS, "spellFx"));
    await actor.setFlag(NS, "spellFx", addFx(list, { id: foundry.utils.randomID(), spell: plan.fxName, lines: plan.lines, endsAt: now() + SPEND_SECONDS, casterName: game.i18n.localize("DNDCONCEPT.Stamina") }));
  }
  await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown>; getSpeaker(o: object): object } } }).ChatMessage.documentClass.create({
    speaker: (CONFIG as never as { ChatMessage: { documentClass: { getSpeaker(o: object): object } } }).ChatMessage.documentClass.getSpeaker({ actor }),
    content: `<p>${esc(T("Chat", { name: actor.name, n: points, label: o.label }))}</p><p class="concept-note">${esc(plan.effect)}${plan.lines ? " — " + esc(T("Lasts")) : " — " + esc(T("Manual"))}</p>` });
  return null;
}
const rowHtml = (o: SpendOption): string => {
  const pts: string[] = []; for (let p = o.min; p <= o.max; p += o.step) pts.push(`<option value="${p}">${p}</option>`);
  const ch = o.choices ? `<select class="concept-spend-choice" aria-label="${esc(T("Choice"))}">${o.choices.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select>` : "";
  return `<tr data-opt="${o.id}"><td><strong>${esc(o.label)}</strong><small>${esc(o.when)}</small></td><td>${ch}</td><td><select class="concept-spend-points" aria-label="${esc(T("Points"))}">${pts.join("")}</select></td><td><button type="button" class="concept-spend-go">${esc(T("Go"))}</button></td></tr>`;
};
/** Janela «Gastar estamina»: fica aberta para gastar mais de uma opção; mostra o saldo. */
export async function openStaminaSpend(actor: SActor): Promise<void> {
  if (!actor.isOwner) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const max = actor.system.derived?.staminaMax?.value;
  const content = `<p class="concept-note">${esc(T("Intro"))}</p><p class="concept-spend-balance"><strong>${esc(game.i18n.localize("DNDCONCEPT.Stamina"))}:</strong> <span class="concept-spend-now">${actor.system.stamina?.current ?? 0}</span> / ${max ?? "—"}</p>` +
    `<div class="concept-scroll"><table class="concept-spend-table"><tbody>${SPEND_OPTIONS.map(rowHtml).join("")}</tbody></table></div>`;
  await foundry.applications.api.DialogV2.wait({
    window: { title: T("Title") + " — " + actor.name }, classes: ["dnd-concept", "concept-spend-dialog"], position: { width: 640 }, modal: false, rejectClose: false, content,
    buttons: [{ action: "close", label: T("Close"), default: true }],
    render: ((_e: unknown, dialog: { element: HTMLElement }) => {
      const root = dialog.element; const now$ = root.querySelector<HTMLElement>(".concept-spend-now");
      root.querySelectorAll<HTMLTableRowElement>("tr[data-opt]").forEach(tr => tr.querySelector<HTMLButtonElement>(".concept-spend-go")!.addEventListener("click", async ev => {
        ev.preventDefault(); const btn = ev.currentTarget as HTMLButtonElement; btn.disabled = true;
        try {
          const err = await spendStamina(actor, tr.dataset.opt!, Number(tr.querySelector<HTMLSelectElement>(".concept-spend-points")!.value), tr.querySelector<HTMLSelectElement>(".concept-spend-choice")?.value ?? "");
          if (err) ui.notifications.warn(err); else if (now$) now$.textContent = String(actor.system.stamina?.current ?? 0);
        } catch (e) { ui.notifications.error(String((e as Error)?.message ?? e)); } finally { btn.disabled = false; }
      }));
    }) as never
  });
}
