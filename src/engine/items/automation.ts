/**
 * AUT-10 (ADR-069) — automação de itens e condições por TABELAS declarativas (dados em `src/data/item-automation.ts`), sem código vindo do conteúdo.
 * As tabelas são ligadas ao nome normalizado do item (hipótese: o conteúdo importado não traz id estável); o campo `system.effects` do próprio item, se preenchido, sempre vence.
 * Puro.
 */
import { autoOf, coalesceRules, fitRules } from "./upgrades.js";
import { emptyRule, normalizeTag, RULE_SLOTS, type ItemRules } from "../combat/item-rules.js";
import { ITEM_TABLE_TEXT } from "../../data/item-table.js";
import { SKILL_CATALOG } from "../progression/skills.js";
import { splitPicks } from "../choices/choices.js";
import { BRANCH_RE, CHOICE_RE, parseAutoSpec, rulesFromText, parseTable, slugOf, specToItemAuto, type AutoSpec, type ItemAuto } from "./spec.js";
import { CONDITION_FX_RAW, ITEM_FX_RAW, USE_FX_RAW, type ConditionFx, type UseFx } from "../../data/item-automation.js";

export type { ConditionFx, UseFx };
const keyed = <T>(raw: Readonly<Record<string, T>>): Readonly<Record<string, T>> => Object.freeze(Object.fromEntries(Object.entries(raw).map(([n, v]) => [normalizeTag(n), v])));
const USE = keyed(USE_FX_RAW), WORN = keyed(ITEM_FX_RAW), COND = keyed(CONDITION_FX_RAW);
export const useOf = (name: string): UseFx | null => Object.hasOwn(USE, normalizeTag(name)) ? USE[normalizeTag(name)]! : null;
/** Efeito vestido. Itens com variante ("Capa da Sabedoria +4") usam o modelo da base com `{v}` = número da variante. */
export function wornFxOf(name: string): string | null {
  const k = normalizeTag(name); if (Object.hasOwn(WORN, k)) return WORN[k]!;
  const m = /^(.*?)\s*\+(\d+)$/.exec(name.trim()); if (!m) return null;
  const bk = normalizeTag(m[1]!); return Object.hasOwn(WORN, bk) && WORN[bk]!.includes("{v}") ? WORN[bk]!.replace(/\{v\}/g, m[2]!) : null;
}
export const conditionList = (): readonly { readonly name: string; readonly fx: ConditionFx }[] => Object.entries(CONDITION_FX_RAW).map(([name, fx]) => ({ name, fx }));
export const conditionOf = (name: string): ConditionFx | null => Object.hasOwn(COND, normalizeTag(name)) ? COND[normalizeTag(name)]! : null;
/** Quantos itens/condições a tabela cobre (para a triagem). */
export const automationCounts = () => ({ use: Object.keys(USE).length, worn: Object.keys(WORN).length, conditions: Object.keys(COND).length });

