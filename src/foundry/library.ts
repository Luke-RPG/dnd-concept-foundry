/**
 * Subtipos, antecedentes e idiomas como itens (ADR-076): cadastro dos itens do livro no mundo, concessão do subtipo da raça, sincronização dos
 * textos da ficha e aviso de idioma novo (Linguística). Só adaptador: as regras e tabelas ficam em engine/progression. Quem muda a ficha é o próprio
 * usuário que a editou (sem sockets, sem elevar permissão).
 */
import { benefitsText, SUBTYPE_TABLE, subtypeKey } from "../engine/progression/subtypes.js";
import { BACKGROUND_TABLE, backgroundEffects, languageAllowance, languageDescription, languageTitle, LANGUAGE_NAMES, regionalPicksOf, skillName } from "../engine/progression/library.js";
import { skillKey } from "../engine/progression/class-table.js";
import { maintenanceOn } from "./maintenance.js";
import { parseLanguages } from "../engine/traits/traits.js";

const NS = "dnd-concept", BOOK = "Livro do Jogador (R95)";
export type Doc = { id: string; name: string; img?: string; sheet?: { render(f?: boolean): unknown }; parent?: ActorLike | null; system: Record<string, any>; toObject(): Record<string, unknown>; getFlag(s: string, k: string): unknown; delete(): Promise<unknown> };
type ActorLike = { id: string; name: string; type: string; isOwner: boolean; system: Record<string, any>; items: { contents: Doc[] }; update(d: Record<string, unknown>): Promise<unknown>; createEmbeddedDocuments(k: string, d: Record<string, unknown>[]): Promise<unknown>; deleteEmbeddedDocuments(k: string, ids: string[]): Promise<unknown> };
const me = (): string => (game.user as unknown as { id: string }).id;
const T = (k: string, d?: Record<string, unknown>): string => d ? game.i18n.format("DNDCONCEPT.Library." + k, d) : game.i18n.localize("DNDCONCEPT.Library." + k);
const notify = (kind: "info" | "warn" | "error", m: string): void => { (ui.notifications as unknown as Record<string, (m: string) => void>)[kind]!(m); };
const worldItems = (): Doc[] => (game.items as unknown as { contents: Doc[] }).contents;
export const libraryItems = (category: string): Doc[] => worldItems().filter(i => i.system["category"] === category).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
const embedCopy = (item: Doc, extra: Record<string, unknown> = {}): Record<string, unknown> => { const d = item.toObject(); delete d["_id"]; delete d["folder"]; delete d["sort"]; delete d["ownership"]; d["flags"] = { ...(d["flags"] as object | undefined), ...extra }; return d; };

