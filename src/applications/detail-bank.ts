/**
 * 0.79.0 — Painel de detalhes da ficha (só leitura): para cada magia, item e habilidade, monta as linhas que aparecem ao lado da lista.
 * Nenhum número novo: tudo vem dos campos que o item já tem (SpellData, gear, weapon, durabilidade). A figura da área usa os quadrados do livro.
 */
import { areaFigureSvg } from "../engine/spells/area-figure.js";

export interface DetailFact { readonly label: string; readonly value: string }
export interface DetailEntry {
  readonly id: string; readonly name: string; readonly img: string; readonly subtitle: string; readonly chips: readonly string[];
  readonly facts: readonly DetailFact[]; readonly descText: string;
  readonly spell: null | { readonly components: readonly { readonly letter: string; readonly label: string; readonly on: boolean }[]; readonly materialText: string; readonly damage: string; readonly area: null | { readonly svg: string; readonly text: string } };
  readonly proxies: readonly { readonly kind: "cast" | "chat" | "edit" | "use"; readonly label: string }[];
}
/** O que a ficha já calculou para a linha do item (evita refazer contas). */
export interface DetailRow { id: string; name: string; img: string; category: string; descText: string; usesText: string; weightText: string; damageText: string; tagsText: string; quantity?: number | null; usable?: boolean; activatable?: boolean }

const L = (k: string): string => game.i18n.localize(k), F = (k: string, d: Record<string, unknown>): string => game.i18n.format(k, d);
const OPT = (f: string, v: string): string => v ? L(`DNDCONCEPT.Spell.Opt.${f}.${v}`) : "";
const G = (k: string, v: string): string => v ? L(`DNDCONCEPT.Gear.${k}Option.${v}`) : "";
const add = (out: DetailFact[], label: string, value: string | number | null | undefined): void => { const v = value === null || value === undefined ? "" : String(value).trim(); if (v) out.push({ label, value: v }); };
const diceOf = (d: { count: number; sides: number; perLevel: number; cap: number; flat: number; flatPerLevel?: number; type: string }): string => {
  if (!d.count && !d.flat && !d.flatPerLevel) return "";
  const parts = [d.count ? `${d.count}d${d.sides}` : "", d.perLevel ? `+${d.perLevel}d${d.sides}/${L("DNDCONCEPT.Spell.Detail.PerLevel")}` : "", d.cap ? `(${L("DNDCONCEPT.Spell.Detail.Max")} ${d.cap}d${d.sides})` : "", d.flat ? (d.flat > 0 ? "+" : "−") + Math.abs(d.flat) : "", d.flatPerLevel ? `+${d.flatPerLevel}/${L("DNDCONCEPT.Spell.Detail.PerLevel")}` : "", d.type].filter(Boolean);
  return parts.join(" ");
};

