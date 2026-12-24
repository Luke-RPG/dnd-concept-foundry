/** AUT-2a (ADR-056): aviso de uso sem proficiência. Adaptador fino sobre engine/proficiency (a regra vive lá). */
import { checkProficiency, parseProfs, type ProfSource } from "../engine/proficiency/proficiency.js";

interface ProfItem { name: string; type?: string; system: { category: string; profile?: { profs?: string }; gear?: { kind: string; weaponClass: string; handed: string; armorClass: string; properties: string }; passive?: { active?: string } } }
/** Fontes de proficiência do personagem: classe, raça, talentos e habilidades (só o que tem tokens). */
export function profSources(items: readonly ProfItem[]): ProfSource[] {
  const out: ProfSource[] = [];
  for (const i of items) {
    if (!["class", "race", "feat", "feature"].includes(i.system.category)) continue;
    const text = i.system.profile?.profs ?? ""; if (!text) continue;
    const { tokens } = parseProfs(text); if (tokens.length) out.push({ origin: i.name, tokens });
  }
  return out;
}
export const gearInfo = (i: ProfItem) => ({ name: i.name, kind: i.system.gear?.kind ?? "", weaponClass: i.system.gear?.weaponClass ?? "", handed: i.system.gear?.handed ?? "", armorClass: i.system.gear?.armorClass ?? "", properties: i.system.gear?.properties ?? "" });
/** true = sem proficiência (item que depende dela). */
export function lacksProficiency(item: ProfItem, actorItems: readonly ProfItem[]): boolean {
  if (item.name === "Golpe Desarmado") return false;   // todo mundo sabe socar (ADR-073)
  const c = checkProficiency(gearInfo(item), profSources(actorItems)); return c.applies && !c.ok;
}
export function warnNoProficiency(item: ProfItem): void {
  const kind = item.system.gear?.kind === "weapon" ? "Weapon" : item.system.gear?.kind === "shield" ? "Shield" : "Armor";
  ui.notifications.warn(game.i18n.format("DNDCONCEPT.Proficiency.Warn" + kind, { name: item.name }));
}
export function activateProficiency(): void {
  Hooks.on("updateItem", (...args: unknown[]) => {
    const [item, changes, , userId] = args as [ProfItem & { parent: { items: { contents: ProfItem[] } } | null }, { system?: { passive?: { active?: string } } }, unknown, string];
    if (userId !== game.user?.id || !item.parent || changes.system?.passive?.active !== "on") return;
    if (lacksProficiency(item, item.parent.items.contents)) warnNoProficiency(item);
  });
}
