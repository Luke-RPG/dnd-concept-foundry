/**
 * Efeitos de crítico e de erro crítico (Livro do Jogador pp.364–368): escolhe a tabela, rola a linha e transforma o resultado em dados que o Foundry aplica na ficha
 * como EFEITO (lista `spellFx`, ADR-061/069). Puro: as rolagens vêm de `rollFn`. A recuperação dos efeitos é manual (decisão de Lucas, 22/12/2026).
 * Crítico e erro crítico só existem em ataques; perícias e testes de resistência nunca chamam este módulo.
 */
import { CRIT_TABLES, type CritRow, type CritTable } from "../../data/crit-tables.js";

export const normKey = (s: string): string => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const ALIAS: Readonly<Record<string, string>> = { flamejante: "fogo", chamas: "fogo", flamejantes: "fogo", congelante: "frio", gelo: "frio", gelado: "frio", eletrico: "eletricidade", raio: "eletricidade", corrosivo: "acido", trovejante: "sonico", venenoso: "veneno", concussao: "concussivo", contundente: "concussivo", sagrado: "radiante", luz: "radiante" };
const critById = new Map(CRIT_TABLES.filter(t => t.kind === "critical").map(t => [t.id, t]));
export const critTables = (): readonly CritTable[] => [...critById.values()];

/** Tabelas de crítico candidatas para os tipos de dano do golpe (um componente pode ter dois tipos: «fogo:radiante»). Sem repetir, na ordem em que aparecem. */
export function critCandidates(types: readonly string[]): CritTable[] {
  const out: CritTable[] = [];
  for (const raw of types) for (const part of String(raw).split(":")) { const k = normKey(part).replace(/ /g, ""), t = critById.get(ALIAS[k] ?? k); if (t && !out.includes(t)) out.push(t); }
  return out;
}

const fumbleTables = CRIT_TABLES.filter(t => t.kind === "fumble");
const natural = (name: string): boolean => /\(natural\)\s*$/i.test(name) || normKey(name) === "golpe desarmado";
/** Tabela de erro crítico da arma: grupo do livro pelo nome (a mais específica vence) ou, em arma natural/desarmada, pelo tipo de dano [?]. */
export function fumbleTableFor(weaponName: string, types: readonly string[]): CritTable | null {
  if (natural(weaponName)) {
    const k = types.flatMap(x => String(x).split(":")).map(x => ALIAS[normKey(x).replace(/ /g, "")] ?? normKey(x).replace(/ /g, ""));
    const id = k.includes("cortante") ? "e-natural-cortante" : k.includes("perfurante") ? "e-natural-perfurante" : k.includes("concussivo") ? "e-natural-concussivo" : null;
    return id ? fumbleTables.find(t => t.id === id) ?? null : null;
  }
  const w = " " + normKey(weaponName) + " ";
  let best: { t: CritTable; len: number } | null = null;
  for (const t of fumbleTables) for (const name of t.weapons ?? []) { const k = normKey(name); if (w.includes(" " + k + " ") && (!best || k.length > best.len)) best = { t, len: k.length }; }
  return best?.t ?? null;
}

export interface Recovery { readonly kind: "permanent" | "instant" | "rounds" | "heal"; readonly seconds: number | null; readonly text: string }
/** Duração do livro: «permanente», «instantânea», «N rodadas», «N ou mais de cura ou Xh de descanso» (esta é recuperação MANUAL: o sistema não conta cura nem descanso). */
export function recoveryOf(dur: string, rounds: number | null): Recovery {
  if (rounds !== null) return { kind: "rounds", seconds: rounds * 6, text: `${rounds} ${rounds === 1 ? "rodada" : "rodadas"}` };
  const d = normKey(dur);
  if (/^perman/.test(d)) return { kind: "permanent", seconds: null, text: "permanente (recuperação manual: metade dos pontos em [60 dias − mod. Con] ou 3 testes de Medicina, CD 24, 23 e 22)" };
  if (/^instant/.test(d)) return { kind: "instant", seconds: null, text: "instantâneo" };
  const r = /^(\d+) rodadas?$/.exec(d); if (r) return { kind: "rounds", seconds: Number(r[1]) * 6, text: `${r[1]} rodadas` };
  const h = /^(\d+) ou mais de cura ou (\d+h) de descanso$/.exec(d); if (h) return { kind: "heal", seconds: null, text: `termina com ${h[1]} ou mais de cura ou ${h[2]} de descanso (manual)` };
  return { kind: "permanent", seconds: null, text: dur || "manual" };
}

