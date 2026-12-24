/**
 * Ferramentas do Mestre dentro do painel de Combate do Foundry (pedido de Lucas, 22/12/2026): o botão «Iniciativa dos inimigos» mora aqui, não mais na aba Ferramentas do Mestre.
 */
const esc = (s: string): string => foundry.utils.escapeHTML(s);
const L = (k: string): string => game.i18n.localize("DNDCONCEPT.Tools." + k);
const run = (fn: () => Promise<unknown>): void => { void fn().catch(e => ui.notifications.error(String((e as Error)?.message ?? e))); };
type ActorLike = { type: string; hasPlayerOwner?: boolean };
type TokenDoc = { id: string; actorId: string; hidden?: boolean; disposition?: number; actor?: ActorLike | null };
type CombatLike = { id: string; scene?: { id: string } | null; combatants: { contents: { id: string; tokenId: string | null; initiative: number | null; hidden?: boolean }[] }; createEmbeddedDocuments(t: string, d: object[]): Promise<unknown>; rollInitiative(ids: string[], o?: object): Promise<unknown> };
const isPlayerCharacter = (a: ActorLike): boolean => a.type === "character" && a.hasPlayerOwner === true;

/** Rola a iniciativa de todos os inimigos da cena (tokens que não são personagens de jogadores nem aliados), pública; só os tokens ocultos no mapa rolam em sussurro para o Mestre. Cria o combate da cena se não houver, não o inicia e não rola de novo quem já rolou. */
export async function enemyInitiative(): Promise<void> {
  const scene = canvas?.scene as unknown as { id: string; tokens: { contents: TokenDoc[] } } | undefined; if (!scene) return;
  const enemies = scene.tokens.contents.filter(t => t.actor && (t.actor.type === "character" || t.actor.type === "creature") && !isPlayerCharacter(t.actor) && t.disposition !== 1);
  if (!enemies.length) return void ui.notifications.warn(L("NoEnemies"));
  const combats = (game as unknown as { combats: { contents: CombatLike[] } }).combats.contents;
  const combat = combats.find(c => c.scene?.id === scene.id) ?? await (CONFIG as unknown as { Combat: { documentClass: { create(d: object): Promise<CombatLike> } } }).Combat.documentClass.create({ scene: scene.id, active: true });
  const have = new Set(combat.combatants.contents.map(c => c.tokenId));
  const missing = enemies.filter(t => !have.has(t.id)).map(t => ({ tokenId: t.id, actorId: t.actorId, sceneId: scene.id, hidden: t.hidden === true }));
  if (missing.length) await combat.createEmbeddedDocuments("Combatant", missing);
  const ids = new Set(enemies.map(t => t.id)), hiddenTokens = new Set(enemies.filter(t => t.hidden === true).map(t => t.id));
  const todo = combat.combatants.contents.filter(c => c.tokenId && ids.has(c.tokenId) && c.initiative === null);
  if (!todo.length) return void ui.notifications.info(L("InitiativeAlready"));
  const secret = todo.filter(c => hiddenTokens.has(c.tokenId!) || c.hidden === true).map(c => c.id), open = todo.filter(c => !secret.includes(c.id)).map(c => c.id);
  if (open.length) await combat.rollInitiative(open, { messageOptions: { rollMode: "publicroll" } });
  if (secret.length) await combat.rollInitiative(secret, { messageOptions: { rollMode: "gmroll" } });
  ui.notifications.info(game.i18n.format("DNDCONCEPT.Tools.InitiativeDone", { n: todo.length }));
}

/** Acrescenta o botão ao painel de combate (só Mestre). */
export function activateCombatTools(): void {
  Hooks.on("renderCombatTracker", ((_app: unknown, html: HTMLElement | { 0?: HTMLElement }) => {
    if (!game.user.isGM) return;
    const el = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) ?? null; if (!el || el.querySelector(".concept-enemy-init")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "concept-enemy-init"; b.title = L("EnemyInitiativeHelp");
    b.innerHTML = `<i class="fa-solid fa-dice-d20"></i> ${esc(L("EnemyInitiative"))}`; b.addEventListener("click", () => run(enemyInitiative));
    const host = el.querySelector(".combat-tracker-header, header") ?? el; host.append(b);
  }) as never);
}
