/**
 * Tabelas de crítico e de erro crítico no Foundry (Livro do Jogador pp.364–368; pedido de Lucas, 22/12/2026).
 *  • Crítico confirmado → Trauma sobe um nível sozinho (I → II → III, somando) e o cartão da confirmação ganha o botão «Rolar tabela de crítico».
 *  • O botão pergunta o tipo de dano quando há mais de um, rola o dado da tabela, põe o dano extra no próximo dano do golpe e grava o efeito NA FICHA do alvo (spellFx).
 *  • Erro crítico (1 natural no ataque) → botão «Rolar erro crítico» no cartão do ataque; o efeito vai para a ficha de quem atacou. «Nascido com a Sorte» é imune.
 *  • Quem não é dono da ficha não escreve nela (ADR-041, sem sockets): sai um cartão «aguardando o Mestre» com botão Aplicar.
 *  • Recuperação sempre manual. Perícias e testes de resistência não passam por aqui.
 */
import { critCandidates, extraDamageFx, fumbleTableFor, nextTrauma, normKey, resolveRow, type ResolvedEffect } from "../engine/combat/crit-effects.js";
import { addFx, normalizeFx } from "../engine/spells/spell-fx.js";
import type { CritTable } from "../data/crit-tables.js";
import type { TokenPointer } from "../engine/combat/intent.js";
import { activeConditionNames, setCondition } from "./conditions.js";
import { esc } from "./combat-card.js";
import { canWrite, g, NS, notify, speakerOf, strikeFlagOf, t, tokenOf, context, saveAttack, type MessageLike, type RuntimeActor, type StrikeData } from "./combat-runtime.js";

type Doc = Parameters<typeof setCondition>[0];
const world = (): number => (game as unknown as { time: { worldTime: number } }).time.worldTime;
const K = (k: string, d?: Record<string, string | number>): string => t("DNDCONCEPT.Crit." + k, d);

export interface CritPayload {
  readonly kind: "crit" | "fumble" | "trauma"; readonly target: TokenPointer; readonly targetName: string; readonly source: string;
  readonly effects: readonly { readonly name: string; readonly lines: string; readonly note: string; readonly seconds: number | null; readonly conds: readonly string[]; readonly sheetEffect: boolean }[];
  readonly trauma: boolean;
}
const payloadOf = (kind: CritPayload["kind"], target: TokenPointer, targetName: string, source: string, effects: readonly ResolvedEffect[], trauma: boolean): CritPayload =>
  ({ kind, target, targetName, source, trauma, effects: effects.map(e => ({ name: e.name, lines: e.lines, note: e.note, seconds: e.seconds, conds: e.conds, sheetEffect: e.sheetEffect })) });

/** Grava os efeitos na ficha (lista de efeitos + condições + Trauma). Devolve o que foi feito, em texto. */
export async function applyPayload(actor: RuntimeActor, p: CritPayload): Promise<string[]> {
  const doc = actor as unknown as Doc & { getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown> }, done: string[] = [];
  for (const e of p.effects) {
    if (e.sheetEffect) {
      const list = normalizeFx(doc.getFlag(NS, "spellFx"));
      await doc.setFlag(NS, "spellFx", addFx(list, { id: foundry.utils.randomID(), spell: e.name, lines: e.lines, endsAt: e.seconds ? world() + e.seconds : null, casterName: p.source, note: e.note.slice(0, 600) }));
      done.push(e.name);
    }
    for (const c of e.conds) { await setCondition(doc, c, true, e.name, e.seconds); done.push(c); }
  }
  if (p.trauma) {
    const nt = nextTrauma(activeConditionNames(doc as never));
    if (nt.already) done.push(K("TraumaAlready")); else { await setCondition(doc, nt.name, true, p.source); done.push(nt.name); }
  }
  return done;
}

/** Entrega o efeito: aplica direto se este usuário é dono da ficha; senão deixa um cartão para o Mestre aplicar. Devolve a linha de status para o cartão. */
export async function deliver(p: CritPayload, strikeId: string): Promise<{ applied: boolean; line: string }> {
  let actor: RuntimeActor | null = null; try { actor = tokenOf(p.target).actor; } catch { actor = null; }
  if (!actor) return { applied: false, line: K("TargetMissing") };
  if (canWrite(actor)) { const done = await applyPayload(actor, p); return { applied: true, line: K("Applied", { target: p.targetName, list: done.join(", ") || "—" }) }; }
  await g().CONFIG.ChatMessage.documentClass.create({ content: pendingCard(p, null), speaker: speakerOf(actor), flags: { [NS]: { strike: { id: strikeId + ".fx", kind: "critfx", status: "pending", payload: p } } } });
  return { applied: false, line: K("Pending", { target: p.targetName }) };
}
const pendingCard = (p: CritPayload, applied: string[] | null): string => `<div class="dnd-concept concept-strike-card"><p class="concept-strike-action">${esc(K(p.kind === "trauma" ? "TraumaTitle" : "PendingTitle", { target: p.targetName }))}</p>`
  + `<ul>${[...p.effects.map(e => e.name), ...(p.trauma ? [K("TraumaLine")] : [])].map(x => `<li>${esc(x)}</li>`).join("")}</ul>`
  + (applied ? `<p><small>${esc(K("Applied", { target: p.targetName, list: applied.join(", ") || "—" }))}</small></p>` : `<footer class="concept-strike-buttons"><button type="button" data-combat-action="apply-critfx">${esc(K("Apply"))}</button></footer>`) + `</div>`;
