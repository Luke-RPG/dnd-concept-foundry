/**
 * Menu do sistema (ADR-092): pacote de conteúdo do menu (exportar/importar em JSON). Só regras puras, sem Foundry.
 * Serve de cópia de segurança e para levar uma Lore pronta (casas, árvores, linha do tempo, personagens) a outro mundo.
 * Importar JUNTA ao que já existe: itens com o mesmo id são substituídos; o resto fica como está. Nada é apagado.
 */
import { fixNpc, normalize, type MenuData, type MenuNpc } from "./data.js";

export const BUNDLE_FORMAT = "dnd-concept-menu";
export type BundleNpc = MenuNpc & { revealed: boolean };
export type Bundle = { format: typeof BUNDLE_FORMAT; v: 1; data: MenuData; npcs: BundleNpc[] };

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

export function makeBundle(data: MenuData, npcs: BundleNpc[]): Bundle {
  return { format: BUNDLE_FORMAT, v: 1, data: structuredClone(data), npcs: structuredClone(npcs) };
}

/** Lê um JSON qualquer; devolve o pacote limpo ou null se não for um pacote do menu. */
export function parseBundle(raw: unknown): Bundle | null {
  if (!isObj(raw) || raw["format"] !== BUNDLE_FORMAT) return null;
  const npcs: BundleNpc[] = [];
  if (Array.isArray(raw["npcs"])) for (const n of raw["npcs"]) {
    const fixed = fixNpc(n);
    if (fixed) npcs.push({ ...fixed, revealed: isObj(n) && n["revealed"] === true });
  }
  return { format: BUNDLE_FORMAT, v: 1, data: normalize(raw["data"]), npcs };
}

const upsert = <T extends { id: string }>(list: T[], item: T): void => { const i = list.findIndex(x => x.id === item.id); if (i >= 0) list[i] = item; else list.push(item); };

/** Junta `incoming` ao que já existe. Seções e abas de NPC existentes mantêm o nome; livros, quests, pessoas, árvores e eventos com o mesmo id são substituídos. */
export function mergeData(cur: MenuData, incoming: MenuData): MenuData {
  const out = structuredClone(cur), inc = structuredClone(incoming);
  for (const s of inc.lore.sections) {
    const mine = out.lore.sections.find(x => x.id === s.id);
    if (!mine) { out.lore.sections.push(s); continue; }
    for (const b of s.books) upsert(mine.books, b);
  }
  for (const c of inc.npcCats) { const ex = out.npcCats.find(x => x.id === c.id); if (!ex) out.npcCats.push(c); else if (!ex.parent && c.parent) ex.parent = c.parent; }   // aba que já existe só ganha a pasta
  for (const q of inc.quests) upsert(out.quests, q);
  for (const p of inc.people) upsert(out.people, p);
  for (const f of inc.treeFolders) upsert(out.treeFolders, f);
  for (const t of inc.trees) {            // cores escolhidas pelo Mestre não se perdem ao importar de novo
    const ex = out.trees.find(x => x.id === t.id);
    if (ex) { if (!Object.keys(t.lines).length) t.lines = ex.lines; if (!t.lineColor) t.lineColor = ex.lineColor; }
    upsert(out.trees, t);
  }
  for (const e of inc.timeline.events) upsert(out.timeline.events, e);
  if (inc.timeline.now != null) out.timeline.now = inc.timeline.now;
  Object.assign(out.frames, inc.frames);
  return normalize(out);
}

/**
 * NPCs de um pacote → listas finais de reveladas (`pub`) e ocultas (`sec`), de uma vez só (ADR-098).
 * NPC com o mesmo id é atualizado (os campos do pacote mandam) e vai para a lista que o pacote indica; os demais ficam como estão.
 */
export function planNpcImport(pub: readonly MenuNpc[], sec: readonly MenuNpc[], items: readonly BundleNpc[]): { pub: MenuNpc[]; sec: MenuNpc[] } {
  const outPub = [...pub], outSec = [...sec];
  for (const it of items) {
    const { revealed, ...npc } = it;
    const at = (list: MenuNpc[]): number => list.findIndex(n => n.id === it.id);
    const ip = at(outPub), is = at(outSec), old = ip >= 0 ? outPub[ip] : is >= 0 ? outSec[is] : undefined;
    const full = fixNpc({ ...(old ?? {}), ...npc }); if (!full) continue;
    if (ip >= 0) outPub.splice(ip, 1);
    const js = at(outSec); if (js >= 0) outSec.splice(js, 1);
    (revealed ? outPub : outSec).push(full);
  }
  return { pub: outPub, sec: outSec };
}
