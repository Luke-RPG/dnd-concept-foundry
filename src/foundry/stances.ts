/**
 * Botões das manobras Defesa Parcial (Lutar na Defensiva), Lutar na Ofensiva e Defesa Total (pedido de Lucas, 21/12/2026).
 * Liga/desliga a condição (que traz os números) e a «situação» da ficha (para os bônus de itens e talentos que dizem «em defesa total»).
 * Defesa Total acaba sozinha no início do próximo turno de quem a usou (o Mestre ativo executa, ADR-041).
 */
import { activeConditionNames, setCondition } from "./conditions.js";
import { expiringAtTurnStart, planStance, stanceOf, type StanceId } from "../engine/combat/stances.js";
import { parseSituations } from "../engine/situations/catalog.js";

type SActor = { id: string; name: string; isOwner?: boolean; system: { situations?: string }; update(d: Record<string, unknown>): Promise<unknown>; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown> };
const k = (key: string, data?: Record<string, unknown>): string => data ? game.i18n.format("DNDCONCEPT.Stance." + key, data as never) : game.i18n.localize("DNDCONCEPT.Stance." + key);
const say = (actor: SActor, text: string): Promise<unknown> => (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p>${text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</p>`, speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }) });

/** Posturas ligadas agora (ids). */
export const activeStances = (actor: SActor): StanceId[] => (["defensiva", "ofensiva", "defesa-total"] as StanceId[]).filter(id => activeConditionNames(actor as never).includes(stanceOf(id)!.condition));
/** Liga ou desliga uma postura. Quem usa precisa ser dono da ficha. */
export async function toggleStance(actor: SActor, id: StanceId): Promise<void> {
  if (actor.isOwner === false) return void ui.notifications.warn(game.i18n.localize("DNDCONCEPT.Combat.NotOwner"));
  const def = stanceOf(id); if (!def) return;
  const plan = planStance(id, activeConditionNames(actor as never), parseSituations(actor.system.situations ?? ""));
  for (const d of plan.turnOff) await setCondition(actor as never, d.condition, false);
  for (const d of plan.turnOn) await setCondition(actor as never, d.condition, true, def.label);
  await actor.update({ "system.situations": plan.situations.join(" ") });
  const turned = plan.turnOn.length > 0;
  await say(actor, k(turned ? "On" : "Off", { name: actor.name, stance: def.label, cost: k(def.cost === "free" ? "CostFree" : "CostStandard") }) + (plan.turnOn.length && plan.turnOff.length ? " " + k("Replaced", { list: plan.turnOff.map(d => d.label).join(", ") }) : ""));
}
/** No início do turno: a Defesa Total acaba. */
export async function expireStances(actor: SActor): Promise<void> {
  const ending = expiringAtTurnStart(activeConditionNames(actor as never)); if (!ending.length) return;
  const sit = new Set(parseSituations(actor.system.situations ?? ""));
  for (const d of ending) { await setCondition(actor as never, d.condition, false); if (d.situation) sit.delete(d.situation); }
  await actor.update({ "system.situations": [...sit].join(" ") });
  await say(actor, k("Ended", { name: actor.name, stance: ending.map(d => d.label).join(", ") }));
}
