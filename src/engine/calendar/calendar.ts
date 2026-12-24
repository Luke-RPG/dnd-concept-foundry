/**
 * Calendário do mundo (pedido de Lucas, 21/12/2026). Puro, sem Foundry.
 * Mesma estrutura do calendário gregoriano (12 meses de 28 a 31 dias, ano bissexto de 4 em 4, semana de 7 dias, estações e luas);
 * só os nomes dos meses são próprios do mundo ("Mês da Morada" = janeiro). O Foundry 14 já tem relógio de mundo (`game.time`) e calendário
 * (`CONFIG.time.worldCalendarConfig`): aqui só entram a configuração, a aritmética de datas, as luas e os eventos.
 */
export const MONTH_NAMES = ["Mês da Morada", "Mês do Sulcar", "Mês do Tronco", "Mês da Flor", "Mês da Dríade", "Mês do Ceifador", "Mês da Colheita", "Mês da Cabra", "Mês do Trigo", "Mês da Semente", "Mês do Caçador", "Mês do Ferreiro"] as const;
export const MONTH_SHORT = ["Morada", "Sulcar", "Tronco", "Flor", "Dríade", "Ceifador", "Colheita", "Cabra", "Trigo", "Semente", "Caçador", "Ferreiro"] as const;
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
export const WEEKDAYS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"] as const;
export const SEASONS = ["Primavera", "Verão", "Outono", "Inverno"] as const;
export const LEAP_START = 8, LEAP_INTERVAL = 4;
export const SECONDS = { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800 } as const;
export const SECONDS_PER_DAY = 86400;

/** Configuração entregue ao Foundry (`CONFIG.time.worldCalendarConfig`). */
export function calendarConfig(): Record<string, unknown> {
  return {
    name: "Calendário de DnD Concept", description: "Calendário gregoriano com os nomes de mês do mundo.",
    years: { yearZero: 0, firstWeekday: 0, leapYear: { leapStart: LEAP_START, leapInterval: LEAP_INTERVAL } },
    months: { values: MONTH_NAMES.map((name, i) => ({ name, abbreviation: MONTH_SHORT[i], ordinal: i + 1, days: MONTH_DAYS[i], ...(i === 1 ? { leapDays: 29 } : {}) })) },
    days: { values: WEEKDAYS.map((name, i) => ({ name, abbreviation: name.slice(0, 3), ordinal: i + 1, ...(i >= 5 ? { isRestDay: true } : {}) })), daysPerYear: 365, hoursPerDay: 24, minutesPerHour: 60, secondsPerMinute: 60 },
    seasons: { values: [{ name: "Primavera", monthStart: 3, monthEnd: 5 }, { name: "Verão", monthStart: 6, monthEnd: 8 }, { name: "Outono", monthStart: 9, monthEnd: 11 }, { name: "Inverno", monthStart: 12, monthEnd: 2 }] }
  };
}

export interface DateParts { readonly year: number; readonly month: number; readonly day: number }   // mês 1–12, dia 1–31
/** Mesma regra do Foundry (`CalendarData.isLeapYear`). */
export const isLeapYear = (year: number): boolean => year >= LEAP_START && (year - LEAP_START) % LEAP_INTERVAL === 0;
export const daysInMonth = (year: number, month: number): number => (month === 2 && isLeapYear(year) ? 29 : MONTH_DAYS[month - 1] ?? 0);
export const daysInYear = (year: number): number => (isLeapYear(year) ? 366 : 365);
/** Dia do ano começando em 0 (é o `day` que o Foundry usa nos componentes de tempo). */
export function dayOfYear(d: DateParts): number { let n = 0; for (let m = 1; m < d.month; m++) n += daysInMonth(d.year, m); return n + d.day - 1; }
export const validDate = (d: DateParts): boolean => Number.isInteger(d.year) && Number.isInteger(d.month) && Number.isInteger(d.day) && d.month >= 1 && d.month <= 12 && d.day >= 1 && d.day <= daysInMonth(d.year, d.month);
/** Soma meses ou anos mantendo o dia (se o mês de chegada for menor, fica no último dia: 31 de Morada + 1 mês = 28/29 de Sulcar). */
export function shiftDate(d: DateParts, unit: "month" | "year", n: number): DateParts {
  let year = d.year, month = d.month;
  if (unit === "year") year += n; else { const idx = year * 12 + (month - 1) + n; year = Math.floor(idx / 12); month = (((idx % 12) + 12) % 12) + 1; }
  return { year, month, day: Math.min(d.day, daysInMonth(year, month)) };
}
/** Dia da semana (0 = segunda) de uma data, contando os dias desde o ano 0 como o Foundry faz (`firstWeekday` 0). */
export function weekdayOf(d: DateParts): number {
  let days = 0; const y = d.year;
  if (y > 0) { let leaps = 0; if (y > LEAP_START) leaps = Math.ceil((y - LEAP_START) / LEAP_INTERVAL); days = y * 365 + leaps; }
  return (((days + dayOfYear(d)) % 7) + 7) % 7;
}

