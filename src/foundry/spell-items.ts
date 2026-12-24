import { planSpellItem, type SpellItemKind } from "../engine/spells/spell-items.js";

const t = (key: string, data?: Record<string, unknown>): string => data ? game.i18n.format("DNDCONCEPT.SpellItem." + key, data) : game.i18n.localize("DNDCONCEPT.SpellItem." + key);
const notify = (kind: "info" | "warn" | "error", message: string): void => (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(message);
const AURA: Record<string, "arcane" | "divine" | "sylvan" | "dark" | ""> = { arcane: "arcane", divine: "divine", wild: "sylvan", dark: "dark" };

/** Cria o pergaminho/varinha da magia. Dentro de um personagem, cobra o preço em PO (sem PO suficiente, não cria). Fora, cria o item sem cobrança. */
export async function createSpellItem(spell: ConceptItemDocument, kind: SpellItemKind): Promise<void> {
  const sd = spell.system.spellData, circle = sd.circle;
  const plan = planSpellItem(kind, circle);
  if (!plan.ok) { notify("warn", t(plan.reason === "noWand" ? "NoWand" : "BadCircle")); return; }
  const actor = (spell as unknown as { parent: ConceptActorDocument | null }).parent;
  if (actor && !actor.isOwner) { notify("warn", t("NoPermission")); return; }
  if (actor) {
    const gp = actor.system.coins?.gp ?? 0;
    if (gp < plan.priceGp) { notify("warn", t("NoGold", { price: plan.priceGp, have: gp })); return; }
  }
  const kindLabel = t(kind === "scroll" ? "Scroll" : "Wand");
  const ref = `${spell.name} · ${game.i18n.format("DNDCONCEPT.Spell.CircleN", { n: circle })}`;
  const src = spell.toObject().system as Record<string, unknown>;
  const system = { category: "equipment", quantity: 1, weight: plan.weight, description: String(src.description ?? ""), notes: "", tags: [kindLabel, sd.tradition].filter(Boolean).join(", "), source: String(src.source ?? ""),
    spellData: sd, gear: { kind: "consumable", rarity: "uncommon", aura: AURA[sd.tradition] ?? "", price: `${plan.priceGp} PO`, spellRef: ref, charges: plan.charges, chargesMax: plan.charges, effect: t("Effect", { spell: spell.name }) } };
  const data = { name: `${kindLabel} de ${spell.name}`, type: "basic", img: spell.img, system };
  if (actor) {
    await (actor as unknown as { createEmbeddedDocuments(t: string, d: object[]): Promise<unknown> }).createEmbeddedDocuments("Item", [data]);
    await actor.update({ "system.coins.gp": (actor.system.coins?.gp ?? 0) - plan.priceGp });
    notify("info", t("CreatedPaid", { name: data.name, price: plan.priceGp }));
  } else {
    await (Item as unknown as { createDocuments(d: object[]): Promise<unknown[]> }).createDocuments([data]);
    notify("info", t("Created", { name: data.name }));
  }
}
