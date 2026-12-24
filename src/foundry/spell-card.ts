/** F6 — Cartão de chat da conjuração. Puro (sem globais). Público: nunca mostra CA, PV nem RM do alvo (o Mestre vê os detalhes pelo próprio estado). */
import { esc, type T } from "./combat-card.js";

export interface SpellRowView {
  readonly index: number; readonly name: string;
  readonly attack: { readonly natural: number; readonly total: number; readonly hit: boolean; readonly crit: boolean; readonly fumble: boolean } | null;
  readonly save: { readonly natural: number; readonly total: number; readonly success: boolean; readonly outcome: string } | null;
  readonly sr: { readonly natural: number; readonly total: number; readonly passed: boolean } | null;
  readonly damage: { readonly final: number; readonly applied: boolean; readonly pending: boolean; readonly review: boolean; readonly dead: boolean } | null;
  readonly negated: boolean;
  readonly buttons: readonly ("attack" | "save" | "save2" | "sr" | "damage" | "effect")[];
  readonly save2: { readonly natural: number; readonly total: number; readonly success: boolean; readonly condition: string } | null;
  readonly fx: { readonly applied: boolean; readonly pending: boolean } | null;
}
export interface SpellCardView {
  readonly castId: string; readonly casterName: string; readonly casterImg: string; readonly spellName: string; readonly circle: number; readonly casterLevel: number;
  readonly area?: { readonly label: string } | null;
  readonly pair?: { readonly label: string } | null;
  readonly summon?: { readonly label: string } | null; readonly dispel?: { readonly label: string } | null;
  readonly addTargets?: { readonly label: string } | null; readonly chips?: readonly string[]; readonly saveAll?: { readonly label: string } | null; readonly damageAll?: { readonly label: string } | null;
  readonly dc: number | null; readonly lines: readonly string[]; readonly rows: readonly SpellRowView[]; readonly notes: readonly string[];
}
export function renderSpellCard(d: SpellCardView, t: T): string {
  const btn = (action: string, label: string, row = 0): string => `<button type="button" data-spell-action="${action}" data-cast="${esc(d.castId)}" data-row="${row}">${esc(label)}</button>`;
  // Cabeçalho clicável: abre/fecha a descrição da magia (preenchida na tela, sem gravar nada na mensagem).
  const hero = `<header class="concept-spell-hero" data-spell-toggle="desc"><img class="concept-spell-art" src="${esc(d.casterImg)}" alt=""><div class="concept-spell-title"><strong>${esc(d.spellName)}</strong><small>${esc(d.casterName)} · ${esc(t("DNDCONCEPT.Spell.CircleN", { n: d.circle }))} · ${esc(t("DNDCONCEPT.Spell.CasterLevelN", { n: d.casterLevel }))}</small></div><i class="fa-solid fa-chevron-down concept-chevron" aria-hidden="true"></i></header><div class="concept-spell-desc"></div>`;
  const info = d.lines.length ? `<ul class="concept-spell-lines">${d.lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>` : "";
  const chips = d.chips?.length ? `<p class="concept-chips">${d.chips.map(c => `<span>${esc(c)}</span>`).join("")}</p>` : "";
  const dc = d.dc !== null ? `<p class="concept-spell-dc"><strong>${esc(t("DNDCONCEPT.Spell.Dc", { dc: d.dc }))}</strong></p>` : "";
  const notes = d.notes.map(n => `<p class="concept-note">${esc(n)}</p>`).join("");
  const bar = [
    d.addTargets ? btn("addTargets", d.addTargets.label) : "", d.pair ? btn("pairAccept", d.pair.label) : "", d.saveAll ? btn("saveAll", d.saveAll.label) : "", d.damageAll ? btn("damageAll", d.damageAll.label) : "",
    d.summon ? btn("summon", t("DNDCONCEPT.Spell.Btn.summon", { name: d.summon.label })) : "", d.dispel ? btn("dispel", d.dispel.label) : "", d.area ? btn("area", t("DNDCONCEPT.Spell.Btn.area", { shape: d.area.label })) : ""
  ].join("");
  const rows = d.rows.map(r => {
    const parts: string[] = [];
    if (r.attack) parts.push(esc(t(r.attack.fumble ? "DNDCONCEPT.Spell.AttackFumble" : r.attack.crit ? "DNDCONCEPT.Spell.AttackCrit" : r.attack.hit ? "DNDCONCEPT.Spell.AttackHit" : "DNDCONCEPT.Spell.AttackMiss", { natural: r.attack.natural, total: r.attack.total })));
    if (r.save) parts.push(esc(t("DNDCONCEPT.Spell.SaveResult", { natural: r.save.natural, total: r.save.total, result: t("DNDCONCEPT.Spell.Outcome." + r.save.outcome) })));
    if (r.save2 && r.save2.natural === 0 && r.save2.total === 0) parts.push(esc(t("DNDCONCEPT.Spell.Save2Auto", { cond: r.save2.condition })));
    else if (r.save2) parts.push(esc(t(r.save2.success ? "DNDCONCEPT.Spell.Save2Ok" : "DNDCONCEPT.Spell.Save2Result", { natural: r.save2.natural, total: r.save2.total, result: t("DNDCONCEPT.Spell.Failure"), cond: r.save2.condition })));
    if (r.sr) parts.push(esc(t(r.sr.passed ? "DNDCONCEPT.Spell.SrPassed" : "DNDCONCEPT.Spell.SrBlocked", { natural: r.sr.natural, total: r.sr.total })));
    if (r.damage) parts.push(`<strong>${esc(r.damage.review ? t("DNDCONCEPT.Spell.DamageReview") : r.damage.applied ? t("DNDCONCEPT.Spell.DamageApplied", { n: r.damage.final }) : r.damage.pending ? t("DNDCONCEPT.Spell.DamagePending", { n: r.damage.final }) : t("DNDCONCEPT.Spell.DamageShown", { n: r.damage.final }))}${r.damage.dead ? " · " + esc(t("DNDCONCEPT.Combat.Life.dead")) : ""}</strong>`);
    if (r.fx) parts.push(esc(t(r.fx.applied ? "DNDCONCEPT.Spell.FxAppliedShort" : "DNDCONCEPT.Spell.FxPending")));
    if (r.negated) parts.push(esc(t("DNDCONCEPT.Spell.NoDamage")));
    // selo de resultado ao lado do nome: sucesso/falha (ou acerto/erro) e só o total
    let badge = "", state = "pending";
    const last = r.save ?? (r.attack ? { total: r.attack.total, success: r.attack.hit } : null);
    if (r.sr && !r.sr.passed) { state = "fail"; badge = `${esc(t("DNDCONCEPT.Spell.BadgeBlocked"))} <b>${esc(r.sr.total)}</b>`; }
    else if (r.save) { state = r.save.success ? "ok" : "fail"; badge = `${esc(t(r.save.success ? "DNDCONCEPT.Spell.BadgeSuccess" : "DNDCONCEPT.Spell.BadgeFailure"))} <b>${esc(r.save.total)}</b>`; }
    else if (r.attack) { state = r.attack.hit ? "ok" : "fail"; badge = `${esc(t(r.attack.hit ? "DNDCONCEPT.Spell.BadgeHit" : "DNDCONCEPT.Spell.BadgeMiss"))} <b>${esc(r.attack.total)}</b>`; }
    else badge = esc(t("DNDCONCEPT.Spell.BadgeWaiting"));
    void last;
    const dmg = r.damage ? `<span class="concept-row-dmg" title="${esc(t("DNDCONCEPT.Spell.DamageTitle"))}">${esc(r.damage.final)}</span>` : "";
    const hasDetail = parts.length > 0;
    const buttons = r.buttons.map(b => btn(b, t("DNDCONCEPT.Spell.Btn." + b), r.index)).join("");
    return `<li class="concept-spell-row" data-state="${state}"><button type="button" class="concept-row-head" ${hasDetail ? 'data-spell-toggle="row"' : "disabled"}><span class="concept-row-name">${esc(r.name)}</span><span class="concept-badge concept-badge-${state}">${badge}</span>${dmg}</button>${hasDetail ? `<div class="concept-row-detail">${parts.map(p => `<p>${p}</p>`).join("")}</div>` : ""}${buttons ? `<span class="concept-strike-actions">${buttons}</span>` : ""}<small class="concept-gm-only" data-gm-spell-row="${r.index}"></small></li>`;
  }).join("");
  return `<div class="concept-strike concept-spell" data-spell="${esc(d.castId)}">${hero}${chips}${info}${dc}${notes}${bar ? `<div class="concept-spell-bar">${bar}</div>` : ""}<ul class="concept-spell-rows">${rows}</ul></div>`;
}