type SpellLike = { circle: number; school: string; tradition: string; descriptors: string; castTime: string; verbal: boolean; semantic: boolean; material: boolean; range: string; rangeMeters: number; areaShape: string; areaMeters: number; areaPicks?: number; durationKind: string; durationValue: number; durationPerLevel: boolean; durationSecret: boolean; attack: string; save: string; saveEffect: string; spellResistance: boolean; damage: { count: number; sides: number; perLevel: number; cap: number; flat: number; flatPerLevel?: number; type: string }; damageExtra?: readonly { count: number; sides: number; perLevel: number; cap: number; flat: number; flatPerLevel?: number; type: string }[] };
function spellEntry(item: { system: { spellData: SpellLike; profile?: { materialText?: string } } }, row: DetailRow): DetailEntry {
  const s = item.system.spellData, D = (k: string): string => L("DNDCONCEPT.Spell.Detail." + k), FM = (k: string): string => L("DNDCONCEPT.Spell.Form." + k);
  const facts: DetailFact[] = [];
  add(facts, FM("CastTime"), OPT("castTime", s.castTime));
  add(facts, FM("Range"), s.range === "meters" ? F("DNDCONCEPT.Spell.RangeMeters", { n: s.rangeMeters }) : OPT("range", s.range));
  const dur = s.durationSecret ? L("DNDCONCEPT.Spell.DurationSecret") : ["rounds", "minutes", "hours"].includes(s.durationKind) ? F("DNDCONCEPT.Spell.DurationValue", { n: s.durationValue + (s.durationPerLevel ? "/" + D("PerLevel") : ""), unit: OPT("durationKind", s.durationKind) }) : OPT("durationKind", s.durationKind);
  add(facts, FM("Duration"), dur);
  if (s.attack !== "none") add(facts, FM("Attack"), OPT("attack", s.attack));
  if (s.save !== "none") add(facts, FM("Save"), `${OPT("save", s.save)} (${OPT("saveEffect", s.saveEffect)})`);
  add(facts, D("Sr"), s.spellResistance ? D("Yes") : D("No"));
  const dmg = [s.damage, ...(s.damageExtra ?? [])].map(diceOf).filter(Boolean).join(" + ");
  const area = s.areaShape !== "none" ? { svg: areaFigureSvg(s.areaShape, s.areaMeters), text: s.areaShape === "scatter" && s.areaPicks ? F("DNDCONCEPT.Spell.Detail.Scatter", { picks: s.areaPicks, n: s.areaMeters }) : F("DNDCONCEPT.Spell.AreaLine", { shape: OPT("areaShape", s.areaShape), n: s.areaMeters }) } : null;
  const chips = [OPT("tradition", s.tradition), s.durationKind === "concentration" ? L("DNDCONCEPT.Spell.ChipConcentration") : "", s.descriptors].filter(Boolean);
  return { id: row.id, name: row.name, img: row.img, subtitle: [OPT("school", s.school), F("DNDCONCEPT.Spell.CircleN", { n: s.circle })].filter(Boolean).join(" · "), chips, facts, descText: row.descText,
    spell: { components: [{ letter: "V", label: D("Verbal"), on: s.verbal }, { letter: "S", label: D("Semantic"), on: s.semantic }, { letter: "M", label: D("Material"), on: s.material }], materialText: s.material ? item.system.profile?.materialText ?? "" : "", damage: dmg, area },
    proxies: [{ kind: "cast", label: L("DNDCONCEPT.Spell.Cast") }, { kind: "chat", label: L("DNDCONCEPT.ItemChat.Send") }, { kind: "edit", label: L("DNDCONCEPT.Spell.Detail.OpenFull") }] };
}

/** 1.1.0: dados básicos da magia como no livro (escola, círculo, execução, alcance, área, duração, teste, RM, componentes, dano) para a janela completa da magia. */
export function spellBlockOf(item: { system: { spellData?: unknown; profile?: { materialText?: string } } }): DetailFact[] {
  if (!item.system.spellData) return [];
  const e = spellEntry(item as never, { id: "", name: "", img: "", category: "spell", descText: "", usesText: "", weightText: "", damageText: "", tagsText: "" }), s = e.spell!, D = (k: string): string => L("DNDCONCEPT.Spell.Detail." + k);
  const out: DetailFact[] = []; add(out, D("SchoolCircle"), e.subtitle); add(out, D("Tradition"), e.chips.join(", "));
  out.push(...e.facts);
  add(out, D("Area"), s.area?.text ?? "");
  add(out, D("Components"), s.components.filter(c => c.on).map(c => c.label).join(", ") + (s.materialText ? ` (${s.materialText})` : ""));
  add(out, D("Damage"), s.damage);
  return out;
}
type GearLike = { kind?: string; group?: string; material?: string; enhancement?: number; properties?: string; price?: string; rarity?: string; aura?: string; bodySlot?: string; weaponClass?: string; handed?: string; damageLarge?: string; rangeText?: string; throwText?: string; special?: string; mastery?: string; armorClass?: string; armorBonus?: number | null; maxDex?: number | null; checkPenalty?: number | null; spellFailure?: string; speedPenalty?: string; strengthReq?: number | null; effect?: string; charges?: number | null; chargesMax?: number | null };
function gearEntry(item: { system: { gear?: GearLike; durability?: { hp: number | null; hpMax: number | null; hardness: number }; quantity?: number } }, row: DetailRow): DetailEntry {
  const g = item.system.gear ?? {}, GL = (k: string): string => L("DNDCONCEPT.Gear." + k), facts: DetailFact[] = [];
  add(facts, GL("Slot"), g.bodySlot ? G("Slot", g.bodySlot) : "");
  add(facts, GL("WeaponClass"), g.weaponClass ? G("WeaponClass", g.weaponClass) : ""); add(facts, GL("Handed"), g.handed ? G("Handed", g.handed) : "");
  add(facts, L("DNDCONCEPT.Detail.Damage"), row.damageText); add(facts, GL("DamageLarge"), g.damageLarge); add(facts, GL("Range"), g.rangeText); add(facts, GL("Throw"), g.throwText); add(facts, GL("Special"), g.special); add(facts, GL("Mastery"), g.mastery);
  add(facts, GL("ArmorClass"), g.armorClass ? G("ArmorClass", g.armorClass) : ""); add(facts, GL("ArmorBonus"), g.armorBonus); add(facts, GL("MaxDex"), g.maxDex); add(facts, GL("CheckPenalty"), g.checkPenalty); add(facts, GL("SpellFailure"), g.spellFailure); add(facts, GL("SpeedPenalty"), g.speedPenalty); add(facts, GL("StrengthReq"), g.strengthReq);
  add(facts, GL("Effect"), g.effect); if (g.charges !== null && g.charges !== undefined && g.chargesMax) add(facts, L("DNDCONCEPT.Detail.Charges"), `${g.charges}/${g.chargesMax}`);
  const du = item.system.durability; if (du && du.hpMax) add(facts, L("DNDCONCEPT.Detail.Durability"), `${du.hp ?? du.hpMax}/${du.hpMax}${du.hardness ? " · " + L("DNDCONCEPT.Detail.Hardness") + " " + du.hardness : ""}`);
  add(facts, L("DNDCONCEPT.Inventory.Weight"), row.weightText === "—" ? "" : row.weightText); add(facts, GL("Price"), g.price); add(facts, L("DNDCONCEPT.Quantity"), item.system.quantity && item.system.quantity !== 1 ? item.system.quantity : ""); add(facts, GL("Properties"), g.properties);
  const chips = [g.rarity ? G("Rarity", g.rarity) : "", g.aura ? G("Aura", g.aura) : "", g.enhancement ? `+${g.enhancement}` : "", g.material, g.group].filter((x): x is string => !!x);
  return { id: row.id, name: row.name, img: row.img, subtitle: g.kind ? G("Kind", g.kind) : "", chips, facts, descText: row.descText, spell: null,
    proxies: [{ kind: "chat", label: L("DNDCONCEPT.ItemChat.Send") }, { kind: "edit", label: L("DNDCONCEPT.Detail.OpenItem") }] };
}

