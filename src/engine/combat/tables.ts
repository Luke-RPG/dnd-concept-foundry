/**
 * F3-04 — Mecanismo de tabelas de crítico e de erro crítico (pp. 364–367 do Livro do Jogador).
 * Este módulo valida e consulta tabelas; o CONTEÚDO oficial é dado (transcrição com dupla leitura,
 * ticket F3-04c). Tabelas aqui só existem como fixtures `demo` nos testes.
 * Regras: o dado da tabela é rolado ANTES do dano (p.364); crítico confirmado impõe Trauma (p.342).
 */
import { object, list, id, integer, textValue, fail, diagnostic, type Diagnostic } from "../data-validation.js";

export type TableKind = "critical" | "fumble";
export interface TableEntry { readonly roll: number; readonly text: string; readonly duration: string | null }
export interface RuleTable { readonly id: string; readonly kind: TableKind; readonly key: string; readonly die: 4 | 6 | 10 | 20; readonly origin: "official" | "demo" | "homebrew"; readonly entries: readonly TableEntry[] }
export type TableOutcome<T> = { readonly status: "ok"; readonly value: T } | { readonly status: "invalid"; readonly diagnostics: readonly Diagnostic[] };

const attempt = <T>(fn: () => T): TableOutcome<T> => { try { return { status: "ok", value: fn() }; } catch (e) { return { status: "invalid", diagnostics: [diagnostic(e)] }; } };

/** `key` = tipo de dano (crítico) ou grupo de arma (erro crítico). Exige cobertura exata 1..die. */
export function validateTable(input: unknown): TableOutcome<RuleTable> {
  return attempt(() => {
    const t = object(input, "$", ["id", "kind", "key", "die", "origin", "entries"]);
    if (t.kind !== "critical" && t.kind !== "fumble") fail("table-kind", "$.kind", "Tipo de tabela desconhecido.");
    if (t.origin !== "official" && t.origin !== "demo" && t.origin !== "homebrew") fail("table-origin", "$.origin", "Origem deve ser official, demo ou homebrew.");
    const die = integer(t.die, "$.die"); if (die !== 4 && die !== 6 && die !== 10 && die !== 20) fail("table-die", "$.die", "Dado da tabela deve ser d4, d6, d10 ou d20.");
    const entries = list(t.entries, "$.entries", 20).map((e, i) => { const o = object(e, `$.entries[${i}]`, ["roll", "text", "duration"]); return { roll: integer(o.roll, `$.entries[${i}].roll`), text: textValue(o.text, `$.entries[${i}].text`), duration: o.duration === null ? null : textValue(o.duration, `$.entries[${i}].duration`) }; });
    if (entries.length !== die || entries.some((e, i) => e.roll !== i + 1)) fail("table-coverage", "$.entries", `A tabela deve cobrir exatamente 1..${die}, em ordem.`);
    return { id: id(t.id, "$.id"), kind: t.kind, key: id(t.key, "$.key"), die, origin: t.origin, entries };
  });
}
/** Resultado de um dado; fora da faixa é inválido. */
export function lookup(table: RuleTable, roll: unknown): TableOutcome<TableEntry> {
  return attempt(() => { const n = integer(roll, "$.roll"); const e = table.entries[n - 1]; if (!e || n < 1) fail("table-roll", "$.roll", `Resultado deve estar entre 1 e ${table.die}.`); return e; });
}
/** Tabelas candidatas: uma por tipo de dano da arma (p.364: arma elemental escolhe entre elas). */
export function criticalCandidates(tables: readonly RuleTable[], damageTypes: readonly string[]): readonly RuleTable[] {
  return damageTypes.flatMap(type => tables.filter(t => t.kind === "critical" && t.key === type));
}
/** Crítico confirmado impõe Trauma; só se chega a II/III tendo o nível anterior (p.372–373). */
export function traumaAfterCritical(current: 0 | 1 | 2 | 3): 1 | 2 | 3 { return Math.min(3, current + 1) as 1 | 2 | 3; }
