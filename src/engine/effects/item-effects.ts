/**
 * AUT-5 (ADR-061) — efeitos de habilidades, talentos e raças, escritos numa linguagem simples e conferida (campo `system.effects`, uma linha por efeito):
 *   <alvo> <valor> <tipo> [| quando]
 *   alvo  = pericia:<id>  |  resistencia (as três)  |  fortitude  |  reflexo  |  vontade  |  ca  |  ataque  |  iniciativa
 *   valor = +N | -N | vantagem        tipo = racial, moral, sorte, circunstancia, competencia, intuicao, armadura-natural, … (omitido = sorte; "sem-tipo" força sem tipo)
 *   quando = texto livre; com "quando" o efeito NÃO vale sozinho: aparece desligado na janela de rolagem para o jogador ligar ("contra medo", "ao saltar").
 * Exemplos: "pericia:furtividade +2 racial"   "vontade +5 moral | contra medo"   "ca +5 armadura-natural"   "pericia:percepcao vantagem | uma vez por dia".
 * Pura, sem Foundry.
 */
import { SKILL_CATALOG } from "../progression/skills.js";

export type AbilityId = "str" | "dex" | "con" | "int" | "wis" | "cha";
export type EffectTarget = { readonly kind: "ability"; readonly ability: AbilityId } | { readonly kind: "skill"; readonly skillId: string } | { readonly kind: "save"; readonly save: "fortitude" | "reflex" | "will" | "all" } | { readonly kind: "stat"; readonly stat: "ac" | "touchAC" | "bba" | "initiative" | "hpMax" | "staminaMax" };
export type OtherId = "halfUpDice" | "ignoreArmor" | "slotBonus" | "sizeStep" | "damage" | "spellDamage" | "heal" | "spellDc" | "casterLevel" | "spellResistance" | "speed" | "healTaken" | "srPen" | "extraAttack" | "extraUses" | "abilityRounds" | "abilityBonus" | "abilityTemp" | "abilityRd" | "abilityDice" | "abilityCd" | "abilityDiceAdd" | "maximizeDice" | "doubleDice" | "auraRadius" | "splitDamage" | "ignoreRd" | "runMult" | "flySpeed" | "regen" | "critMargin" | "critMult" | "dieStep";
export interface ItemEffect { readonly target: EffectTarget | { readonly kind: "other"; readonly other: OtherId; readonly key?: string }; readonly scale?: "initiative" | "modsum" | "level" | "halfLevel" | "circle" | `feat:${string}` | "attuned" | `mod:${string}` | `halfmod:${string}` | `score:${string}` | `halfscore:${string}` | `rank:${string}` | `halfrank:${string}`; readonly cap?: number; /** efeito de AURA: vale para quem está até `radius` m do dono (ADR-070) */ readonly aura?: { readonly mode: "all" | "allies" | "enemies" | "companions"; readonly radius: number; /** habilidade da classe cujo alcance (tabela da classe) vale aqui */ readonly from?: string }; readonly dice?: string; /** tipo do dano extra (padrão: concussivo) */ readonly damageType?: string; readonly value: number; readonly bonusType: string; readonly advantage: boolean; readonly when: string; readonly line: string }
export const EFFECT_TYPES: Readonly<Record<string, string>> = Object.freeze({
  "": "", "sem-tipo": "", racial: "racial", moral: "morale", sorte: "luck", circunstancia: "circumstance", competencia: "competence", intuicao: "insight",
  "armadura-natural": "naturalArmor", armadura: "armor", escudo: "shield", deflexao: "deflection", tamanho: "size", sagrado: "divine", profano: "profane",
  inerente: "inherent", melhoria: "enhancement", aprimoramento: "enhancement", alquimico: "alchemical", divino: "divine", alimenticio: "food" });
