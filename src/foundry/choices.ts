/**
 * AUT-4 (ADR-060) — escolha de opção em habilidades/talentos (Poder de Linhagem etc.). Quem recebe a cópia (dono da ficha) escolhe numa janela;
 * a resposta fica na cópia (flag `choice`) e o nome vira "Nome (Opção)". Cancelar deixa a escolha pendente (selo na ficha), sem bloquear nada.
 * Sem sockets: só o usuário que criou a cópia vê a janela; os demais veem o selo "pendente" e podem escolher depois, se forem donos.
 */
import { optionId, baseName, choiceName, findOption, needsChoice, parseChoices, joinPicks, splitPicks } from "../engine/choices/choices.js";

const NS = "dnd-concept";
type Doc = { id: string; name: string; parent?: { isOwner: boolean; items?: { contents: { name: string; system: { category?: string; gear?: { kind?: string } } }[] } } | null; system: { category: string; choices?: string }; getFlag(s: string, k: string): unknown; update(d: Record<string, unknown>): Promise<unknown> };
const me = (): string => (game.user as unknown as { id: string }).id;
const asksChoice = (i: Doc): boolean => (i.system.category === "feature" || i.system.category === "feat" || i.system.category === "equipment") && needsChoice(i.system.choices ?? "");
export const currentChoice = (i: Doc): string | null => ((i.getFlag(NS, "choice") as { id?: string } | undefined)?.id) ?? null;
let queue: Promise<unknown> = Promise.resolve();   // uma janela por vez, na ordem em que as habilidades chegaram

/** Abre a janela e grava a resposta. Devolve false se cancelou. */
export async function chooseOption(item: Doc): Promise<boolean> {
  const dynamic = (item.system.choices ?? "").includes("@armas");   // ADR-070: «qual arma?» lista as armas da própria ficha
  const spec = dynamic ? { prompt: "Qual arma?", picks: [1] as readonly number[], groupTitles: [] as readonly string[], options: [...new Map((item.parent?.items?.contents ?? []).filter(i => i.system.gear?.kind === "weapon").map(i => [optionId(i.name), { id: optionId(i.name), label: i.name.slice(0, 80) } as { id: string; label: string; group?: number }])).values()], errors: [] as string[] } : parseChoices(item.system.choices ?? "");
  if (!spec.options.length || !item.parent?.isOwner) { if (dynamic) ui.notifications.warn("Adicione a arma à ficha antes de escolher."); return false; }
  const cur = currentChoice(item), curLabel = cur ? ((item.getFlag(NS, "choice") as { label?: string } | undefined)?.label) ?? findOption(item.system.choices ?? "", cur)?.label ?? null : null, base = baseName(item.name, curLabel);
  const curSet = new Set(cur ? splitPicks(cur).flat() : []), nGroups = spec.picks.length;
  const section = (g: number): string => {
    const opts = spec.options.filter(o => (o.group ?? 0) === g), n = spec.picks[g] ?? 1, title = nGroups > 1 || n > 1 ? `<tr><th>${esc(spec.groupTitles[g] || "")} <small>(escolha ${n})</small></th></tr>` : "";
    return title + opts.map(o => n === 1 ? `<tr><td><label><input type="radio" name="g${g}" value="${o.id}" ${curSet.has(o.id) ? "checked" : ""}> ${esc(o.label)}</label></td></tr>` : `<tr><td><label><input type="checkbox" name="g${g}_${o.id}" ${curSet.has(o.id) ? "checked" : ""}> ${esc(o.label)}</label></td></tr>`).join("");
  };
  const rows = Array.from({ length: nGroups }, (_v, g) => section(g)).join("");
  const form = await foundry.applications.api.DialogV2.input({
    window: { title: game.i18n.format("DNDCONCEPT.Choice.Title", { name: base }) }, modal: true, rejectClose: false, ok: { label: game.i18n.localize("DNDCONCEPT.Choice.Confirm") },
    content: `<p>${esc(spec.prompt || game.i18n.localize("DNDCONCEPT.Choice.DefaultPrompt"))}</p><div style="max-height:60vh;overflow:auto"><table class="concept-choice-table"><tbody>${rows}</tbody></table></div>`
  }) as Record<string, unknown> | null;
  if (!form) return false;
  const picked: { id: string; label: string }[][] = [];
  for (let g = 0; g < nGroups; g++) {
    const n = spec.picks[g] ?? 1, opts = spec.options.filter(o => (o.group ?? 0) === g);
    const chosen = n === 1 ? opts.filter(o => form["g" + g] === o.id) : opts.filter(o => form[`g${g}_${o.id}`] === true);
    if (chosen.length !== n) { ui.notifications.warn(`Escolha exatamente ${n} opção(ões)${spec.groupTitles[g] ? " em «" + spec.groupTitles[g] + "»" : ""}.`); return false; }
    picked.push(chosen);
  }
  const id = joinPicks(picked.map(g => g.map(o => o.id))), label = picked.flat().map(o => o.label).join(", ");
  await item.update({ name: choiceName(base, label), [`flags.${NS}.choice`]: { id, label } });
  return true;
}
const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function activateChoices(): void {
  Hooks.on("createItem", (...args: unknown[]) => {
    const [item, , userId] = args as [Doc, unknown, string];
    if (userId !== me() || !item.parent?.isOwner || !asksChoice(item) || currentChoice(item)) return;
    queue = queue.then(() => chooseOption(item)).catch(e => ui.notifications.error(e instanceof Error ? e.message : String(e)));
  });
}
