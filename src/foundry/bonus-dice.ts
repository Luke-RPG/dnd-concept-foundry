/** ADR-070 — dados de bônus em ataque/teste («+1d4 competência»): rolados à parte e mostrados no chat para somar ao resultado. */
interface Spk { actor?: unknown }
const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export interface BonusDie { readonly label: string; readonly dice: string }
export async function postBonusDice(actor: unknown, list: readonly BonusDie[], what: string): Promise<void> {
  if (!list.length) return;
  const rolls: unknown[] = [], lines: string[] = [];
  for (const b of list) {
    if (!/^\d{1,2}d\d{1,3}$/.test(b.dice)) continue;
    const r = new foundry.dice.Roll(b.dice, {}); await r.evaluate(); rolls.push(r);
    lines.push(`<li>${esc(b.label)}: <strong>+${r.total ?? 0}</strong> (${esc(b.dice)})</li>`);
  }
  if (!lines.length) return;
  await (foundry.documents.ChatMessage as unknown as { create(d: object): Promise<unknown> }).create({ content: `<p><strong>${esc(what)}</strong></p><ul>${lines.join("")}</ul><p><em>${esc(game.i18n.localize("DNDCONCEPT.BonusDice.Add"))}</em></p>`, rolls, speaker: foundry.documents.ChatMessage.getSpeaker({ actor } as Spk as never) });
}
