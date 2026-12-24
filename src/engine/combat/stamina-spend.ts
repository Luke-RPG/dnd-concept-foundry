/**
 * Gastos de estamina (Livro do Jogador R95, p.13). Puro, sem Foundry. Usar estamina é sempre uma ação livre (p.12).
 * Cada opção do livro vira um efeito temporário na linguagem de efeitos do sistema (ADR-061): a ficha soma o bônus nas rolagens
 * correspondentes e o efeito sai sozinho quando passa 1 rodada (6 s do relógio do mundo). Opções sem número a automatizar
 * (evitar efeito de crítico, % de livramento) só geram o aviso no chat.
 * Interpretação (a confirmar com Lucas, ADR-080): «bônus de sorte» vale +1 por ponto gasto; «proporção de 2 pontos» vale +2 de dano
 * (ou +5%) a cada 2 pontos.
 */
export interface SpendChoice { readonly id: string; readonly label: string; readonly line: (n: number) => string }
export interface SpendOption {
  readonly id: string; readonly label: string; readonly when: string;
  readonly min: number; readonly max: number; readonly step: number;
  readonly choices?: readonly SpendChoice[];
  /** Linhas de efeito (ADR-061) para `points` pontos; vazio = só aviso. */
  readonly lines: (points: number, choice: string) => string;
  /** Texto do efeito mostrado no chat e na janela. */
  readonly effect: (points: number, choice: string) => string;
}
const luck = (n: number): string => `+${n} sorte`;
const line = (target: string, n: number, cond = ""): string => `${target} ${luck(n)}${cond ? ` | ${cond}` : ""}`;
const SAVES: readonly SpendChoice[] = [
  { id: "fortitude", label: "Fortitude", line: n => line("fortitude", n) }, { id: "reflexo", label: "Reflexo", line: n => line("reflexo", n) }, { id: "vontade", label: "Vontade", line: n => line("vontade", n) },
  { id: "for", label: "Teste de Força", line: n => line("atributo:for", n) }, { id: "des", label: "Teste de Destreza", line: n => line("atributo:des", n) }, { id: "con", label: "Teste de Constituição", line: n => line("atributo:con", n) }
];
const SKILLS: readonly SpendChoice[] = [{ id: "fisicas", label: "Perícia física", line: n => line("pericias:fisicas", n) }, { id: "mentais", label: "Perícia mental", line: n => line("pericias:mentais", n) }];
const pick = (cs: readonly SpendChoice[] | undefined, id: string): SpendChoice | undefined => cs?.find(c => c.id === id) ?? cs?.[0];
const simple = (id: string, label: string, when: string, min: number, max: number, mk: (n: number) => string, effect: (n: number) => string, step = 1): SpendOption =>
  ({ id, label, when, min, max, step, lines: n => mk(n), effect });

