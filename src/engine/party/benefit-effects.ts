/**
 * Benefícios de equipe (Livro do Jogador pp.348–352) como efeitos nas fichas do grupo. Puro.
 * Cada linha diz QUEM recebe (todos, só o líder da tarefa ou só os companheiros) e, quando o livro condiciona só à presença na cena,
 * uma REGRA de presença que liga o efeito sozinho: «grupo» (todo o grupo na cena), «lider» (um líder na cena), «aliado» (outro membro na cena).
 * Linha com regra cumprida entra SEM «quando» (vale sozinha, aparece na ficha e nas rolagens); sem regra, ou com a regra ainda não cumprida,
 * entra COM «quando» (fica desligada na janela de rolagem e o jogador liga na hora, ADR-061).
 * Benefícios sem número que o motor entenda (condição, manobra, reação, efeito sobre inimigos) entram só com o lembrete (texto do livro).
 * Nenhum valor aqui é inventado: todos vêm do texto do livro.
 */
export type Who = "all" | "leader" | "others";
export type Presence = "" | "grupo" | "lider" | "aliado";
export interface FxDef { readonly who: Who; readonly rule: Presence; readonly line: string }
const k = (name: string): string => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const d = (who: Who, rule: Presence, line: string): FxDef => ({ who, rule, line });
/** «{N}» = companheiros do líder (máximo 5), só para «Carga Acumulada». */
const RAW: Readonly<Record<string, readonly FxDef[]>> = {
  "Artistas Unidos": [d("leader", "grupo", "pericia:atuacao +5 moral | todo o grupo na cena aplaude o líder")],
  "Assobiar Baixinho": [d("all", "", "pericia:percepcao +1 moral | a até 9 m do líder"), d("all", "", "ca +2 moral | alertado pelo assobio, até o fim do turno")],
  "Atacar quem eu Mandar": [d("all", "", "ataque +1 moral | corpo a corpo, mesmo alvo do líder, na mesma rodada")],
  "Apontar o Alvo": [d("others", "", "ataque +1 competencia | arma à distância, começou o turno a 1,5 m do líder")],
  "Aventureiros Focados": [d("all", "", "resistencia +3 competencia | contra efeito de exaustão, grupo junto na cena")],
  "Bater em Retirada": [d("others", "", "ca +3 sorte | correndo, contra ataque de oportunidade (agiu depois do líder)")],
  "Carga Acumulada": [d("all", "", "ataque +{N} competencia | mesmo alvo do líder, líder agiu primeiro (+1 por companheiro, máx. +5)")],
  "Cavalaria Pesada": [d("others", "", "pericia:cavalgar +2 moral | líder montado a 9 m+ de aliado"), d("all", "", "ataque +1 competencia | corpo a corpo, montado")],
  "Caçar Inimigos": [d("others", "", "ataque +2 moral | alvo ferido pelo líder (3+ de dano), nesta rodada")],
  "Conhecimento Compartilhado": [d("leader", "aliado", "pericias:conhecimento +2 moral | com um aliado na cena")],
  "Emboscada Astuta": [d("all", "", "dano +1d6 | rodada surpresa antes dos oponentes, corpo a corpo ou à distância")],
  "Esquadrão Anti-armadilha": [d("others", "", "reflexo +1 moral | evitar armadilha, vendo o líder")],
  "Espírito de Guerra": [d("all", "grupo", "dano +1 | todos na cena, vendo-se"), d("all", "", "dano-magia +1 | magia com jogada de ataque, todos na cena")],
  "Flanqueadores por Experiência": [d("all", "", "ataque +1 moral | flanqueando entre si")],
  "Incentivar Investida": [d("others", "", "ataque +4 moral | investida aconselhada pelo líder (ação rápida)")],
  "Juntem-se para Conversarmos": [d("all", "", "pericias:conhecimento +4 competencia | após 4 min de conversa")],
  "Líder de Escalada": [d("others", "", "pericia:atletismo +3 moral | líder foi o 1º e teve sucesso, nesta cena")],
  "Muralha de Aço": [d("others", "", "ca +1 intuicao | ajudou o líder na defesa total"), d("leader", "", "ca +2 moral | Defesa Total com dica de um aliado")],
  "Ouça a minha Voz": [d("all", "", "vontade +4 moral | compulsão mental, após o grito do grupo")],
  "Posicionamento Rápido": [d("all", "grupo", "iniciativa +2 moral | todos na mesma cena que o líder")],
  "Rotina de Acampamento": [d("all", "", "pericia:investigacao +2 moral | patrulhando o acampamento")],
  "Se Movimentando Taticamente": [d("all", "aliado", "deslocamento +1,5 | durante a cena, vendo-se")],
  "Treinamento Médico": [d("others", "lider", "pericia:medicina +2 moral | na presença do líder"), d("leader", "", "pericia:medicina vantagem | teste de medicina em um membro do grupo")],
  "Vasculhar Ambientes": [d("leader", "", "pericia:investigacao +2 moral | grupo vasculhando o ambiente"), d("others", "", "pericia:investigacao +1 moral | grupo vasculhando o ambiente")]
};
const MAP = new Map(Object.entries(RAW).map(([n, l]) => [k(n), l]));
/** Definições do benefício (vazio = só o lembrete com o texto). */
export const benefitFxDefs = (name: string): readonly FxDef[] => MAP.get(k(name)) ?? [];
/** Todas as linhas do benefício, sem separar por pessoa (só manual, como referência e teste). */
export const benefitFxLines = (name: string): string => benefitFxDefs(name).map(x => x.line.replace("{N}", "1")).join("\n");
export const BENEFIT_FX_NAMES: readonly string[] = Object.freeze(Object.keys(RAW));
export const TEAM_FX_PREFIX = "team-";
/** Nome do efeito na lista da ficha. */
export const teamFxName = (name: string): string => `Equipe: ${name}`;
export interface DesiredFx { readonly id: string; readonly spell: string; readonly lines: string; readonly note: string }
/** Situação de UMA ficha neste momento (a cena é decidida fora, no Foundry). */
export interface MemberCtx { readonly isLeader: boolean; readonly present: { readonly grupo: boolean; readonly lider: boolean; readonly aliado: boolean }; readonly companions: number }
const NO_CTX: MemberCtx = { isLeader: false, present: { grupo: false, lider: false, aliado: false }, companions: 1 };
/** Linha pronta: com a regra cumprida tira o «| quando» (vale sozinha); senão deixa para o jogador ligar. */
export function fxLine(def: FxDef, ctx: MemberCtx): string {
  const text = def.line.replace("{N}", String(Math.max(1, Math.min(5, ctx.companions))));
  return def.rule && ctx.present[def.rule] ? text.split("|")[0]!.trim() : text;
}
/** O líder muda de benefício para benefício (quem cumpre o requisito de líder daquele). Presença: ver `MemberCtx`.
 * O que UMA ficha do grupo deve ter: um efeito por benefício escolhido (só as linhas que são dela). */
