/**
 * Atributo-chave de conjuração. Classes comuns trazem o atributo na tabela (`classData.castAbility`); o Místico escolhe entre Inteligência,
 * Sabedoria e Carisma na habilidade «Destino Traçado» (escolha gravada na cópia da habilidade, ADR-060) — daí sai o atributo dele.
 */
const NS = "dnd-concept";
const CHOSEN: Readonly<Record<string, "int" | "wis" | "cha">> = { inteligencia: "int", sabedoria: "wis", carisma: "cha" };
interface ItemLike { name: string; system: { category: string; classData?: { castAbility?: string; prepares?: boolean } }; getFlag?(s: string, k: string): unknown }
interface ActorLike { items: { contents: ItemLike[] } }
export function chosenCastAbility(actor: ActorLike): "int" | "wis" | "cha" | "" {
  const it = actor.items.contents.find(i => i.name.startsWith("Destino Traçado")); const id = (it?.getFlag?.(NS, "choice") as { id?: string } | undefined)?.id;
  return id ? CHOSEN[id] ?? "" : "";
}
export const castAbilityOf = (actor: ActorLike, cls: ItemLike): string => cls.system.classData?.castAbility || (cls.system.classData?.prepares ? chosenCastAbility(actor) : "");
export const isCasterClass = (actor: ActorLike, i: ItemLike): boolean => i.system.category === "class" && castAbilityOf(actor, i) !== "";
