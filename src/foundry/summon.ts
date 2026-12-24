/**
 * AUT-8 (ADR-064) — Criatura Invocada. A magia É o modelo: a ficha vem do texto da própria magia (parser estrito, engine/summons),
 * e o ator `creature` é um MODELO fixo (pasta "Invocações", criado uma vez). Cada invocação é só um token NÃO vinculado (cópia temporária, dono = quem conjurou) e some ao fim da duração, sem deixar ficha em Atores.
 * Só adaptador do Foundry; contas em engine/summons/stat-block.ts.
 */
import { zombieBuffs } from "../engine/summons/zombie.js";
import { creatureData, parseAll, weaponFor, type SummonStatBlock } from "../engine/summons/stat-block.js";
import { AreaPreview, areaView, foundryObstacles, pickOnMap } from "./area-overlay.js";
import { sqKey } from "../engine/area/squares.js";
import { g, NS } from "./combat-runtime.js";

export const FLAG_SUMMON = "summon";
export const FOLDER_NAME = "Invocações";
const TOKEN_SQUARES: Readonly<Record<string, number>> = { small: 1, medium: 1, large: 2, huge: 3, gargantuan: 4, colossal: 6 };
const textOf = (html: string): string => html.replace(/<\/(p|div|li|h\d)>/g, "\n").replace(/<[^>]+>/g, " ");

/** Fichas completas (sem problemas) e as com problema, lidas da descrição da magia. */
export function blocksOfSpell(description: string): { ok: SummonStatBlock[]; bad: SummonStatBlock[] } {
  const all = parseAll(textOf(description)); return { ok: all.filter(b => !b.problems.length), bad: all.filter(b => b.problems.length) };
}
interface ActorLike { id: string; name: string; img?: string | null; ownership?: Record<string, number>; getActiveTokens(): { document: { disposition?: number } }[] }
interface Summoned { actorId: string; tokenIds: string[]; sceneId: string }

async function summonFolder(): Promise<string | undefined> {
  const folders = (g().game as unknown as { folders: unknown }).folders as unknown as { find(f: (x: { type: string; name: string }) => boolean): { id: string } | undefined };
  const have = folders.find(f => f.type === "Actor" && f.name === FOLDER_NAME); if (have) return have.id;
  try { const f = await ((g().CONFIG as unknown) as { Folder: { documentClass: { create(d: unknown): Promise<{ id: string }> } } }).Folder.documentClass.create({ name: FOLDER_NAME, type: "Actor" }); return f.id; } catch { return undefined; }
}
/** Donos da criatura: quem é dono do conjurador (Mestre não precisa) + quem está conjurando. Nunca eleva permissão de ninguém além disso (ADR-037). */
function ownershipFor(caster: ActorLike): Record<string, number> {
  const own: Record<string, number> = { default: 0 };
  for (const [uid, lvl] of Object.entries(caster.ownership ?? {})) if (uid !== "default" && lvl >= 3) own[uid] = 3;
  own[g().game.user.id] = 3; return own;
}
/** Nome do modelo em Atores: «Animal Mágico — Convocar Aliado da Natureza I» (o token no mapa usa só o nome da criatura). */
export const templateName = (block: string, spell: string): string => block === spell ? block : `${block} — ${spell}`;
const templateKey = (spell: string, block: string, dmg: string, variant = ""): string => `${spell}|${block}|${dmg}${variant ? "|" + variant : ""}`;
const actorData = (b: SummonStatBlock, name: string, caster: ActorLike | null, damageType: string, ctx: { spellName: string; castId: string; endsAt: number | null; sceneId: string; variant?: string }, folder: string | undefined) => {
  const d = creatureData(b);
  const bio = [caster ? `Invocada por ${caster.name} pela magia ${ctx.spellName}.` : `Modelo da magia ${ctx.spellName}. Cada invocação é uma cópia temporária no mapa; edite aqui para mudar todas as próximas.`, b.specialAttacks && `Ataques especiais: ${b.specialAttacks}`, b.qualities && `Qualidades especiais: ${b.qualities}`, /[()]/.test(b.speedText) && `Deslocamento: ${b.speedText}`, b.defects && `Defeitos: ${b.defects}`, b.feats && `Talentos: ${b.feats}`,
    b.grapple !== null && `Agarrar: +${b.grapple}`, b.attacks.some(a => a.bonuses.length > 1) && `Ataque do livro: ${b.attackText} (bônus múltiplos: confira o ataque extra com o Mestre).`, ...d.notes].filter(Boolean).join("\n");
  return {
    name, type: "creature", ...(folder ? { folder } : {}), ownership: caster ? ownershipFor(caster) : { default: 0 }, img: caster?.img ?? undefined, prototypeToken: { actorLink: false, name: b.name },
    system: {
      identity: { race: b.kind.slice(0, 64), level: d.level, size: d.size, className: "" }, abilities: Object.fromEntries(Object.entries(d.abilities).map(([k, v]) => [k, { base: v }])),
      bbaMode: "total", hpMode: "manual", bases: { ...d.bases }, hp: { current: b.hp }, combat: { extraAttacks: d.extraAttacks, rdAmount: d.rd.amount, rdExcept: d.rd.except.slice(0, 64) },
      languages: "", senses: "", biography: bio.slice(0, 30000)
    },
    flags: caster ? { [NS]: { [FLAG_SUMMON]: { casterId: caster.id, spell: ctx.spellName, castId: ctx.castId, endsAt: ctx.endsAt, block: b.name } } } : { [NS]: { summonTemplate: { key: templateKey(ctx.spellName, b.name, damageType, ctx.variant ?? ""), spell: ctx.spellName, block: b.name, dmg: damageType } } }
  };
};
const weaponItems = (b: SummonStatBlock, damageType: string) => b.attacks.flatMap(a => { const w = weaponFor(a, b); return w ? [{
  name: w.name.charAt(0).toUpperCase() + w.name.slice(1), type: "basic",
  system: { category: "equipment", description: `<p>${a.text}</p>`, weapon: { enabled: true, count: w.count, sides: w.sides, flat: w.flat, attackAbility: "str", damageAbility: "str", attackBonus: w.attackBonus, critMin: w.critMin, critMultiplier: w.critMult, damageType, damageCategory: "physical" } }
}] : []; });

