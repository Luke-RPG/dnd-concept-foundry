/**
 * F3-06 — Adaptador do CombatPort para Documents do Foundry (V14.371).
 * Escrito contra interfaces estruturais (`ActorLike`) e sem tocar em globais no import, para poder
 * ser testado com fakes. O comportamento contra o Foundry real SÓ está comprovado após o teste de Lucas.
 *
 * Armazenamento (ADR-037): PV/PV temporário/morto em `system`; ledger em `flags.dnd-concept.combatLedger`
 * do Actor afetado (gravado na MESMA atualização do PV); registros de operação em setting de mundo.
 */
import { activeConditionNames, conditionTags } from "./conditions.js";
import { derivedTargetTags } from "../engine/combat/target-tags.js";
import { normalizeFx } from "../engine/spells/spell-fx.js";
import { slugOf } from "../engine/items/automation.js";
import { parseDefenseFx } from "../engine/spells/spell-rules.js";
import { extraAttacksAt } from "../engine/progression/class-table.js";
import { parseTags } from "../engine/combat/item-rules.js";
import { absorbPoolsOf, type AbsorbItem } from "../engine/items/absorb.js";
import type { SubjectRef } from "../engine/events/contracts.js";
import { ledger as parseLedger, type LedgerEntry } from "../engine/combat/ledger.js";
import { combatRevision, hpOf, type ActorCombatView, type CombatSheet } from "../engine/combat/sheet-data.js";
import type { CombatPort, DocumentWrite, OperationRecord, ReceiptStatus, TargetRead, WriteOutcome } from "../services/combat/executor.js";

export const SYSTEM_ID = "dnd-concept";
export interface CalcLike { readonly value: number | null }
export interface ActorLike {
  readonly id: string; readonly name: string;
  readonly flags?: Record<string, Record<string, unknown> | undefined>;
  readonly system: {
    readonly identity: { readonly size: string; readonly tags?: string; readonly level?: number | null }; readonly hp: { readonly current: number | null }; readonly combat: CombatSheet;
    readonly derived: { readonly bba: CalcLike; readonly ac: CalcLike; readonly touchAC: CalcLike; readonly fortitude: CalcLike; readonly hpMax: CalcLike; readonly staminaMax: CalcLike;
      readonly abilities: { readonly str: CalcLike; readonly dex: CalcLike; readonly con: CalcLike & { readonly score: number | null } } };
  };
  update(data: Record<string, unknown>, options?: Record<string, unknown>): Promise<unknown>;
}
export interface CombatHost {
  readonly userId: string; readonly isGM: boolean; readonly activeGMUserId: string | null;
  actor(actorId: string): ActorLike | undefined;
  /** ADR-041: o usuário local pode escrever neste Actor (GM ou dono)? Sem isso, vale a regra do GM designado. */
  canWrite?(actor: ActorLike): boolean;
  /** ADR-066: Actor sintético do token NÃO vinculado (confere cena, token e id do Actor-base). */
  tokenActor?(sceneId: string, tokenId: string, actorId: string): ActorLike | undefined;
}
export interface OperationStore {
  save(operationId: string, record: OperationRecord, status: ReceiptStatus): Promise<boolean>;
}

