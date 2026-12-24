/**
 * Efeitos automáticos das condições (pedido de Lucas, 21/12/2026). Pura, sem Foundry.
 * Os números simples (CA, ataque, resistências, perícias) continuam nas linhas de `CONDITION_FX_RAW`; aqui ficam as regras que o texto do livro
 * descreve e que não são «+N»: vantagem/desvantagem, perda de Destreza na CA, falha automática, deslocamento, PV máximos, dano recebido,
 * chance de perder o turno, efeitos no início do turno e teste para conjurar. Cada regra vem do texto da condição no livro (Livro do Jogador, Cap. de condições).
 */
import { SKILL_CATALOG } from "../progression/skills.js";

export type SaveId = "fortitude" | "reflex" | "will";
export type TurnStart = "bleed" | "stun" | "confuse" | "dying";
export interface ConditionRule {
  /** perde o bônus de Destreza na CA (e na CA de toque) */ readonly loseDex?: true;
  /** ataques próprios com desvantagem */ readonly atkDis?: true;
  /** resistências com desvantagem */ readonly saveDis?: readonly (SaveId | "all")[];
  /** testes de atributo com desvantagem: todos ou só os físicos (For/Des/Con) */ readonly abilityDis?: "all" | "physical";
  /** perícias com desvantagem: todas ou uma lista de ids */ readonly skillDis?: "all" | readonly string[];
  /** bônus (ou penalidade) em testes de atributo */ readonly abilityMod?: number;
  /** falha automática nessas resistências */ readonly autoFail?: readonly SaveId[];
  /** testes de visão/audição falham (o Mestre diz quais perícias) */ readonly senseFail?: "visao" | "audicao";
  /** quem ataca corpo a corpo: vantagem e/ou bônus moral */ readonly vsMelee?: { readonly adv?: true; readonly bonus?: number };
  /** quem ataca (qualquer ataque): vantagem e/ou bônus moral */ readonly vsAll?: { readonly adv?: true; readonly bonus?: number };
  /** todo ataque acerta */ readonly autoHit?: true;
  /** impossível de acertar (cobertura total) */ readonly noHit?: true;
  readonly speedMult?: number; readonly speedAdd?: number; /** deslocamento nunca passa deste valor (m) */ readonly speedCap?: number; readonly noRun?: true;
  readonly hpMaxMult?: number;
  /** dano recebido por qualquer fonte, em pontos fixos */ readonly dmgTaken?: number;
  /** dado removido do dano de armas (ex.: "1d8") */ readonly weaponDmgDice?: string;
  readonly noFull?: true; readonly noFullIfCon?: number; readonly noQuick?: true;
  /** % de perder o turno (100 = sempre) */ readonly skip?: number;
  readonly turnStart?: TurnStart;
  /** teste de Concentração para conjurar (CD fixa; `circle` soma o círculo da magia) */ readonly concDc?: number; readonly concCircle?: true;
  /** % de perder a conjuração */ readonly castFailPct?: number;
  /** condições que esta traz junto (aplicadas na hora de ligar) */ readonly brings?: readonly string[];
  /** níveis anteriores que vêm junto (Exausto II exige I, Trauma II exige I…) */ readonly after?: string;
  /** só informação: não há como automatizar (tempo, Mestre) */ readonly manual?: true;
}