/** Mestre aplica o que o jogador não pôde gravar. */
export async function applyPending(message: MessageLike): Promise<void> {
  const f = strikeFlagOf(message) as unknown as { status?: string; payload?: CritPayload } | undefined;
  if (!g().game.user.isGM) return notify("warn", t("DNDCONCEPT.Combat.GmOnly"));
  if (!f || f.status !== "pending" || !f.payload) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const actor = tokenOf(f.payload.target).actor, done = await applyPayload(actor, f.payload);
  await message.update!({ content: pendingCard(f.payload, done), [`flags.${NS}.strike.status`]: "applied" });
}

/** Rolagem de um dado da tabela (aparece no chat). */
async function roll(formula: string, sink: unknown[]): Promise<number> {
  const r = await new foundry.dice.Roll(formula, {}).evaluate({}); sink.push(r); return r.total ?? 0;
}
const typeLabel = (tb: CritTable): string => tb.label;
async function chooseTable(cands: readonly CritTable[]): Promise<CritTable | null> {
  if (cands.length <= 1) return cands[0] ?? null;
  const id = await foundry.applications.api.DialogV2.wait({ window: { title: K("ChooseTitle") }, content: `<p>${esc(K("ChooseBody"))}</p>`, modal: true, rejectClose: false,
    buttons: cands.map((c, i) => ({ action: c.id, label: typeLabel(c), default: i === 0 })) }) as string | null;
  return cands.find(c => c.id === id) ?? null;
}
const resultCard = (p: { title: string; effect: ResolvedEffect; status: string; extra: string | null; who: string; die: number }): string => `<div class="dnd-concept concept-strike-card concept-crit-card">`
  + `<p class="concept-strike-action">${esc(p.title)}</p><p><strong>${esc(p.who)}</strong></p>`
  + `<p><span class="concept-result concept-result-${p.effect.kind === "critical" ? "crit" : "fumble"}">${esc(K("Result", { n: p.effect.roll, die: p.die }))}</span> ${esc(p.effect.text)}</p>`
  + `<p><small>${esc(K("Duration"))}: ${esc(p.effect.recovery.text)}</small></p>${p.extra ? `<p><small>${esc(p.extra)}</small></p>` : ""}<p><small>${esc(p.status)}</small></p></div>`;

