/**
 * Vincular token à ficha (Lucas, 0.25.0). Token NÃO vinculado tem uma cópia própria do personagem: o PV que ele perde no combate
 * não aparece na ficha do menu Atores. O botão (a) copia o estado do token para a ficha e vincula; ou (b) vincula todos os tokens da ficha.
 * Só adaptador do Foundry (Documents); nenhuma regra de jogo aqui.
 */
import { g, notify } from "./combat-runtime.js";

interface TokenDoc { id: string; name: string; actorLink: boolean; actorId: string | null; actor: ActorDoc | null; update(d: object): Promise<unknown>; parent: { id: string } | null }
interface ActorDoc { id: string; name: string; type: string; isToken: boolean; isOwner: boolean; token: TokenDoc | null; baseActor?: ActorDoc; prototypeToken: { actorLink: boolean }; system: { toObject?(): Record<string, unknown> }; flags: Record<string, Record<string, unknown> | undefined>; update(d: object): Promise<unknown> }
const T = (k: string, d?: Record<string, unknown>): string => d ? g().game.i18n.format("DNDCONCEPT.Link." + k, d) : g().game.i18n.localize("DNDCONCEPT.Link." + k);

/** A ficha pode ser vinculada? (token solto, ou ficha cujo modelo de token não é vinculado) */
export function canLinkToken(actor: unknown): boolean {
  const a = actor as ActorDoc; return a.isOwner && (a.isToken ? a.token?.actorLink === false : a.prototypeToken?.actorLink === false);
}
function placedTokens(actorId: string): TokenDoc[] {
  const out: TokenDoc[] = []; for (const sc of g().game.scenes as unknown as Iterable<{ tokens: { contents: TokenDoc[] } }>) out.push(...sc.tokens.contents.filter(t => t.actorId === actorId && !t.actorLink)); return out;
}
export async function linkToken(actorIn: unknown): Promise<void> {
  const a = actorIn as ActorDoc; if (!canLinkToken(a)) return;
  const base = a.isToken ? (a.baseActor ?? (g().game.actors.get(a.id) as unknown as ActorDoc | undefined)) : a; if (!base) return;
  const others = placedTokens(base.id).filter(t => t.id !== a.token?.id).length;
  const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("Title") }, rejectClose: false,
    content: `<p>${a.isToken ? T("HelpToken", { name: base.name }) : T("HelpActor", { name: base.name, n: placedTokens(base.id).length })}</p>${a.isToken && others ? `<p>${T("Others", { n: others })}</p>` : ""}` });
  if (!ok) return;
  const upd: Record<string, unknown> = { "prototypeToken.actorLink": true };
  if (a.isToken) {   // o estado vivo do token (PV, condição, magias usadas) passa para a ficha antes de vincular
    const sys = a.system.toObject?.() as Record<string, unknown> | undefined;
    if (sys) { for (const k of ["hp", "stamina", "combat", "resources"]) if (sys[k] !== undefined) upd[`system.${k}`] = sys[k]; }
    const fl = a.flags["dnd-concept"]; if (fl) for (const [k, v] of Object.entries(fl)) upd[`flags.dnd-concept.${k}`] = v;
  }
  await base.update(upd);
  for (const t of placedTokens(base.id)) await t.update({ actorLink: true });
  notify("info", T("Done"));
}
