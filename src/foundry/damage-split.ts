/**
 * ADR-070 — «Partilhar a Carne»: quem tem o efeito `divide-dano R` divide o dano recebido com o companheiro (ou o dono) a até R m na cena.
 * Se quem aplica o dano não é OWNER da ficha do parceiro, o dono dela é perguntado por uma mensagem de chat (sem sockets, ADR-041):
 * aceitar aplica a parte dele NA PRÓPRIA máquina; negar (ou não responder) cancela a divisão nos dois.
 */
import { damageHp, splitShares } from "../engine/combat/split.js";
import { buildTarget } from "../engine/combat/sheet-data.js";
import type { DamageStageResult, PipelineTarget } from "../engine/combat/pipeline.js";
import { viewOf } from "./combat-port.js";
import { fxMax } from "./fx-sum.js";
import { checkAskSeal, sealApplied } from "./strike-seal.js";
import { commitHpOp, canWrite, g, NS, refOf, tokenOf, notify, type RuntimeActor } from "./combat-runtime.js";

type A = RuntimeActor & { uuid: string; name: string; getFlag(s: string, k: string): unknown; testUserPermission(u: unknown, l: string): boolean; system: { derived?: { staminaMax?: { value: number | null } } } };
interface Tk { id: string; actor?: A | null; actorLink?: boolean; _source: { x: number; y: number }; width: number; height: number }
const WAIT_MS = 60000;
const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const ownerOf = (a: A): string | null => { const v = a.getFlag(NS, "owner"); return typeof v === "string" && v ? v : null; };
const waiting = new Map<string, (r: { accept: boolean; applied: boolean }) => void>();
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Split." + k, d) : game.i18n.localize("DNDCONCEPT.Split." + k);

/** Aplica `damage` ao parceiro (token) pelo mesmo executor/ledger dos outros danos. */
async function applyToPartner(tk: { sceneId: string; tokenId: string }, damage: number, label: string, from: string, opId: string): Promise<boolean> {
  const k = tokenOf(tk), actor = k.actor as A; if (!canWrite(k.actor)) return false;
  const built = buildTarget(viewOf(actor as never), { ref: refOf(k as never, tk), tokenId: tk.tokenId, mutable: true }); if (built.status === "invalid") return false;
  const bt = built.value as PipelineTarget, after = damageHp(bt.hp, damage, bt.staminaMax);
  const out = await commitHpOp(opId, { attacker: from, label, targetName: actor.name }, bt, k.actor, after); return out.status === "committed";
}
type U = { id: string; name: string; active: boolean; isGM: boolean };
const cmUsers = (a: A): string[] => (game.users.contents as unknown as U[]).filter(u => u.active && !u.isGM && a.testUserPermission(u, "OWNER")).map(u => u.id);

/**
 * Procura um parceiro de divisão para `target` e, se houver, devolve o estado de PV já com a parte do alvo e a tarefa que aplica a do parceiro.
 * Devolve null quando não há divisão (sem habilidade, longe, recusada ou sem resposta).
 */
