/**
 * Selo de dano (S-01 da revisão final, 0.87.3): o jogador é autor da própria mensagem de chat e o Foundry deixa o autor
 * editá-la. Por isso o cliente do Mestre guarda, em configuração de mundo (que o jogador não grava), uma impressão dos
 * dados rolados assim que o cartão nasce; na hora de aplicar, a impressão tem de bater. Motor puro, sem Foundry.
 */
export interface SealEntry { readonly d?: string; readonly done?: true }
export type SealMap = Record<string, SealEntry>;
export type SealCheck = "ok" | "altered" | "already-applied" | "unsealed";

/** FNV-1a de 32 bits sobre JSON canônico. Não é criptografia: o selo vale porque o jogador não consegue gravá-lo. */
export function sealHash(value: unknown): string {
  const text = JSON.stringify(value) ?? "null"; let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
/** O que entra na impressão do dano: as rolagens e o ataque ao qual pertencem. */
export const damageFingerprint = (rolls: unknown, attackMessageId: string | undefined): string => sealHash([attackMessageId ?? null, rolls ?? null]);

export function checkSeal(entry: SealEntry | undefined, fingerprint: string): SealCheck {
  if (!entry) return "unsealed";
  if (entry.done) return "already-applied";
  return entry.d === undefined ? "unsealed" : entry.d === fingerprint ? "ok" : "altered";
}
/** Guarda no máximo `max` selos (os mais antigos saem primeiro; a ordem de inserção do objeto é a ordem de criação). */
export function trimSeals(map: SealMap, max = 300): SealMap {
  const keys = Object.keys(map); if (keys.length <= max) return map;
  return Object.fromEntries(keys.slice(keys.length - max).map(k => [k, map[k]!]));
}