interface SpellCrit { readonly target: TokenPointer; readonly targetName: string; readonly types: readonly string[]; readonly spellName: string; readonly casterActorId: string }
const confirmFlag = (m: MessageLike) => strikeFlagOf(m) as unknown as { id: string; kind: string; critDone?: boolean; spell?: SpellCrit } | undefined;
/** Ataque de magia com crítico confirmado: Trauma na hora e cartão com o botão da tabela (tipo de dano = o da magia). */
export async function offerSpellCrit(p: SpellCrit & { castId: string }): Promise<void> {
  const trauma = await imposeTrauma({ id: p.castId, target: p.target, targetName: p.targetName } as StrikeData).catch(e => { console.error("dnd-concept trauma da magia", e); return ""; });
  const content = `<div class="dnd-concept concept-strike-card"><p class="concept-strike-action">${esc(p.spellName)}: ${esc(K("SpellCrit", { target: p.targetName }))}</p>${trauma ? `<p><small>${esc(trauma)}</small></p>` : ""}<footer class="concept-strike-buttons"><button type="button" data-combat-action="crit-table">${esc(t("DNDCONCEPT.Crit.RollCrit"))}</button></footer></div>`;
  await g().CONFIG.ChatMessage.documentClass.create({ content, flags: { [NS]: { strike: { id: p.castId + "." + p.target.tokenId, kind: "confirm", spell: { target: p.target, targetName: p.targetName, types: p.types, spellName: p.spellName, casterActorId: p.casterActorId } } } } });
}
async function rollSpellCrit(msg: MessageLike, sc: SpellCrit): Promise<void> {
  const table = await chooseTable(critCandidates([...sc.types])); if (!table) return notify("warn", K("NoTable"));
  await msg.update!({ [`flags.${NS}.strike.critDone`]: true });
  const sink: unknown[] = [], n = await roll(`1d${table.die}`, sink), eff = await resolveRow(table, n, f => roll(f, sink));
  const out = await deliver(payloadOf("crit", sc.target, sc.targetName, eff.name, [eff], false), (confirmFlag(msg)?.id ?? "spell") + ".t");
  const extra = eff.extraDice || eff.maximize ? K("ExtraLate", { dice: eff.extraDice ? "+" + eff.extraDice : K("Max") }) : null;
  await g().CONFIG.ChatMessage.documentClass.create({ content: resultCard({ title: K("CritTitle", { type: table.label }), effect: eff, status: out.line, extra, who: sc.targetName, die: table.die }), rolls: sink });
}
/** Botão «Rolar tabela de crítico» (no cartão da confirmação). */
export async function rollCriticalTable(confirmMsg: MessageLike): Promise<void> {
  const cf = confirmFlag(confirmMsg); if (!cf || cf.kind !== "confirm") return;
  if (cf.critDone) return notify("warn", K("Already"));
  if (cf.spell) return rollSpellCrit(confirmMsg, cf.spell);
  const attackMsg = g().game.messages.contents.find(m => { const x = strikeFlagOf(m); return x?.kind === "attack" && x.id === cf.id; }), af = attackMsg && strikeFlagOf(attackMsg);
  if (!attackMsg || !af?.data) return notify("warn", t("DNDCONCEPT.Combat.StrikeBusy"));
  const s = structuredClone(af.data); if (!s.confirmation?.confirmed || s.noTarget || !s.target) return notify("warn", K("NotConfirmed"));
  const c = await context(s); if (!c.tt) return;
  const table = await chooseTable(critCandidates((c.attacker.components as { type: string }[]).map(x => x.type))); if (!table) return;
  await confirmMsg.update!({ [`flags.${NS}.strike.critDone`]: true });   // trava duplo clique antes de rolar
  const sink: unknown[] = [], n = await roll(`1d${table.die}`, sink), eff = await resolveRow(table, n, f => roll(f, sink));
  const damaged = s.state !== "attacked";
  if (!damaged) { const fx = extraDamageFx(eff, table.id); if (fx.length) { s.fx = [s.fx, ...fx].filter(Boolean).join(" ; "); await saveAttack(attackMsg, s); } }
  const out = await deliver(payloadOf("crit", s.target, s.targetName, eff.name, [eff], false), s.id);
  const extra = eff.extraDice || eff.maximize ? K(damaged ? "ExtraLate" : "Extra", { dice: eff.extraDice ? "+" + eff.extraDice : K("Max") }) : null;
  await g().CONFIG.ChatMessage.documentClass.create({ content: resultCard({ title: K("CritTitle", { type: table.label }), effect: eff, status: out.line, extra, who: s.targetName, die: table.die }), rolls: sink, speaker: speakerOf(c.at.actor) });
}
/** Trauma automático do crítico confirmado: um nível por crítico (I → II → III). */
export async function imposeTrauma(s: StrikeData): Promise<string> {
  if (!s.target) return "";
  const out = await deliver(payloadOf("trauma", s.target, s.targetName, K("TraumaFrom"), [], true), s.id);
  return out.line;
}
const FORTUNE = "nascido com a sorte";
/** Botão «Rolar erro crítico» (no cartão do ataque com 1 natural). O efeito recai sobre quem atacou. */
export async function rollFumbleTable(attackMsg: MessageLike, s: StrikeData): Promise<void> {
  if (s.fumbleDone) return notify("warn", K("Already"));
  const at = tokenOf(s.attacker), weapon = at.actor.items.get(s.weaponId); if (!weapon) return;
  if ((at.actor as unknown as { items: { contents: { name: string }[] } }).items.contents.some(i => normKey(i.name) === FORTUNE)) {
    s.fumbleDone = true; await saveAttack(attackMsg, s);
    return void await g().CONFIG.ChatMessage.documentClass.create({ content: `<p>${esc(K("FortuneImmune", { name: s.attackerName }))}</p>`, speaker: speakerOf(at.actor) });
  }
  const table = fumbleTableFor(s.weaponName, [String((weapon.system as unknown as { weapon: { damageType: string } }).weapon.damageType ?? "")]);
  if (!table) { notify("warn", K("NoFumbleTable", { weapon: s.weaponName })); return; }
  s.fumbleDone = true; await saveAttack(attackMsg, s);
  const sink: unknown[] = [], n = await roll(`1d${table.die}`, sink), eff = await resolveRow(table, n, f => roll(f, sink));
  const out = await deliver(payloadOf("fumble", s.attacker, s.attackerName, eff.name, [eff], false), s.id + ".f");
  await g().CONFIG.ChatMessage.documentClass.create({ content: resultCard({ title: K("FumbleTitle", { group: table.label }), effect: eff, status: out.line, extra: null, who: s.attackerName, die: table.die }), rolls: sink, speaker: speakerOf(at.actor) });
}
