/**
 * Adaptador do selo de dano (S-01, 0.87.3): só o Mestre ativo grava os selos (configuração de mundo, que o jogador não escreve).
 * O jogador, autor da mensagem, pode editar `flags`; o selo permite ao Mestre perceber isso antes de aplicar.
 */
import { checkSeal, damageFingerprint, sealHash, trimSeals, type SealCheck, type SealMap } from "../engine/combat/seal.js";

const NS = "dnd-concept", KEY = "strikeSeals";
interface Msg { readonly id: string; readonly flags?: Record<string, Record<string, unknown> | undefined> }
interface AskFlags { splitAsk?: { partner: unknown; damage: unknown; label: unknown; from: unknown; opId: unknown }; adjustAsk?: { targetUuid: unknown; cfg: unknown; secs: unknown; now: unknown } }
/** 0.87.9 (D-24): pedidos de partilha de dano e de ajuste de objeto também ganham selo (o autor do pedido é o jogador e pode editar a mensagem). */
export const askPayload = (m: Msg): unknown => { const f = m.flags?.[NS] as AskFlags | undefined, a = f?.splitAsk, b = f?.adjustAsk; return a ? ["split", a.partner, a.damage, a.label, a.from, a.opId] : b ? ["adjust", b.targetUuid, b.cfg, b.secs, b.now] : undefined; };
interface StrikeLike { kind?: string; status?: string; rolls?: unknown; attackMessageId?: string }
const strikeOf = (m: Msg): StrikeLike | undefined => m.flags?.[NS]?.["strike"] as StrikeLike | undefined;
const read = (): SealMap => ((game.settings.get(NS, KEY) as SealMap | undefined) ?? {});
let chain: Promise<unknown> = Promise.resolve();   // grava um de cada vez: duas mensagens seguidas não pisam uma na outra
const write = (change: (m: SealMap) => SealMap): Promise<unknown> => (chain = chain.then(async () => { await game.settings.set(NS, KEY, trimSeals(change({ ...read() }))); }).catch(e => console.error("dnd-concept selo", e)));

/** Espera as gravações de selo em andamento (o aplicar sozinho precisa do selo pronto). */
export const sealIdle = (): Promise<unknown> => chain;
export function registerStrikeSeal(): void { game.settings.register(NS, KEY, { scope: "world", config: false, type: Object, default: {} } as never); }
/** Cada cliente de Mestre escuta, mas só o Mestre ativo grava. */
export function activateStrikeSeal(): void {
  Hooks.on("createChatMessage", ((m: Msg) => {
    if (game.users.activeGM?.id !== game.user.id) return;
    const ask = askPayload(m); if (ask !== undefined) { void write(map => ({ ...map, [m.id]: { d: sealHash(ask) } })); return; }
    const s = strikeOf(m); if (!s || s.kind !== "damage" || s.status !== "pending" || !s.rolls) return;
    void write(map => ({ ...map, [m.id]: { d: damageFingerprint(s.rolls, s.attackMessageId) } }));
  }) as never);
}
/** Confere a mensagem de dano pendente contra o selo. «unsealed» = o Mestre não estava conectado quando foi rolada. */
export const checkDamageSeal = (m: Msg): SealCheck => { const s = strikeOf(m); return checkSeal(read()[m.id], damageFingerprint(s?.rolls, s?.attackMessageId)); };
/** Marca como aplicada: impede reaplicar mesmo que o jogador volte o status da mensagem. */
export const sealApplied = (id: string): Promise<unknown> => write(map => ({ ...map, [id]: { done: true } }));

/** Confere o pedido (partilha/ajuste) contra o selo do Mestre. «unsealed» = nenhum Mestre estava conectado quando o pedido nasceu. */
export const checkAskSeal = (m: Msg): SealCheck => checkSeal(read()[m.id], sealHash(askPayload(m)));
