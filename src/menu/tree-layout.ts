/**
 * Menu do sistema (ADR-091): posição automática das pessoas numa árvore genealógica. Só regras puras, sem Foundry.
 * Cada geração é uma linha; casais ficam lado a lado; filhos ficam abaixo dos pais; as posições são ajustadas por médias (pais ↔ filhos).
 */
import type { Person } from "./data.js";

export type Dims = { w: number; h: number; gapX: number; gapY: number; partnerGap: number };
export type Placed = { id: string; x: number; y: number; gen: number };
export type Layout = { nodes: Placed[]; paths: { kind: "partner" | "child" | "drop"; d: string; key: string; parent?: string }[]; width: number; height: number; generations: number; families: number };

const MAX_PASSES = 8;

export function layoutTree(all: Person[], members: string[], dims: Dims): Layout {
  const byId = new Map(all.map(p => [p.id, p] as const));
  const ids = members.filter(id => byId.has(id));
  const inTree = new Set(ids);
  const order = new Map(ids.map((id, i) => [id, i] as const));
  const parentsOf = (id: string): string[] => (byId.get(id)?.parents ?? []).filter(x => inTree.has(x));
  const partnersOf = (id: string): string[] => (byId.get(id)?.partners ?? []).filter(x => inTree.has(x));
  if (!ids.length) return { nodes: [], paths: [], width: 0, height: 0, generations: 0, families: 0 };

  // Geração: um nível abaixo do pai mais novo; cônjuges na mesma linha (o mais baixo manda). Limitado para nunca travar com dado ruim.
  const gen = new Map<string, number>(ids.map(id => [id, 0] as const));
  for (let n = 0, changed = true; changed && n < ids.length * 3 + 6; n++) {
    changed = false;
    for (const id of ids) {
      let g = gen.get(id)!;
      for (const par of parentsOf(id)) g = Math.max(g, gen.get(par)! + 1);
      for (const pt of partnersOf(id)) g = Math.max(g, gen.get(pt)!);
      if (g !== gen.get(id)) { gen.set(id, g); changed = true; }
    }
  }

  // Unidades: grupos de cônjuges (normalmente 2 pessoas) que andam juntos.
  type Unit = { ids: string[]; gen: number; x: number; w: number };
  const unitOf = new Map<string, Unit>(), units: Unit[] = [];
  for (const id of ids) {
    if (unitOf.has(id)) continue;
    const u: Unit = { ids: [], gen: gen.get(id)!, x: 0, w: 0 }, todo = [id];
    while (todo.length) {
      const cur = todo.shift()!;
      if (unitOf.has(cur)) continue;
      unitOf.set(cur, u); u.ids.push(cur);
      for (const pt of partnersOf(cur)) if (!unitOf.has(pt)) todo.push(pt);
    }
    u.ids.sort((a, b) => order.get(a)! - order.get(b)!);
    u.w = u.ids.length * dims.w + (u.ids.length - 1) * dims.partnerGap;
    units.push(u);
  }
  const maxGen = Math.max(...units.map(u => u.gen));
  const rows: Unit[][] = Array.from({ length: maxGen + 1 }, () => []);
  for (const u of units) rows[u.gen]!.push(u);

  const center = (u: Unit): number => u.x + u.w / 2;
  const parentUnits = (u: Unit): Unit[] => [...new Set(u.ids.flatMap(parentsOf).map(p => unitOf.get(p)!))];
  const childUnits = (u: Unit): Unit[] => [...new Set(ids.filter(c => parentsOf(c).some(p => unitOf.get(p) === u)).map(c => unitOf.get(c)!))];
  const pack = (row: Unit[]): void => {
    let x = 0; for (const u of row) { u.x = x; x += u.w + dims.gapX; }
  };

  // Ordem inicial: linha por linha, pela média da posição dos pais.
  rows.forEach((row, g) => {
    if (g > 0) {
      const key = new Map(row.map(u => { const ps = parentUnits(u); return [u, ps.length ? ps.reduce((a, p) => a + center(p), 0) / ps.length : Infinity] as const; }));
      row.sort((a, b) => (key.get(a)! - key.get(b)!) || (order.get(a.ids[0]!)! - order.get(b.ids[0]!)!));
    }
    pack(row);
  });

  // Relaxamento: cada unidade tenta ficar entre os pais e os filhos; depois separa as que se sobrepõem.
  const settle = (row: Unit[], desired: Map<Unit, number>): void => {
    row.sort((a, b) => (desired.get(a)! - desired.get(b)!) || (order.get(a.ids[0]!)! - order.get(b.ids[0]!)!));
    let right = -Infinity;
    for (const u of row) { u.x = Math.max(desired.get(u)! - u.w / 2, right + (right === -Infinity ? 0 : dims.gapX)); right = u.x + u.w; }
    // aproxima o grupo inteiro do desejado (evita deriva para a direita)
    const shift = row.reduce((a, u) => a + (desired.get(u)! - u.w / 2 - u.x), 0) / row.length;
    if (Number.isFinite(shift)) for (const u of row) u.x += shift;
  };
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    for (let g = 1; g <= maxGen; g++) {
      const row = rows[g]!;
      settle(row, new Map(row.map(u => { const ps = parentUnits(u); return [u, ps.length ? ps.reduce((a, p) => a + center(p), 0) / ps.length : center(u)] as const; })));
    }
    for (let g = maxGen - 1; g >= 0; g--) {
      const row = rows[g]!;
      settle(row, new Map(row.map(u => { const cs = childUnits(u); return [u, cs.length ? cs.reduce((a, c) => a + center(c), 0) / cs.length : center(u)] as const; })));
    }
  }
  const minX = Math.min(...units.map(u => u.x));
  for (const u of units) u.x -= minX;

  const pos = new Map<string, Placed>();
  for (const u of units) u.ids.forEach((id, i) => pos.set(id, { id, gen: u.gen, x: u.x + i * (dims.w + dims.partnerGap), y: u.gen * (dims.h + dims.gapY) }));

  // Linhas: casais por um traço curto; filhos descem de um ponto entre os pais (ou do pai/mãe sozinho) por uma barra horizontal.
  const paths: Layout["paths"] = [];
  const cx = (id: string): number => pos.get(id)!.x + dims.w / 2;
  for (const u of units) for (let i = 0; i + 1 < u.ids.length; i++) {
    const a = pos.get(u.ids[i]!)!, y = a.y + dims.h / 2;
    paths.push({ kind: "partner", key: `m:${[u.ids[i]!, u.ids[i + 1]!].sort().join("+")}`, d: `M${a.x + dims.w} ${y}H${a.x + dims.w + dims.partnerGap}` });
  }
  const groups = new Map<string, string[]>();
  for (const c of ids) { const ps = parentsOf(c); if (ps.length) { const k = [...ps].sort().join("+"); groups.set(k, [...(groups.get(k) ?? []), c]); } }
  let families = 0;
  for (const [key, kids] of groups) {
    families++;
    const ps = key.split("+");
    const bottom = Math.max(...ps.map(p => pos.get(p)!.y)) + dims.h, busY = bottom + dims.gapY / 2;
    const together = ps.length === 2 && partnersOf(ps[0]!).includes(ps[1]!);
    const anchors = together && Math.abs(pos.get(ps[0]!)!.y - pos.get(ps[1]!)!.y) < 1
      ? [{ x: (Math.min(...ps.map(cx)) + Math.max(...ps.map(cx))) / 2, y: pos.get(ps[0]!)!.y + dims.h / 2 }]
      : ps.map(p => ({ x: cx(p), y: pos.get(p)!.y + dims.h }));
    const xs = [...anchors.map(a => a.x), ...kids.map(cx)];
    let d = `M${Math.min(...xs)} ${busY}H${Math.max(...xs)}`;
    for (const a of anchors) d += `M${a.x} ${a.y}V${busY}`;
    const fkey = `f:${key}`;
    paths.push({ kind: "child", d, key: fkey });                                                    // do casal até a barra
    for (const c of kids) paths.push({ kind: "drop", d: `M${cx(c)} ${busY}V${pos.get(c)!.y}`, key: `c:${c}`, parent: fkey });   // e a descida de cada filho, pintável à parte
  }
  const nodes = [...pos.values()];
  return { nodes, paths, width: Math.max(...nodes.map(n => n.x)) + dims.w, height: (maxGen + 1) * dims.h + maxGen * dims.gapY, generations: maxGen + 1, families: Math.max(families, units.filter(u => u.ids.length > 1).length) };
}
