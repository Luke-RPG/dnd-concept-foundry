/**
 * Flanquear (+2 moral, automático) e aviso de ataque de oportunidade (pedidos de Lucas, 21/12/2026). Livro do Jogador R95, pp.344–345 e 355.
 * - `flankBonus`: usado pelo ataque corpo a corpo; vale quando há um aliado apto no quadrado oposto do alvo.
 * - Movimento: com o combate iniciado, o Mestre ativo vê quem SAIU da área de ameaça de um oponente e sussurra o aviso para o dono do oponente.
 * - Ações que provocam (conjurar sem defensiva, derrubar etc.): `announceProvocation` avisa quem pode reagir.
 * O sistema NÃO faz o ataque de oportunidade sozinho: o dono decide (reação, 1 por rodada) e rola o ataque normalmente.
 */
import { isFlanking, leftThreat, reachCells, inReach, PROVOKING, type Box } from "../engine/combat/opportunity.js";
import { activeConditionNames } from "./conditions.js";
import { threatOfActor } from "./unarmed.js";

type ActorX = { id: string; name: string; type: string; hasPlayerOwner?: boolean; system: { hp?: { current: number | null } }; items: { contents: { system: Record<string, any> }[] }; testUserPermission?(u: unknown, l: string): boolean };
type TokenX = { id: string; name: string; x: number; y: number; width: number; height: number; disposition?: number; hidden?: boolean; actor?: ActorX | null; parent?: SceneX | null };
type SceneX = { id: string; grid: { size: number; distance: number }; tokens: { contents: TokenX[] } };
const NOT_THREATENING = ["Atordoado", "Paralisado", "Petrificado", "Indefeso/Inconsciente", "Cego", "Defesa Total", "Caído"];
const k = (key: string, data?: Record<string, unknown>): string => game.i18n.format("DNDCONCEPT.Opportunity." + key, data as never);
const boxOf = (t: TokenX): Box => { const s = t.parent?.grid.size ?? 100; return { x: t.x / s, y: t.y / s, w: t.width, h: t.height }; };
const side = (t: TokenX): "ally" | "enemy" | "neutral" => t.actor?.hasPlayerOwner || t.disposition === 1 ? "ally" : t.disposition === -1 ? "enemy" : "neutral";
const alive = (a: ActorX): boolean => (a.system.hp?.current ?? 1) > 0;
/** Pode ameaçar/flanquear: vivo, em pé, consciente, com arma corpo a corpo (ou golpe desarmado de Monge) e sem Defesa Total. */
const canThreaten = (t: TokenX): boolean => { const a = t.actor; if (!a || !alive(a)) return false; const c = activeConditionNames(a as never); return !NOT_THREATENING.some(n => c.includes(n)) && threatOfActor(a as never).threatens; };
const reachOf = (t: TokenX): number => reachCells((t.actor?.items.contents ?? []).filter(i => i.system.category === "equipment" && i.system.weapon?.enabled).map(i => String(i.system.gear?.rangeText ?? "")), t.parent?.grid.distance || 1.5);

/** Aliados aptos que flanqueiam o alvo junto com o atacante (nomes). Vazio = sem flanco. */
export function flankers(attacker: TokenX, target: TokenX): string[] {
  const scene = attacker.parent; if (!scene || target.parent !== scene || !canThreaten(attacker)) return [];
  const a = boxOf(attacker), t = boxOf(target), ra = reachOf(attacker), mine = side(attacker); if (mine === "neutral" && attacker.disposition !== target.disposition) { /* neutro só ajuda neutro */ }
  const out: string[] = [];
  for (const o of scene.tokens.contents) {
    if (o.id === attacker.id || o.id === target.id || o.hidden || !o.actor || side(o) !== mine || !canThreaten(o)) continue;
    if (isFlanking(a, boxOf(o), t, ra, reachOf(o))) out.push(o.name);
  }
  return out;
}
const gmIds = (): string[] => (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents.filter(u => u.isGM).map(u => u.id);
const ownersOf = (a: ActorX): string[] => (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents.filter(u => !u.isGM && a.testUserPermission?.(u, "OWNER") === true).map(u => u.id);
async function whisper(actors: ActorX[], html: string): Promise<void> {
  const ids = [...new Set([...gmIds(), ...actors.flatMap(ownersOf)])];
  await (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: html, whisper: ids, flags: { "dnd-concept": { opportunity: true } } });
}
const esc = (s: string): string => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const combatTokens = (scene: SceneX): TokenX[] => { const c = (game as unknown as { combat?: { started: boolean; scene?: { id: string } | null; combatants: { contents: { tokenId: string | null }[] } } }).combat; if (!c?.started || c.scene?.id !== scene.id) return []; const ids = new Set(c.combatants.contents.map(x => x.tokenId)); return scene.tokens.contents.filter(t => ids.has(t.id)); };
const opponentsThreatening = (mover: TokenX, at: Box, tokens: TokenX[]): TokenX[] => tokens.filter(o => o.id !== mover.id && !o.hidden && side(o) !== "neutral" && side(mover) !== "neutral" && side(o) !== side(mover) && canThreaten(o) && inReach(at, boxOf(o), reachOf(o)) && o.actor);
const isActiveGM = (): boolean => (game as unknown as { users: { activeGM?: { id: string } | null } }).users.activeGM?.id === game.user.id;

/** Ação que provoca: avisa os oponentes que ameaçam o ator (no combate iniciado) de que têm a oportunidade. */
export async function announceProvocation(actor: ActorX, actionId: string): Promise<boolean> {
  const label = PROVOKING.find(p => p.id === actionId)?.label ?? actionId;
  const scene = (canvas as unknown as { scene?: SceneX }).scene; if (!scene) return false;
  const me = scene.tokens.contents.find(t => t.actor?.id === actor.id); if (!me) return false;
  const foes = opponentsThreatening(me, boxOf(me), combatTokens(scene)); if (!foes.length) return false;
  await whisper(foes.map(f => f.actor!), `<p><strong>${esc(k("Title"))}</strong> ${esc(k("Action", { name: me.name, action: label, foes: foes.map(f => f.name).join(", ") }))}</p><p><small>${esc(k("Reaction"))}</small></p>`);
  return true;
}
export function activateOpportunity(): void {
  const before = new Map<string, Box>();
  Hooks.on("preUpdateToken", ((doc: TokenX, change: { x?: number; y?: number }) => { if (change.x !== undefined || change.y !== undefined) before.set(doc.id, boxOf(doc)); }) as never);
  Hooks.on("updateToken", ((doc: TokenX, change: { x?: number; y?: number }) => {
    const old = before.get(doc.id); before.delete(doc.id);
    if (!old || (change.x === undefined && change.y === undefined) || !isActiveGM() || !doc.parent) return;
    const now = boxOf(doc); if (old.x === now.x && old.y === now.y) return;
    const foes = combatTokens(doc.parent).filter(o => o.id !== doc.id && !o.hidden && o.actor && side(o) !== "neutral" && side(doc) !== "neutral" && side(o) !== side(doc) && canThreaten(o) && leftThreat(old, now, boxOf(o), reachOf(o)));
    if (!foes.length) return;
    void whisper(foes.map(f => f.actor!), `<p><strong>${esc(k("Title"))}</strong> ${esc(k("Moved", { name: doc.name, foes: foes.map(f => f.name).join(", ") }))}</p><p><small>${esc(k("Reaction"))}</small></p>`).catch(e => console.error("dnd-concept oportunidade", e));
  }) as never);
}