const TABLE: ReadonlyMap<string, AutoSpec> = new Map(parseTable(ITEM_TABLE_TEXT).rows.map(r => [normalizeTag(r.name), r.spec]));
/** Nomes repetidos entre classes/raças: linha «Nome [palavra] :: …» vale para o item cujo texto (início da descrição) contém a palavra. */
const flat = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
const VARIANTS: ReadonlyMap<string, readonly { readonly needle: string; readonly spec: AutoSpec }[]> = (() => {
  const m = new Map<string, { needle: string; spec: AutoSpec }[]>();
  for (const r of parseTable(ITEM_TABLE_TEXT).rows) { const v = /^(.*?)\s*\[([^\]]+)\]$/.exec(r.name); if (!v) continue; const k = normalizeTag(v[1]!); m.set(k, [...(m.get(k) ?? []), { needle: flat(v[2]!), spec: r.spec }]); }
  return m;
})();
const BY_ID: ReadonlyMap<string, AutoSpec> = new Map([...TABLE.values()].map(s => [s.id!, s]));
const withVariant = (spec: AutoSpec, v: string | null): AutoSpec => v === null ? spec : { ...spec, ...(spec.effects ? { effects: spec.effects.replace(/\{v\}/g, v) } : {}), ...(spec.use?.fx ? { use: { ...spec.use, fx: { ...spec.use.fx, lines: spec.use.fx.lines.replace(/\{v\}/g, v) } } } : {}) };
/** Especificação de tabela (nova, depois as tabelas antigas) para um nome; variante «+N» preenche «{v}». */
export function tableSpec(name: string, id = "", desc = ""): AutoSpec | null {
  const k = normalizeTag(name); if (id && BY_ID.has(id)) return BY_ID.get(id)!;
  const vs = VARIANTS.get(k); if (vs) { const head = flat(desc).slice(0, 160), hit = vs.find(v => head.includes(v.needle)); if (hit) return hit.spec; }
  if (TABLE.has(k)) return withVariant(TABLE.get(k)!, null);
  const m = /^(.*?)\s*\+(\d+)$/.exec(name.trim());
  if (m && TABLE.has(normalizeTag(m[1]!)) && /\{v\}/.test(JSON.stringify(TABLE.get(normalizeTag(m[1]!))))) return withVariant(TABLE.get(normalizeTag(m[1]!))!, m[2]!);
  const worn = wornFxOf(name), use = useOf(name);
  return worn || use ? { id: slugOf(name), ...(worn ? { effects: worn } : {}), ...(use ? { use } : {}) } : null;
}
/**
 * Automação de UM item: o que está gravado no item (`system.auto`) vale primeiro; sem isso, a tabela (por código estável e, em último caso, por nome).
 * `system.effects` preenchido à mão sempre vence o efeito da automação.
 */
type AutoItem = { readonly name: string; readonly system: { readonly autoId?: string; readonly auto?: string; readonly description?: string; readonly effects?: string; readonly gear?: { readonly kind?: string; readonly material?: string; readonly enhancement?: number }; readonly weapon?: { readonly damageType?: string }; readonly upgrades?: { readonly properties?: readonly string[] } }; readonly flags?: Readonly<Record<string, unknown>> };
/** Material especial escolhido na ficha do item (campo Material): suas regras/efeitos entram junto (ADR-070). */
function materialSpec(item: AutoItem, armor: boolean): AutoSpec | null {
  const m = (item.system.gear?.material ?? "").trim(); if (!m) return null;
  return tableSpec(`${m} (${armor ? "armaduras e escudos" : "armas"})`);
}
export function itemAuto(item: AutoItem): ItemAuto | null {
  const own = parseAutoSpec(item.system.auto ?? ""), byTable = tableSpec(item.name, item.system.autoId ?? "", item.system.description ?? "");
  // a tabela do sistema é a fonte viva: automação gravada com o código da própria tabela acompanha as atualizações
  const spec = own && byTable && own.id !== undefined && own.id === item.system.autoId && BY_ID.has(own.id) ? byTable : own ?? byTable;
  const manual = (item.system.effects ?? "").trim();
  const kind = item.system.gear?.kind ?? "", mat = materialSpec(item, kind === "armor" || kind === "shield");
  const target = kind === "weapon" ? "weapon" : kind === "armor" || kind === "shield" ? "armor" : null;
  const up = target ? autoOf({ target, enhancement: Math.max(0, item.system.gear?.enhancement ?? 0), properties: item.system.upgrades?.properties ?? [], weaponType: item.system.weapon?.damageType ?? "" }) : null;
  const hasUp = !!up && (up.rules.length > 0 || up.effects.length > 0 || up.extraDice > 0 || up.manual.length > 0);
  if (!spec && !manual && !mat && !hasUp) return null;
  const base = specToItemAuto(spec ?? {}, item.system.autoId || slugOf(item.name));
  const fx = [manual || base.effects, mat?.effects ?? "", ...(up?.effects ?? [])].filter(Boolean).join("\n");
  const allRules = [base.rules, mat?.rules ?? "", ...(up?.rules ?? [])].filter(Boolean).flatMap(t => t.split(/\s;\s/)), merged = hasUp ? coalesceRules(allRules) : allRules, fitted = fitRules(merged);
  const rules = fitted.fit.join(" ; "), droppedNote = fitted.dropped > 0 ? `${fitted.dropped} regra(s) de aprimoramento não couberam nos 4 espaços de regra: aplique à mão.` : "";
  const upNote = [...(up?.manual.length ? [`Propriedades sem automação (aplique à mão): ${up.manual.join(", ")}.`] : []), ...(up?.notes ?? []), droppedNote].filter(Boolean).join(" ");
  const cid = ((item.flags?.["dnd-concept"] as { choice?: { id?: string } } | undefined)?.choice?.id) ?? "";
  const groups = cid ? splitPicks(cid) : [], flatIds = groups.flat();
  const fill = (t: string, sep: RegExp, join: string): string => t.split(sep).flatMap(l => { const b = BRANCH_RE.exec(l.trim()); if (b) return cid !== "" && (b[1]!.split("|").includes(cid) || flatIds.some(x => b[1]!.split("|").includes(x))) ? [l.trim().replace(BRANCH_RE, "")] : [];
    const m = /\{(pericia|conhecimento|escola|elemento|arma|atributo|resistencia|escolha[1-4])\}/.exec(l); if (!m) return [l]; if (!cid) return [];
    const ids = m[1]!.startsWith("escolha") ? groups[Number(m[1]!.slice(7)) - 1] ?? [] : flatIds;   // «{escolhaN}»: uma linha por opção escolhida do grupo N
    return ids.map(id => l.replace(CHOICE_RE, id)); }).filter(Boolean).join(join);
  return { ...base, note: [base.note, upNote].filter(Boolean).join(" "), effects: fill(fx, /\n/, "\n"), ...(rules ? { rules: fill(rules, /\s;\s/, " ; ") } : {}), ...(up && up.extraDice > 0 ? { extraDice: up.extraDice } : {}) };
}
export const tableCount = (): number => TABLE.size;
export { slugOf, parseTable };