export const MAX_EFFECTS = 60;
const ABILITY_OF: Readonly<Record<string, string>> = { for: "str", des: "dex", con: "con", int: "int", sab: "wis", car: "cha" };
const SKILL_GROUPS: Readonly<Record<string, string>> = { fisicas: "physical", mentais: "mental", sociais: "social" };
/** `pericias:fisicas|mentais|sociais|todas` vira uma linha por perícia do grupo. */
function expandGroups(text: string): string[] {
  const out: string[] = [];
  for (const raw of (text ?? "").split(/\r?\n/)) {
    const m = /^\s*((?:aura|aliados|inimigos|companheiros)[\d.,]*(?:@[a-z0-9-]+)?:)?pericias:(fisicas|mentais|sociais|todas|conhecimento|atr-(?:for|des|con|int|sab|car))(\s.*)$/i.exec(raw.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
    if (!m) { out.push(raw); continue; }
    const g = m[2]!.toLowerCase();
    for (const s of SKILL_CATALOG) if (g === "todas" || s.group === SKILL_GROUPS[g] || (g === "conhecimento" && s.id.startsWith("conhecimento-")) || (g.startsWith("atr-") && s.ability === ABILITY_OF[g.slice(4)])) out.push(`${m[1] ?? ""}pericia:${s.id}${m[3]}`);
  }
  return out;
}
const norm = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const SAVES: Readonly<Record<string, "fortitude" | "reflex" | "will" | "all">> = { fortitude: "fortitude", reflexo: "reflex", reflexos: "reflex", vontade: "will", resistencia: "all", resistencias: "all" };
const STATS: Readonly<Record<string, "ac" | "touchAC" | "bba" | "initiative" | "hpMax" | "staminaMax">> = { ca: "ac", "ca-toque": "touchAC", ataque: "bba", bba: "bba", iniciativa: "initiative", "pv-max": "hpMax", "estamina-max": "staminaMax" };
/** Alvos que o motor consome em fluxos próprios (ataque, magia, cura); fora deles ficam só como informação na aba Efeitos. */
const OTHERS: Readonly<Record<string, OtherId>> = { "dados-metade": "halfUpDice", "ignora-armadura": "ignoreArmor", tamanho: "sizeStep", "passo-dado": "dieStep", "margem-critico": "critMargin", "mult-critico": "critMult", "maximiza-dados": "maximizeDice", "dobra-dados": "doubleDice", regeneracao: "regen", dano: "damage", "dano-magia": "spellDamage", cura: "heal", cd: "spellDc", nc: "casterLevel", rm: "spellResistance", deslocamento: "speed", "cura-recebida": "healTaken", "penetracao-rm": "srPen", "ataque-extra": "extraAttack", "ignora-rd": "ignoreRd", "divide-dano": "splitDamage", corrida: "runMult", voo: "flySpeed" };
const ABILITIES: Readonly<Record<string, AbilityId>> = { for: "str", forca: "str", des: "dex", destreza: "dex", con: "con", constituicao: "con", int: "int", inteligencia: "int", sab: "wis", sabedoria: "wis", car: "cha", carisma: "cha" };
/** Seletor do motor de modificadores para um efeito sem condição (ou null se o efeito não é uma estatística). */
export function effectSelector(e: { readonly target: ItemEffect["target"] }): string | null {
  const t = e.target;
  if (t.kind === "stat") return t.stat;
  if (t.kind === "ability") return `ability.${t.ability}.score`;
  if (t.kind === "save") return t.save;
  return null;
}
export function parseEffects(text: string): { effects: ItemEffect[]; errors: string[] } {
  const effects: ItemEffect[] = [], errors: string[] = [];
  for (const raw of expandGroups(text)) {
    const line = raw.trim(); if (!line) continue;
    if (/^(resistencia-dano|imunidade-dano|rd|pv-temp|natural|estado|falha|reviver|limpar|reducao-magia|reducao-magia-unico)\s/i.test(line)) continue;   // defesas: lidas por `parseDefenseFx` (engine/spells), não são bônus de estatística
    if (effects.length >= MAX_EFFECTS) { errors.push(`no máximo ${MAX_EFFECTS} efeitos`); break; }
    const [main = "", ...rest] = line.split("|"), when = rest.join("|").trim().slice(0, 80), parts = norm(main).split(/\s+/).filter(Boolean);
    const [tgt0 = "", val = "", ...typeParts] = parts; const type = typeParts.join("-");
    // «aura3:dano +1 moral» (dono e aliados), «aliados3:…» (só aliados), «inimigos6:…» (só inimigos); raio em metros
    const am = /^(aura|aliados|inimigos|companheiros)(\d{0,2}(?:[.,]\d)?)(?:@([a-z0-9-]{2,60}))?:(.+)$/.exec(tgt0), tgt = am ? am[4]! : tgt0, aura = am ? { mode: ({ aura: "all", aliados: "allies", inimigos: "enemies", companheiros: "companions" } as Record<string, "all" | "allies" | "enemies" | "companions">)[am[1]!]!, radius: Number((am[2] || "0").replace(",", ".")), ...(am[3] ? { from: am[3] } : {}) } : undefined;
    if (aura && aura.radius === 0 && aura.mode !== "companions") { errors.push(`"${line.slice(0, 50)}": informe o raio em metros (ex.: aura3:…)`); continue; }
    let target: ItemEffect["target"] | null = null;
    if (tgt.startsWith("pericia:")) { const id = tgt.slice(8); target = SKILL_CATALOG.some(s => s.id === id) ? { kind: "skill", skillId: id } : null; }
    else if (SAVES[tgt]) target = { kind: "save", save: SAVES[tgt]! };
    else if (STATS[tgt]) target = { kind: "stat", stat: STATS[tgt]! };
    else if (Object.hasOwn(OTHERS, tgt)) target = { kind: "other", other: OTHERS[tgt]! };
    else if (/^raio:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "auraRadius", key: tgt.slice(5) };
    else if (/^rodadas:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityRounds", key: tgt.slice(8) };   // «+N rodadas» na duração de outra habilidade
    else if (/^dado:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityDice", key: tgt.slice(5) };   // «+1d8»: o dado da habilidade passa a ser este (melhoria «de 1d6 para 1d8»)
    else if (/^cdhab:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityCd", key: tgt.slice(6) };   // «+N» na CD do teste de resistência que a habilidade impõe
    else if (/^dadoextra:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityDiceAdd", key: tgt.slice(10) };   // «+1d4»: dado EXTRA somado ao dano/cura da habilidade
    else if (/^pvtemp:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityTemp", key: tgt.slice(7) };   // «+N» nos PV temporários que a habilidade dá ao ser usada
    else if (/^rdmais:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "abilityRd", key: tgt.slice(7) };   // «+N» na RD que a habilidade dá ao ser usada
    else if (/^espacos:[1-9]$/.test(tgt)) target = { kind: "other", other: "slotBonus", key: tgt.slice(8) };   // «espacos:2 +2»: +2 espaços diários do 2º círculo
    else if (/^bonus:[a-z0-9-]{2,60}(@[a-z:-]{2,40})?$/.test(tgt)) target = { kind: "other", other: "abilityBonus", key: tgt.slice(6) };   // «bonus:hab@alvo +N»: só nas linhas que começam por «alvo» (soma ao positivo, aumenta o negativo)   // «+N» nos números positivos dos efeitos de outra habilidade
    else if (/^usos:[a-z0-9-]{2,60}$/.test(tgt)) target = { kind: "other", other: "extraUses", key: tgt.slice(5) };
    else if (tgt.startsWith("atributo:") && ABILITIES[tgt.slice(9)]) target = { kind: "ability", ability: ABILITIES[tgt.slice(9)]! };
    if (!target) { errors.push(`"${line.slice(0, 50)}": alvo desconhecido`); continue; }
    // «+NdMxcirculo[/MAX]»: dados por círculo da magia (só efeitos de magia sobre dano/cura); N = dados por círculo, MAX = teto de dados
    const dc = target.kind === "other" ? /^\+?(\d{1,2})d(\d{1,3})xcirculo(?:\/(\d{1,2}))?$/.exec(val) : null;
    if (dc) { effects.push({ target, dice: `${dc[1]}d${dc[2]}`, scale: "circle", ...(dc[3] ? { cap: Number(dc[3]) } : {}), value: Number(dc[1]), ...(target.kind === "other" && target.other === "damage" ? { damageType: DMG_IDS.includes(type) ? type : "concussivo" } : {}), bonusType: DMG_IDS.includes(type) || type === "" ? "luck" : (EFFECT_TYPES[type] ?? "luck"), advantage: false, when, line }); continue; }
    const dm = target.kind === "other" || target.kind === "skill" || target.kind === "save" || (target.kind === "stat" && target.stat === "bba") ? /^\+?(\d{1,2}d\d{1,3})$/.exec(val) : null, dice = dm ? dm[1]! : "";
    // «+NxTOKEN» (e «/MAX» para limitar): nível, meio-nível, círculo (só «outros»), talentos de um grupo, itens sintonizados
    const sm = /^\+?(\d{1,2})x(nivel|meio-nivel|soma-mods|iniciativa|circulo|talentos-(?:combate|cooperativo|metamagia|pericia|geral|classe|racial)|sintonizados|meio-mod-(?:for|des|con|int|sab|car)|mod-(?:for|des|con|int|sab|car)|meio-valor-(?:for|des|con|int|sab|car)|valor-(?:for|des|con|int|sab|car)|(?:meio-)?grad-[a-z0-9-]{2,40})(?:\/(\d{1,3}))?$/.exec(val);
    if (sm && /grad-/.test(sm[2]!) && !SKILL_CATALOG.some(s => s.id === sm[2]!.replace(/^(meio-)?grad-/, ""))) { errors.push(`"${line.slice(0, 50)}": perícia desconhecida na graduação`); continue; }
    if (sm && sm[2] === "circulo" && target.kind !== "other") { errors.push(`"${line.slice(0, 50)}": círculo só vale em efeitos de magia`); continue; }
    const GROUP: Record<string, string> = { combate: "combat", cooperativo: "cooperative", metamagia: "metamagic", pericia: "skill", geral: "general", classe: "class", racial: "racial" };
    const scale = sm ? (sm[2] === "nivel" ? "level" : sm[2] === "meio-nivel" ? "halfLevel" : sm[2] === "circulo" ? "circle" : sm[2] === "soma-mods" ? "modsum" : sm[2] === "iniciativa" ? "initiative" : sm[2] === "sintonizados" ? "attuned" : sm[2]!.startsWith("meio-grad-") ? (`halfrank:${sm[2]!.slice(10)}` as const) : sm[2]!.startsWith("grad-") ? (`rank:${sm[2]!.slice(5)}` as const) : sm[2]!.startsWith("meio-valor-") ? (`halfscore:${ABILITIES[sm[2]!.slice(11)]}` as const) : sm[2]!.startsWith("valor-") ? (`score:${ABILITIES[sm[2]!.slice(6)]}` as const) : sm[2]!.startsWith("meio-mod-") ? (`halfmod:${ABILITIES[sm[2]!.slice(9)]}` as const) : sm[2]!.startsWith("mod-") ? (`mod:${ABILITIES[sm[2]!.slice(4)]}` as const) : (`feat:${GROUP[sm[2]!.slice(9)]}` as const)) : undefined, cap = sm?.[3] ? Number(sm[3]) : undefined;
    const decimal = tgt === "deslocamento" || tgt === "voo", advantage = val === "vantagem", value = advantage || dice ? 0 : sm ? Number(sm[1]) : Number(val.replace(/^\+/, "").replace(",", "."));
    if (!advantage && !dice && !sm && (!(decimal ? /^[+-]?\d{1,3}([.,]\d)?$/ : /^[+-]?\d{1,3}$/).test(val) || value === 0)) { errors.push(`"${line.slice(0, 50)}": valor inválido (use +N, -N ou vantagem)`); continue; }
    if (advantage && (target.kind === "stat" || target.kind === "ability" || target.kind === "other")) { errors.push(`"${line.slice(0, 50)}": vantagem só vale em perícia ou resistência`); continue; }
    const DMG = ["fogo", "frio", "acido", "eletrico", "sonico", "concussivo", "perfurante", "cortante", "necrotico", "radiante", "veneno", "psiquico", "energia", "forca"];
    const dmgType = target.kind === "other" && target.other === "damage" && DMG.includes(type) ? type : "";   // «dano +1d6 fogo»: tipo do dano; sem tipo = concussivo
    if (!dmgType && !Object.hasOwn(EFFECT_TYPES, type)) { errors.push(`"${line.slice(0, 50)}": tipo "${type}" desconhecido`); continue; }
    effects.push({ target, ...(dice ? { dice } : {}), ...(scale ? { scale, ...(cap ? { cap } : {}) } : {}), ...(aura ? { aura } : {}), value, ...(target.kind === "other" && target.other === "damage" ? { damageType: dmgType || "concussivo" } : {}), bonusType: dmgType || type === "" ? "luck" : EFFECT_TYPES[type]!, advantage, when, line });
  }
  return { effects, errors };
}
const DMG_IDS = ["fogo", "frio", "acido", "eletrico", "sonico", "concussivo", "perfurante", "cortante", "necrotico", "radiante", "veneno", "psiquico", "energia", "forca"];
export interface SourcedEffect extends ItemEffect { readonly source: string; /** item que gera o efeito (para contar usos) */ readonly itemId?: string }
/** Efeitos de uma lista de fontes que valem para uma rolagem (perícia ou resistência). */
export function effectsFor(all: readonly SourcedEffect[], roll: { skillId: string | null } | { save: "fortitude" | "reflex" | "will" }): SourcedEffect[] {
  return all.filter(e => "skillId" in roll ? e.target.kind === "skill" && e.target.skillId === roll.skillId : e.target.kind === "save" && (e.target.save === "all" || e.target.save === roll.save));
}
/** Efeitos de CA, ataque e iniciativa sem condição: entram direto no motor de modificadores (bônus, não vantagem). */
export const statEffects = (all: readonly SourcedEffect[]): SourcedEffect[] => all.filter(e => (e.target.kind === "stat" || e.target.kind === "ability") && !e.advantage && e.when === "" && e.value !== 0);
/** Resistências sem condição entram no motor também (a rolagem de resistência usa o valor derivado). */
export const saveEffects = (all: readonly SourcedEffect[]): SourcedEffect[] => all.filter(e => e.target.kind === "save" && !e.advantage && e.when === "" && e.value !== 0);
