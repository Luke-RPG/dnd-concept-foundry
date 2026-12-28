/**
 * ADR-086 — aba «Aprimoramentos» da ficha do item (arma, armadura, escudo): refinação, minério e propriedades vindos dos itens do mundo.
 * Quem escreve é o dono do item (OWNER); nada aqui decide regra: o cálculo é do motor puro (`engine/items/upgrades`).
 */
import { PROP_BY_ID, PROP_DEFS, type UpgradeTarget } from "../data/upgrade-catalog.js";
import { autoOf, billable, composeName, formatPo, parsePo, priceOf, propLabel, propPricePo, describeRule, rarityFor, refinementPrice, slug, splitEntry, splitMaterial, type Rarity } from "../engine/items/upgrades.js";

interface UpItem { id: string; name: string; isOwner: boolean; system: { gear?: { kind?: string; enhancement?: number; material?: string; masterwork?: boolean; price?: string; rarity?: string }; upgrades?: { nickname?: string; properties?: string[]; baseSet?: boolean; basePrice?: string; baseEnhancement?: number; baseMaterial?: string; baseMasterwork?: boolean; baseRarity?: string } }; update(d: Record<string, unknown>): Promise<unknown> }
interface WorldItem { id: string; name: string; folder?: { name?: string } | null; system: { gear?: { price?: string } } }
export interface PropOpt { id: string; name: string; target: UpgradeTarget; po: number | null; itemName: string }
export interface MinOpt { label: string; itemName: string; po: number | null; target: UpgradeTarget }
export interface Catalog { props: PropOpt[]; minerals: MinOpt[]; names: Map<string, string>; subtypes: { id: string; label: string }[] }
const FOLDERS = { propWeapon: "Propriedades para armas", propArmor: "Propriedades para armaduras e escudos", minWeapon: "Minérios para armas", minArmor: "Minérios para armaduras e escudos" } as const;
let cache: { at: number; size: number; cat: Catalog } | null = null;
/** Lê as pastas do mundo (propriedades e minérios); guarda por 3 s para não varrer os milhares de itens a cada desenho. */
export function worldCatalog(): Catalog {
  const raw = game.items as unknown as { contents?: WorldItem[]; size?: number } | WorldItem[], list: WorldItem[] = Array.isArray(raw) ? raw : raw.contents ?? [], items = { contents: list, size: list.length }, t = Date.now();
  if (cache && cache.size === items.size && t - cache.at < 3000) return cache.cat;
  const props: PropOpt[] = [], minerals: MinOpt[] = [], names = new Map<string, string>(), subtypes: { id: string; label: string }[] = [];
  for (const i of items.contents) {
    if ((i.system as { category?: string }).category === "subtype") { const id = slug(i.name); subtypes.push({ id, label: i.name }); names.set("subtipo:" + id, i.name); continue; }
    const f = i.folder?.name; if (!f) continue;
    const po = parsePo(i.system.gear?.price ?? "");
    if (f === FOLDERS.propWeapon || f === FOLDERS.propArmor) {
      const id = slug(i.name); if (id.startsWith("refinacao")) continue;
      const target: UpgradeTarget = f === FOLDERS.propWeapon ? "weapon" : "armor";
      props.push({ id, name: i.name, target, po, itemName: i.name }); if (!names.has(id)) names.set(id, i.name);
    } else if (f === FOLDERS.minWeapon || f === FOLDERS.minArmor) {
      minerals.push({ label: i.name.replace(/\s*\((armas|armaduras e escudos)\)\s*$/i, ""), itemName: i.name, po, target: f === FOLDERS.minWeapon ? "weapon" : "armor" });
    }
  }
  props.sort((a, b) => a.name.localeCompare(b.name, "pt-BR")); minerals.sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  subtypes.sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  cache = { at: t, size: items.size, cat: { props, minerals, names, subtypes } }; return cache.cat;
}
export const targetOf = (kind: string | undefined): UpgradeTarget | null => kind === "weapon" ? "weapon" : kind === "armor" || kind === "shield" ? "armor" : null;
/** Nome mostrado na ficha: apelido; senão o nome composto (só depois que o item foi aprimorado); senão o nome do item. */
export function itemDisplayName(item: { name: string; system: UpItem["system"] }): string {
  const u = item.system.upgrades, target = targetOf(item.system.gear?.kind); if (!target || !u) return item.name;
  if (u.nickname?.trim()) return u.nickname.trim();
  if (!u.baseSet) return item.name;
  const enh = item.system.gear?.enhancement ?? 0, mat = item.system.gear?.material ?? "", mw = item.system.gear?.masterwork === true, props = u.properties ?? [];
  return enh > 0 || mat || mw || props.length ? composeName({ target, baseName: item.name, enhancement: enh, material: mat, masterwork: mw, properties: props, propNames: worldCatalog().names }) : item.name;
}
export function composedName(item: { name: string; system: UpItem["system"] }): string {
  const target = targetOf(item.system.gear?.kind); if (!target) return item.name;
  return composeName({ target, baseName: item.name, enhancement: item.system.gear?.enhancement ?? 0, material: item.system.gear?.material ?? "", masterwork: item.system.gear?.masterwork === true, properties: item.system.upgrades?.properties ?? [], propNames: worldCatalog().names });
}

