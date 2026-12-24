/**
 * Condições no início do turno (ADR-074): Sangrando perde 1 PV; Atordoado faz Fortitude CD 20 (falhou: cai); Confuso rola 1d100;
 * Medo I/IV têm chance de perder o turno; Paralisado, Petrificado, Indefeso e Atordoado perdem o turno. Só o Mestre ativo executa (ADR-041).
 */
import { activeConditionNames, setCondition } from "./conditions.js";
import { confusedAction, turnStartEvents } from "../engine/conditions/condition-rules.js";
import { rollSaveOf } from "./spell-runtime.js";
import { expireStances } from "./stances.js";
import { deathStep } from "../engine/combat/dying.js";

type TActor = { id: string; name: string; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; system: { hp: { current: number | null } }; update(d: Record<string, unknown>): Promise<unknown> };
const esc = (s: string): string => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const k = (key: string, data?: Record<string, unknown>): string => data ? game.i18n.format("DNDCONCEPT.Conditions." + key, data as never) : game.i18n.localize("DNDCONCEPT.Conditions." + key);
async function d100(): Promise<number> { const r = new foundry.dice.Roll("1d100", {}); await r.evaluate(); return r.total ?? 0; }

/** Roda os efeitos de início de turno de um ator e devolve as linhas do aviso (para teste e para o chat). */
export async function runTurnStart(actor: TActor): Promise<string[]> {
  const lines: string[] = [], names = activeConditionNames(actor as never);
  for (const ev of turnStartEvents(names)) {
    if (ev.kind === "bleed") {
      const cur = actor.system.hp.current; if (typeof cur === "number") { await actor.update({ "system.hp.current": cur - 1 }); lines.push(k("Bleed", { name: actor.name, hp: cur - 1 })); }
    } else if (ev.kind === "stun") {
      const r = await rollSaveOf(actor, "fortitude", 20);
      if (!r.success) await setCondition(actor as never, "Caído", true, ev.condition);
      lines.push(k(r.success ? "StunHeld" : "StunFell", { name: actor.name, total: r.total, natural: r.natural }), k("SkipTurn", { name: actor.name, cond: ev.condition }));
    } else if (ev.kind === "dying") {
      const hp = actor.system.hp.current; if (typeof hp !== "number" || hp >= 0) continue;
      const sMax = Number((actor.system as unknown as { derived?: { staminaMax?: { value: number | null } } }).derived?.staminaMax?.value ?? 0) || 0, stable = actor.getFlag("dnd-concept", "stabilized") === true;
      const roll = new foundry.dice.Roll("1d20", {}); await roll.evaluate(); const nat = roll.total ?? 0, step = deathStep(hp, sMax, nat, stable);
      if (step.outcome === "stable") lines.push(k("DyingStable", { name: actor.name, hp }));
      else {
        if (step.hpAfter !== hp) await actor.update({ "system.hp.current": step.hpAfter });
        if (step.outcome === "dead") { await actor.update({ "system.combat.dead": true }); lines.push(k("DyingDead", { name: actor.name, roll: nat, hp: step.hpAfter })); }
        else lines.push(k(step.outcome === "stanched" ? "DyingStanched" : "DyingBled", { name: actor.name, roll: nat, hp: step.hpAfter }));
      }
    } else if (ev.kind === "confuse") {
      const n = await d100(), a = confusedAction(n);
      if (a === "prone") await setCondition(actor as never, "Caído", true, ev.condition);
      lines.push(k("Confused", { name: actor.name, roll: n, action: k("Confused_" + a) }));
    } else if (ev.kind === "skip-always") lines.push(k("SkipTurn", { name: actor.name, cond: ev.condition }));
    else if (ev.kind === "skip-chance") { const n = await d100(); lines.push(k(n <= (ev.chance ?? 0) ? "SkipChanceYes" : "SkipChanceNo", { name: actor.name, cond: ev.condition, roll: n, pct: ev.chance })); }
  }
  return lines;
}
export function activateConditionTurns(): void {
  Hooks.on("combatTurnChange", ((combat: { combatant?: { actor?: TActor | null } | null }) => {
    const gm = (game as unknown as { users: { activeGM?: { id: string } | null } }).users.activeGM; if (!gm || gm.id !== game.user?.id) return;
    const actor = combat.combatant?.actor; if (!actor || !activeConditionNames(actor as never).length) return;
    void expireStances(actor as never).catch(e => console.error("dnd-concept posturas", e)).then(() => runTurnStart(actor)).then(lines => {
      if (!lines.length) return;
      return (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: lines.map(l => `<p>${esc(l)}</p>`).join(""), speaker: foundry.documents.ChatMessage.getSpeaker({ actor: actor as never }) });
    }).catch(e => console.error("dnd-concept condições no turno", e));
  }) as never);
}
