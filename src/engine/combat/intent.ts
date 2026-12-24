/**
 * F3-05 — Intenção do jogador e roteamento para o GM executor (ADR-037), motor puro.
 * A intenção NÃO carrega números que decidam resultado (bônus, dano, rolagens, PV): o GM relê tudo
 * dos documentos. Quem enviou vem do transporte (remetente do socket), nunca do conteúdo.
 */
import { object, list, id, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export type CombatAction = "attack" | "full-attack" | "charge";
export interface TokenPointer { readonly sceneId: string; readonly tokenId: string }
export interface CombatIntent { readonly intentId: string; readonly action: CombatAction; readonly weaponId: string; readonly attacker: TokenPointer; readonly targets: readonly TokenPointer[] }

const pointer = (v: unknown, p: string): TokenPointer => { const t = object(v, p, ["sceneId", "tokenId"]); return { sceneId: id(t.sceneId, `${p}.sceneId`), tokenId: id(t.tokenId, `${p}.tokenId`) }; };

export function combatIntent(input: unknown): { readonly status: "ok"; readonly intent: CombatIntent } | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] } {
  try {
    const i = object(input, "$", ["intentId", "action", "weaponId", "attacker", "targets"]);
    if (i.action !== "attack" && i.action !== "full-attack" && i.action !== "charge") fail("intent-action", "$.action", "Ação de combate desconhecida.");
    return { status: "ok", intent: { intentId: id(i.intentId, "$.intentId"), action: i.action, weaponId: id(i.weaponId, "$.weaponId"), attacker: pointer(i.attacker, "$.attacker"), targets: list(i.targets, "$.targets", 16).map((t, n) => pointer(t, `$.targets[${n}]`)) } };
  } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; }
}

export type Route = "execute-here" | "forward-to-gm" | "pending-no-gm";
/** Só o GM designado (game.users.activeGM) executa; sem GM ativo a operação fica pendente — nunca eleva permissão. */
export function routeIntent(ctx: { readonly localUserId: string; readonly localIsGM: boolean; readonly activeGMUserId: string | null }): Route {
  if (ctx.activeGMUserId === null) return "pending-no-gm";
  return ctx.localIsGM && ctx.activeGMUserId === ctx.localUserId ? "execute-here" : "forward-to-gm";
}
/** Remetente precisa ser GM ou Owner do Actor atacante. Alvos não exigem posse (a autoridade é do GM executor). */
export function authorizeIntent(sender: { readonly isGM: boolean; readonly ownsAttacker: boolean }): { readonly allowed: boolean; readonly code: string } {
  return sender.isGM || sender.ownsAttacker ? { allowed: true, code: "ok" } : { allowed: false, code: "not-attacker-owner" };
}