/** Itens do livro que ainda faltam no mundo (por nome). Devolve a quantidade criada. */
export async function seedLibrary(): Promise<{ subtypes: number; backgrounds: number; languages: number; socials: number }> {
  if (!game.user?.isGM) { notify("warn", T("GmOnly")); return { subtypes: 0, backgrounds: 0, languages: 0, socials: 0 }; }
  const Item = (CONFIG as unknown as { Item: { documentClass: { createDocuments(d: Record<string, unknown>[]): Promise<unknown[]> } } }).Item.documentClass;
  const Folder = (CONFIG as unknown as { Folder: { documentClass: { create(d: Record<string, unknown>): Promise<{ id: string }> } } }).Folder.documentClass;
  const folders = ((game as unknown as { folders: unknown }).folders as unknown as { contents: { id: string; name: string; type: string }[] }).contents;
  const folderOf = async (name: string): Promise<string> => folders.find(f => f.type === "Item" && f.name === name)?.id ?? (await Folder.create({ name, type: "Item" })).id;
  const own = { default: 2 };   // observador: todo jogador vê (e escolhe) estes itens; só o Mestre edita
  const base = (category: string, name: string, description: string, folder: string, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
    name, type: "basic", img: "icons/svg/item-bag.svg", folder, ownership: own, system: { schemaVersion: 1, category, description, source: BOOK, ...extra } });
  const have = (cat: string): Set<string> => new Set(libraryItems(cat).map(i => subtypeKey(i.name)));
  const out = { subtypes: 0, backgrounds: 0, languages: 0, socials: 0 };
  { const f = await folderOf("Subtipos"), h = have("subtype"), docs = SUBTYPE_TABLE.filter(r => !h.has(subtypeKey(r.name))).map(r => {
      const { name, ...data } = r;
      return base("subtype", name, T("SubtypeDesc", { benefits: benefitsText(data) }) + (/morto-vivo/i.test(name) ? " " + T("UndeadNote") : ""), f, { raceData: data });
    });
    if (docs.length) await Item.createDocuments(docs); out.subtypes = docs.length; }
  { const f = await folderOf("Antecedentes"), h = have("background"), docs = BACKGROUND_TABLE.filter(r => !h.has(subtypeKey(r.name))).map(r =>
      base("background", r.name, T("BackgroundDesc", { a: skillName(r.skills[0]), b: skillName(r.skills[1]) }), f, { effects: backgroundEffects(r.skills) }));
    if (docs.length) await Item.createDocuments(docs); out.backgrounds = docs.length; }
  { const f = await folderOf("Idiomas"), h = have("language"), docs = LANGUAGE_NAMES.filter(n => !h.has(subtypeKey(n))).map(n => base("language", languageTitle(n), languageDescription(n), f));
    if (docs.length) await Item.createDocuments(docs); out.languages = docs.length;
    for (const it of libraryItems("language")) { const want = languageDescription(it.name); if (want !== "Grupo: —" && it.system["description"] !== want) await (it as unknown as { update(d: Record<string, unknown>): Promise<unknown> }).update({ "system.description": want }); } }   // idiomas já cadastrados ganham o grupo da tabela da p.33
  // posições sociais: não são mais cadastradas aqui; a lista da ficha usa os itens «referência» da pasta de posições sociais (library-dialogs.ts)
  await seedMagmaRays(Item);
  notify("info", T("Seeded", out));
  return out;
}
/** Magma Opus: os 4 raios viram duas magias auxiliares (energia ou fogo, à escolha de quem conjura): ataque de toque à distância, 4d6, até 4 alvos, 9 m. Copiadas da própria Magma Opus do mundo. */
async function seedMagmaRays(Item: { createDocuments(d: Record<string, unknown>[]): Promise<unknown[]> }): Promise<void> {
  const items = (game as unknown as { items: { contents: { name: string; folder?: { id: string } | null; system: Record<string, unknown>; toObject(): Record<string, unknown> }[] } }).items.contents;
  const src = items.find(i => i.name === "Magma Opus" && i.system["category"] === "spell"); if (!src) return;
  const docs: Record<string, unknown>[] = [];
  for (const [kind, type] of [["Energia", "energia"], ["Fogo", "fogo"]] as const) {
    const name = "Magma Opus: Raio de " + kind; if (items.some(i => i.name === name)) continue;
    const o = structuredClone(src.toObject()) as Record<string, unknown> & { system: Record<string, unknown> };
    delete o["_id"]; o["name"] = name;
    const sd = o.system["spellData"] as Record<string, unknown>;
    o.system["description"] = "Raio auxiliar de Magma Opus: ataque de magia, 4d6 de dano de " + type + ", no máximo um raio por alvo, até 4 alvos a 9 m. Conjure sem gastar espaço (já pago pela Magma Opus).";
    o.system["spellData"] = { ...sd, attack: "rangedTouch", save: "none", saveEffect: "negates", spellResistance: false, areaShape: "none", areaMeters: 0, areaTurn: false, durationKind: "instant", durationValue: 0, rangeMeters: 9, damage: { count: 4, sides: 6, perLevel: 0, fromLevel: 0, cap: 0, flat: 0, type, category: "elemental", flatPerLevel: 0, flatCap: 0, flatAttr: "", requireTag: "" }, damageExtra: [] };
    docs.push(o);
  }
  if (docs.length) await Item.createDocuments(docs);
}

/** O subtipo da raça entra sozinho na ficha (item do mundo com o mesmo nome). */
async function grantRaceSubtype(actor: ActorLike, race: Doc): Promise<void> {
  const want = subtypeKey(String(race.system["profile"]?.subtype ?? "")); if (!want || !actor.isOwner) return;
  if (actor.items.contents.some(i => i.system["category"] === "subtype" && subtypeKey(i.name) === want)) return;
  const tpl = libraryItems("subtype").find(i => subtypeKey(i.name) === want); if (!tpl) return;
  await actor.createEmbeddedDocuments("Item", [embedCopy(tpl, { [NS]: { subtypeFrom: race.id } })]);
}
const syncSubtypeText = async (actor: ActorLike): Promise<void> => {
  const names = actor.items.contents.filter(i => i.system["category"] === "subtype").map(i => i.name); if (!names.length || !actor.isOwner) return;
  const text = names.join(" / "); if (actor.system["identity"]?.subtype !== text) await actor.update({ "system.identity.subtype": text });
};

/** Idiomas extras que a ficha ainda pode aprender (Linguística, p.33, + «escolher um regional» da raça) e quantos já tem a mais. */
export function languageStatus(actor: ActorLike): { allowance: number; extra: number; free: number } {
  const skills = (actor.system["skills"] ?? []) as { name: string; ranks: number | null }[], key = skillKey("Linguística");
  const ranks = skills.find(s => skillKey(s.name) === key)?.ranks ?? 0;
  const race = actor.items.contents.find(i => i.system["category"] === "race");
  const allowance = languageAllowance(ranks, regionalPicksOf(String(race?.system["profile"]?.languages ?? "")));
  const extra = actor.items.contents.filter(i => i.system["category"] === "language").length;
  return { allowance, extra, free: Math.max(0, allowance - extra) };
}