/** Regras de arma efetivas: as da ficha do item, se houver; senão as da automação curada (ADR-070). */
export function weaponRulesOf(item: Parameters<typeof itemAuto>[0]): ItemRules | undefined {
  const own = (item.system as { rules?: ItemRules }).rules;
  if (own && RULE_SLOTS.some(k => own[k]?.kind !== undefined && own[k]!.kind !== "none")) return own;
  const text = itemAuto(item)?.rules; return text ? rulesFromText(text) ?? own : own;
}

/** Automação a gravar DENTRO do item (ADR-070): só para quem ainda não tem `auto`/`autoId`. Nunca mexe em `effects` escrito à mão. */
const SCHOOL_NAMES = ["Abjuração", "Adivinhação", "Encantamento", "Evocação", "Ilusão", "Necromancia", "Transmutação"], ELEMENT_NAMES = ["Fogo", "Frio", "Ácido", "Elétrico", "Sônico"];
/** Lista de opções (campo «escolhas» do item) pedida por um marcador do texto da automação. */
const CHOICE_BY_NAME: Readonly<Record<string, string>> = { "destino-tracado": "?Qual atributo-chave de conjuração?\nInteligência\nSabedoria\nCarisma" };   // Místico
export function choicesFor(text: string): string {
  const k = /\{(pericia|conhecimento|escola|elemento|arma|atributo|resistencia)\}/.exec(text)?.[1]; if (!k) return "";
  if (k === "resistencia") return "?Qual teste de resistência?\nFortitude\nReflexo\nVontade";
  if (k === "atributo") return "?Qual atributo?\nForça\nDestreza\nConstituição\nInteligência\nSabedoria\nCarisma";
  if (k === "arma") return "?Qual arma?\n@armas";
  const list = k === "escola" ? SCHOOL_NAMES : k === "elemento" ? ELEMENT_NAMES : SKILL_CATALOG.filter(s => k === "pericia" || s.id.startsWith("conhecimento-")).map(s => s.name);
  return `?${k === "escola" ? "Qual escola?" : k === "elemento" ? "Qual elemento?" : "Qual perícia?"}\n${list.join("\n")}`;
}
export function autoToWrite(item: { readonly name: string; readonly system: { readonly description?: string; readonly autoId?: string; readonly auto?: string; readonly choices?: string } }): { autoId: string; auto: string; choices?: string } | null {
  if ((item.system.auto ?? "").trim() || (item.system.autoId ?? "").trim()) {   // já gravado: só completa a lista de escolhas que faltar
    const sp = tableSpec(item.name, item.system.autoId ?? "", item.system.description ?? ""), c2 = sp && !(item.system.choices ?? "").trim() ? sp.choices ?? CHOICE_BY_NAME[slugOf(item.name)] ?? choicesFor(`${sp.effects ?? ""}${sp.rules ?? ""}`) : "";
    return c2 ? { autoId: item.system.autoId ?? "", auto: item.system.auto ?? "", choices: c2 } : null;
  }
  const full = tableSpec(item.name, "", (item.system as { description?: string }).description ?? ""); if (!full) return null;
  const { choices: tableChoices, ...spec } = full;
  const id = spec.id ?? slugOf(item.name), json = JSON.stringify({ ...spec, id });
  const ch = (item.system.choices ?? "").trim() ? "" : tableChoices ?? CHOICE_BY_NAME[id] ?? choicesFor(`${spec.effects ?? ""}${spec.rules ?? ""}`);
  return json.length <= 4000 && parseAutoSpec(json) ? { autoId: id, auto: json, ...(ch ? { choices: ch } : {}) } : null;
}

