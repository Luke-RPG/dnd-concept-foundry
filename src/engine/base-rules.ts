// Núcleo compartilhado com os protótipos; Node 22.22.3 lê este TS sem dependências.
export const STAMINA_BASE = Object.freeze({ small: 4, medium: 5, large: 7, huge: 14, gargantuan: 29, colossal: 66 });
export type SizeId = keyof typeof STAMINA_BASE;
function ints(...values: number[]): void {
  if (!values.every(Number.isSafeInteger)) throw new TypeError("Valores inteiros esperados");
}
export function stamina({ size, con, fortBase, willBase, bba, abilityMods }: {
  size: string; con: number; fortBase: number; willBase: number; bba: number; abilityMods: number[];
}): number {
  if (!Object.hasOwn(STAMINA_BASE, size)) throw new RangeError("Tamanho não auditado");
  if (!Array.isArray(abilityMods) || abilityMods.length !== 6) throw new TypeError("Seis modificadores esperados");
  ints(con, fortBase, willBase, bba, ...abilityMods);
  if (abilityMods[2] !== con) throw new RangeError("CON inconsistente (ordem FOR, DES, CON, INT, SAB, CAR)");
  return STAMINA_BASE[size as SizeId] + con + fortBase + willBase + bba + Math.max(...abilityMods);
}
export function touchAC({ dex, size, deflection, luck }: {
  dex: number; size: number; deflection: number; luck: number;
}): number {
  ints(dex, size, deflection, luck);
  return 10 + dex + size + deflection + luck;
}
export function halfFloor({ value }: { value: number }): number {
  ints(value);
  return Math.floor(value / 2);
}
