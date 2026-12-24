/**
 * Necessidades do grupo ligadas ao relógio do mundo (pedido de Lucas, 21/12/2026; Livro do Jogador p.374). O estado vai numa configuração do mundo (`needs`).
 * Só o Mestre ativo avisa, em sussurro para os Mestres e com som, quando um horário é alcançado pelo relógio natural ou por pulos de até 1 hora.
 * Pulos maiores (+8 h, dias, meses) não geram dezenas de avisos: um único resumo, sem som.
 */
import { ADVENTURE_HOURS, HOUR, EMPTY_NEEDS, ate, backToTown, nextDue, onTimeAdvance, slept, startAdventure, type DueNeed, type NeedKind, type NeedsState } from "../engine/needs/needs.js";
import { activeConditionNames, setCondition } from "./conditions.js";
import { partyActors, type PartyActor } from "./party.js";
import { rollSaveOf } from "./spell-runtime.js";
import { infectedRows } from "./hazards.js";

const NS = "dnd-concept", KEY = "needs";
const COND: Record<NeedKind, string> = { eat: "Fome/Sede", sleep: "Privação do Sono", adventure: "Cansaço Corporal" };
const LEVELS = ["Exausto I", "Exausto II", "Exausto III", "Exausto IV", "Exausto V", "Exausto VI"];
const k = (key: string, data?: Record<string, unknown>): string => data ? game.i18n.format("DNDCONCEPT.Needs." + key, data as never) : game.i18n.localize("DNDCONCEPT.Needs." + key);
const esc = (s: string): string => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const wt = (): number => (game as unknown as { time: { worldTime: number } }).time.worldTime;
export const needsState = (): NeedsState => ({ ...EMPTY_NEEDS, ...(game.settings.get(NS, KEY) as Partial<NeedsState> | null ?? {}) });
const save = (s: NeedsState): Promise<unknown> => game.settings.set(NS, KEY, s);
export function registerNeeds(): void { game.settings.register(NS, KEY, { scope: "world", config: false, type: Object, default: EMPTY_NEEDS } as never); }
const isActiveGM = (): boolean => game.users.activeGM?.id === game.user.id;
const gmIds = (): string[] => (game.users as unknown as { contents: { id: string; isGM: boolean }[] }).contents.filter(u => u.isGM).map(u => u.id);
const whisperGM = (html: string, alert: boolean): Promise<unknown> => (CONFIG as unknown as { ChatMessage: { documentClass: { create(d: object): Promise<unknown> } } }).ChatMessage.documentClass.create({ content: html, whisper: gmIds(), flags: { [NS]: { needs: true, ...(alert ? { needsAlert: true } : {}) } } });

/** Nível de exaustão atual (0 a 6) e subir/descer pontos. */
const levelOf = (a: PartyActor): number => LEVELS.reduce((n, l, i) => activeConditionNames(a as never).includes(l) ? i + 1 : n, 0);
type Src = "eat" | "sleep" | "adventure";
async function addExhaustion(a: PartyActor, src: Src): Promise<number> {
  const lv = levelOf(a); if (lv >= LEVELS.length) return lv;
  await setCondition(a as never, LEVELS[lv]!, true, k("Source_" + src));
  const mine = (a.getFlag(NS, "needsExhaust") ?? {}) as Partial<Record<Src, number>>; await a.setFlag(NS, "needsExhaust", { ...mine, [src]: (mine[src] ?? 0) + 1 }); return lv + 1;
}
/** Comeram/dormiram/voltaram à cidade: devolve os pontos de exaustão que vieram dessa necessidade e tira a condição própria. */
async function relieve(src: Src): Promise<void> {
  for (const a of partyActors()) {
    const mine = (a.getFlag(NS, "needsExhaust") ?? {}) as Partial<Record<Src, number>>, n = mine[src] ?? 0;
    for (let i = 0; i < n; i++) { const lv = levelOf(a); if (lv > 0) await setCondition(a as never, LEVELS[lv - 1]!, false); }
    if (n) await a.setFlag(NS, "needsExhaust", { ...mine, [src]: 0 });
    await setCondition(a as never, COND[src], false);
  }
}
const line = (d: DueNeed): string => k("Due_" + d.kind, { n: d.index, cd: d.cd ?? 0, hours: ADVENTURE_HOURS[d.index - 1] ?? 0 });
function alertHtml(due: DueNeed[], each: boolean): string {
  const btn = (d: DueNeed): string => d.kind === "adventure" ? `<button type="button" data-needs-act="exhaust" data-src="adventure">${esc(k("ApplyExhaust"))}</button>` : `<button type="button" data-needs-act="roll" data-src="${d.kind}" data-cd="${d.cd}">${esc(k("RollGroup", { cd: d.cd ?? 0 }))}</button>`;
  return `<p><strong>${esc(k("Title"))}</strong></p><ul>${due.map(d => `<li>${esc(line(d))} ${each ? btn(d) : ""}</li>`).join("")}</ul>` + (each ? "" : `<p><small>${esc(k("Summary"))}</small></p>`);
}
async function handleAdvance(worldTime: number, dt: number): Promise<void> {
  const s0 = needsState(); if (!s0.exploring) return;
  const r = onTimeAdvance(s0, worldTime - dt, worldTime); if (r.mode === "none") return;
  await save(r.next);
  for (const src of ["eat", "sleep", "adventure"] as Src[]) if (r.due.some(d => d.kind === src)) for (const a of partyActors()) await setCondition(a as never, COND[src], true, k("Title"));
  if (r.mode === "each") await whisperGM(alertHtml(r.due, true), true);
  else await whisperGM(summaryHtml(r.due), false);
}
/** Num pulo grande: uma linha por tipo (quantos avisos ficaram para trás), sem dezenas de sussurros. */
function summaryHtml(due: DueNeed[]): string {
  const rows = (["eat", "sleep", "adventure"] as NeedKind[]).flatMap(kind => { const l = due.filter(d => d.kind === kind); return l.length ? [k("Sum_" + kind, { count: l.length, from: l[0]!.cd ?? 0, to: l[l.length - 1]!.cd ?? 0, hours: ADVENTURE_HOURS[l[l.length - 1]!.index - 1] ?? 0 })] : []; });
  return "<p><strong>" + esc(k("Title")) + "</strong></p><ul>" + rows.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul><p><small>" + esc(k("Summary")) + "</small></p>";
}