/** Fases da lua (ciclo sinódico de 29,53 dias, como o céu da Terra). O ciclo começa com lua nova no dia 1 do ano 0 do calendário. */
export const SYNODIC_DAYS = 29.530588;
export const MOON_PHASES = ["Lua Nova", "Lua Crescente", "Quarto Crescente", "Crescente Gibosa", "Lua Cheia", "Minguante Gibosa", "Quarto Minguante", "Lua Minguante"] as const;
export interface MoonPhase { readonly index: number; readonly name: string; readonly age: number; readonly illumination: number }
export function moonPhase(worldSeconds: number): MoonPhase {
  const days = worldSeconds / SECONDS_PER_DAY, age = ((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS;
  const index = Math.floor((age / SYNODIC_DAYS) * 8 + 0.5) % 8;
  return { index, name: MOON_PHASES[index]!, age, illumination: (1 - Math.cos((2 * Math.PI * age) / SYNODIC_DAYS)) / 2 };
}

/** Evento do calendário. `year` nulo = todo ano. `time` vazio = o dia inteiro (avisa à 0 h). `secret` = só o Mestre vê. */
export interface CalendarEvent { readonly id: string; readonly title: string; readonly notes: string; readonly year: number | null; readonly month: number; readonly day: number; readonly time: string; readonly secret: boolean }
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
export function normalizeEvents(raw: unknown): CalendarEvent[] {
  if (!Array.isArray(raw)) return [];
  const out: CalendarEvent[] = [];
  for (const r of raw.slice(0, 500)) {
    if (!r || typeof r !== "object") continue; const e = r as Record<string, unknown>;
    const year = e.year === null || e.year === undefined ? null : Number(e.year), month = Number(e.month), day = Number(e.day);
    if (typeof e.id !== "string" || typeof e.title !== "string" || !e.title.trim()) continue;
    if (year !== null && !Number.isInteger(year)) continue;
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(day) || day < 1 || day > 31) continue;
    const time = typeof e.time === "string" && TIME_RE.test(e.time) ? e.time : "";
    out.push({ id: e.id, title: e.title.trim().slice(0, 80), notes: typeof e.notes === "string" ? e.notes.slice(0, 1000) : "", year, month, day, time, secret: e.secret === true });
  }
  return out;
}
/** O evento cai neste dia? (29 de Sulcar de um evento anual cai em 28 nos anos não bissextos, para não sumir.) */
export function eventOnDate(e: CalendarEvent, d: DateParts): boolean {
  if (e.year !== null && e.year !== d.year) return false;
  if (e.month !== d.month) return false;
  return e.day === d.day || (e.day > daysInMonth(d.year, d.month) && d.day === daysInMonth(d.year, d.month));
}
export const eventsOnDate = (events: readonly CalendarEvent[], d: DateParts, includeSecret: boolean): CalendarEvent[] =>
  events.filter(e => (includeSecret || !e.secret) && eventOnDate(e, d)).sort((a, b) => (a.time || "00:00").localeCompare(b.time || "00:00") || a.title.localeCompare(b.title, "pt-BR"));
/** Segundo do dia em que o evento dispara (sem hora = 0 h). */
export const eventSecondOfDay = (e: CalendarEvent): number => { const m = TIME_RE.exec(e.time); return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 : 0; };

/** Quantidades prontas dos botões do relógio: unidade e quantidade (positiva ou negativa). */
export const ADVANCE_PRESETS: readonly { readonly id: string; readonly label: string; readonly unit: "second" | "minute" | "hour" | "day" | "week" | "month" | "year"; readonly n: number }[] = [
  { id: "r1", label: "1 rodada (6 s)", unit: "second", n: 6 }, { id: "m1", label: "1 min", unit: "minute", n: 1 }, { id: "m10", label: "10 min", unit: "minute", n: 10 },
  { id: "h1", label: "1 h", unit: "hour", n: 1 }, { id: "h8", label: "8 h", unit: "hour", n: 8 }, { id: "d1", label: "1 dia", unit: "day", n: 1 },
  { id: "w1", label: "1 semana", unit: "week", n: 1 }, { id: "mo1", label: "1 mês", unit: "month", n: 1 }, { id: "y1", label: "1 ano", unit: "year", n: 1 }
];
export const UNIT_LABEL: Readonly<Record<string, string>> = { second: "segundos", minute: "minutos", hour: "horas", day: "dias", week: "semanas", month: "meses", year: "anos" };
/** Rodada de combate = 6 s (Livro do Jogador); `n` rodadas em segundos. */
export const ROUND_SECONDS = 6;
export const roundsToSeconds = (rounds: number): number => Math.trunc(rounds) * ROUND_SECONDS;

/** Estação (0 Primavera, 1 Verão, 2 Outono, 3 Inverno) de um mês 1–12: dez–fev inverno, mar–mai primavera, jun–ago verão, set–nov outono. */
export const seasonOfMonth = (month: number): 0 | 1 | 2 | 3 => (month >= 3 && month <= 5 ? 0 : month >= 6 && month <= 8 ? 1 : month >= 9 && month <= 11 ? 2 : 3);
export const SEASON_IDS = ["spring", "summer", "autumn", "winter"] as const;

/** Por que o relógio está (ou não) andando: "running" anda; os demais são os motivos de estar parado. */
export type ClockState = "running" | "stopped" | "foundryPause" | "combat";
export function clockState(o: { readonly running: boolean; readonly syncPause: boolean; readonly foundryPaused: boolean; readonly inCombat: boolean }): ClockState {
  if (!o.running) return "stopped";
  if (o.inCombat) return "combat";            // em combate o tempo só passa 6 s ao fim de cada rodada
  if (o.syncPause && o.foundryPaused) return "foundryPause";
  return "running";
}
/** Segundos inteiros do mundo a avançar após `elapsedMs` reais (tempo real, 1×; acumula a fração e limita saltos, como suspensão do computador, a 5 s reais). */
export function tickSeconds(elapsedMs: number, carry: number): { readonly whole: number; readonly carry: number } {
  const e = Math.max(0, Math.min(5000, Number.isFinite(elapsedMs) ? elapsedMs : 0)) / 1000, total = carry + e, whole = Math.floor(total + 1e-9);
  return { whole, carry: Math.max(0, total - whole) };
}
