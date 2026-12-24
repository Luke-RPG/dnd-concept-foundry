/**
 * Venenos e doenças em jogo (pedido de Lucas, 21/12/2026; Livro do Jogador pp.377–378). Os dados vêm dos itens de referência «perigo» do mundo
 * (tipo, forma de contato, CD de Fortitude, duração, efeito, sequela). O estado de quem está infectado fica na ficha (`flags.dnd-concept.hazards`).
 * Quem roda os testes de hora em hora é o Mestre ativo, quando o relógio do mundo avança (também em pulos grandes: os testes atrasados rodam todos, num único aviso).
 * Dano de atributo vira um efeito com linhas «atributo:for -N» na lista de efeitos da ficha (acaba quando a sequela passa; permanente = só o Mestre remove ou Restauração).
 */
import { MEDICINE_BONUS, WEAPON_POISON_HOURS, ARROWS_PER_USE, HOUR, abilityHits, abilityLines, afterTest, canUseMedicine, countMedicine, medicine, newInstance, sequelaHours, specOf, type HazardInstance, type HazardSpec } from "../engine/hazards/hazards.js";
import { addFx, normalizeFx, removeFx } from "../engine/spells/spell-fx.js";
import { rollSaveOf, rollSkillOf } from "./spell-runtime.js";

const NS = "dnd-concept";
type HItem = { id: string; name: string; system: { refData?: Record<string, any> }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown> };
type HActor = { id: string; name: string; hasPlayerOwner?: boolean; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; items: { get(id: string): HItem | undefined } };
const now = (): number => (game as unknown as { time: { worldTime: number } }).time.worldTime;
const k = (key: string, data?: Record<string, unknown>): string => data ? game.i18n.format("DNDCONCEPT.Hazards." + key, data as never) : game.i18n.localize("DNDCONCEPT.Hazards." + key);
const esc = (s: string): string => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const gmIds = (): string[] => (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents.filter(u => u.isGM).map(u => u.id);
const post = (actor: HActor | null, html: string): Promise<unknown> => (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: html, ...(actor && !actor.hasPlayerOwner ? { whisper: gmIds() } : {}) });
const isActiveGM = (): boolean => game.users.activeGM?.id === game.user.id;

/** Perigos (veneno/doença) cadastrados como itens do mundo. */
export function worldHazards(): { id: string; name: string; spec: HazardSpec }[] {
  return ((game.items as unknown as { contents: HItem[] }).contents).flatMap(i => { const r = i.system.refData; if (r?.kind !== "hazard") return []; const spec = specOf(i.name, r); return spec ? [{ id: i.id, name: i.name, spec }] : []; });
}
export const instancesOf = (a: HActor): HazardInstance[] => { const raw = a.getFlag(NS, "hazards"); return Array.isArray(raw) ? raw as HazardInstance[] : []; };
const saveInstances = (a: HActor, list: HazardInstance[]): Promise<unknown> => list.length ? a.setFlag(NS, "hazards", list) : a.unsetFlag(NS, "hazards");
const dmgRoll = async (dice: string): Promise<number> => { const r = new foundry.dice.Roll(dice, {}); await r.evaluate(); return r.total ?? 0; };

