/**
 * Manobras de postura (Livro do Jogador R95, p.361): Lutar na Defensiva («Defesa Parcial» no jogo), Lutar na Ofensiva e Defesa Total. Motor puro.
 * - Defensiva e Ofensiva: ação livre; valem até o jogador sair delas no fim de um dos seus turnos.
 * - Defesa Total: ação padrão; +4 de sorte na CA até o INÍCIO do próximo turno de quem a usou. Não combina com Lutar na Defensiva.
 * Os números (CA, ataque, reflexo, deslocamento) ficam na condição de mesmo nome (tabela de condições); aqui só a lógica de ligar/desligar.
 */
export type StanceId = "defensiva" | "ofensiva" | "defesa-total";
export interface StanceDef { readonly id: StanceId; readonly condition: string; readonly label: string; readonly cost: "free" | "standard"; readonly expires: "manual" | "next-turn"; readonly excludes: readonly StanceId[]; readonly situation: "defensiva" | "defesa-total" | null }
export const STANCES: readonly StanceDef[] = Object.freeze([
  { id: "defensiva", condition: "Lutar na Defensiva", label: "Defesa Parcial", cost: "free", expires: "manual", excludes: ["defesa-total", "ofensiva"], situation: "defensiva" },
  { id: "ofensiva", condition: "Lutar na Ofensiva", label: "Lutar na Ofensiva", cost: "free", expires: "manual", excludes: ["defensiva", "defesa-total"], situation: null },
  { id: "defesa-total", condition: "Defesa Total", label: "Defesa Total", cost: "standard", expires: "next-turn", excludes: ["defensiva", "ofensiva"], situation: "defesa-total" }
]);
export const stanceOf = (id: string): StanceDef | undefined => STANCES.find(s => s.id === id);
export interface StancePlan { readonly turnOn: readonly StanceDef[]; readonly turnOff: readonly StanceDef[]; readonly situations: readonly string[] }
/**
 * `active` = nomes das condições ativas; `situations` = situações já ligadas na ficha. Ligar uma postura desliga as que ela exclui; desligar só desliga a própria.
 * Devolve o que ligar, o que desligar e a lista final de situações (para gravar em `system.situations`).
 */
export function planStance(id: StanceId, active: readonly string[], situations: readonly string[]): StancePlan {
  const def = stanceOf(id)!, on = active.includes(def.condition), sit = new Set(situations);
  const turnOff: StanceDef[] = [], turnOn: StanceDef[] = [];
  if (on) turnOff.push(def);
  else { turnOn.push(def); for (const x of def.excludes) { const o = stanceOf(x)!; if (active.includes(o.condition)) turnOff.push(o); } }
  for (const d of turnOff) if (d.situation) sit.delete(d.situation);
  for (const d of turnOn) if (d.situation) sit.add(d.situation);
  return { turnOn, turnOff, situations: [...sit] };
}
/** Posturas que acabam no início do turno de quem as usou (Defesa Total). */
export const expiringAtTurnStart = (active: readonly string[]): StanceDef[] => STANCES.filter(s => s.expires === "next-turn" && active.includes(s.condition));
