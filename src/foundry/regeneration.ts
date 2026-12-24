/**
 * Regeneração (R95 p.~21): no início do turno da criatura, cada fonte de regeneração devolve seus PV (as fontes não se somam, são tratadas uma a uma);
 * só funciona com a criatura consciente (PV > 0). Linha de efeito: «regeneracao N» (item, talento ou magia). Roda só no cliente do Mestre ativo (ADR-041: PV aplicado por quem pode).
 */
import { plainFx } from "./fx-sum.js";

interface RegenActor { id: string; name: string; system: { hp: { current: number | null }; derived: { hpMax: { value: number | null } } }; update(d: Record<string, unknown>): Promise<unknown> }
export async function regenerate(actor: RegenActor): Promise<{ source: string; healed: number }[]> {
  const out: { source: string; healed: number }[] = [];
  const max = actor.system.derived.hpMax.value; let cur = actor.system.hp.current;
  if (typeof max !== "number" || typeof cur !== "number" || cur <= 0 || cur >= max) return out;
  for (const e of plainFx(actor, "regen")) {
    const gain = Math.min(Math.max(0, Math.trunc(e.value)), max - cur); if (gain <= 0) continue;
    cur += gain; out.push({ source: (e as unknown as { source?: string }).source ?? "", healed: gain });
  }
  if (out.length) await actor.update({ "system.hp.current": cur });
  return out;
}
export function activateRegeneration(): void {
  Hooks.on("combatTurnChange", ((combat: { combatant?: { actor?: RegenActor | null } | null }) => {
    const gm = (game as unknown as { users: { activeGM?: { id: string } | null } }).users.activeGM; if (!gm || gm.id !== game.user?.id) return;
    const actor = combat.combatant?.actor; if (!actor) return;
    void regenerate(actor).then(list => {
      if (!list.length) return;
      const text = list.map(r => game.i18n.format("DNDCONCEPT.Regen.Line", { name: actor.name, n: r.healed, source: r.source || "—" })).join(" ");
      return (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p>${text}</p>`, speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }) });
    }).catch(e => console.error("dnd-concept regeneration", e));
  }) as never);
}