export function desiredBenefitFx(chosen: readonly { readonly id: string; readonly name: string; readonly body: string; readonly isLeader?: boolean; /** há um líder DESTE benefício na cena */ readonly leaderHere?: boolean }[], base: Omit<MemberCtx, "isLeader"> = NO_CTX): DesiredFx[] {
  return chosen.map(b => { const ctx: MemberCtx = { ...base, isLeader: b.isLeader === true, present: { ...base.present, lider: base.present.aliado && b.leaderHere === true } }; return {
    id: TEAM_FX_PREFIX + b.id, spell: teamFxName(b.name), note: b.body.replace(/\s+/g, " ").trim().slice(0, 560),
    lines: benefitFxDefs(b.name).filter(x => x.who === "all" || (x.who === "leader" ? ctx.isLeader : !ctx.isLeader)).map(x => fxLine(x, ctx)).join("\n")
  }; });
}
/** Mudanças para uma ficha: devolve a lista nova ou null se já está certa. */
export function syncTeamFx<T extends { readonly id: string; readonly spell: string; readonly lines: string; readonly endsAt: number | null; readonly casterName: string; readonly note?: string }>(current: readonly T[], desired: readonly DesiredFx[], caster: string): (T | { id: string; spell: string; lines: string; endsAt: null; casterName: string; note: string })[] | null {
  const mine = current.filter(f => f.id.startsWith(TEAM_FX_PREFIX));
  const same = mine.length === desired.length && desired.every(x => mine.some(f => f.id === x.id && f.lines === x.lines && f.spell === x.spell && (f.note ?? "") === x.note));
  if (same) return null;
  return [...current.filter(f => !f.id.startsWith(TEAM_FX_PREFIX)), ...desired.map(x => ({ id: x.id, spell: x.spell, lines: x.lines, endsAt: null, casterName: caster, note: x.note }))];
}