const ABILITY_NAME: Readonly<Record<string, string>> = { for: "Força", des: "Destreza", con: "Constituição", int: "Inteligência", sab: "Sabedoria", car: "Carisma" };
export type RollFn = (formula: string) => Promise<number>;
export interface ResolvedEffect {
  readonly tableId: string; readonly tableLabel: string; readonly kind: "critical" | "fumble"; readonly roll: number; readonly die: number;
  /** nome do efeito na ficha (único por tabela e resultado) */ readonly name: string; readonly text: string; readonly lines: string; readonly conds: readonly string[];
  readonly seconds: number | null; readonly recovery: Recovery; /** dado de dano extra no golpe (ex.: «3d10») */ readonly extraDice: string | null; readonly maximize: boolean;
  /** cria efeito na ficha? (um efeito só instantâneo, sem números, fica só no chat) */ readonly sheetEffect: boolean; readonly note: string;
}
const fmt = (n: number): string => String(Math.round(n * 100) / 100).replace(".", ",");
/** Resolve a linha `roll` da tabela: troca {1d4*1.5} pelo valor rolado, rola dano de atributo em dado e monta as linhas de efeito. */
export async function resolveRow(table: CritTable, roll: number, rollFn: RollFn): Promise<ResolvedEffect> {
  const row: CritRow | undefined = table.rows[roll - 1]; if (!row) throw new Error(`Resultado ${roll} fora da tabela ${table.id}.`);
  let text = row.text;
  for (const m of [...text.matchAll(/\{(\d+d\d+)(?:\*([\d.]+))?\}/g)]) { const v = await rollFn(m[1]!); text = text.replace(m[0], m[2] ? fmt(v * Number(m[2])) : String(v)); }
  text = text.charAt(0).toUpperCase() + text.slice(1);
  const lines: string[] = row.lines ? row.lines.split("\n") : [], dmg: string[] = [];
  for (const part of (row.attr ?? "").split(",").filter(Boolean)) {
    const [ab, val] = part.split(":") as [string, string], n = /d/.test(val) ? await rollFn(val) : Number(val);
    lines.push(`atributo:${ab} -${n} sem-tipo`); if (/d/.test(val)) dmg.push(`${n} de dano em ${ABILITY_NAME[ab] ?? ab} (${val})`);
  }
  const rounds = row.rounds === undefined ? null : typeof row.rounds === "number" ? row.rounds : await rollFn(row.rounds);
  const rec = recoveryOf(row.dur, rounds), conds = (row.conds ?? "").split(",").filter(Boolean);
  const heading = table.kind === "critical" ? `Crítico ${table.label} nº ${roll}` : `Erro crítico nº ${roll} (${table.label})`;
  const rolled = dmg.length ? ` [${dmg.join("; ")}]` : "";
  const noRec = table.kind === "fumble" && rec.kind === "permanent" && rounds === null && !row.lines && !conds.length;   // erro crítico sem duração nem número: evento instantâneo
  const instantOnly = rec.kind === "instant" || noRec;
  const sheetEffect = lines.length > 0 || !instantOnly;   // o efeito fica na ficha com o lembrete da recuperação (manual); as condições também entram na lista de condições
  const note = `${text}${rolled}${instantOnly ? "" : ` — ${rec.text}`}`;
  return { tableId: table.id, tableLabel: table.label, kind: table.kind, roll, die: table.die, name: heading, text: text + rolled, lines: lines.join("\n"), conds, seconds: rec.seconds, recovery: noRec ? { kind: "instant", seconds: null, text: "instantâneo" } : rec,
    extraDice: row.dice ?? null, maximize: row.max === true, sheetEffect, note };
}

export const TRAUMA = ["Trauma I", "Trauma II", "Trauma III"] as const;
/** Nível de Trauma já na ficha (0 = nenhum). */
export const traumaLevel = (names: readonly string[]): 0 | 1 | 2 | 3 => (names.includes("Trauma III") ? 3 : names.includes("Trauma II") ? 2 : names.includes("Trauma I") ? 1 : 0);
/** Cada crítico confirmado sobe um nível (I → II → III); no III fica no III. «Trauma II» liga também o I (condition-rules `after`). */
export const nextTrauma = (names: readonly string[]): { name: (typeof TRAUMA)[number]; level: 1 | 2 | 3; already: boolean } => { const cur = traumaLevel(names), level = Math.min(3, cur + 1) as 1 | 2 | 3; return { name: TRAUMA[level - 1]!, level, already: cur === 3 }; };
/** Regras de dano extra do golpe que entram no `fx` do ataque (linguagem «dados NdM tipo», «maximizar»). */
export const extraDamageFx = (e: ResolvedEffect, damageType: string): string[] => [...(e.extraDice ? [`dados ${e.extraDice} ${damageType}`] : []), ...(e.maximize ? ["maximizar"] : [])];
