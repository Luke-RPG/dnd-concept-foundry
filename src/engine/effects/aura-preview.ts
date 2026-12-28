/**
 * 1.7.3 — pré-visualização da aura no mapa (pedido de Lucas, 28/12/2026). Puro.
 * Uma habilidade/magia «sai do personagem» quando é uma magia de emanação, cone ou linha (área em metros a partir de quem lança; cone/linha mostram o alcance máximo)
 * ou quando um item/habilidade dá efeitos «auraN:…» (raio em metros). Devolve o maior raio, ou 0 se não houver aura.
 */
import { areaSquares, SQUARE_METERS, type Sq } from "../area/squares.js";
export interface AuraPreviewItem { readonly id: string; readonly system: { readonly spellData?: { readonly areaShape?: string; readonly areaMeters?: number } } }
/** Formas de área que SAEM do personagem: emanação (raio), cone e linha (alcance a partir dele). Explosão/dispersão são postas num ponto escolhido, não saem de quem lança. */
export const SELF_SHAPES: readonly string[] = ["emanation", "cone", "line"];
export interface AuraPreviewSource { readonly itemId?: string; readonly aura?: { readonly radius: number } }
export function auraRadiusOf(item: AuraPreviewItem, auraSources: readonly AuraPreviewSource[]): number {
  const sd = item.system.spellData, own = sd?.areaShape && SELF_SHAPES.includes(sd.areaShape) ? Number(sd.areaMeters) || 0 : 0;
  const fx = auraSources.filter(s => s.itemId === item.id).reduce((m, s) => Math.max(m, Number(s.aura?.radius) || 0), 0);
  const r = Math.max(own, fx);
  return Number.isFinite(r) && r > 0 ? r : 0;
}
/** Área a desenhar: forma do livro + alcance em unidades da cena. Auras de habilidade (auraN:) são emanações. */
export interface PreviewArea { readonly shape: "emanation" | "cone" | "line"; readonly meters: number }
export function auraAreaOf(item: AuraPreviewItem, auraSources: readonly AuraPreviewSource[]): PreviewArea | null {
  const sd = item.system.spellData, own = sd?.areaShape && SELF_SHAPES.includes(sd.areaShape) ? Number(sd.areaMeters) || 0 : 0;
  if (own > 0) return { shape: sd!.areaShape as PreviewArea["shape"], meters: own };
  const fx = auraSources.filter(s => s.itemId === item.id).reduce((m, s) => Math.max(m, Number(s.aura?.radius) || 0), 0);
  return fx > 0 ? { shape: "emanation", meters: fx } : null;
}
/** Texto guardado no botão/flag: «emanation:6». Número puro (versão antiga) = emanação. */
export const areaSpec = (a: PreviewArea): string => `${a.shape}:${a.meters}`;
export function parseAreaSpec(v: unknown): PreviewArea | null {
  if (typeof v === "number") return v > 0 ? { shape: "emanation", meters: v } : null;
  const m = /^(emanation|cone|line):(\d+(?:\.\d+)?)$/.exec(String(v ?? "")); return m && Number(m[2]) > 0 ? { shape: m[1] as PreviewArea["shape"], meters: Number(m[2]) } : (/^\d+(\.\d+)?$/.test(String(v ?? "")) && Number(v) > 0 ? { shape: "emanation", meters: Number(v) } : null);
}
/** Casas atingidas (chaves «col,linha» da grade): a figura do livro (engine/area/squares.ts) a partir de cada casa que o token ocupa; `distance` = unidades da cena por casa. */
export function previewSquares(area: PreviewArea, origins: readonly Sq[], distance: number, dir: { dx: number; dy: number }): Set<string> {
  const out = new Set<string>(), bookMeters = distance > 0 ? (area.meters / distance) * SQUARE_METERS : 0; if (bookMeters <= 0) return out;
  for (const o of origins) for (const k of areaSquares(area.shape, bookMeters, o, dir)) out.add(k);
  return out;
}
/** Raio em pixels: o raio vem em unidades da cena (as mesmas das auras, ADR-070); `distance` = unidades por quadrado, `size` = pixels por quadrado. */
export const radiusPixels = (radius: number, distance: number, size: number): number => distance > 0 && size > 0 ? (radius / distance) * size : 0;