export const SPEND_OPTIONS: readonly SpendOption[] = [
  simple("ca", "Bônus de CA", "Ao usar Lutar na Defensiva ou Defesa Total", 1, 3, n => line("ca", n), n => `+${n} de sorte na CA`),
  { id: "save", label: "Bônus de Fortitude / Reflexo / Vontade / Atributo", when: "Em uma jogada de resistência ou teste de atributo físico", min: 1, max: 3, step: 1, choices: SAVES,
    lines: (n, c) => pick(SAVES, c)!.line(n), effect: (n, c) => `+${n} de sorte em ${pick(SAVES, c)!.label}` },
  simple("move", "Bônus de Movimentação", "+1,5 m no deslocamento total por ponto", 1, 3, n => `deslocamento +${n * 1.5}`, n => `+${(n * 1.5).toString().replace(".", ",")} m de deslocamento`),
  { id: "skill", label: "Bônus de Perícia", when: "Em uma jogada de perícia física ou mental", min: 1, max: 3, step: 1, choices: SKILLS, lines: (n, c) => pick(SKILLS, c)!.line(n), effect: (n, c) => `+${n} de sorte em ${pick(SKILLS, c)!.label.toLowerCase()}` },
  { id: "critAvoid", label: "Livramento Ofensivo", when: "Evita por completo um efeito da tabela de crítico contra você", min: 3, max: 3, step: 1, lines: () => "", effect: () => "evita um efeito da tabela de crítico contra si (o Mestre aplica)" },
  simple("critDamage", "Bônus de Dano Crítico/Brutal", "Ao conseguir uma jogada de dano crítica ou brutal", 1, 9, n => line("dano", n, "em dano crítico ou brutal"), n => `+${n} de dano em dano crítico ou brutal`),
  simple("dr", "Bônus de Redução de Dano", "RD x/- por ponto gasto", 1, 3, n => `rd ${n}`, n => `RD ${n}/-`),
  simple("maneuver", "Bônus de Manobra", "Em uma jogada de Agarrar ou Encontrão", 1, 3, n => line("ataque", n, "Agarrar ou Encontrão"), n => `+${n} de sorte em Agarrar ou Encontrão`),
  simple("initiative", "Bônus de Iniciativa", "Em uma jogada de iniciativa", 1, 5, n => line("iniciativa", n), n => `+${n} de sorte na iniciativa`),
  simple("hit", "Bônus de Acerto", "Em uma jogada de acerto corpo a corpo, à distância ou de toque de magia", 1, 5, n => line("ataque", n), n => `+${n} de sorte no acerto`),
  simple("offensive", "Bônus Ofensivo", "Ao usar a manobra Lutar na Ofensiva", 1, 3, n => line("ataque", n, "Lutar na Ofensiva"), n => `+${n} de acerto com Lutar na Ofensiva`),
  simple("twoHanded", "Bônus de Dano Duplo", "Armas de duas mãos (corpo a corpo ou de longo alcance): +2 de dano a cada 2 pontos (máx. 6)", 2, 6, n => line("dano", n, "arma de duas mãos"), n => `+${n} de dano com arma de duas mãos`, 2),
  simple("magicDamage", "Bônus de Dano Mágico", "Ao conjurar magia ofensiva: +2 de dano a cada 2 pontos (máx. 8)", 2, 8, n => `dano-magia +${n} | magia ofensiva`, n => `+${n} de dano em magia ofensiva`, 2),
  { id: "critSave", label: "Livramento Crítico/Brutal", when: "+5% de evitar ataque crítico ou brutal a cada 2 pontos (máx. 6; teto total de 95%)", min: 2, max: 6, step: 2, lines: () => "", effect: n => `+${(n / 2) * 5}% de chance de evitar crítico/brutal (o Mestre aplica; teto de 95%)` }
];
export const spendOption = (id: string): SpendOption | undefined => SPEND_OPTIONS.find(o => o.id === id);
/** Pontos válidos para a opção (dentro do intervalo, no passo do livro) e que a pessoa tenha. */
export function validSpend(o: SpendOption, points: number, available: number | null): string | null {
  if (!Number.isInteger(points)) return "pontos";
  if (points < o.min || points > o.max || (points - o.min) % o.step !== 0) return "faixa";
  if (available === null || points > available) return "saldo";
  return null;
}
/** Resultado de gastar: nova estamina, linhas do efeito e texto para o chat. */
export function planSpend(o: SpendOption, points: number, choice: string, available: number): { remaining: number; lines: string; effect: string; fxName: string } {
  const c = pick(o.choices, choice);
  return { remaining: available - points, lines: o.lines(points, c?.id ?? ""), effect: o.effect(points, c?.id ?? ""), fxName: `Estamina: ${o.label}${c && o.choices ? " — " + c.label : ""}` };
}
/** O efeito dura 1 rodada: 6 s a partir do instante atual do mundo. */
export const SPEND_SECONDS = 6;
/** Descanso longo (decisão de Lucas, 21/12/2026: o botão de descanso longo faz tudo): recupera a estamina inteira. */
export const longRestStamina = (_current: number, max: number): number => max;
/** Efeitos de estamina gasta (nome começa assim) saem no descanso longo. */
export const SPEND_FX_PREFIX = "Estamina: ";
