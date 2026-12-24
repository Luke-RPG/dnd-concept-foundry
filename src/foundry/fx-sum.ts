/** Soma de efeitos "outros" sem condição de um ator (ADR-070): ignorar RD, ataque extra, corrida, voo… */
type Fx = { target: { kind: string; other?: string; key?: string }; value: number; when: string; dice?: string };
export function plainFx(actor: unknown, other: string): Fx[] {
  const list = ((actor as { system?: { itemEffects?: Fx[] } }).system?.itemEffects ?? []);
  return list.filter(e => e.target.kind === "other" && e.target.other === other && e.when === "");
}
export const fxTotal = (actor: unknown, other: string): number => plainFx(actor, other).reduce((a, e) => a + e.value, 0);
export const fxMax = (actor: unknown, other: string): number => plainFx(actor, other).reduce((a, e) => Math.max(a, e.value), 0);