export async function planSplit(pointer: { sceneId: string; tokenId: string }, r: DamageStageResult, bt: PipelineTarget, targetActor: A, label: string, from: string):
  Promise<{ r: DamageStageResult; after(): Promise<void> } | null> {
  try {
    const scene = g().game.scenes.get(pointer.sceneId) as unknown as { id: string; tokens: { contents: Tk[] } } | undefined; if (!scene || r.damage.final < 2) return null;
    const cv = (globalThis as unknown as { canvas?: { scene?: { id: string }; grid?: { size: number; measurePath(p: { x: number; y: number }[]): { distance: number } } } }).canvas; if (!cv || cv.scene?.id !== scene.id || !cv.grid) return null;
    const me = scene.tokens.contents.find(k => k.id === pointer.tokenId); if (!me) return null;
    const mine = ownerOf(targetActor);
    const hit = scene.tokens.contents.filter(k => k.id !== pointer.tokenId && k.actor).map(k => {
      const kA = k.actor!, asOwner = ownerOf(kA) === targetActor.uuid ? fxMax(targetActor, "splitDamage") : 0, asCompanion = mine && kA.uuid === mine ? fxMax(kA, "splitDamage") : 0;
      return { k, radius: Math.max(asOwner, asCompanion) };
    }).filter(x => x.radius > 0).find(x => {
      const c = (t: Tk) => ({ x: t._source.x + (t.width * cv.grid!.size) / 2, y: t._source.y + (t.height * cv.grid!.size) / 2 });
      return cv.grid!.measurePath([c(me), c(x.k)]).distance <= x.radius + 0.001;
    });
    if (!hit) return null;
    const partnerTk = { sceneId: scene.id, tokenId: hit.k.id }, partner = hit.k.actor!, sh = splitShares(r.damage.final);
    const opId = `split.${pointer.tokenId}.${Date.now()}`.slice(0, 120);
    let appliedByPartner = false;
    if (canWrite(partner as never)) { if (!(await applyToPartner(partnerTk, sh.partner, label, from, opId))) return null; appliedByPartner = true; }
    else {
      const owners = cmUsers(partner); if (!owners.length) { notify("info", T("NoOwner", { name: partner.name })); return null; }
      const id = foundry.utils.randomID(), reply = new Promise<{ accept: boolean; applied: boolean }>(res => { waiting.set(id, res); setTimeout(() => { if (waiting.delete(id)) res({ accept: false, applied: false }); }, WAIT_MS); });
      await (g().CONFIG.ChatMessage.documentClass as unknown as { create(d: object): Promise<unknown> }).create({
        content: `<p><strong>${esc(T("Title"))}</strong></p><p>${esc(T("Ask", { who: (game.user as unknown as U).name, mine: targetActor.name, partner: partner.name, n: sh.partner }))}</p><p><button type="button" data-split="accept">${esc(T("Accept"))}</button> <button type="button" data-split="refuse">${esc(T("Refuse"))}</button></p>`,
        whisper: [...new Set([...owners, ...(game.users.contents as unknown as U[]).filter(u => u.active && u.isGM).map(u => u.id)])], flags: { [NS]: { splitAsk: { id, requester: game.user.id, partner: partnerTk, damage: sh.partner, label, from, opId } } } });
      const ans = await reply; waiting.delete(id);
      if (!ans.accept || !ans.applied) { notify("info", T("Cancelled", { name: partner.name })); return null; }
      appliedByPartner = true;
    }
    if (!appliedByPartner) return null;
    const state = damageHp(bt.hp, sh.mine, bt.staminaMax);
    const nr = { ...r, state, damage: { ...r.damage, final: sh.mine, hpAfter: state.current, tempAfter: state.temp } } as DamageStageResult;
    return { r: nr, after: async () => { await (g().CONFIG.ChatMessage.documentClass as unknown as { create(d: object): Promise<unknown> }).create({ content: `<p>${esc(T("Done", { mine: targetActor.name, a: sh.mine, partner: partner.name, b: sh.partner }))} <span class="concept-dmg-undo-slot"></span></p>`, flags: { [NS]: { dmgUndo: { opId } } } }); } };
  } catch (e) { console.error("dnd-concept split", e); return null; }
}

/** Quem recebe a pergunta vê os botões; quem pergunta recebe a resposta. */
export function activateSplit(): void {
  Hooks.on("renderChatMessageHTML", (message: unknown, html: unknown) => {
    const ask = ((message as { flags?: Record<string, { splitAsk?: { id: string; requester: string; partner: { sceneId: string; tokenId: string }; damage: number; label: string; from: string; opId: string } }> }).flags)?.[NS]?.splitAsk; if (!ask) return;
    const root = html as HTMLElement;
    root.querySelectorAll<HTMLButtonElement>("button[data-split]").forEach(btn => btn.addEventListener("click", ev => {
      ev.preventDefault(); root.querySelectorAll("button[data-split]").forEach(b => ((b as HTMLButtonElement).disabled = true));
      void (async () => {
        const accept = btn.dataset.split === "accept"; let applied = false;
        const seal = accept ? checkAskSeal(message as never) : "ok"; if (seal === "altered" || seal === "already-applied") { notify("error", game.i18n.localize(seal === "altered" ? "DNDCONCEPT.Combat.SealAltered" : "DNDCONCEPT.Combat.SealApplied")); }
        else if (accept) { if (seal === "unsealed") notify("warn", game.i18n.localize("DNDCONCEPT.Combat.SealMissing")); applied = await applyToPartner(ask.partner, ask.damage, ask.label, ask.from, ask.opId).catch(() => false); if (applied && game.user.isGM) await sealApplied((message as { id: string }).id); }
        await (g().CONFIG.ChatMessage.documentClass as unknown as { create(d: object): Promise<unknown> }).create({ content: `<p>${esc(accept && applied ? T("Accepted") : T("Refused"))}</p>`, whisper: [ask.requester], flags: { [NS]: { splitReply: { id: ask.id, accept, applied } } } });
      })();
    }));
  });
  Hooks.on("createChatMessage", (message: unknown) => {
    const rep = ((message as { flags?: Record<string, { splitReply?: { id: string; accept: boolean; applied: boolean } }> }).flags)?.[NS]?.splitReply; if (!rep) return;
    const res = waiting.get(rep.id); if (res) { waiting.delete(rep.id); res({ accept: rep.accept, applied: rep.applied }); }
  });
}
