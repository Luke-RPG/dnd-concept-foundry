/**
 * Cartões do chat (golpe, dano, confirmação): o total vira «rolagem expansível», igual à rolagem de testes —
 * ao clicar mostra os dados que saíram. Só tela: lê as rolagens já gravadas na mensagem, não rola nem decide nada.
 */
interface DieResult { readonly result: number; readonly active?: boolean }
interface DiceTermLike { readonly number?: number; readonly faces?: number; readonly modifiers?: readonly string[]; readonly results?: readonly DieResult[] }
interface RollLike { readonly formula?: string; readonly dice?: readonly DiceTermLike[] }
interface MessageLike { readonly rolls?: readonly RollLike[] }

const esc = (s: unknown): string => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Uma linha «NdX = soma» com a bolinha de cada dado (descartados aparecem apagados). */
function part(formula: string, faces: number, results: readonly DieResult[]): string {
  const total = results.filter(r => r.active !== false).reduce((n, r) => n + r.result, 0);
  const li = results.map(r => `<li class="roll die d${faces}${r.active === false ? " discarded" : ""}${r.result === faces ? " max" : ""}${r.result === 1 ? " min" : ""}">${esc(r.result)}</li>`).join("");
  return `<section class="tooltip-part"><div class="dice"><header class="part-header flexrow"><span class="part-formula">${esc(formula)}</span><span class="part-total">${esc(total)}</span></header><ol class="dice-rolls">${li}</ol></div></section>`;
}
const wrap = (parts: string): string => `<div class="dice-tooltip"><div class="wrapper">${parts}</div></div>`;

function fromRolls(message: MessageLike): string {
  const parts: string[] = [];
  for (const roll of message.rolls ?? []) for (const t of roll.dice ?? []) {
    if (!t.faces || !t.results?.length) continue;
    parts.push(part(`${t.number ?? t.results.length}d${t.faces}${(t.modifiers ?? []).join("")}`, t.faces, t.results));
  }
  return parts.join("");
}
function fromD20(attr: string, kept: number): string {
  const nums = attr.split(",").map(Number).filter(n => Number.isInteger(n));
  if (!nums.length) return "";
  let used = false;
  const results = nums.map(n => { const on = nums.length === 1 || (n === kept && !used); if (on) used = true; return { result: n, active: on }; });
  return part(`${nums.length}d20`, 20, results);
}

function decorate(message: MessageLike, html: HTMLElement): void {
  html.querySelectorAll<HTMLElement>(".concept-total:not([data-dice-ready])").forEach(total => {
    if (total.closest(".dice-roll")) return;
    const formula = total.previousElementSibling instanceof HTMLElement && total.previousElementSibling.classList.contains("concept-formula") ? total.previousElementSibling : null;
    const d20 = formula?.dataset["d20"];
    const tooltip = d20 ? fromD20(d20, Number(formula?.dataset["natural"])) : fromRolls(message);
    total.dataset["diceReady"] = "1";
    if (!tooltip) return;
    const box = document.createElement("div"); box.className = "dice-roll concept-expandable"; box.dataset["action"] = "expandRoll";
    const result = document.createElement("div"); result.className = "dice-result";
    total.before(box); box.append(result);
    if (formula) { formula.classList.add("dice-formula"); result.append(formula); }
    result.insertAdjacentHTML("beforeend", wrap(tooltip));
    total.classList.add("dice-total"); result.append(total);
  });
}

export function activateChatDice(): void {
  Hooks.on("renderChatMessageHTML", ((message: MessageLike, html: HTMLElement) => {
    try { decorate(message, html); } catch (e) { console.error("dnd-concept chat-dice", e); }
  }) as never);
}
