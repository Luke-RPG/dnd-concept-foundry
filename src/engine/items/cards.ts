/** Destino das Cartas: lê as cartas «NN – Nome: texto» da descrição do item (HTML ou texto). Puro. */
export interface Card { readonly n: number; readonly name: string; readonly text: string }
export function parseCards(html: string): Card[] {
  const t = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), out: Card[] = [], re = /(?:^|\s)(\d{2}) [–-] ([^:]{2,40}): /g, hits: { n: number; name: string; at: number; end: number }[] = [];
  for (let m = re.exec(t); m; m = re.exec(t)) hits.push({ n: Number(m[1]), name: m[2]!.trim(), at: m.index, end: re.lastIndex });
  for (const [i, h] of hits.entries()) { if (h.n !== i + 1) continue; out.push({ n: h.n, name: h.name, text: t.slice(h.end, hits[i + 1]?.at ?? t.length).trim() }); }
  return out;
}
