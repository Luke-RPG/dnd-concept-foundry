/**
 * Ajustes Mecânicos (Artífice): +3 dureza, +9 PV e (arma corpo a corpo) +1 de acerto num objeto de até 3 kg, por 2 h + mod. de Int.
 * Mexe DIRETAMENTE no item da ficha do alvo. Se o alvo é de outro jogador, o dono recebe um pedido por chat (sem sockets, ADR-041; nunca eleva permissão):
 * ao aceitar, é o dono quem escolhe o objeto e a mudança é feita na máquina dele. O Mestre e quem é dono do alvo aplicam direto.
 */
import { eligible, markerLine, stripMarker, withMarker, type AdjustCfg } from "../engine/items/adjust.js";
import { boost, normalize as normDur, unboost } from "../engine/items/durability.js";
import { canWrite, g, NS, notify } from "./combat-runtime.js";
import { checkAskSeal } from "./strike-seal.js";

type It = { id: string; name: string; system: { durability?: unknown; category?: string; weight?: number | null; notes?: string; weapon?: { enabled?: boolean; attackBonus?: number }; gear?: { rangeText?: string } }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown>; unsetFlag(s: string, k: string): Promise<unknown>; update(d: unknown): Promise<unknown> };
type A = { id: string; name: string; uuid: string; items: { contents: It[]; get(id: string): It | undefined }; testUserPermission(u: unknown, l: string): boolean };
type U = { id: string; name: string; active: boolean; isGM: boolean };
interface Flag { endsAt: number; prevAttack: number | null; hp: number; hardness: number }
const WAIT_MS = 120000, esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const waiting = new Map<string, (r: { accept: boolean; applied: boolean; item: string }) => void>();
const isMelee = (i: It): boolean => i.system.weapon?.enabled === true && !(i.system.gear?.rangeText ?? "").trim();
const label = (secs: number): string => { const h = Math.floor(secs / 3600), m = Math.round((secs % 3600) / 60); return `${h} h${m ? ` ${m} min` : ""} de jogo`; };

/** Escolhe um objeto elegível do ator e aplica o ajuste. Devolve o nome do objeto, ou null se cancelou/não havia. */
export async function chooseAndApply(actor: A, cfg: AdjustCfg, secs: number, now: number, byName: string): Promise<string | null> {
  const list = eligible(actor.items.contents.map(i => ({ id: i.id, name: i.name, category: String(i.system.category ?? ""), weight: typeof i.system.weight === "number" ? i.system.weight : null, adjusted: !!i.getFlag(NS, "mechAdjust") })), cfg);
  if (!list.length) { notify("warn", `${actor.name}: nenhum objeto de até ${cfg.maxKg} kg disponível (equipamentos já ajustados não entram).`); return null; }
  const form = await foundry.applications.api.DialogV2.input({ window: { title: "Ajustes Mecânicos" }, modal: true, rejectClose: false, ok: { label: "Ajustar" },
    content: `<p>Objeto de ${esc(actor.name)} (${esc(byName)} quer ajustá-lo):</p><select name="item">${list.map(i => `<option value="${esc(i.id)}">${esc(i.name)}${i.weight === null ? " (peso não informado)" : ` (${i.weight} kg)`}</option>`).join("")}</select>` }) as { item?: string } | null;
  const it = form?.item ? actor.items.get(form.item) : undefined; if (!it) return null;
  const melee = isMelee(it), prev = melee ? Number(it.system.weapon?.attackBonus ?? 0) : null;
  await it.setFlag(NS, "mechAdjust", { endsAt: now + secs, prevAttack: prev, hp: cfg.hp, hardness: cfg.hardness } satisfies Flag);
  await it.update({ "system.durability": boost(normDur(it.system.durability), cfg.hp, cfg.hardness), "system.notes": withMarker(String(it.system.notes ?? ""), markerLine(cfg, melee, label(secs))), ...(melee ? { "system.weapon.attackBonus": (prev ?? 0) + cfg.attack } : {}) });
  return it.name;
}