/** «3+meio-nivel», «9+mod:con» nas linhas de defesa de itens/talentos (ADR-070) viram números com o nível e os modificadores da ficha. */
function scaleDefense(text: string, actor: ActorLike): string {
  const lv = Number(actor.system.identity?.level ?? 0) || 0, ab = (actor.system.derived?.abilities ?? {}) as Record<string, { value: number | null } | undefined>;
  return text.replace(/(\d{1,3})\+(meio-nivel|nivel|mod:(?:str|dex|con|int|wis|cha))/g, (_m, n: string, k: string) => String(Math.max(0, Number(n) + (k === "nivel" ? lv : k === "meio-nivel" ? Math.floor(lv / 2) : (ab[k.slice(4)]?.value ?? 0)))));
}
/** Todas as linhas de efeito ativas na ficha (magias não suprimidas + itens/talentos). */
export function fxTextOf(actor: ActorLike): string {
  const now = (globalThis as unknown as { game?: { time?: { worldTime?: number } } }).game?.time?.worldTime ?? 0;
  const list = normalizeFx(actor.flags?.[SYSTEM_ID]?.spellFx).filter(f => !(typeof f.suppressedUntil === "number" && f.suppressedUntil > now));
  return [...list.map(f => f.lines), String((actor.system as unknown as { itemDefense?: string }).itemDefense ?? "")].join("\n");
}
/** Resistências/imunidades vindas de efeitos de magia ativos (ADR-068), somadas às da ficha. */
function fxDefenseOf(actor: ActorLike): { resist: string; immune: string; rd: { amount: number; except: string } | null } {
  const now = (globalThis as unknown as { game?: { time?: { worldTime?: number } } }).game?.time?.worldTime ?? 0;
  const list = normalizeFx(actor.flags?.[SYSTEM_ID]?.spellFx).filter(f => !(typeof f.suppressedUntil === "number" && f.suppressedUntil > now));
  const ds = [...list.map(f => parseDefenseFx(scaleDefense(f.lines, actor))), parseDefenseFx(scaleDefense(String((actor.system as unknown as { itemDefense?: string }).itemDefense ?? ""), actor))];
  let rd = ds.reduce<{ amount: number; except: string } | null>((best, x) => x.rd && (!best || x.rd.amount > best.amount) ? x.rd : best, null);
  // Dom Celestial: +2 em qualquer redução de dano /mal ou /bem
  if (rd && /(^|[^a-z])(mal|bem)([^a-z]|$)/i.test(rd.except) && ((actor as unknown as { items?: { contents?: { name: string }[] } }).items?.contents ?? []).some(i => slugOf(i.name) === "dom-celestial")) rd = { amount: rd.amount + 2, except: rd.except };
  return { resist: ds.flatMap(x => x.resist.map(r => `${r.type}:${r.amount}`)).join(", "), immune: ds.flatMap(x => x.immune).join(", "), rd };
}
/** 1.1.0: defesas automáticas (RD, resistências, imunidades) da ficha, UMA linha por origem (item/talento/habilidade/magia ativa), para a janela «Defesas de dano» e o «Estado de combate». */
export interface AutoDefenseRow { readonly kind: "rd" | "resist" | "immune"; readonly source: string; readonly text: string }
const TYPE_LABEL: Readonly<Record<string, string>> = { fogo: "fogo", frio: "frio", eletrico: "eletricidade", acido: "ácido", sonico: "sônico", energia: "energia", necrotico: "necrótico", radiante: "radiante", veneno: "veneno", concussivo: "concussivo", cortante: "cortante", perfurante: "perfurante", magico: "mágico", prata: "prata", adamante: "adamante", mal: "mal", bem: "bem" };
const typeLabel = (id: string): string => TYPE_LABEL[id] ?? id;
export function autoDefenseRows(actor: ActorLike): AutoDefenseRow[] {
  const now = (globalThis as unknown as { game?: { time?: { worldTime?: number } } }).game?.time?.worldTime ?? 0;
  const spells = normalizeFx(actor.flags?.[SYSTEM_ID]?.spellFx).filter(f => !(typeof f.suppressedUntil === "number" && f.suppressedUntil > now)).map(f => ({ name: f.spell, text: f.lines }));
  const items = ((actor.system as unknown as { itemDefenseSources?: { name: string; text: string }[] }).itemDefenseSources ?? []);
  const out: AutoDefenseRow[] = [];
  for (const s of [...items, ...spells]) {
    const d = parseDefenseFx(scaleDefense(s.text, actor));
    if (d.rd) out.push({ kind: "rd", source: s.name, text: `${d.rd.amount}/${d.rd.except ? typeLabel(d.rd.except) : "—"}` });
    for (const r of d.resist) out.push({ kind: "resist", source: s.name, text: `${typeLabel(r.type)} ${r.amount}` });
    for (const t of d.immune) out.push({ kind: "immune", source: s.name, text: typeLabel(t) });
  }
  return out;
}
/** Reservas de absorção dos itens da ficha (os usos restantes são os pontos). */
function absorbOf(actor: ActorLike): ReturnType<typeof absorbPoolsOf> {
  const items = ((actor as unknown as { items?: { contents?: AbsorbItem[] } }).items?.contents ?? []); if (!items.length) return [];
  const ab = (actor.system.derived?.abilities ?? {}) as unknown as Record<string, { value: number | null } | undefined>;
  const ctx = { mods: Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(k => [k, ab[k]?.value ?? null])), level: (actor.system.identity?.level ?? null) as number | null, ranks: Object.fromEntries(Object.entries((actor.system as unknown as { skills?: Record<string, { ranks?: number | null }> }).skills ?? {}).map(([k, v]) => [k, Number(v?.ranks ?? 0) || 0])) };
  return absorbPoolsOf(items, ctx);
}
/** 1.1.0: o dano elétrico circula como «eletrico»; a janela de defesas antiga gravava «eletricidade», que nunca casava com o dano. */
const normDef = (t: string): string => t.replace(/\beletricidade\b/gi, "eletrico");
export function viewOf(actor: ActorLike): ActorCombatView {
  const d = actor.system.derived, c = actor.system.combat, fd = fxDefenseOf(actor), join = (a: string, b: string) => [a.trim(), b].filter(Boolean).join(", ");
  const slugs = new Set(((actor as unknown as { items?: { contents?: { name: string }[] } }).items?.contents ?? []).map(i => slugOf(i.name)));   // Ataque Brutal Aprimorado (3 faces) e Poderoso (2 dados)
  return { actorId: actor.id, name: actor.name, size: (actor.system as unknown as { effectiveSize?: string }).effectiveSize || actor.system.identity.size, brutalDepth: slugs.has("ataque-brutal-aprimorado") ? 3 : 2, brutalDice: slugs.has("ataque-brutal-poderoso") ? 2 : 1, primalGrip: slugs.has("empunhadura-primata"), conditions: activeConditionNames(actor as never), tags: [...parseTags(actor.system.identity.tags ?? ""), ...conditionTags(actor as never), ...derivedTargetTags(((actor as unknown as { items?: { contents?: never[] } }).items?.contents ?? []))], hpCurrent: actor.system.hp.current, hpMax: d.hpMax.value, staminaMax: d.staminaMax.value,
    bba: d.bba.value, armorAc: (Number((actor.system as unknown as { bases?: { armor?: number } }).bases?.armor) || 0) + (Number((actor.system as unknown as { bases?: { naturalArmor?: number } }).bases?.naturalArmor) || 0), ac: d.ac.value, touchAC: d.touchAC.value, fortitude: d.fortitude.value, conScore: d.abilities.con.score, strMod: d.abilities.str.value, dexMod: d.abilities.dex.value,
    combat: { absorb: absorbOf(actor), dead: c.dead, critImmune: c.critImmune, temp: c.temp.map(t => ({ sourceId: t.sourceId, amount: t.amount })), rdAmount: c.rdAmount > 0 || !fd.rd ? c.rdAmount : fd.rd.amount, rdExcept: c.rdAmount > 0 || !fd.rd ? c.rdExcept : fd.rd.except,
      rdExtra: [c.rdExtra ?? "", c.rdAmount > 0 && fd.rd ? `${fd.rd.amount}/${fd.rd.except ?? "-"}` : ""].filter(Boolean).join("; "),
      immune: normDef(join(c.immune, fd.immune)), vulnerable: normDef(c.vulnerable), resist: normDef(join(c.resist, fd.resist)), extraAttacks: extraAttacksAt(actor.system.identity.level ?? null) + ((actor.system as unknown as { itemEffects?: { target: { kind: string; other?: string }; value: number; when: string }[] }).itemEffects ?? []).filter(e => e.target.kind === "other" && e.target.other === "extraAttack" && e.when === "").reduce((a, e) => a + e.value, 0), twoWeapon: c.twoWeapon } };
}
export const ledgerOf = (actor: ActorLike): LedgerEntry[] => parseLedger(actor.flags?.[SYSTEM_ID]?.combatLedger ?? []);

