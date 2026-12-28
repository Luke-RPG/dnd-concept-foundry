/**
 * F3-07 — Cartões de chat do combate no estilo "rolar acerto → botão de dano" (referência: PF2e no Foundry).
 * Puro (sem globais): recebe textos já localizados via `t`. O conteúdo é PÚBLICO: nunca contém CA, PV nem CD do alvo.
 * Para o Mestre, o runtime injeta esses dados no DOM (a partir do registro oculto) nos elementos [data-gm-*].
 */
import type { AttackResult, ConfirmationResult } from "../engine/combat/attack.js";

export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export type T = (key: string, data?: Record<string, string | number>) => string;
export type StrikeState = "attacked" | "damaging" | "pending" | "damaged" | "review";
export const signed = (n: number): string => (n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`);

export interface AttackCardData {
  readonly strikeId: string; readonly attackerActorId: string; readonly attackerName: string; readonly attackerImg: string; readonly weaponName: string;
  readonly actionLabel: string; readonly position: string; readonly targetName: string; readonly attack: AttackResult; readonly confirmation: ConfirmationResult | null;
  readonly tags: readonly { readonly label: string; readonly value: number }[]; readonly state: StrikeState; readonly noTarget?: boolean; readonly fumbleDone?: boolean;
}
const head = (img: string, name: string, sub: string): string =>
  `<header class="concept-strike-head"><img src="${esc(img)}" alt=""><div><strong>${esc(name)}</strong><small>${esc(sub)}</small></div></header>`;

export function attackOutcome(a: AttackResult, c: ConfirmationResult | null): "fumble" | "crit" | "hit" | "miss" {
  return a.fumble ? "fumble" : a.hit && c?.confirmed ? "crit" : a.hit ? "hit" : "miss";
}
export function renderAttackCard(d: AttackCardData, t: T): string {
  const a = d.attack, outcome = attackOutcome(a, d.confirmation), bonus = a.total - a.natural;
  const notes: string[] = [];
  if (d.noTarget !== true && a.hit && a.needsConfirmation && !d.confirmation) notes.push(t("DNDCONCEPT.Combat.ThreatPending"));
  if (d.confirmation) notes.push(t(d.confirmation.confirmed ? "DNDCONCEPT.Combat.CritConfirmed" : "DNDCONCEPT.Combat.CritNotConfirmed"));
  if (a.hit && a.brutal) notes.push(t("DNDCONCEPT.Combat.Brutal"));
  const btn = (kind: string, label: string) => `<button type="button" data-combat-action="${kind}" data-strike="${esc(d.strikeId)}" data-attacker="${esc(d.attackerActorId)}">${esc(label)}</button>`;
  let foot = "";
  if (d.noTarget === true) {
    if (a.needsConfirmation) notes.push(t("DNDCONCEPT.Combat.ThreatNoTarget"));
    foot = d.state === "attacked" && !a.fumble ? btn("damage", t("DNDCONCEPT.Combat.Damage")) + (a.needsConfirmation ? btn("damage-crit", t("DNDCONCEPT.Combat.DamageCrit")) : "") : d.state === "attacked" ? "" : `<em>${esc(t("DNDCONCEPT.Combat.StrikeState." + d.state))}</em>`;
  } else if (a.hit && d.state === "attacked") foot = a.needsConfirmation && !d.confirmation ? btn("confirm", t("DNDCONCEPT.Combat.ConfirmCrit")) : btn("damage", t(d.confirmation?.confirmed ? "DNDCONCEPT.Combat.DamageCrit" : "DNDCONCEPT.Combat.Damage"));   // decisão de Lucas: ameaça de crítico → confirmar ANTES do dano
  else if (a.hit) foot = `<em>${esc(t("DNDCONCEPT.Combat.StrikeState." + d.state))}</em>`;
  if (a.fumble && d.state === "attacked" && d.fumbleDone !== true) foot = btn("fumble-table", t("DNDCONCEPT.Crit.RollFumble"));   // erro crítico: tabela do grupo da arma
  const tags = d.tags.filter(x => x.value !== 0).map(x => `<li>${esc(x.label)} ${esc(signed(x.value))}</li>`).join("");
  return `<div class="dnd-concept concept-strike-card" data-strike="${esc(d.strikeId)}">${head(d.attackerImg, d.attackerName, d.weaponName)}
<p class="concept-strike-action">${esc(t("DNDCONCEPT.Combat.StrikeTitle", { weapon: d.weaponName, action: d.actionLabel, position: d.position }))}</p>
<p>${esc(t("DNDCONCEPT.Combat.Target"))}: <strong>${esc(d.noTarget === true ? t("DNDCONCEPT.Combat.NoTargetName") : d.targetName)}</strong> <span data-gm-defense></span></p>
<p>${esc(t("DNDCONCEPT.Combat.Result"))}: ${d.noTarget === true ? `<span class="concept-result">${esc(a.fumble ? t("DNDCONCEPT.Combat.Outcome.fumble") : t("DNDCONCEPT.Combat.NoTargetResult"))}</span>` : `<span class="concept-result concept-result-${outcome}">${esc(t("DNDCONCEPT.Combat.Outcome." + outcome))}</span>`}${notes.length ? ` <small>· ${esc(notes.join(" · "))}</small>` : ""} <small data-gm-note></small></p>
<ul class="concept-tags">${tags}</ul>
<div class="concept-formula" data-d20="${esc(a.rolls.join(","))}" data-natural="${esc(a.natural)}">${esc(`1d20 ${signed(bonus)}`)}</div><div class="concept-total">${esc(a.total)}</div>
<footer class="concept-strike-buttons">${foot}</footer></div>`;
}
export interface DamageCardData { readonly strikeId: string; readonly attackerName: string; readonly attackerImg: string; readonly weaponName: string; readonly targetName: string;
  readonly total: number; /** dano causado antes das defesas */ readonly caused?: number; /** de onde veio cada parcela */ readonly parts?: readonly { readonly label: string; readonly text: string }[]; readonly critical: boolean; readonly brutal: boolean; readonly massiveSurvived: boolean | null; readonly dead: boolean; readonly applied: boolean; readonly pending?: boolean }
export function renderDamageCard(d: DamageCardData, t: T): string {
  const notes = [d.critical ? t("DNDCONCEPT.Combat.Critical") : "", d.brutal ? t("DNDCONCEPT.Combat.Brutal") : "",
    d.massiveSurvived === null ? "" : t(d.massiveSurvived ? "DNDCONCEPT.Combat.MassiveSurvived" : "DNDCONCEPT.Combat.MassiveFailed"), d.dead ? t("DNDCONCEPT.Combat.Dead") : "",
    d.pending === true ? t("DNDCONCEPT.Combat.PendingApply") : d.applied ? "" : t("DNDCONCEPT.Combat.Blocked")].filter(Boolean);
  return `<div class="dnd-concept concept-strike-card" data-strike="${esc(d.strikeId)}">${head(d.attackerImg, d.attackerName, d.weaponName)}
<p class="concept-strike-action">${esc(t("DNDCONCEPT.Combat.DamageTitle", { weapon: d.weaponName }))}</p>
<p>${esc(t("DNDCONCEPT.Combat.Target"))}: <strong>${esc(d.targetName)}</strong></p>
${d.parts?.length ? `<ul class="concept-dmg-parts">${d.parts.map(p => `<li><span>${esc(p.label)}</span><b>${esc(p.text)}</b></li>`).join("")}</ul>` : ""}${d.caused !== undefined && d.caused !== d.total ? `<p class="concept-note"><small>${esc(t("DNDCONCEPT.Combat.Parts.Caused", { caused: d.caused, final: d.total }))}</small></p>` : ""}<div class="concept-total concept-total-damage">${esc(d.total)}</div>${notes.length ? `<p><small>${esc(notes.join(" · "))}</small></p>` : ""}
<p class="concept-gm-slot" data-gm-hp></p>${d.pending === true ? `<footer class="concept-strike-buttons"><button type="button" data-combat-action="apply" data-strike="${esc(d.strikeId)}">${esc(t("DNDCONCEPT.Combat.Apply"))}</button></footer>` : ""}</div>`;
}
export interface ConfirmCardData { readonly strikeId: string; readonly attackerName: string; readonly attackerImg: string; readonly targetName: string; readonly natural: number; readonly total: number; readonly confirmed: boolean; /** botão da tabela de crítico */ readonly critButton?: boolean; /** linha do Trauma imposto */ readonly trauma?: string }
export function renderConfirmCard(d: ConfirmCardData, t: T): string {
  return `<div class="dnd-concept concept-strike-card" data-strike="${esc(d.strikeId)}">${head(d.attackerImg, d.attackerName, t("DNDCONCEPT.Combat.ConfirmTitle"))}
<p>${esc(t("DNDCONCEPT.Combat.Target"))}: <strong>${esc(d.targetName)}</strong></p>
<p><span class="concept-result concept-result-${d.confirmed ? "crit" : "miss"}">${esc(t(d.confirmed ? "DNDCONCEPT.Combat.CritConfirmed" : "DNDCONCEPT.Combat.CritNotConfirmed"))}</span></p>
<div class="concept-formula" data-d20="${esc(d.natural)}" data-natural="${esc(d.natural)}">${esc(`1d20 ${signed(d.total - d.natural)}`)}</div><div class="concept-total">${esc(d.total)}</div>${d.trauma ? `<p><small>${esc(d.trauma)}</small></p>` : ""}${d.critButton === true ? `<footer class="concept-strike-buttons"><button type="button" data-combat-action="crit-table" data-strike="${esc(d.strikeId)}">${esc(t("DNDCONCEPT.Crit.RollCrit"))}</button></footer>` : ""}</div>`;
}
