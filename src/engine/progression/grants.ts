/**
 * Habilidades concedidas por raça/classe (ADR-054). Pura, sem Foundry.
 * Formato do campo `system.grants` de uma raça ou classe: "<chave>@<nível> <chave>@<nível> ..." (chave = campo "Chave da habilidade" da ficha, igual em qualquer mundo;
 * por compatibilidade vale também o id de 16 caracteres; nível 1 a 20, separados por espaço/quebra de linha). A ficha da habilidade é uma ficha comum de categoria "habilidade".
 */
export interface Grant { readonly id: string; readonly level: number }
const TOKEN = /^([A-Za-z0-9][A-Za-z0-9._-]{2,79})@(\d{1,2})$/;
/** Chave estável de habilidade: minúsculas, números, ponto e hífen (ex.: raca.celeste.poder-celeste). */
export const isFeatureKey = (k: string): boolean => /^[a-z0-9][a-z0-9._-]{2,79}$/.test(k);
/** Monta a chave a partir de origem, nome da raça/classe e nome da habilidade. */
export const featureKey = (origin: "raca" | "classe", source: string, name: string): string => [origin, source, name].map(p => p.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")).join(".").slice(0, 80);
/** Quais fichas concedidas devem deixar de existir quando o nível muda: as que não valem mais no nível novo. */
export const grantsToRemove = (grants: readonly Grant[], level: number | null, held: readonly string[]): string[] => { const keep = new Set(grantsUpTo(grants, level).map(g => g.id)); return held.filter(id => !keep.has(id)); };
export function parseGrants(text: string): { grants: Grant[]; errors: string[] } {
  const grants: Grant[] = [], errors: string[] = [], seen = new Set<string>();
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const m = TOKEN.exec(raw); const level = m ? Number(m[2]) : 0;
    if (!m || level < 1 || level > 20) { errors.push(`"${raw}" não está no formato id@nível (nível de 1 a 20)`); continue; }
    const key = `${m[1]}@${level}`; if (seen.has(key)) continue; seen.add(key); grants.push({ id: m[1]!, level });
  }
  return { grants, errors };
}
export const formatGrants = (grants: readonly Grant[]): string => grants.map(g => `${g.id}@${g.level}`).join(" ");
/** O que já vale no nível dado (nível vazio conta como 1). Sem repetir a mesma ficha: vale o primeiro nível em que ela aparece. */
export function grantsUpTo(grants: readonly Grant[], level: number | null): Grant[] {
  const at = level === null || !Number.isSafeInteger(level) ? 1 : Math.min(Math.max(level, 1), 20); const first = new Map<string, Grant>();
  for (const g of [...grants].sort((a, b) => a.level - b.level)) if (g.level <= at && !first.has(g.id)) first.set(g.id, g);
  return [...first.values()];
}