/** Quadrados livres perto do ponto escolhido (os mais próximos primeiro), alcançáveis em linha reta sem barreira. */
function freeSquares(centerSq: { col: number; row: number }, n: number, size: number): { col: number; row: number }[] {
  const view = areaView(); if (typeof view === "string") return [];
  const occupied = new Set<string>(); for (const t of view.scene.tokens as unknown as Iterable<{ x: number; y: number }>) occupied.add(sqKey({ col: Math.round(t.x / size), row: Math.round(t.y / size) }));
  const obstacles = foundryObstacles(size), out: { col: number; row: number }[] = [];
  const cand: { col: number; row: number; d: number }[] = [];
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) cand.push({ col: centerSq.col + dx, row: centerSq.row + dy, d: Math.max(Math.abs(dx), Math.abs(dy)) * 100 + Math.abs(dx) + Math.abs(dy) });
  for (const c of cand.sort((a, b) => a.d - b.d)) {
    if (out.length >= n) break; if (occupied.has(sqKey(c)) || out.some(o => o.col === c.col && o.row === c.row)) continue;
    if (c.d > 0 && obstacles.clear && !obstacles.clear(centerSq, c)) continue; out.push({ col: c.col, row: c.row });
  }
  return out;
}
type ActorDoc = { id: string; name: string; prototypeToken: { toObject(): Record<string, unknown> }; createEmbeddedDocuments(k: string, d: unknown[]): Promise<unknown[]>; getFlag(s: string, k: string): unknown };
/** Modelo fixo da invocação (um por magia + ficha + tipo de dano). Criado na primeira vez e reaproveitado sempre. */
export async function templateFor(block: SummonStatBlock, spellName: string, damageType: string, buffed?: SummonStatBlock, variant = ""): Promise<ActorDoc> {
  const key = templateKey(spellName, block.name, damageType, variant);
  const have = ([...(g().game.actors as unknown as Iterable<ActorDoc>)]).find(a => (a.getFlag(NS, "summonTemplate") as { key?: string } | undefined)?.key === key); if (have) return have;
  const folder = await summonFolder();
  const ActorCls = (g().CONFIG as unknown as { Actor: { documentClass: unknown } }).Actor.documentClass as unknown as { create(d: unknown): Promise<ActorDoc> };
  const actor = await ActorCls.create(actorData(buffed ?? block, templateName(block.name, spellName) + (variant ? ` [${variant}]` : ""), null, damageType, { spellName, castId: "", endsAt: null, sceneId: "", variant }, folder));
  await actor.createEmbeddedDocuments("Item", weaponItems(block, damageType)); return actor;
}
/** Cria os modelos de TODAS as invocações lidas das magias do mundo (só o que ainda não existe). */
export async function createAllTemplates(): Promise<{ made: number; had: number }> {
  let made = 0, had = 0;
  for (const it of [...((g().game as unknown as { items: unknown }).items as unknown as Iterable<{ name: string; system: { category: string; description?: string } }>)]) {
    if (!it.system.description?.includes("Vida:")) continue;
    for (const b of blocksOfSpell(it.system.description ?? "").ok) {
      const key = templateKey(it.name, b.name, "");
      if (([...(g().game.actors as unknown as Iterable<ActorDoc>)]).some(a => (a.getFlag(NS, "summonTemplate") as { key?: string } | undefined)?.key === key)) { had++; continue; }
      await templateFor(b, it.name, ""); made++;
    }
  }
  return { made, had };
}
export interface SummonRequest { damageType: string; block: SummonStatBlock; count: number; caster: ActorLike; spellName: string; castId: string; endsAt: number | null; maxMeters: number }
/** Escolhe o ponto no mapa (prévia segue o mouse), cria N criaturas e seus tokens. Devolve nomes criados, ou `null` se cancelado. */
export async function summonOnMap(req: SummonRequest): Promise<{ names: string[]; notes: string[] } | string | null> {
  const view = areaView(); if (typeof view === "string") return view;
  const { scene, size } = view, notes: string[] = [];
  const preview = new AreaPreview(size, 0x8a2be2);
  let pt: { x: number; y: number } | null;
  try { pt = await pickOnMap(p => preview.show(new Set([sqKey({ col: Math.floor(p.x / size), row: Math.floor(p.y / size) })]))); } finally { preview.destroy(); }
  if (!pt) return null;
  const origin = { col: Math.floor(pt.x / size), row: Math.floor(pt.y / size) };
  const spots = freeSquares(origin, req.count, size);
  if (spots.length < req.count) notes.push(`Só ${spots.length} de ${req.count} quadrados livres perto do ponto; as demais não foram criadas.`);
  const names: string[] = [], made: Summoned[] = [];
  const base = req.caster.getActiveTokens()[0]?.document.disposition ?? 1;
  for (let i = 0; i < spots.length; i++) {
    const name = spots.length > 1 ? `${req.block.name} ${i + 1}` : req.block.name;
    const zb = zombieBuffs(req.block, req.spellName, ((req.caster as unknown as { items?: { contents: { name: string }[] } }).items?.contents ?? []).map(i => i.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))), actor = await templateFor(req.block, req.spellName, req.damageType, zb.block, zb.variant);
    const sq = TOKEN_SQUARES[creatureData(req.block).size] ?? 1;
    const tok = await scene.createEmbeddedDocuments("Token", [{ ...actor.prototypeToken.toObject(), name, actorId: actor.id, actorLink: false, x: spots[i]!.col * size, y: spots[i]!.row * size, width: sq, height: sq, disposition: base, delta: { ownership: ownershipFor(req.caster) }, flags: { [NS]: { [FLAG_SUMMON]: { casterId: req.caster.id, spell: req.spellName, castId: req.castId, endsAt: req.endsAt, block: req.block.name } } } }]);
    made.push({ actorId: actor.id, tokenIds: (tok as { id: string }[]).map(x => x.id), sceneId: scene.id }); names.push(name);
  }
  if (!req.damageType) notes.push("O livro não informa o tipo de dano das armas naturais: defina o tipo em cada arma da criatura antes de atacar (aba de equipamento).");
  if (req.maxMeters > 0) notes.push(`Alcance da magia: ${req.maxMeters} m — confira se o ponto escolhido está dentro (o sistema não mede o alcance).`);
  return { names, notes };
}

