/**
 * Consequências biológicas (Livro do Jogador R95, p.374), só as três ligadas ao relógio. Motor puro; o tempo é o do mundo, em segundos.
 * - Fome/Sede: a cada 4 h sem comer e beber, teste de Fortitude natural CD 15 (+1 a cada teste seguinte); falhou = 1 ponto de exaustão.
 * - Privação do Sono: sem um ciclo de 6 h seguidas de sono, -2 Vontade/Fortitude/perícias e o mesmo teste (CD 15, 16…). O livro não diz de quanto em quanto
 *   tempo: usamos 24 h (hipótese [?], confirmar com Lucas).
 * - Cansaço de aventura: passadas 10 h fora de uma cidade (dormir não conta), 1 ponto de exaustão SEM teste; os próximos custam 14, 15, 18 e 22 h
 *   (acumulados: 10, 24, 39, 57 e 79 h).
 * «Morrer em 7 dias» não é automatizado (decisão de Lucas).
 */
export const HOUR = 3600;
export const EAT_EVERY = 4 * HOUR, SLEEP_EVERY = 24 * HOUR, SLEEP_CYCLE = 6 * HOUR;
export const ADVENTURE_HOURS: readonly number[] = Object.freeze([10, 24, 39, 57, 79]);
export type NeedKind = "eat" | "sleep" | "adventure";
export interface NeedsState {
  /** Quando comeram e beberam pela última vez (null = não contando). */ readonly eatSince: number | null; readonly eatFired: number;
  /** Quando dormiram um ciclo completo pela última vez (null = não contando). */ readonly sleepSince: number | null; readonly sleepFired: number;
  /** Início da aventura fora da cidade (null = na cidade). */ readonly advStart: number | null; readonly advFired: number;
  /** Segundos de sono dentro da aventura (não contam como tempo de aventura). */ readonly slept: number;
  /** Botão «Explorando» do relógio do mundo: só com ele ligado os lembretes são anunciados (cidades e vilas não gastam ração). */ readonly exploring: boolean;
}
export const EMPTY_NEEDS: NeedsState = Object.freeze({ eatSince: null, eatFired: 0, sleepSince: null, sleepFired: 0, advStart: null, advFired: 0, slept: 0, exploring: false });
export interface DueNeed { readonly kind: NeedKind; readonly index: number; readonly at: number; /** CD do teste de Fortitude; null = sem teste (aventura) */ readonly cd: number | null }
/** Tudo que já venceu até `now` e ainda não foi avisado, em ordem de horário. */
export function dueNeeds(s: NeedsState, now: number): DueNeed[] {
  const out: DueNeed[] = [];
  if (s.eatSince !== null) for (let n = s.eatFired + 1; s.eatSince + n * EAT_EVERY <= now && n < 200; n++) out.push({ kind: "eat", index: n, at: s.eatSince + n * EAT_EVERY, cd: 14 + n });
  if (s.sleepSince !== null) for (let n = s.sleepFired + 1; s.sleepSince + n * SLEEP_EVERY <= now && n < 200; n++) out.push({ kind: "sleep", index: n, at: s.sleepSince + n * SLEEP_EVERY, cd: 14 + n });
  if (s.advStart !== null) for (let n = s.advFired + 1; n <= ADVENTURE_HOURS.length; n++) { const at = s.advStart + s.slept + ADVENTURE_HOURS[n - 1]! * HOUR; if (at > now) break; out.push({ kind: "adventure", index: n, at, cd: null }); }
  return out.sort((a, b) => a.at - b.at);
}
/** Marca os avisos como dados (cada tipo avança até o maior índice). */
export function markFired(s: NeedsState, due: readonly DueNeed[]): NeedsState {
  const top = (k: NeedKind, cur: number): number => due.filter(d => d.kind === k).reduce((m, d) => Math.max(m, d.index), cur);
  return { ...s, eatFired: top("eat", s.eatFired), sleepFired: top("sleep", s.sleepFired), advFired: top("adventure", s.advFired) };
}
export const ate = (s: NeedsState, now: number): NeedsState => ({ ...s, eatSince: now, eatFired: 0 });
/** Dormiu um ciclo completo: zera o contador do sono; dentro de uma aventura, as 6 h de sono não contam como tempo de aventura. */
export const slept = (s: NeedsState, now: number): NeedsState => ({ ...s, sleepSince: now, sleepFired: 0, slept: s.advStart !== null ? s.slept + SLEEP_CYCLE : s.slept });
export const startAdventure = (s: NeedsState, now: number): NeedsState => ({ ...s, advStart: now, advFired: 0, slept: 0 });
/** Voltou a um local adequado (cidade): o cansaço da aventura recomeça do zero. */
export const backToTown = (s: NeedsState): NeedsState => ({ ...s, advStart: null, advFired: 0, slept: 0 });
/** Próximo horário (segundos do mundo) de cada necessidade, ou null. */
export function nextDue(s: NeedsState): Record<NeedKind, number | null> {
  return {
    eat: s.eatSince === null ? null : s.eatSince + (s.eatFired + 1) * EAT_EVERY,
    sleep: s.sleepSince === null ? null : s.sleepSince + (s.sleepFired + 1) * SLEEP_EVERY,
    adventure: s.advStart === null || s.advFired >= ADVENTURE_HOURS.length ? null : s.advStart + s.slept + ADVENTURE_HOURS[s.advFired]! * HOUR
  };
}
/**
 * Decide o que fazer quando o tempo avança `dt` segundos. Até 1 hora (relógio natural ou pulos de hora em hora): avisa cada horário vencido.
 * Pulo maior (+8 h, um dia, um mês): não há dezenas de avisos, só um resumo e os contadores seguem adiante.
 */
export function onTimeAdvance(s: NeedsState, before: number, now: number): { readonly mode: "none" | "each" | "summary"; readonly due: DueNeed[]; readonly next: NeedsState } {
  const due = dueNeeds(s, now); if (!due.length) return { mode: "none", due, next: s };
  return { mode: now - before <= HOUR ? "each" : "summary", due, next: markFired(s, due) };
}