type LoreLike = { featData?: { group?: string; prerequisite?: string; classes?: string; races?: string; skill?: string }; refData?: { abilitySource?: string; sourceName?: string; level?: number | null } };
function loreEntry(item: { system: LoreLike }, row: DetailRow): DetailEntry {
  const LL = (k: string): string => L("DNDCONCEPT.Lore." + k), O = (k: string, v: string): string => v ? L("DNDCONCEPT.Lore." + k + "Option." + v) : "", facts: DetailFact[] = [];
  const f = item.system.featData, r = item.system.refData;
  if (row.category === "feat" && f) { add(facts, LL("Prerequisite"), f.prerequisite); add(facts, LL("Classes"), f.classes); add(facts, LL("Races"), f.races); add(facts, LL("Skill"), f.skill); }
  if (row.category === "feature" && r) { add(facts, LL("SourceName"), r.sourceName); add(facts, LL("Level"), r.level); }
  add(facts, L("DNDCONCEPT.Detail.Uses"), row.usesText);
  const subtitle = row.category === "feat" ? O("FeatGroup", f?.group ?? "") : r?.abilitySource ? O("AbilitySource", r.abilitySource) : "";
  const proxies: DetailEntry["proxies"][number][] = [];
  if (row.usable) proxies.push({ kind: "use", label: L(row.activatable ? "DNDCONCEPT.ItemUse.Activate" : "DNDCONCEPT.ItemUse.Use") });
  proxies.push({ kind: "chat", label: L("DNDCONCEPT.ItemChat.Send") }, { kind: "edit", label: L("DNDCONCEPT.Detail.OpenItem") });
  return { id: row.id, name: row.name, img: row.img, subtitle, chips: [], facts, descText: row.descText, spell: null, proxies };
}

/** Uma entrada por magia e por item de equipamento da ficha (as listas da ficha usam o id para achar a entrada). */
export function buildDetailBank(actor: unknown, rows: readonly DetailRow[]): DetailEntry[] {
  const items = (actor as { items: { get(id: string): unknown } }).items, out: DetailEntry[] = [];
  for (const row of rows) {
    try {
      const item = items.get(row.id) as { system: Record<string, unknown> } | undefined; if (!item) continue;
      if (row.category === "spell" && item.system["spellData"]) out.push(spellEntry(item as never, row));
      else if (row.category === "equipment") out.push(gearEntry(item as never, row));
      else if (row.category === "feat" || row.category === "feature") out.push(loreEntry(item as never, row));
    } catch { /* um item com dado estranho não derruba a ficha: fica sem painel */ }
  }
  return out;
}