const stateOf = (item: UpItem) => {
  const s = item.system, u = s.upgrades ?? {};
  const cur = splitMaterial(s.gear?.material ?? "", s.gear?.masterwork === true), was = splitMaterial(u.baseSet ? u.baseMaterial ?? "" : s.gear?.material ?? "", u.baseSet ? u.baseMasterwork === true : s.gear?.masterwork === true);
  return { enhancement: s.gear?.enhancement ?? 0, material: cur.mineral, masterwork: cur.masterwork, baseMasterwork: was.masterwork, properties: [...(u.properties ?? [])], nickname: u.nickname ?? "",
    baseSet: !!u.baseSet, basePrice: u.baseSet ? u.basePrice ?? "" : s.gear?.price ?? "", baseEnhancement: u.baseSet ? u.baseEnhancement ?? 0 : s.gear?.enhancement ?? 0, baseMaterial: was.mineral, baseRarity: u.baseSet ? u.baseRarity ?? "" : s.gear?.rarity ?? "" };
};
const priceFor = (st: ReturnType<typeof stateOf>, target: UpgradeTarget, cat: Catalog) => priceOf({
  basePo: parsePo(st.basePrice), baseEnhancement: st.baseEnhancement, baseMaterial: st.baseMaterial, baseMasterwork: st.baseMasterwork, masterwork: st.masterwork, target, enhancement: st.enhancement, material: st.material,
  mineralPo: name => cat.minerals.find(m => m.label === name && m.target === target)?.po ?? null,
  properties: billable(st.properties).map(e => ({ entry: propLabel(e, cat.names), po: propPricePo(target, e) ?? cat.props.find(p => p.id === splitEntry(e).id)?.po ?? null }))
});
const changedFromBase = (st: ReturnType<typeof stateOf>): boolean => st.enhancement !== st.baseEnhancement || st.material !== st.baseMaterial || st.masterwork !== st.baseMasterwork || st.properties.length > 0;

