/**
 * 1.1.0 — Detalhamento de um número da ficha: valor base, cada bônus com o seu tipo, e o total.
 * Lê só o que o motor de modificadores já decidiu (nada é recalculado aqui). Puro.
 */
import type { Calculation } from "../calculation.js";
import { BONUS_TYPE_LABELS } from "./from-items.js";

export interface BonusLine {
  /** Origem (nome do item, magia, habilidade…). */
  readonly source: string;
  /** Id do tipo (`enhancement`, `luck`…) ou "" quando não tem tipo. */
  readonly type: string;
  /** Nome do tipo em português. */
  readonly typeLabel: string;
  readonly value: number;
  /** false = existe mas não soma (outro do mesmo tipo é maior). */
  readonly counted: boolean;
}
export const UNTYPED_LABEL = "Sem tipo";
/** Bônus e penalidades que atuam sobre o cálculo (ativos; os que perderam para outro do mesmo tipo aparecem com `counted: false`). */
export function bonusLines(calc: Calculation | undefined): BonusLine[] {
  const decisions = calc?.modifierResolution?.decisions ?? [];
  const out: BonusLine[] = [];
  for (const d of decisions) {
    if (d.state !== "applied" && d.state !== "suppressed") continue;
    const v = d.contribution.value; if (v === null || v === 0) continue;
    const type = d.contribution.bonusType ?? "";
    out.push({ source: d.contribution.label, type, typeLabel: type ? BONUS_TYPE_LABELS[type] ?? type : UNTYPED_LABEL, value: v, counted: d.state === "applied" });
  }
  return out;
}
/** Texto curto «+2 aprimoramento (Cinto da Força)» para rolagens e dicas. */
export const bonusText = (l: BonusLine): string => `${l.value >= 0 ? "+" : ""}${l.value} ${l.typeLabel.toLowerCase()} (${l.source})${l.counted ? "" : " — não soma"}`;

/** Uma linha da dica (passar o mouse) de um número da ficha. */
export interface TipLine { readonly label: string; readonly value: number | null; readonly note?: string; readonly muted?: boolean; /** sem o + na frente (valores absolutos como PV e deslocamento) */ readonly plain?: boolean }
const INPUT_LABELS: Readonly<Record<string, string>> = { constant: "Base", base: "Base da classe", attribute: "Atributo", direct: "Ajuste direto", dex: "Destreza", con: "Constituição", size: "Tamanho", deflection: "Deflexão", luck: "Sorte", armor: "Armadura", shield: "Escudo", naturalArmor: "Armadura natural",
  speed: "Deslocamento base", "direct.initiative": "Ajuste direto", "direct.bbaSubtype": "Ajuste de subtipo", "direct.bbaOther": "Outros ajustes", "bases.bba": "BBA base", hitDiceSum: "Dados de vida", standardCon: "Constituição × nível", exceptionCon: "Constituição (exceções)", firstLevelSwap: "1º nível (talento)" };
const signed = (n: number): string => (n >= 0 ? "+" : "−") + Math.abs(n);
/** CA e semelhantes: cada parcela do cálculo (base, Destreza, armadura…) e depois cada bônus com tipo e origem. */
export function statTipLines(calc: Calculation | undefined, opts: { plain?: boolean; inputs?: boolean } = {}): TipLine[] {
  if (!calc) return [];
  const out: TipLine[] = [];
  for (const i of opts.inputs === false ? [] : calc.inputs) {
    if (i.id.startsWith("F2.") || typeof i.value !== "number") continue;
    if (i.value === 0 && i.id !== "constant") continue;
    const cond = i.id === "condition";
    out.push({ label: cond ? i.source : INPUT_LABELS[i.id] ?? i.id, value: i.value, ...(opts.plain ? { plain: true } : {}), ...(i.id === "dex" && /limitado/.test(i.source) ? { note: "limitada pela armadura" } : {}) });
  }
  for (const l of bonusLines(calc)) out.push({ label: `${l.typeLabel} — ${l.source}`, value: l.value, ...(l.counted ? {} : { note: "não soma (outro do mesmo tipo é maior)", muted: true }) });
  return out;
}
const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** HTML da dica: título, uma linha por parcela, total. */
export function tipHtml(title: string, lines: readonly TipLine[], total: string, note = ""): string {
  const rows = lines.map(l => `<div class="concept-tip-row${l.muted ? " is-muted" : ""}"><span>${esc(l.label)}${l.note ? ` <em>(${esc(l.note)})</em>` : ""}</span><b>${l.value === null ? "" : esc(l.plain && l.value >= 0 ? String(l.value) : signed(l.value))}</b></div>`).join("");
  return `<div class="concept-tip"><strong>${esc(title)}</strong>${rows}<div class="concept-tip-row concept-tip-total"><span>Total</span><b>${esc(total)}</b></div>${note ? `<small class="concept-tip-note">${esc(note)}</small>` : ""}</div>`;
}