/** Ponto de entrada da habilidade: direto se o alvo é seu, pedido ao dono caso contrário. */
export async function adjustObject(actor: A, target: A, cfg: AdjustCfg, secs: number, now: number): Promise<string | null> {
  if (canWrite(target as never)) return chooseAndApply(target, cfg, secs, now, actor.name);
  const owners = (game.users.contents as unknown as U[]).filter(u => u.active && !u.isGM && target.testUserPermission(u, "OWNER")).map(u => u.id);
  if (!owners.length) { notify("warn", `${target.name} não tem dono conectado para aceitar o ajuste.`); return null; }
  const id = foundry.utils.randomID(), reply = new Promise<{ accept: boolean; applied: boolean; item: string }>(res => { waiting.set(id, res); setTimeout(() => { if (waiting.delete(id)) res({ accept: false, applied: false, item: "" }); }, WAIT_MS); });
  await (g().CONFIG.ChatMessage.documentClass as unknown as { create(d: object): Promise<unknown> }).create({
    content: `<p><strong>Ajustes Mecânicos</strong></p><p>${esc(actor.name)} pede para ajustar um objeto de ${esc(target.name)} (até ${cfg.maxKg} kg: +${cfg.hardness} dureza, +${cfg.hp} PV, arma corpo a corpo +${cfg.attack} de acerto). Se aceitar, você escolhe o objeto.</p><p><button type="button" data-adjust="accept">Aceitar</button> <button type="button" data-adjust="refuse">Recusar</button></p>`,
    whisper: [...new Set([...owners, ...(game.users.contents as unknown as U[]).filter(u => u.active && u.isGM).map(u => u.id)])], flags: { [NS]: { adjustAsk: { id, requester: game.user.id, requesterName: actor.name, targetUuid: target.uuid, cfg, secs, now } } } });
  notify("info", `Pedido enviado ao dono de ${target.name}; aguardando (até 2 min).`);
  const ans = await reply; waiting.delete(id);
  if (!ans.accept || !ans.applied) { notify("info", `${target.name}: o ajuste não foi feito (recusado, cancelado ou sem resposta). O uso da habilidade já foi gasto: devolva-o à mão.`); return null; }
  return ans.item;
}

/** Reverte os objetos cujo tempo acabou nas fichas que este usuário pode editar. */
export async function expireAdjusts(worldTime: number): Promise<void> {
  for (const a of g().game.actors as unknown as Iterable<A>) {
    if (!canWrite(a as never)) continue;
    for (const it of a.items.contents) {
      const f = it.getFlag(NS, "mechAdjust") as Flag | undefined; if (!f || typeof f.endsAt !== "number" || f.endsAt > worldTime) continue;
      await it.update({ "system.durability": unboost(normDur(it.system.durability), Number(f.hp ?? 0), Number(f.hardness ?? 0)), "system.notes": stripMarker(String(it.system.notes ?? "")), ...(f.prevAttack !== null ? { "system.weapon.attackBonus": f.prevAttack } : {}) }); await it.unsetFlag(NS, "mechAdjust");
    }
  }
}

export function activateAdjust(): void {
  Hooks.on("renderChatMessageHTML", (message: unknown, html: unknown) => {
    const ask = ((message as { flags?: Record<string, { adjustAsk?: { id: string; requester: string; requesterName: string; targetUuid: string; cfg: AdjustCfg; secs: number; now: number } }> }).flags)?.[NS]?.adjustAsk; if (!ask) return;
    const root = html as HTMLElement;
    root.querySelectorAll<HTMLButtonElement>("button[data-adjust]").forEach(btn => btn.addEventListener("click", ev => {
      ev.preventDefault(); root.querySelectorAll("button[data-adjust]").forEach(b => ((b as HTMLButtonElement).disabled = true));
      void (async () => {
        const accept = btn.dataset.adjust === "accept"; let item: string | null = null;
        const seal = accept ? checkAskSeal(message as never) : "ok";
        if (seal === "altered") notify("error", game.i18n.localize("DNDCONCEPT.Combat.SealAltered"));
        else if (accept) { if (seal === "unsealed") notify("warn", game.i18n.localize("DNDCONCEPT.Combat.SealMissing")); const target = (await (globalThis as unknown as { fromUuid(u: string): Promise<unknown> }).fromUuid(ask.targetUuid)) as A | null; if (target && canWrite(target as never)) item = await chooseAndApply(target, ask.cfg, ask.secs, ask.now, ask.requesterName).catch(() => null); }
        await (g().CONFIG.ChatMessage.documentClass as unknown as { create(d: object): Promise<unknown> }).create({ content: `<p>${esc(accept && item ? `Ajuste feito em «${item}».` : "Ajuste recusado ou cancelado.")}</p>`, whisper: [ask.requester], flags: { [NS]: { adjustReply: { id: ask.id, accept, applied: !!item, item: item ?? "" } } } });
      })();
    }));
  });
  Hooks.on("createChatMessage", (message: unknown) => {
    const rep = ((message as { flags?: Record<string, { adjustReply?: { id: string; accept: boolean; applied: boolean; item: string } }> }).flags)?.[NS]?.adjustReply; if (!rep) return;
    const res = waiting.get(rep.id); if (res) { waiting.delete(rep.id); res({ accept: rep.accept, applied: rep.applied, item: rep.item }); }
  });
}
