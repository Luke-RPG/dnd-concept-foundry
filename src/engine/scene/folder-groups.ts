/**
 * Agrupa os tokens da cena pelas pastas dos atores (aba Ferramentas do Mestre, pedido de Lucas, 21/12/2026). Puro, sem Foundry.
 * A pasta «Party» (só personagens de jogadores) vem sempre primeiro; as demais seguem a ordem das pastas do diretório de atores
 * (campo `sort`, depois o nome); quem não tem pasta fica no fim. Dentro do grupo, personagens de jogadores vêm antes.
 */
export const PARTY_FOLDER = "Party";
export interface FolderNode { readonly id: string; readonly name: string; readonly sort: number }
export interface SceneEntry<T> { readonly item: T; readonly name: string; readonly folder: readonly FolderNode[] | null; readonly player: boolean }
export interface SceneGroup<T> { readonly key: string; readonly title: string; readonly party: boolean; readonly entries: readonly SceneEntry<T>[] }

const cmp = (a: string, b: string): number => a.localeCompare(b, "pt-BR", { numeric: true, sensitivity: "base" });
const isParty = (path: readonly FolderNode[]): boolean => path.some(f => f.name.trim().toLowerCase() === PARTY_FOLDER.toLowerCase());
function comparePaths(a: readonly FolderNode[], b: readonly FolderNode[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) { const x = a[i]!, y = b[i]!; const d = x.sort - y.sort || cmp(x.name, y.name); if (d) return d; }
  return a.length - b.length;
}
export function groupByFolder<T>(entries: readonly SceneEntry<T>[], noFolderTitle = "Sem pasta"): SceneGroup<T>[] {
  const map = new Map<string, { path: readonly FolderNode[]; list: SceneEntry<T>[] }>();
  for (const e of entries) {
    const path = e.folder && e.folder.length ? e.folder : [], key = path.length ? path.map(f => f.id).join("/") : "";
    let g = map.get(key); if (!g) { g = { path, list: [] }; map.set(key, g); } g.list.push(e);
  }
  const groups = [...map.entries()].map(([key, g]) => ({ key, path: g.path, party: g.path.length > 0 && isParty(g.path), list: g.list }));
  groups.sort((x, y) => Number(y.party) - Number(x.party) || Number(x.path.length === 0) - Number(y.path.length === 0) || comparePaths(x.path, y.path));
  return groups.map(g => ({
    key: g.key, party: g.party, title: g.path.length ? g.path.map(f => f.name).join(" / ") : noFolderTitle,
    entries: [...g.list].sort((a, b) => Number(b.player) - Number(a.player) || cmp(a.name, b.name))
  }));
}
