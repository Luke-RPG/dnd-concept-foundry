/**
 * Menu do sistema (ADR-091): vínculos no texto da Lore e «citado em» (a teia de lore). Só regras puras, sem Foundry.
 * No texto guardado, um trecho vinculado é `[[trecho|tipo:id]]` (ou `[[trecho|book:id#n]]` para uma página). Tipos: npc, person, book, quest, event (linha do tempo).
 * O mesmo esquema serve para famílias, locais e eventos no futuro: basta um tipo novo.
 */
import type { MenuData } from "./data.js";

export const REF_TYPES = ["npc", "person", "book", "quest", "event"] as const;
export type RefType = typeof REF_TYPES[number];
/** `n` = número da página (a partir de 0), só para `book`. */
export type Ref = { type: RefType; id: string; n?: number };
export type Segment = { text: string; ref?: Ref };

/** Tira do trecho o que quebraria o formato. */
export const cleanLabel = (s: string): string => s.replace(/[\[\]|]/g, " ").replace(/\s+/g, " ").trim();

export const refKey = (r: Ref): string => `${r.type}:${r.id}${r.n != null ? `#${r.n}` : ""}`;

export function parseRef(key: string): Ref | null {
  const m = /^(npc|person|book|quest|event):([^#|\[\]\s]+)(?:#(\d{1,4}))?$/.exec(key.trim());
  if (!m) return null;
  const type = m[1] as RefType;
  const ref: Ref = { type, id: m[2]! };
  if (type === "book" && m[3] != null) ref.n = Number(m[3]);
  return ref;
}

export const makeToken = (label: string, ref: Ref): string => `[[${cleanLabel(label)}|${refKey(ref)}]]`;

const TOKEN = /\[\[([^\[\]|]+)\|([^\[\]|]+)\]\]/g;

/** Divide o texto em pedaços simples e vinculados. Tokens inválidos ficam como texto comum (só o trecho visível). */
export function parseSegments(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ text: text.slice(last, at) });
    const ref = parseRef(m[2]!);
    out.push(ref ? { text: m[1]!, ref } : { text: m[1]! });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Texto sem os marcadores (para busca e resumos). */
export const plainText = (text: string): string => parseSegments(text).map(s => s.text).join("");

export type Mention = { sectionId: string; bookId: string; bookTitle: string; page: number; pageTitle: string };

/** Páginas da Lore que citam o alvo (para «citado em»). */
export function findMentions(data: MenuData, type: RefType, id: string): Mention[] { return findMentionsAny(data, [{ type, id }]); }

/** Igual, mas para vários alvos que são a mesma coisa (um NPC e a pessoa da árvore ligada a ele). */
export function findMentionsAny(data: MenuData, targets: { type: RefType; id: string }[]): Mention[] {
  const out: Mention[] = [];
  for (const s of data.lore.sections) for (const b of s.books) b.pages.forEach((p, i) => {
    if (parseSegments(p.text).some(seg => seg.ref && targets.some(t => seg.ref!.type === t.type && seg.ref!.id === t.id))) out.push({ sectionId: s.id, bookId: b.id, bookTitle: b.title, page: i, pageTitle: p.title });
  });
  return out;
}

/** O alvo ainda existe? `npcIds` são só os que quem lê pode ver. */
export function refExists(data: MenuData, ref: Ref, npcIds: Set<string>): boolean {
  switch (ref.type) {
    case "npc": return npcIds.has(ref.id) || data.people.some(p => p.npc === ref.id);   // NPC oculto ainda vale se a pessoa da árvore ligada a ele é pública
    case "person": return data.people.some(p => p.id === ref.id);
    case "quest": return data.quests.some(q => q.id === ref.id);
    case "event": return data.timeline.events.some(e => e.id === ref.id);
    case "book": {
      for (const s of data.lore.sections) { const b = s.books.find(x => x.id === ref.id); if (b) return ref.n == null || (ref.n >= 0 && ref.n < b.pages.length); }
      return false;
    }
  }
}
