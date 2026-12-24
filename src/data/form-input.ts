/** Apenas inteiros separados por espaços, vírgulas ou ponto e vírgula; nunca fórmulas. */
export function parseDieResults(value: unknown): number[] {
  if (typeof value !== "string") throw new TypeError("DNDCONCEPT.ErrorHitDie");
  if (!value.trim()) return [];
  const tokens = value.trim().split(/[\s,;]+/);
  if (tokens.some(token => !/^\d+$/.test(token))) throw new TypeError("DNDCONCEPT.ErrorHitDie");
  const results = tokens.map(Number);
  if (results.some(number => !Number.isSafeInteger(number) || number < 1)) throw new RangeError("DNDCONCEPT.ErrorHitDie");
  return results;
}
