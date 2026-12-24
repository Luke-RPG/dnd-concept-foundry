/**
 * AUT-11 — motor de REAÇÕES: habilidades/itens com `use.react` oferecem o uso no chat quando o gatilho acontece com o dono
 * (dano recebido, crítico, brutal, dano maciço, cura recebida, falha/sucesso em resistência, morte). Quem tem permissão no ator
 * clica em «Usar»; nada é aplicado sozinho (ADR-041: sem sockets, o cliente de quem é dono decide). Idempotência: um aviso por gatilho e item por mensagem.
 */
import { itemAuto } from "../engine/items/automation.js";
import { esc } from "./combat-card.js";
import { useItem, usesFor } from "./item-use.js";

type Doc = { id: string; name: string; isOwner?: boolean; items?: { contents: ItemLike[] }; system: Record<string, unknown> };
type ItemLike = { id: string; name: string; type: string; system: Record<string, unknown> };
const g = (): { game: { user: { id: string; isGM: boolean }; users: { contents: { id: string; isGM: boolean; active: boolean }[] }; actors: { get(id: string): Doc | undefined } }; CONFIG: { ChatMessage: { documentClass: { create(d: unknown): Promise<unknown> } } } } => globalThis as never;
export const REACT_LABEL: Readonly<Record<string, string>> = { dano: "ao receber dano", critico: "ao sofrer crítico", brutal: "ao sofrer ataque brutal", "maciço": "ao sofrer dano maciço", "pv-30": "ao chegar a 30% dos PV", "pv-10": "ao chegar a 10% dos PV", cura: "ao receber cura", "falha-fort": "ao falhar em Fortitude", "falha-ref": "ao falhar em Reflexos", "falha-von": "ao falhar em Vontade", "sucesso-fort": "ao passar em Fortitude", "sucesso-ref": "ao passar em Reflexos", "sucesso-von": "ao passar em Vontade", morte: "ao ser levado a 0 PV" };
/** Itens do ator que reagem a este gatilho e ainda têm usos (ou não usam contagem). */
export function reactionsFor(actor: Doc, triggers: readonly string[]): ItemLike[] {
  const uses = usesFor(actor);
  return (actor.items?.contents ?? []).filter(it => { const a = itemAuto(it as never); const r = a?.use?.react; if (!r || !r.some(x => triggers.includes(x))) return false; const st = uses.get(it.id); return !st || st.left === null || st.left > 0; });
}
/** Avisa no chat (sussurro aos donos e Mestres) as reações disponíveis. */
export async function announceReactions(actorIn: unknown, triggers: readonly string[], detail = ""): Promise<void> {
  const actor = actorIn as Doc, list = reactionsFor(actor, triggers); if (!list.length) return;
  const who = g().game.users.contents.filter(u => u.active && (u.isGM || (actor as unknown as { testUserPermission?(u: unknown, p: string): boolean }).testUserPermission?.(u, "OWNER"))).map(u => u.id);
  const rows = list.map(it => { const r = itemAuto(it as never)!.use!.react!.find(x => triggers.includes(x))!; return `<div class="dnd-react-row"><b>${esc(it.name)}</b> <small>(${esc(REACT_LABEL[r] ?? r)})</small> <button type="button" class="dnd-react-use" data-actor-id="${esc(actor.id)}" data-item-id="${esc(it.id)}">Usar</button></div>`; }).join("");
  await g().CONFIG.ChatMessage.documentClass.create({ content: `<div class="dnd-react"><b>⚡ Reação de ${esc(actor.name)}</b>${detail ? ` <small>${esc(detail)}</small>` : ""}${rows}</div>`, whisper: who, flags: { "dnd-concept": { react: true } } });
}
let bound = false;
/** Liga o botão «Usar» das mensagens de reação (cada cliente só age sobre atores que possui). */
export function activateReactions(): void {
  if (bound) return; bound = true;
  (globalThis as unknown as { Hooks: { on(h: string, f: (m: unknown, html: HTMLElement) => void): void } }).Hooks.on("renderChatMessageHTML", (_m, html) => {
    html.querySelectorAll<HTMLButtonElement>("button.dnd-react-use").forEach(btn => {
      if (btn.dataset.bound) return; btn.dataset.bound = "1";
      btn.addEventListener("click", ev => { ev.preventDefault(); const a = g().game.actors.get(btn.dataset.actorId ?? ""); if (!a || !(a.isOwner || g().game.user.isGM)) return; btn.disabled = true; void useItem(a, btn.dataset.itemId ?? "").catch(() => { btn.disabled = false; }); });
    });
  });
}