/** Apaga as invocações cujo tempo acabou (só o Mestre ativo chama). */
export async function removeExpiredSummons(worldTime: number): Promise<string[]> {
  const gone: string[] = [];
  for (const sc of g().game.scenes as unknown as Iterable<{ tokens: { contents: { id: string; name: string; getFlag(s: string, k: string): unknown }[] }; deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown> }>) {
    const old = sc.tokens.contents.filter(t => { const f = t.getFlag(NS, FLAG_SUMMON) as { endsAt?: number | null } | undefined; return !!f && typeof f.endsAt === "number" && f.endsAt <= worldTime; });
    if (old.length) { await sc.deleteEmbeddedDocuments("Token", old.map(t => t.id)); gone.push(...old.map(t => t.name)); }
  }
  for (const actor of g().game.actors as unknown as Iterable<{ id: string; name: string; getFlag(s: string, k: string): unknown; delete(): Promise<unknown> }>) {
    const f = actor.getFlag(NS, FLAG_SUMMON) as { endsAt?: number | null } | undefined; if (!f || typeof f.endsAt !== "number" || f.endsAt > worldTime) continue;
    for (const sc of g().game.scenes as unknown as Iterable<{ tokens: { contents: { id: string; actorId: string }[] }; deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown> }>) {
      const ids = sc.tokens.contents.filter(t => t.actorId === actor.id).map(t => t.id); if (ids.length) await sc.deleteEmbeddedDocuments("Token", ids);
    }
    gone.push(actor.name); await actor.delete();
  }
  return gone;
}

/** Já existe, em alguma cena, uma invocação desta habilidade/magia feita por este conjurador? (Geomante: nunca dois elementais do mesmo tipo ao mesmo tempo.) */
export function summonAlive(casterId: string, spellName: string, now: number): boolean {
  for (const sc of g().game.scenes as unknown as Iterable<{ tokens: { contents: { getFlag(s: string, k: string): unknown }[] } }>) {
    if (sc.tokens.contents.some(t => { const f = t.getFlag(NS, FLAG_SUMMON) as { casterId?: string; spell?: string; endsAt?: number | null } | undefined; return !!f && f.casterId === casterId && f.spell === spellName && (f.endsAt === null || f.endsAt === undefined || f.endsAt > now); })) return true;
  }
  return false;
}