/** Soma regras extras (munição, coberturas) às da arma nos espaços livres; devolve também quantas não couberam. */
export function mergeRules(base: ItemRules | undefined, extras: readonly ItemRules[]): { rules: ItemRules | undefined; dropped: number } {
  if (!extras.length) return { rules: base, dropped: 0 };
  const out: Record<string, ItemRules[typeof RULE_SLOTS[number]]> = {}; for (const k of RULE_SLOTS) out[k] = base?.[k] ?? emptyRule();
  const free = RULE_SLOTS.filter(k => out[k]!.kind === "none"); let dropped = 0;
  /** ADR-086: regra igual a uma já existente (mesmos dados/tipo/condições, ou bônus plano sem condição) soma em vez de gastar outro espaço */
  const sameCond = (x: ItemRules[typeof RULE_SLOTS[number]], y: ItemRules[typeof RULE_SLOTS[number]]): boolean => x.damageType === y.damageType && x.requireTag === y.requireTag && x.forbidTag === y.forbidTag && x.selfRequireTag === y.selfRequireTag && x.selfForbidTag === y.selfForbidTag && x.onlyAction === y.onlyAction && x.weaponDamageType === y.weaponDamageType && !!x.critOnly === !!y.critOnly && !!x.brutalOnly === !!y.brutalOnly;
  const fold = (r: ItemRules[typeof RULE_SLOTS[number]]): boolean => {
    for (const k of RULE_SLOTS) { const o = out[k]!; if (o.kind !== r.kind || !sameCond(o, r)) continue;
      if (r.kind === "damageDice" && o.sides === r.sides) { out[k] = { ...o, count: o.count + r.count }; return true; }
      if ((r.kind === "attackBonus" || r.kind === "damageFlat") && o.value + r.value !== 0) { out[k] = { ...o, value: o.value + r.value }; return true; } }
    return false;
  };
  for (const e of extras) for (const k of RULE_SLOTS) { const r = e[k]; if (!r || r.kind === "none") continue; if (fold(r)) continue; const slot = free.shift(); if (!slot) { dropped++; continue; } out[slot] = r; }
  return { rules: out as unknown as ItemRules, dropped };
}