/** Rola Fortitude do grupo (CD do aviso); quem falha ganha 1 ponto de exaustão. */
async function rollGroup(src: Src, cd: number): Promise<void> {
  const rows: string[] = [];
  for (const a of partyActors()) {
    const r = await rollSaveOf(a, "fortitude", cd); let extra = "";
    if (!r.success) extra = " → " + k("Exhausted", { level: await addExhaustion(a, src) });
    rows.push(`${a.name}: ${r.total} (${r.natural}) ${r.success ? "✔" : "✘"}${extra}`);
  }
  if (!rows.length) return void ui.notifications.warn(k("NoParty"));
  await whisperGM(`<p><strong>${esc(k("RollTitle", { cd }))}</strong></p><ul>${rows.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`, false);
}
async function exhaustGroup(src: Src): Promise<void> {
  const rows: string[] = []; for (const a of partyActors()) rows.push(`${a.name}: ${k("Exhausted", { level: await addExhaustion(a, src) })}`);
  if (!rows.length) return void ui.notifications.warn(k("NoParty"));
  await whisperGM(`<p><strong>${esc(k("ExhaustTitle"))}</strong></p><ul>${rows.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`, false);
}
/** Explorando e alguém do grupo envenenado ou doente: lembrete (a cada hora do relógio) para o Mestre acompanhar; o som só em pulos de até 1 h. */
async function hazardReminder(worldTime: number, dt: number): Promise<void> {
  if (!needsState().exploring || Math.floor(worldTime / HOUR) <= Math.floor((worldTime - dt) / HOUR)) return;
  const sick = infectedRows(partyActors() as never); if (!sick.length) return;
  const rows = sick.map(r => k("HazardLine", { name: r.actor.name, hazard: r.inst.name, n: r.inst.stage + 1, total: Math.ceil(r.inst.spec.hours / r.inst.spec.stepHours), dc: r.inst.spec.baseDc + 2 * r.inst.stage }));
  await whisperGM("<p><strong>" + esc(k("HazardTitle")) + "</strong></p><ul>" + rows.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul><p><small>" + esc(k("HazardHint")) + "</small></p>", dt <= HOUR);
}
/** Botões da aba do Mestre. */
export async function needsAction(act: "ate" | "slept" | "startAdventure" | "town"): Promise<void> {
  if (!game.user.isGM) return;
  const s = needsState(), n = wt();
  if (act === "ate") { await save(ate(s, n)); await relieve("eat"); }
  else if (act === "slept") { await save(slept(s, n)); await relieve("sleep"); }
  else if (act === "startAdventure") await save(startAdventure(s, n));
  else { await save(backToTown(s)); await relieve("adventure"); }
}
/** Liga/desliga o modo «Explorando»: ligado, começa a contar comida, sono e aventura a partir de agora; desligado, zera tudo e tira as condições (cidade, vila, descanso longo). */
export const isExploring = (): boolean => needsState().exploring === true;
export async function setExploring(on: boolean): Promise<void> {
  if (!game.user.isGM) return;
  if (on) { const n = wt(); await save({ ...EMPTY_NEEDS, exploring: true, eatSince: n, sleepSince: n, advStart: n }); return; }
  await save({ ...EMPTY_NEEDS }); for (const src of ["eat", "sleep", "adventure"] as Src[]) await relieve(src);
}
export interface NeedsRow { readonly kind: NeedKind; readonly on: boolean; readonly inSeconds: number | null }
export function needsRows(): NeedsRow[] { const s = needsState(), nx = nextDue(s), n = wt(); return (["eat", "sleep", "adventure"] as NeedKind[]).map(kind => ({ kind, on: kind === "eat" ? s.eatSince !== null : kind === "sleep" ? s.sleepSince !== null : s.advStart !== null, inSeconds: nx[kind] === null ? null : Math.max(0, nx[kind]! - n) })); }
export const hoursText = (sec: number): string => { const h = Math.floor(sec / HOUR), m = Math.floor((sec % HOUR) / 60); return h ? `${h} h ${String(m).padStart(2, "0")} min` : `${m} min`; };

export function activateNeeds(): void {
  Hooks.on("updateWorldTime", ((worldTime: number, dt: number) => { if (dt > 0 && isActiveGM()) void handleAdvance(worldTime, dt).catch(e => console.error("dnd-concept necessidades", e)); if (dt > 0 && isActiveGM()) void hazardReminder(worldTime, dt).catch(e => console.error("dnd-concept lembrete", e)); }) as never);
  Hooks.on("renderChatMessageHTML", ((msg: { flags?: Record<string, Record<string, unknown> | undefined> }, html: HTMLElement) => {
    if (!game.user.isGM || msg.flags?.[NS]?.["needs"] !== true) return;
    html.querySelectorAll<HTMLButtonElement>("[data-needs-act]").forEach(b => b.addEventListener("click", () => {
      b.disabled = true; const src = b.dataset.src as Src;
      void (b.dataset.needsAct === "roll" ? rollGroup(src, Number(b.dataset.cd)) : exhaustGroup(src)).catch(e => console.error("dnd-concept necessidades", e));
    }));
  }) as never);
}
