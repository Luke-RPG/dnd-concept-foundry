/**
 * Texto de descrição (ADR-054): formato simples e seguro, independente do Foundry.
 * Tudo é escapado primeiro; só estas marcas viram HTML:
 *  - linha em branco = novo parágrafo; quebra simples = quebra de linha
 *  - "## Título" = subtítulo; "- item" = lista; "| a | b |" = tabela (1ª linha é o cabeçalho; "|---|" é ignorada)
 *  - "**negrito**"
 *  - "@UUID[Item.<id>]{Nome}" = link para outra ficha (o Foundry transforma em link clicável)
 */
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LINK = /@UUID\[((?:Compendium\.[\w-]+\.[\w-]+\.)?Item\.[A-Za-z0-9]{16})\]\{([^{}\n]{1,120})\}/g;
const inline = (raw: string): string => {
  const links: string[] = [];
  const held = raw.replace(LINK, (_m, uuid: string, label: string) => { links.push(`@UUID[${uuid}]{${esc(label)}}`); return `\u0000${links.length - 1}\u0000`; });
  return esc(held).replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/\u0000(\d+)\u0000/g, (_m, i: string) => links[Number(i)] ?? "");
};
const isRow = (l: string): boolean => /^\|.*\|\s*$/.test(l.trim());
const cells = (l: string): string[] => l.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map(c => c.trim());
export function renderRichText(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n"); const out: string[] = []; let para: string[] = [];
  const flush = (): void => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trimEnd();
    if (line.trim() === "") { flush(); continue; }
    const h = /^#{1,3}\s+(.+)$/.exec(line);
    if (h) { flush(); out.push(`<h3>${inline(h[1]!)}</h3>`); continue; }
    if (/^-\s+/.test(line)) { flush(); const items: string[] = []; while (i < lines.length && /^-\s+/.test(lines[i]!)) { items.push(`<li>${inline(lines[i]!.replace(/^-\s+/, "").trim())}</li>`); i++; } i--; out.push(`<ul>${items.join("")}</ul>`); continue; }
    if (isRow(line)) { flush(); const rows: string[][] = []; while (i < lines.length && isRow(lines[i]!)) { if (!/^\|[\s:|-]+\|?\s*$/.test(lines[i]!.trim())) rows.push(cells(lines[i]!)); i++; } i--;
      const [head, ...body] = rows; out.push(`<table><thead><tr>${(head ?? []).map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`); continue; }
    para.push(line);
  }
  flush(); return out.join("");
}
/** Cria o texto de um link para outra ficha. */
export const itemLink = (id: string, name: string): string => `@UUID[Item.${id}]{${name.replace(/[{}\[\]\n]/g, " ").trim()}}`;

/** Troca "@ficha[chave]{Nome}" pelo link do Foundry da ficha que tem aquela chave (links que valem em qualquer mundo). Chave sem ficha vira só o nome. */
export function resolveKeyLinks(text: string, idOf: (key: string) => string | undefined): string {
  return text.replace(/@ficha\[([a-z0-9][a-z0-9._-]{2,79})\]\{([^{}\n]{1,120})\}/g, (_m, key: string, label: string) => { const id = idOf(key); return id ? `@UUID[Item.${id}]{${label}}` : label; });
}
/** Link por chave (portátil entre mundos). */
export const keyLink = (key: string, name: string): string => `@ficha[${key}]{${name.replace(/[{}\[\]\n]/g, " ").trim()}}`;
