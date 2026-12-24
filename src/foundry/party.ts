/**
 * O grupo = os personagens guardados na pasta «Party» do diretório de atores (criada sozinha, ver master-tools). Vazio se a pasta não existir.
 * Tudo que é «do grupo» (necessidades, ficha do grupo, descanso do grupo) usa esta lista; ficha nenhuma é alterada por consultá-la.
 */
export type PartyActor = { id: string; name: string; type: string; img?: string | null; isOwner: boolean; system: Record<string, any>; items: { contents: { id: string; name: string; type: string; system: Record<string, any>; getFlag(s: string, k: string): unknown; update(d: object): Promise<unknown> }[] }; folder?: { name: string; folder?: unknown } | null; sheet?: { render(o: object): unknown }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; update(d: object): Promise<unknown> };
type Folder = { name: string; folder?: Folder | null };
export const isPartyFolder = (f: Folder | null | undefined): boolean => { for (let x = f; x; x = x.folder) if (x.name.trim().toLowerCase() === "party") return true; return false; };
export const partyActors = (): PartyActor[] => (game.actors.contents as unknown as PartyActor[]).filter(a => a.type === "character" && isPartyFolder(a.folder as Folder | null));
