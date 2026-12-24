/**
 * Durabilidade de item mágico automática (Livro dos Itens p.3, decisão de Lucas 23/12/2026): +4 dureza e +10 PV por item mágico, mais o bônus da raridade.
 * Segue a raridade do item: ao evoluir (refinação, propriedades, minério), criar ou trocar a raridade, o bônus é recalculado e a diferença é somada ou tirada.
 * O que já foi somado fica guardado no item (flag), então o valor-base do material que você digitar nunca se perde.
 */
import { normalize, syncMagicDurability, type MagicApplied } from "../engine/items/durability.js";
const NS = "dnd-concept", FLAG = "magicDur";
type Doc = { system: { durability?: unknown; gear?: { rarity?: string } }; getFlag?(s: string, k: string): unknown; updateSource?(d: Record<string, unknown>): void };
const applied = (v: unknown): MagicApplied | null => { const o = v as { hp?: unknown; hardness?: unknown } | null; return o && typeof o.hp === "number" && typeof o.hardness === "number" ? { hp: o.hp, hardness: o.hardness } : null; };
const touches = (ch: Record<string, unknown>, key: string): boolean => Object.keys(ch).some(k => k === key || k.startsWith(key + ".")) || foundry.utils.getProperty(ch, key) !== undefined;
/** Alterações de durabilidade para a raridade pedida; null = nada a mudar. */
export function magicPatch(item: Doc, rarity: string): Record<string, unknown> | null {
  const r = syncMagicDurability(normalize(item.system.durability), applied(item.getFlag?.(NS, FLAG)), rarity); if (!r.changed) return null;
  return { "system.durability": { hp: r.durability.hp, hpMax: r.durability.hpMax, hardness: r.durability.hardness }, [`flags.${NS}.${FLAG}`]: r.applied ?? null };
}
export function activateMagicDurability(): void {
  Hooks.on("preUpdateItem", (...args: unknown[]) => {
    const item = args[0], changes = (args[1] ?? {}) as Record<string, unknown>;
    if (!touches(changes, "system.gear.rarity") || touches(changes, "system.durability")) return;
    const rarity = String((changes["system.gear.rarity"] ?? foundry.utils.getProperty(changes, "system.gear.rarity")) ?? ""), patch = magicPatch(item as Doc, rarity);
    if (patch) Object.assign(changes, patch);
  });
  Hooks.on("preCreateItem", (item: unknown) => {
    const doc = item as Doc, patch = (doc.system.gear?.rarity ?? "") && doc.system.durability !== undefined ? magicPatch(doc, doc.system.gear!.rarity!) : null;
    if (patch) doc.updateSource?.({ "system.durability": patch["system.durability"], [`flags.${NS}.${FLAG}`]: patch[`flags.${NS}.${FLAG}`] });
  });
}
