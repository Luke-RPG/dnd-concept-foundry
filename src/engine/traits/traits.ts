/**
 * Traços concedidos por fontes (raça hoje; habilidade, talento, magia e item depois) — AUT-0/AUT-1, ADR-055. Puro, sem Foundry.
 * Nada aqui é gravado como derivado: guardam-se só as fontes; o resultado é calculado a cada leitura.
 * Sentidos: só os que o Livro do Jogador R95 nomeia (p.18–20 e raças). A lista é dado: acrescentar um sentido = uma linha.
 */
export interface SenseDef { readonly id: string; readonly label: string; readonly hasDistance: boolean }
export const SENSES: readonly SenseDef[] = Object.freeze([
  { id: "penumbra", label: "Visão na Penumbra", hasDistance: true },
  { id: "escuro", label: "Visão no Escuro", hasDistance: true },
  { id: "faro", label: "Faro", hasDistance: false },
  { id: "sismico", label: "Sentido Sísmico", hasDistance: true },
  { id: "ecolocalizacao", label: "Ecolocalização", hasDistance: true },
  { id: "verVisivel", label: "Ver o Invisível", hasDistance: true },
  { id: "visaoVerdadeira", label: "Visão Verdadeira", hasDistance: true }
]);
const SENSE_BY_ID = new Map(SENSES.map(s => [s.id, s]));
export interface SenseSource { readonly sense: string; readonly distance: number | null }   // distância em metros; null = sem distância informada
/** "penumbra escuro:18 faro" → fontes. Erros são devolvidos e o item errado é ignorado (nunca derruba a ficha). */
export function parseSenses(text: string): { senses: SenseSource[]; errors: string[] } {
  const senses: SenseSource[] = [], errors: string[] = [], seen = new Set<string>();
  for (const tok of (text ?? "").split(/[\s;]+/).filter(Boolean)) {
    const m = /^([A-Za-z]+)(?::(\d{1,3}(?:[.,]\d)?))?$/.exec(tok); const def = m ? SENSE_BY_ID.get(m[1]!) : undefined;
    if (!m || !def) { errors.push(`"${tok}" não é um sentido conhecido`); continue; }
    if (m[2] !== undefined && !def.hasDistance) { errors.push(`"${def.label}" não usa distância`); continue; }
    if (seen.has(def.id)) continue; seen.add(def.id);
    senses.push({ sense: def.id, distance: m[2] === undefined ? null : Number(m[2].replace(",", ".")) });
  }
  return { senses, errors };
}
export const formatSenses = (s: readonly SenseSource[]): string => s.map(x => (x.distance === null ? x.sense : `${x.sense}:${x.distance}`)).join(" ");
export interface Origin { readonly kind: "race" | "manual" | "feature" | "feat" | "spell" | "item"; readonly name: string }
export interface Sourced<T> { readonly value: T; readonly origin: Origin }
export interface SenseResult { readonly sense: SenseDef; readonly distance: number | null; readonly origins: readonly Origin[] }
/** Junta as fontes: o sentido existe se alguma fonte o dá; distância = a maior; se alguma fonte não informa a distância, não há limite (null). Uma distância escrita À MÃO na ficha (origem «manual») vale por cima das demais: é como se preenche o alcance que o livro/raça ainda não informa (0.63.0, visão do token). */
export function mergeSenses(sources: readonly Sourced<readonly SenseSource[]>[]): SenseResult[] {
  const out = new Map<string, { distance: number | null; origins: Origin[]; manual: number | null }>();
  for (const src of sources) for (const s of src.value) {
    if (!SENSE_BY_ID.has(s.sense)) continue; const cur = out.get(s.sense), manual = src.origin.kind === "manual" && s.distance !== null ? s.distance : null;
    if (!cur) { out.set(s.sense, { distance: s.distance, origins: [src.origin], manual }); continue; }
    cur.distance = cur.distance === null || s.distance === null ? null : Math.max(cur.distance, s.distance); cur.origins.push(src.origin); if (manual !== null) cur.manual = manual;
  }
  return SENSES.filter(d => out.has(d.id)).map(d => { const o = out.get(d.id)!; return { sense: d, distance: o.manual ?? o.distance, origins: o.origins }; });
}
export const MOVEMENT = ["land", "fly", "swim", "climb"] as const;
export type MovementKind = (typeof MOVEMENT)[number];
export type Speeds = Partial<Record<MovementKind, number>>;
/** Maior valor entre as fontes, por tipo de deslocamento. */
export function mergeSpeeds(sources: readonly Sourced<Speeds>[]): Speeds {
  const out: Speeds = {};
  for (const { value } of sources) for (const k of MOVEMENT) { const v = value[k]; if (typeof v === "number" && Number.isFinite(v) && v > 0) out[k] = Math.max(out[k] ?? 0, v); }
  return out;
}
/** "rukul e rinokhar." / "a, b. c" → ["rukul","rinokhar"]. Trechos de escolha ("escolher um regional") não são idiomas: ficam para a fase de escolhas. */
export function parseLanguages(text: string): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const raw of (text ?? "").split(/\s*(?:,|;|\.(?=\s)|\be\b|\/)\s*/i)) { const t = raw.replace(/[.\s]+$/g, "").replace(/^[\s.]+/g, "").trim(); const key = t.toLocaleLowerCase("pt-BR"); if (t && !/^escolh/i.test(t) && !seen.has(key)) { seen.add(key); out.push(t); } }
  return out;
}
/** União por idioma (sem diferenciar maiúsculas), guardando todas as origens: tirar uma origem não apaga o idioma que veio de outra. */
export function mergeLanguages(sources: readonly Sourced<readonly string[]>[]): { name: string; origins: Origin[] }[] {
  const map = new Map<string, { name: string; origins: Origin[] }>();
  for (const s of sources) for (const n of s.value) { const k = n.toLocaleLowerCase("pt-BR"); const cur = map.get(k); if (cur) cur.origins.push(s.origin); else map.set(k, { name: n, origins: [s.origin] }); }
  return [...map.values()];
}
/** RM = base + (modificador de atributo, se a fonte pedir) + metade do nível (para baixo, se a fonte pedir). Sem base, sem metade do nível e sem atributo, a fonte não dá RM (0). */
export const spellResistance = (base: number, halfLevel: boolean, level: number | null, abilityMod: number | null = null): number =>
  base <= 0 && !halfLevel && abilityMod === null ? 0 : base + (abilityMod ?? 0) + (halfLevel ? Math.floor(Math.max(1, Math.min(20, level ?? 1)) / 2) : 0);