/** Aplica o dano de atributo acumulado como efeito da ficha. */
async function writeEffect(a: HActor, inst: HazardInstance, totals: Record<string, number>): Promise<void> {
  const lines = abilityLines(totals); if (!lines) return;
  const seq = sequelaHours(inst.spec.sequela), list = normalizeFx(a.getFlag(NS, "spellFx"));
  await a.setFlag(NS, "spellFx", addFx(list, { id: "hazard-" + inst.id, spell: inst.name, lines, endsAt: seq === null ? null : now() + seq * HOUR, casterName: inst.spec.type === "poison" ? k("Poison") : k("Disease") }));
}
/** Roda o teste atual de uma infecção. Devolve a linha para o chat. */
async function runStage(a: HActor, inst: HazardInstance): Promise<{ line: string; next: HazardInstance | null }> {
  const dc = inst.spec.baseDc + 2 * inst.stage, r = await rollSaveOf(a, "fortitude", dc, inst.aided ? MEDICINE_BONUS : 0);
  const gained: Record<string, number> = {};
  if (!r.success) for (const h of abilityHits(inst.spec.effect)) gained[h.ability] = (gained[h.ability] ?? 0) + (h.dice ? await dmgRoll(h.dice) : h.flat);
  const res = afterTest(inst, r.success, gained, inst.nextAt), totals = { ...inst.totals }; for (const [x, n] of Object.entries(gained)) totals[x] = (totals[x] ?? 0) + n;
  if (Object.values(totals).some(n => n > 0)) await writeEffect(a, inst, totals);
  const gainedText = Object.entries(gained).map(([x, n]) => `-${n} ${x.toUpperCase()}`).join(", ");
  const hasStructured = abilityHits(inst.spec.effect).length > 0;
  const line = k(r.success ? "StageOk" : "StageFail", { name: a.name, hazard: inst.name, n: inst.stage + 1, total: r.total, natural: r.natural, dc, gained: gainedText || (hasStructured ? "—" : inst.spec.effect) }) + (res.ended ? " " + k(r.success ? "Free" : "Over") : "");
  return { line, next: res.next };
}
/** Expõe um alvo a um perigo (primeiro teste na hora). Não infecta duas vezes ao mesmo tempo com o mesmo mal. */
export async function exposeActor(a: HActor, spec: HazardSpec): Promise<void> {
  const list = instancesOf(a);
  const ever = (a.getFlag(NS, "hazardsEver") as string[] | null | undefined) ?? [];
  if (list.some(i => i.name === spec.name) || ever.includes(spec.name)) return void ui.notifications.warn(k("Already", { name: a.name, hazard: spec.name }));   // R95 p.377: não se fica infectado pela mesma doença ou veneno mais de uma vez
  await a.setFlag(NS, "hazardsEver", [...ever, spec.name]);
  const inst = newInstance(foundry.utils.randomID(), spec, now()), { line, next } = await runStage(a, inst);
  if (next) await saveInstances(a, [...list, next]);
  await post(a, `<p><strong>${esc(k("Exposed", { name: a.name, hazard: spec.name, delivery: k("Delivery_" + (spec.delivery || "none")) }))}</strong></p><p>${esc(line)}</p>${abilityHits(spec.effect).length ? "" : `<p><small>${esc(k("ManualEffect", { effect: spec.effect }))}</small></p>`}`);
}
/** Testes de hora em hora (relógio). Todos os atrasados rodam, num único aviso por criatura. */
async function tick(worldTime: number): Promise<void> {
  const actors = new Set<HActor>((game.actors.contents as unknown as HActor[]));
  for (const sc of (game as unknown as { scenes: { contents: { tokens: { contents: { actorLink: boolean; actor?: HActor | null }[] } }[] } }).scenes.contents) for (const t of sc.tokens.contents) if (!t.actorLink && t.actor) actors.add(t.actor);
  for (const a of actors) {
    let list = instancesOf(a); if (!list.some(i => i.nextAt <= worldTime)) continue;
    const lines: string[] = []; let guard = 0;
    for (;;) {
      const due = list.filter(i => i.nextAt <= worldTime).sort((x, y) => x.nextAt - y.nextAt)[0]; if (!due || guard++ > 1000) break;
      const { line, next } = await runStage(a, due); lines.push(line); list = list.filter(i => i.id !== due.id); if (next) list.push(next);
    }
    await saveInstances(a, list);
    if (lines.length) await post(a, `<p><strong>${esc(k("Hourly"))}</strong></p><ul>${lines.map(l => `<li>${esc(l)}</li>`).join("")}</ul>`);
  }
}
/** Medicina antes do teste: o próprio infectado (-4) ou outro (helper). 2 vezes ao dia por infectado; só uma ajuda por teste. */
export async function medicineAid(a: HActor, instId: string, helper: HActor | null): Promise<void> {
  const list = instancesOf(a), inst = list.find(i => i.id === instId); if (!inst) return;
  if (inst.aided) return void ui.notifications.warn(k("AlreadyAided"));
  const used = a.getFlag(NS, "medicineUsed") as { day: number; n: number } | null ?? null;
  if (!canUseMedicine(used, now())) return void ui.notifications.warn(k("NoMedicine", { name: a.name }));
  const who = helper ?? a, m = medicine(inst, helper === null || helper.id === a.id), r = await rollSkillOf(who, "medicina", m.dc, m.mod);
  await a.setFlag(NS, "medicineUsed", countMedicine(used, now()));
  if (r.success) await saveInstances(a, list.map(i => i.id === instId ? { ...i, aided: true } : i));
  await post(a, `<p>${esc(k(r.success ? "MedOk" : "MedFail", { helper: who.name, name: a.name, hazard: inst.name, total: r.total, natural: r.natural, dc: m.dc, bonus: MEDICINE_BONUS }))}</p>`);
}
export async function curehazard(a: HActor, instId: string): Promise<void> {
  await saveInstances(a, instancesOf(a).filter(i => i.id !== instId));
  await a.setFlag(NS, "spellFx", removeFx(normalizeFx(a.getFlag(NS, "spellFx")), "hazard-" + instId));
}