export function activateLibrary(): void {
  Hooks.on("createItem", (...args: unknown[]) => {
    const [item, , userId] = args as [Doc, unknown, string]; const actor = item.parent; if (userId !== me() || !actor || actor.system === undefined) return;
    const cat = item.system["category"];
    if (cat === "race") void grantRaceSubtype(actor, item).catch(e => notify("error", String((e as Error).message ?? e)));
    else if (cat === "subtype") {
      const dup = actor.items.contents.filter(i => i.id !== item.id && i.system["category"] === "subtype" && subtypeKey(i.name) === subtypeKey(item.name));
      if (dup.length) { void item.delete().then(() => notify("warn", T("SubtypeDup", { name: item.name }))); return; }
      void syncSubtypeText(actor).catch(() => undefined);
    } else if (cat === "background") {   // um antecedente por personagem (p.37): o novo substitui o anterior
      const old = actor.items.contents.filter(i => i.id !== item.id && i.system["category"] === "background").map(i => i.id);
      void (async () => { if (old.length) await actor.deleteEmbeddedDocuments("Item", old); if (actor.isOwner) await actor.update({ "system.identity.background": item.name }); })().catch(() => undefined);
    } else if (cat === "deity" || cat === "social") {   // uma divindade e uma posição social por personagem: a nova substitui a anterior
      const old = actor.items.contents.filter(i => i.id !== item.id && i.system["category"] === cat).map(i => i.id);
      if (old.length) void actor.deleteEmbeddedDocuments("Item", old).catch(() => undefined);
    } else if (cat === "language") {
      const k = subtypeKey(item.name);
      const others = actor.items.contents.filter(i => i.id !== item.id && i.system["category"] === "language").map(i => subtypeKey(i.name));
      const fromRace = new Set(parseLanguages(String(actor.items.contents.find(i => i.system["category"] === "race")?.system["profile"]?.languages ?? "")).map(subtypeKey));
      if (others.includes(k) || fromRace.has(k)) { void item.delete().then(() => notify("warn", T("LanguageDup", { name: item.name }))); return; }
      { const st = languageStatus(actor); if (st.extra > st.allowance) notify("info", T("LanguageOver")); }
    }
  });
  Hooks.on("deleteItem", (...args: unknown[]) => {
    const [item, , userId] = args as [Doc, unknown, string]; const actor = item.parent; if (userId !== me() || !actor || !actor.isOwner) return;
    const cat = item.system["category"];
    if (cat === "race") { const ids = actor.items.contents.filter(i => (i.getFlag(NS, "subtypeFrom") as string | undefined) === item.id).map(i => i.id); if (ids.length) void actor.deleteEmbeddedDocuments("Item", ids).catch(() => undefined); }
    else if (cat === "subtype") void syncSubtypeText(actor).catch(() => undefined);
    else if (cat === "background" && actor.system["identity"]?.background === item.name) void actor.update({ "system.identity.background": "" }).catch(() => undefined);
  });
  // Aviso: ao chegar a 10 (20, …) graduações de Linguística, o jogador ganha um idioma novo.
  Hooks.on("preUpdateActor", ((actor: ActorLike, changes: { system?: { skills?: { name: string; ranks: number | null }[] } }) => {
    const next = changes.system?.skills; if (!next || actor.type !== "character") return;
    const key = skillKey("Linguística"), rk = (l: { name: string; ranks: number | null }[] | undefined): number => l?.find(s => skillKey(s.name) === key)?.ranks ?? 0;
    const before = Math.floor(rk(actor.system["skills"]) / 10), after = Math.floor(rk(next) / 10);
    if (after > before) setTimeout(() => notify("info", T("LanguageEarned", { name: actor.name })), 50);
  }) as never);
  // Botão do Mestre no diretório de itens: cadastra os itens do livro que faltam.
  Hooks.on("renderItemDirectory", (_app: unknown, html: unknown) => {
    if (!game.user?.isGM || !maintenanceOn()) return; const root = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) as HTMLElement | undefined; if (!root || root.querySelector(".concept-seed-library")) return;
    const head = root.querySelector(".header-actions") ?? root.querySelector("header"); if (!head) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "concept-seed-library"; b.textContent = T("SeedButton"); b.title = T("SeedHelp");
    b.addEventListener("click", async () => { const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: T("SeedButton") }, content: `<p>${T("SeedConfirm")}</p>`, rejectClose: false, modal: true }); if (ok) await seedLibrary(); });
    head.appendChild(b);
  });
}