export function createFoundryCombatPort(host: CombatHost, store: OperationStore): CombatPort {
  const actorOf = (subject: SubjectRef): ActorLike => {
    if (subject.kind === "synthetic") { const syn = host.tokenActor?.(subject.sceneId, subject.tokenId, subject.actorId); if (!syn) throw new Error("synthetic-not-authorized"); return syn; }
    if (subject.kind !== "actor") throw new Error("synthetic-not-authorized");
    const actor = host.actor(subject.actorId); if (!actor) throw new Error("actor-missing"); return actor;
  };
  return {
    supportsSynthetic: host.tokenActor !== undefined,
    async context() { return { localUserId: host.userId, localIsGM: host.isGM, activeGMUserId: host.activeGMUserId }; },
    async readTarget(subject): Promise<TargetRead> {
      const actor = actorOf(subject), view = viewOf(actor);
      return { hp: hpOf(view), maxHp: view.hpMax ?? 0, revision: combatRevision(view), ledger: ledgerOf(actor) };
    },
    directAuthority(subjects) { return host.canWrite !== undefined && subjects.every(s => { const a = s.kind === "actor" ? host.actor(s.actorId) : s.kind === "synthetic" ? host.tokenActor?.(s.sceneId, s.tokenId, s.actorId) : undefined; return a !== undefined && host.canWrite!(a); }); },
    persistRecord: (record, status) => store.save(record.operationId, record, status),
    async write(request: DocumentWrite): Promise<WriteOutcome> {
      const actor = actorOf(request.subject);
      // Revalida imediatamente antes de enviar (reduz, não elimina, a janela sem CAS — risco documentado).
      if (combatRevision(viewOf(actor)) !== request.expectedRevision) return { status: "failedNoWrite" };
      try {
        await actor.update({ "system.hp.current": request.hp.current, "system.combat.dead": request.hp.dead,
          "system.combat.temp": request.hp.temp.filter(t => t.amount > 0).map(t => ({ sourceId: t.sourceId, amount: t.amount })),
          [`flags.${SYSTEM_ID}.combatLedger`]: request.ledger }, { diff: false });
      } catch { return { status: "uncertain" }; }
      return { status: "confirmed", revision: combatRevision(viewOf(actor)) };
    }
  };
}