export interface UpgradeView {
  show: boolean; target: UpgradeTarget; baseName: string; composed: string; display: string; nickname: string; editable: boolean;
  enh: { n: number; label: string; active: boolean; price: string }[];
  minerals: { label: string; active: boolean; price: string }[]; hasMineral: boolean; masterwork: { active: boolean; price: string };
  current: { entry: string; label: string; auto: boolean; price: string; tierOk: boolean }[];
  simple: { id: string; label: string; auto: boolean }[];
  withParam: { id: string; label: string; paramLabel: string; kind: string; options: { id: string; label: string }[] }[];
  price: { parts: { label: string; text: string }[]; total: string; pending: string[]; base: string };
  rarity: string; auto: { rules: string[]; effects: string[]; manual: string[]; notes: string[]; extraDice: number }; baseSet: boolean;
}
const RAR_LABEL: Record<Rarity, string> = { "": "Comum", uncommon: "Incomum", rare: "Raro", veryRare: "Muito raro", legendary: "Lendário" };
export function upgradeView(item: UpItem): UpgradeView | null {
  const target = targetOf(item.system.gear?.kind); if (!target) return null;
  const cat = worldCatalog(), st = stateOf(item), auto = autoOf({ target, enhancement: st.enhancement, properties: st.properties, weaponType: (item.system as { weapon?: { damageType?: string } }).weapon?.damageType ?? "" });
  const pr = priceFor(st, target, cat), po = (n: number | null) => n === null ? "pendente" : formatPo(n);
  const have = new Set(st.properties.map(e => splitEntry(e).id));
  const rank = (id: string) => PROP_BY_ID.get(id)?.tier ?? null;
  const tierOk = (id: string): boolean => { const t = rank(id); if (!t || t.rank === 1) return true; return PROP_DEFS.some(d => d.tier?.group === t.group && d.tier.rank === t.rank - 1 && have.has(d.id)); };
  const opts = cat.props.filter(p => p.target === target && !have.has(p.id));
  const view: UpgradeView = {
    show: true, target, baseName: item.name, composed: composedName(item as never), display: itemDisplayName(item as never), nickname: st.nickname, editable: item.isOwner,
    enh: [0, 1, 2, 3, 4, 5].map(n => ({ n, label: n === 0 ? "—" : `+${n}`, active: st.enhancement === n, price: n === 0 ? "" : po(refinementPrice(target, n)) })),
    masterwork: { active: st.masterwork, price: po(cat.minerals.find(m => m.label === "Obra-prima" && m.target === target)?.po ?? null) },
    minerals: cat.minerals.filter(m => m.target === target && !/^obra-prima/i.test(m.label)).map(m => ({ label: m.label, active: st.material === m.label, price: po(m.po) })), hasMineral: !!st.material,
    current: st.properties.map(e => { const { id } = splitEntry(e); return { entry: e, label: propLabel(e, cat.names), auto: PROP_BY_ID.has(id) && !auto.manual.includes(e), price: po(propPricePo(target, e) ?? cat.props.find(p => p.id === id)?.po ?? null), tierOk: tierOk(id) }; }),
    simple: opts.filter(p => !PROP_BY_ID.get(p.id)?.param).map(p => ({ id: p.id, label: p.name, auto: PROP_BY_ID.has(p.id) })),
    withParam: opts.filter(p => PROP_BY_ID.get(p.id)?.param).map(p => { const pd = PROP_BY_ID.get(p.id)!.param!; return { id: p.id, label: p.name, paramLabel: pd.label, kind: pd.kind, options: p.id === "ruina" ? cat.subtypes.map(s => ({ id: s.id, label: s.label })) : [...(pd.options ?? [])] }; }),
    price: { parts: pr.parts.map(x => ({ label: x.label, text: x.po === null ? "pendente" : (x.po < 0 ? "−" : "+") + formatPo(Math.abs(x.po)) })), total: pr.totalPo === null ? "—" : formatPo(pr.totalPo), pending: [...pr.pending], base: st.basePrice || "—" },
    rarity: changedFromBase(st) ? RAR_LABEL[rarityFor(pr.totalPo, st.enhancement > 0 || st.properties.length > 0)] : RAR_LABEL[(st.baseRarity as Rarity) ?? ""] ?? "Comum",
    auto: { rules: auto.rules.map(describeRule), effects: [...auto.effects], manual: auto.manual.map(e => propLabel(e, cat.names)), notes: [...auto.notes], extraDice: auto.extraDice }, baseSet: st.baseSet
  };
  return view;
}
const warn = (m: string) => ui.notifications.warn(m);
/** Grava o novo estado: refinação/minério/propriedades/apelido + valor e raridade recalculados (idempotente: parte sempre do valor-base guardado). */
async function commit(item: UpItem, next: Partial<ReturnType<typeof stateOf>>): Promise<void> {
  const target = targetOf(item.system.gear?.kind); if (!target) return;
  const st = { ...stateOf(item), ...next }, cat = worldCatalog();
  const pr = priceFor(st, target, cat), magic = st.enhancement > 0 || st.properties.length > 0, changed = changedFromBase(st);
  const price = changed && pr.totalPo !== null ? formatPo(pr.totalPo) : st.basePrice, rarity = changed ? (magic ? rarityFor(pr.totalPo, true) : st.baseRarity) : st.baseRarity;
  await item.update({
    "system.gear.enhancement": st.enhancement, "system.gear.material": st.material, "system.gear.masterwork": st.masterwork, "system.gear.price": price, "system.gear.rarity": rarity,
    "system.upgrades.nickname": st.nickname.slice(0, 64), "system.upgrades.properties": st.properties, "system.upgrades.baseSet": true, "system.upgrades.basePrice": st.basePrice,
    "system.upgrades.baseEnhancement": st.baseEnhancement, "system.upgrades.baseMaterial": st.baseMaterial, "system.upgrades.baseMasterwork": st.baseMasterwork, "system.upgrades.baseRarity": st.baseRarity
  });
}
/** Ações da aba. `root`: elemento da ficha (para ler os campos de escolha). */
export async function runUpgradeAction(item: UpItem, el: HTMLElement, root: HTMLElement): Promise<void> {
  if (!item.isOwner) return warn(game.i18n.localize("DNDCONCEPT.ErrorPermission"));
  const target = targetOf(item.system.gear?.kind); if (!target) return;
  const st = stateOf(item), a = el.dataset.action;
  if (a === "upgradeRefine") { const n = Number(el.dataset.value); if (Number.isInteger(n) && n >= 0 && n <= 5) await commit(item, { enhancement: n }); }
  else if (a === "upgradeMasterwork") await commit(item, { masterwork: !st.masterwork });
  else if (a === "upgradeMineral") await commit(item, { material: el.dataset.value === "" ? "" : el.dataset.value ?? "" });
  else if (a === "upgradeNickname") { const v = (root.querySelector<HTMLInputElement>("[data-upgrade-nickname]")?.value ?? "").trim(); await commit(item, { nickname: v }); }
  else if (a === "upgradeRemove") await commit(item, { properties: st.properties.filter(e => e !== el.dataset.entry) });
  else if (a === "upgradeAdd") {
    const id = el.dataset.propId ?? root.querySelector<HTMLSelectElement>("[data-upgrade-simple]")?.value ?? "", def = PROP_BY_ID.get(id);
    if (!id) return; let entry = id;
    if (def?.param) { const f = root.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-upgrade-param="${id}"]`); const v = (f?.value ?? "").trim(); if (!v) return warn(game.i18n.localize("DNDCONCEPT.Upgrades.NeedParam")); entry = `${id}:${v}`; }
    if (st.properties.includes(entry)) return;
    const t = def?.tier; if (t && t.rank > 1 && !PROP_DEFS.some(d => d.tier?.group === t.group && d.tier.rank === t.rank - 1 && st.properties.some(e => splitEntry(e).id === d.id))) return warn(game.i18n.localize("DNDCONCEPT.Upgrades.NeedPrevTier"));
    if (st.properties.length >= 12) return warn(game.i18n.localize("DNDCONCEPT.Upgrades.TooMany"));
    await commit(item, { properties: [...st.properties, entry] });
  }
}
