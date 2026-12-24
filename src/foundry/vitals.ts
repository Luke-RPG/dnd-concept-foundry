/**
 * Ferimentos (p.10) e estamina (p.12) na ficha (ADR-079): sempre que PV, estamina ou o que muda o máximo é alterado, a ficha liga/desliga sozinha
 * Machucado/Ferido/Ferido Gravemente e Estamina Reduzida (as mesmas condições da lista, com ícone no token); estamina zerada liga Exausto IV uma vez.
 * Só quem fez a alteração sincroniza (já tem permissão no ator). Idempotente: sem diferença, não escreve nada.
 */
import { activeConditionNames, setCondition } from "./conditions.js";
import { keepsAfterFall } from "../engine/combat/dying.js";
import { conditionList } from "../engine/items/automation.js";
import { normalizeFx } from "../engine/spells/spell-fx.js";
import { STAMINA_ZERO_CONDITION, exhaustionLevel, vitalsOf, vitalsPlan } from "../engine/combat/vitals.js";

const NS = "dnd-concept", FLAG_ZERO = "staminaZero";
type VDoc = { id: string; name: string; isOwner: boolean; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; system: { hp?: { current: number | null }; stamina?: { current: number | null }; derived?: { hpMax?: { value: number | null }; staminaMax?: { value: number | null } } } };
const busy = new Set<string>(), again = new Set<string>();   // `again`: houve outra mudança durante a sincronização; roda de novo ao terminar (ex.: descanso longo muda PV, estamina e condições em sequência)
const t = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Vitals." + k, d as never) : game.i18n.localize("DNDCONCEPT.Vitals." + k);

async function say(actor: VDoc, text: string): Promise<void> {
  const owners = game.users.contents.filter(u => u.isGM || (actor as unknown as { testUserPermission(u: unknown, l: string): boolean }).testUserPermission(u, "OWNER")).map(u => u.id);
  await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: `<p>${text.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</p>`, whisper: owners, speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }) });
}
/** Sincroniza as condições automáticas de um ator com seus PV e estamina atuais. */
export async function syncVitals(actor: VDoc): Promise<void> {
  if (!actor.isOwner) return; if (busy.has(actor.id)) { again.add(actor.id); return; } busy.add(actor.id);
  try {
    const s = actor.system, state = vitalsOf({ hp: s.hp?.current ?? null, hpMax: s.derived?.hpMax?.value ?? null, stamina: s.stamina?.current ?? null, staminaMax: s.derived?.staminaMax?.value ?? null });
    const active = activeConditionNames(actor as never), plan = vitalsPlan(state, active);
    for (const n of plan.off) await setCondition(actor as never, n, false, "Vitalidade");
    for (const n of plan.on) { await setCondition(actor as never, n, true, "Vitalidade"); await say(actor, t(n === "Estamina Reduzida" ? "StaminaHalf" : "Wound", { name: actor.name, state: n })); }
    const hp = s.hp?.current ?? null, dying = typeof hp === "number" && hp < 0, isDying = active.includes("Morrendo");   // p.10: abaixo de 0 = morrendo
    if (dying && !isDying) {
      await setCondition(actor as never, "Morrendo", true, "Vitalidade");
      const conds = new Set(conditionList().map(c => c.name)), fx = normalizeFx(actor.getFlag(NS, "spellFx")), keep = fx.filter(f => keepsAfterFall(f, conds));
      if (keep.length !== fx.length) await actor.setFlag(NS, "spellFx", keep);   // cair em PV negativos tira todos os bônus ativos
      await say(actor, t("Dying", { name: actor.name, lost: fx.length - keep.length }));
    } else if (!dying && isDying) { await setCondition(actor as never, "Morrendo", false, "Vitalidade"); await actor.unsetFlag(NS, "stabilized"); await say(actor, t("Recovered", { name: actor.name })); }
    const zeroed = actor.getFlag(NS, FLAG_ZERO) === true;
    if (state.staminaZero && !zeroed) {
      await actor.setFlag(NS, FLAG_ZERO, true);
      if (exhaustionLevel(activeConditionNames(actor as never)) < 4) { await setCondition(actor as never, STAMINA_ZERO_CONDITION, true, "Estamina zerada"); await say(actor, t("StaminaZero", { name: actor.name })); }
    } else if (!state.staminaZero && zeroed) await actor.unsetFlag(NS, FLAG_ZERO);
  } finally { busy.delete(actor.id); if (again.delete(actor.id)) void syncVitals(actor).catch(e => console.error("dnd-concept vitalidade", e)); }
}
export function activateVitals(): void {
  const run = (actor: VDoc | null | undefined, userId: string): void => { if (actor && userId === game.user.id) void syncVitals(actor).catch(e => console.error("dnd-concept vitalidade", e)); };
  Hooks.on("updateActor", ((actor: VDoc, change: { system?: unknown }, _o: unknown, userId: string) => { if (change.system) run(actor, userId); }) as never);
  const onItem = ((item: { parent?: VDoc & { documentName?: string } | null }, _o: unknown, userId: string) => { if (item.parent?.documentName === "Actor") run(item.parent, userId); }) as never;
  Hooks.on("createItem", onItem); Hooks.on("deleteItem", onItem);
  Hooks.on("updateItem", ((item: { parent?: VDoc & { documentName?: string } | null }, _c: unknown, _o: unknown, userId: string) => { if (item.parent?.documentName === "Actor") run(item.parent, userId); }) as never);
}