export const CONDITION_RULES: Readonly<Record<string, ConditionRule>> = {
  "Agarrado": { loseDex: true },
  "Atordoado": { loseDex: true, autoFail: ["reflex"], saveDis: ["will"], skip: 100, turnStart: "stun" },
  "Caído": { vsMelee: { adv: true, bonus: 4 } },
  "Cego": { loseDex: true, atkDis: true, vsAll: { adv: true, bonus: 6 }, senseFail: "visao" },
  "Sufocado": { saveDis: ["fortitude"] },
  "Surdo": { vsAll: { bonus: 1 }, senseFail: "audicao" },
  "Confuso": { saveDis: ["will"], turnStart: "confuse" },
  "Desajeitado": { concDc: 14 },
  "Enfraquecido": { abilityDis: "physical" },
  "Estupefato": { concDc: 14, concCircle: true },
  "Exausto I": { abilityDis: "all", skillDis: "all" },
  "Exausto II": { speedMult: 0.5, after: "Exausto I" },
  "Exausto III": { atkDis: true, saveDis: ["all"], noRun: true, after: "Exausto II" },
  "Exausto IV": { hpMaxMult: 0.5, noFull: true, after: "Exausto III" },
  "Exausto V": { speedMult: 0, brings: ["Enjoado"], after: "Exausto IV" },
  "Exausto VI": { brings: ["Sangrando"], after: "Exausto V" },
  "Fascinado": { skillDis: ["percepcao"] },
  "Medo I (Assustado)": { skip: 20 },
  "Medo II (Abalado)": { abilityMod: -2 },
  "Medo III (Apavorado)": { manual: true },
  "Medo IV (Amedrontado)": { skip: 60, abilityMod: -3 },
  "Paralisado": { loseDex: true, autoFail: ["reflex"], vsAll: { adv: true }, skip: 100 },
  "Petrificado": { autoFail: ["reflex"], vsAll: { adv: true }, skip: 100 },
  "Sangrando": { turnStart: "bleed" },
  "Surpreso": { loseDex: true, noQuick: true },
  "Zonzo": { noFull: true },
  "Trauma I": { dmgTaken: 4, castFailPct: 10, noFullIfCon: 12 },
  "Trauma II": { dmgTaken: 6, castFailPct: 20, weaponDmgDice: "1d8", noRun: true, speedAdd: -1.5, after: "Trauma I" },
  "Trauma III": { dmgTaken: 9, castFailPct: 40, weaponDmgDice: "2d12", noRun: true, speedAdd: -6, after: "Trauma II" },
  // Ferimentos (p.10) e estamina (p.12): ligados sozinhos pela ficha (foundry/vitals.ts). Os dados de dano ficam no motor de dano, não aqui.
  "Machucado": { castFailPct: 5 },
  "Ferido": { castFailPct: 10, speedAdd: -1.5 },
  "Ferido Gravemente": { castFailPct: 15, speedMult: 0.5, noRun: true },
  "Estamina Reduzida": { abilityMod: -3, speedAdd: -3 },
  // Capacidade de Carga (p.375): ligadas sozinhas pelo peso carregado (foundry/load-sync.ts)
  "Carga Média": { loseDex: true, speedMult: 0.5, noFull: true },
  "Carga Pesada": { loseDex: true, speedCap: 3, noRun: true, noFull: true },
  "Cobertura Total": { noHit: true },
  "Morrendo": { turnStart: "dying", brings: ["Indefeso/Inconsciente", "Caído"] },
  "Lutar na Defensiva": { speedAdd: -1.5 },
  "Defesa Total": { speedMult: 0.5, noRun: true },
  "Indefeso/Inconsciente": { autoHit: true, skip: 100 }
};
/** Rótulo de cada regra que o sistema NÃO automatiza (só tempo/Mestre) — mostrado ao ligar. */
export const MANUAL_CONDITIONS: readonly string[] = ["Fome/Sede", "Cansaço Corporal", "Intempéries Ambientais", "Trauma Emocional", "Medo III (Apavorado)", "Privação do Sono"];

const ABILITY_ID = new Set(["str", "dex", "con", "int", "wis", "cha"]);
const PHYSICAL_ABILITY = new Set(["str", "dex", "con"]);
const names = (list: readonly string[]) => list.filter(n => CONDITION_RULES[n] !== undefined);

