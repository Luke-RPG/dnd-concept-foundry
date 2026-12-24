/**
 * Venenos e doenças (Livro do Jogador R95, pp.377–378). Motor puro; os dados vêm dos itens de referência «perigo» (veneno/doença) do mundo.
 * Regra: ao atingir a vítima (contato, ingestão, inalação ou ferimento) e depois a cada 1 hora, teste de Fortitude; a CD sobe +2 a cada teste, até acabar a duração
 * (geralmente 3 a 6 h). Falhou = recebe o malefício na hora; passou = livre daquele mal, mas não dos efeitos já recebidos. Não se contrai o mesmo mal duas vezes ao mesmo tempo.
 * Medicina antes do teste (só 2×/dia): CD = a do estágio atual, -4 se for o próprio infectado; sucesso = +3 no teste de Fortitude, só uma pessoa ajuda.
 * Hipóteses [?]: o número de testes é igual às horas de duração (doenças de mais de 24 h testam uma vez por dia) (um na hora do contato e um por hora seguinte, o último na hora anterior ao fim).
 */
export const HOUR = 3600;
export interface HazardSpec { /** horas entre um teste e o seguinte: 1; doenças de mais de 24 h testam 1 vez por dia [?] */ readonly stepHours: number; readonly name: string; readonly type: "poison" | "disease"; readonly delivery: string; readonly baseDc: number; readonly hours: number; readonly effect: string; readonly sequela: string; readonly cost: string }
export interface HazardRef { readonly hazardType?: string; readonly delivery?: string; readonly saveDc?: number | null; readonly duration?: string; readonly effect?: string; readonly sequela?: string; readonly cost?: string }
/** Duração em horas a partir de textos como «3h», «6 horas», «1 dia», «30 min»; null se não der para entender. */
export function hoursOf(text: string): number | null {
  const m = /(\d+(?:[.,]\d+)?)\s*(h|hora|horas|min|minutos?|d|dia|dias)\b/i.exec(text ?? ""); if (!m) return null;
  const n = Number(m[1]!.replace(",", ".")), u = m[2]!.toLowerCase();
  return u.startsWith("min") ? n / 60 : u.startsWith("d") ? n * 24 : n;
}
export function specOf(name: string, ref: HazardRef): HazardSpec | null {
  if (ref.hazardType !== "poison" && ref.hazardType !== "disease") return null;
  if (typeof ref.saveDc !== "number" || !Number.isFinite(ref.saveDc)) return null;
  const hours = Math.max(1, Math.ceil(hoursOf(ref.duration ?? "") ?? 3));
  return { stepHours: 1,   /* R95 p.377: teste a cada 1 hora, doença ou veneno (0.87.9, decisão: o livro manda) */ name, type: ref.hazardType, delivery: ref.delivery ?? "", baseDc: ref.saveDc, hours, effect: ref.effect ?? "", sequela: ref.sequela ?? "", cost: ref.cost ?? "" };
}
/** CD do teste de número `stage` (0 = o do contato). */
export const stageDc = (baseDc: number, stage: number): number => baseDc + 2 * stage;
export const totalTests = (spec: HazardSpec): number => Math.ceil(spec.hours / spec.stepHours);
const ABILITY_WORDS: Readonly<Record<string, string>> = { forca: "for", destreza: "des", constituicao: "con", inteligencia: "int", sabedoria: "sab", carisma: "car" };
const norm = (t: string): string => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export interface AbilityHit { readonly ability: string; readonly dice: string | null; readonly flat: number }
/** Dano de atributo no texto do efeito («1d2 de dano de Força», «1 de dano de Destreza e 1d4 de Constituição»). Nada reconhecido = efeito só em texto (o Mestre aplica à mão). */
export function abilityHits(effect: string): AbilityHit[] {
  const out: AbilityHit[] = [], t = norm(effect);
  const re = /(\d+d\d+|\d+)\s*(?:pontos?\s*)?(?:de\s*)?(?:dano\s*(?:de|em|na|no)?\s*)?(forca|destreza|constituicao|inteligencia|sabedoria|carisma)\b/g;
  for (let m = re.exec(t); m; m = re.exec(t)) { const dice = /d/.test(m[1]!) ? m[1]! : null; out.push({ ability: ABILITY_WORDS[m[2]!]!, dice, flat: dice ? 0 : Number(m[1]) }); }
  return out;
}
/** Linhas de efeito (ADR-061) para um total de dano por atributo: «for -3 sem-tipo». */
export const abilityLines = (totals: Readonly<Record<string, number>>): string => Object.entries(totals).filter(([, n]) => n > 0).map(([a, n]) => `atributo:${a} -${n} sem-tipo`).join("\n");
/** Duração da sequela em horas; null = permanente ou desconhecida. */
export const sequelaHours = (text: string): number | null => /perman/i.test(text ?? "") ? null : hoursOf(text);
export interface HazardInstance {
  readonly id: string; readonly name: string; readonly spec: HazardSpec;
  /** próximo teste: número (0 = o do contato) e horário do mundo */ readonly stage: number; readonly nextAt: number;
  /** dano de atributo já recebido por atributo */ readonly totals: Readonly<Record<string, number>>;
  /** +3 do Medicina bem-sucedido, vale para o próximo teste */ readonly aided: boolean;
  readonly startedAt: number;
}
export const newInstance = (id: string, spec: HazardSpec, now: number): HazardInstance => ({ id, name: spec.name, spec, stage: 0, nextAt: now, totals: {}, aided: false, startedAt: now });
export interface StageResult { readonly dc: number; readonly success: boolean; readonly ended: boolean; readonly next: HazardInstance | null }
/** Fecha o teste atual: passou ou chegou ao fim da duração = acaba (next null); falhou e ainda há tempo = próximo teste 1 h depois, com +2 na CD. */
export function afterTest(inst: HazardInstance, success: boolean, gained: Readonly<Record<string, number>>, now: number): StageResult {
  const dc = stageDc(inst.spec.baseDc, inst.stage), totals: Record<string, number> = { ...inst.totals };
  for (const [a, n] of Object.entries(gained)) totals[a] = (totals[a] ?? 0) + n;
  const last = inst.stage + 1 >= totalTests(inst.spec);
  if (success || last) return { dc, success, ended: true, next: null };
  return { dc, success, ended: false, next: { ...inst, stage: inst.stage + 1, nextAt: now + inst.spec.stepHours * HOUR, totals, aided: false } };
}
export const MEDICINE_PER_DAY = 2, MEDICINE_BONUS = 3, MEDICINE_SELF_PENALTY = -4;
/** CD do Medicina e modificador, conforme quem faz (o próprio infectado tem -4). */
export const medicine = (inst: HazardInstance, self: boolean): { dc: number; mod: number } => ({ dc: stageDc(inst.spec.baseDc, inst.stage), mod: self ? MEDICINE_SELF_PENALTY : 0 });
/** Quantos testes de Medicina cabem hoje (dia do mundo = dias inteiros desde o tempo 0). */
export const dayOf = (worldTime: number): number => Math.floor(worldTime / (24 * HOUR));
export function canUseMedicine(used: { readonly day: number; readonly n: number } | null, worldTime: number): boolean { return !used || used.day !== dayOf(worldTime) || used.n < MEDICINE_PER_DAY; }
export const countMedicine = (used: { readonly day: number; readonly n: number } | null, worldTime: number): { day: number; n: number } => used && used.day === dayOf(worldTime) ? { day: used.day, n: used.n + 1 } : { day: dayOf(worldTime), n: 1 };
/** Veneno em arma: ação padrão que provoca; desaparece ao acertar; some em 12 h; flechas: até 7. */
export const WEAPON_POISON_HOURS = 12, ARROWS_PER_USE = 7;