// ───── Veneno em arma (p.377): ação padrão que provoca; some ao acertar, em 12 h, ou (flechas) depois de até 7 usos ─────
export async function poisonWeapon(actor: HActor, weaponId: string, spec: HazardSpec, arrows: boolean): Promise<void> {
  const w = actor.items.get(weaponId); if (!w) return;
  await w.setFlag(NS, "weaponPoison", { hazard: spec.name, expiresAt: now() + WEAPON_POISON_HOURS * HOUR, uses: arrows ? ARROWS_PER_USE : 1 });
  await post(actor, `<p>${esc(k("Applied", { name: actor.name, weapon: w.name, hazard: spec.name, hours: WEAPON_POISON_HOURS }))}</p>`);
  const { announceProvocation } = await import("./opportunity.js"); await announceProvocation(actor as never, "veneno-arma");
}
/** Chamado quando um ataque acerta e o dano é aplicado: se a arma estava envenenada (e não venceu), expõe o alvo e gasta o veneno. */
export async function poisonOnHit(attacker: HActor, weaponId: string, target: HActor): Promise<void> {
  const w = attacker.items.get(weaponId), p = w?.getFlag(NS, "weaponPoison") as { hazard: string; expiresAt: number; uses: number } | undefined; if (!w || !p) return;
  if (now() > p.expiresAt) { await w.unsetFlag(NS, "weaponPoison"); return; }
  const spec = worldHazards().find(h => h.name === p.hazard)?.spec; if (!spec) return;
  if (p.uses > 1) await w.setFlag(NS, "weaponPoison", { ...p, uses: p.uses - 1 }); else await w.unsetFlag(NS, "weaponPoison");
  await exposeActor(target, spec);
}
export function activateHazards(): void {
  Hooks.on("updateWorldTime", ((worldTime: number, dt: number) => { if (dt > 0 && isActiveGM()) void tick(worldTime).catch(e => console.error("dnd-concept venenos", e)); }) as never);
}

type Dlg = { prompt(o: object): Promise<Record<string, string> | null> };
const optionsHtml = (list: { name: string }[]): string => list.map((h, i) => `<option value="${i}">${esc(h.name)}</option>`).join("");
/** Botão «Envenenar» da arma: escolhe um veneno do inventário da ficha (o Mestre também vê os do mundo). */
export async function poisonWeaponDialog(actor: HActor, weaponId: string): Promise<void> {
  const own = ((actor as unknown as { items: { contents: HItem[] } }).items.contents).flatMap(i => { const r = i.system.refData; if (r?.kind !== "hazard") return []; const s = specOf(i.name, r); return s && s.type === "poison" ? [s] : []; });
  const specs = [...own, ...(game.user.isGM ? worldHazards().map(h => h.spec).filter(s => s.type === "poison" && !own.some(o => o.name === s.name)) : [])];
  if (!specs.length) return void ui.notifications.warn(k("NoPoisons"));
  const out = await (foundry.applications.api.DialogV2 as unknown as Dlg).prompt({ window: { title: k("PoisonWeapon") }, content: `<div class="form-group"><label>${esc(k("Which"))}</label><select name="i">${optionsHtml(specs)}</select></div><div class="form-group"><label>${esc(k("Arrows"))}</label><input type="checkbox" name="arrows"></div><p class="hint">${esc(k("PoisonRules"))}</p>`, ok: { label: k("PoisonWeapon"), callback: (_e: unknown, btn: { form: HTMLFormElement }) => ({ i: (btn.form.elements.namedItem("i") as HTMLSelectElement).value, arrows: String((btn.form.elements.namedItem("arrows") as HTMLInputElement).checked) }) }, rejectClose: false });
  if (!out) return; await poisonWeapon(actor, weaponId, specs[Number(out.i)]!, out.arrows === "true");
}
/** Quem está infectado agora (para a aba do Mestre): linhas por criatura nas fichas da cena. */
export function infectedRows(actors: readonly HActor[]): { actor: HActor; inst: HazardInstance }[] { return actors.flatMap(a => instancesOf(a).map(inst => ({ actor: a, inst }))); }