export interface RollRequest { readonly kind: "skill" | "save" | "ability" | "d20"; readonly skillId?: string | null; readonly save?: SaveId; readonly ability?: string }
export interface CondRollEffects { readonly adv: string[]; readonly dis: string[]; readonly fail: string[]; readonly warn: string[]; readonly mods: { readonly label: string; readonly value: number }[] }
/** O que as condições ativas mudam numa rolagem de perícia, resistência ou atributo. */
export function rollEffects(active: readonly string[], req: RollRequest): CondRollEffects {
  const out: CondRollEffects = { adv: [], dis: [], fail: [], warn: [], mods: [] };
  const skill = req.kind === "skill" && req.skillId ? SKILL_CATALOG.find(s => s.id === req.skillId) : undefined;
  for (const n of names(active)) {
    const r = CONDITION_RULES[n]!;
    if (req.kind === "save" && req.save) {
      if (r.saveDis?.some(s => s === "all" || s === req.save)) out.dis.push(n);
      if (r.autoFail?.includes(req.save)) out.fail.push(n);
    }
    if (req.kind === "ability" && req.ability && ABILITY_ID.has(req.ability)) {
      if (r.abilityDis === "all" || (r.abilityDis === "physical" && PHYSICAL_ABILITY.has(req.ability))) out.dis.push(n);
      if (r.abilityMod) out.mods.push({ label: n, value: r.abilityMod });
    }
    if (req.kind === "skill") {
      if (r.skillDis === "all" || (Array.isArray(r.skillDis) && skill && r.skillDis.includes(skill.id))) out.dis.push(n);
      if (r.senseFail) out.warn.push(`${n}: ${r.senseFail === "visao" ? "testes de visão" : "testes de audição"} falham automaticamente (confirme se esta perícia depende disso).`);
    }
  }
  return { ...out, dis: [...new Set(out.dis)], fail: [...new Set(out.fail)] };
}
export interface CondAttackEffects { readonly adv: string[]; readonly dis: string[]; readonly defenseDelta: number; readonly autoHit: boolean; readonly notes: string[] }
/** O que as condições mudam num ataque: as do atacante (desvantagem) e as do alvo (vantagem e bônus para quem ataca). */
export function attackEffects(attacker: readonly string[], target: readonly string[], melee: boolean): CondAttackEffects {
  const adv: string[] = [], dis: string[] = [], notes: string[] = []; let bonus = 0, autoHit = false, noHit = false;
  for (const n of names(attacker)) if (CONDITION_RULES[n]!.atkDis) dis.push(n);
  for (const n of names(target)) {
    const r = CONDITION_RULES[n]!;
    for (const part of [r.vsAll, melee ? r.vsMelee : undefined]) if (part) { if (part.adv) adv.push(n); if (part.bonus) { bonus = Math.max(bonus, part.bonus); notes.push(`${n}: +${part.bonus} moral contra ele (bônus do mesmo tipo não somam: vale o maior)`); } }
    if (r.autoHit) { autoHit = true; notes.push(`${n}: todo ataque acerta`); }
    if (r.noHit) { noHit = true; notes.push(`${n}: impossível de acertar`); }
  }
  return { adv: [...new Set(adv)], dis: [...new Set(dis)], defenseDelta: autoHit ? -100 : noHit ? 1000 : bonus === 0 ? 0 : -bonus, autoHit, notes };
}
export interface CondDerived { readonly loseDex: string[]; readonly speedMult: number; readonly speedAdd: number; readonly speedCap: number; readonly noRun: boolean; readonly hpMaxMult: number; readonly dmgTaken: number; readonly weaponDice: string[]; readonly noFull: string[]; readonly noQuick: string[]; readonly castFailPct: number }
/** Valores que alteram a ficha derivada (CA, deslocamento, PV máximos) e o dano recebido. `con` decide o Zonzo do Trauma I. */
export function derivedEffects(active: readonly string[], ctx: { readonly con?: number | null } = {}): CondDerived {
  const act = names(active); let speedMult = 1, speedAdd = 0, speedCap = Infinity, hpMaxMult = 1, dmgTaken = 0, castFail = 0, noRun = false; const loseDex: string[] = [], weaponDice: string[] = [], noFull: string[] = [], noQuick: string[] = [];
  for (const n of act) {
    const r = CONDITION_RULES[n]!;
    if (r.loseDex) loseDex.push(n);
    if (r.speedMult !== undefined) speedMult = Math.min(speedMult, r.speedMult);
    if (r.speedAdd) speedAdd += r.speedAdd;
    if (r.speedCap !== undefined) speedCap = Math.min(speedCap, r.speedCap);
    if (r.noRun) noRun = true;
    if (r.hpMaxMult !== undefined) hpMaxMult = Math.min(hpMaxMult, r.hpMaxMult);
    if (r.dmgTaken) dmgTaken += r.dmgTaken;
    if (r.weaponDmgDice) weaponDice.push(r.weaponDmgDice);
    if (r.castFailPct) castFail += r.castFailPct;
    if (r.noFull || (r.noFullIfCon !== undefined && typeof ctx.con === "number" && ctx.con <= r.noFullIfCon)) noFull.push(n);
    if (r.noQuick) noQuick.push(n);
  }
  return { loseDex, speedMult, speedAdd, speedCap, noRun, hpMaxMult, dmgTaken, weaponDice, noFull, noQuick, castFailPct: Math.min(100, castFail) };
}
/** Condições para ligar junto (níveis anteriores e as que esta traz). */
export function implied(name: string): string[] {
  const out: string[] = [];
  for (let cur: string | undefined = name; cur; cur = CONDITION_RULES[cur]?.after) {
    if (cur !== name) out.push(cur);
    for (const b of CONDITION_RULES[cur]?.brings ?? []) if (!out.includes(b)) out.push(b);
  }
  return out;
}
export interface TurnStartEvent { readonly condition: string; readonly kind: "bleed" | "stun" | "confuse" | "dying" | "skip-always" | "skip-chance"; readonly chance?: number }
/** O que acontece no início do turno de quem tem estas condições. */
export function turnStartEvents(active: readonly string[]): TurnStartEvent[] {
  const out: TurnStartEvent[] = [];
  for (const n of names(active)) {
    const r = CONDITION_RULES[n]!;
    if (r.turnStart) out.push({ condition: n, kind: r.turnStart });
    if (r.skip === 100 && r.turnStart !== "stun" && r.turnStart !== "dying") out.push({ condition: n, kind: "skip-always" });
    if (r.skip !== undefined && r.skip > 0 && r.skip < 100) out.push({ condition: n, kind: "skip-chance", chance: r.skip });
  }
  return out;
}
/** Condições que exigem teste de Concentração para conjurar. */
export function castChecks(active: readonly string[]): { condition: string; dc: number; circle: boolean }[] {
  return names(active).flatMap(n => { const r = CONDITION_RULES[n]!; return r.concDc ? [{ condition: n, dc: r.concDc, circle: r.concCircle === true }] : []; });
}
/** Tabela do Confuso (1d100): ação do turno. */
export function confusedAction(d100: number): "forward" | "idle" | "prone" | "drop" {
  return d100 <= 25 ? "forward" : d100 <= 50 ? "idle" : d100 <= 75 ? "prone" : "drop";
}
