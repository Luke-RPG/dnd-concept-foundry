/**
 * ADR-070 (0.42) — talentos metamágicos com efeito numérico. O jogador marca ao conjurar; o ajuste de nível («ocupa N níveis acima»)
 * exige espaço de círculo ≥ círculo da magia + soma dos ajustes. Dados e regras do Livro (talentos metamágicos); sem código de conteúdo. Puro.
 */
export interface MetaDef {
  readonly id: string; readonly name: string; readonly adj: number;
  /** dados rolam o máximo */ readonly maximize?: boolean;
  /** soma 50% (0.5) ou o dobro do máximo (1) ao dano numérico */ readonly extra?: number;
  readonly durationMult?: number; readonly areaMult?: number; readonly dc?: number; readonly extraDice?: string; readonly flatPerCircle?: number;
  /** metade dos dados da cura rola o máximo */ readonly healHalfMax?: boolean; /** alvo da cura ganha PV temporários iguais à cura (5 rodadas) */ readonly healTemp?: boolean; /** linhas aplicadas ao alvo junto, por N segundos (Guardiã) */ readonly guard?: boolean; /** pós-acerto automático: antidefesa, lentidao, ecoante, envenenada, enredamento */ readonly hit?: string; /** cura remove estes estados (Acolhedora) */ readonly healCure?: readonly string[];
  /** zera o ajuste de nível de todas as metamagias marcadas (Magia Perfeita) */ readonly free?: boolean;
  readonly note: string; readonly noNumeric?: boolean;
}
const n = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const METAMAGIC: readonly MetaDef[] = [
  { id: "maximizar", name: "Maximizar Magia", adj: 3, maximize: true, noNumeric: true, note: "Dados de dano no máximo." },
  { id: "potencializar", name: "Potencializar Magia", adj: 2, extra: 0.5, noNumeric: true, note: "Dano numérico +50%." },
  { id: "intensificar", name: "Intensificar Magia", adj: 6, maximize: true, extra: 1, noNumeric: true, note: "Dano no máximo e depois dobrado (cura, alvos e área à mão)." },
  { id: "prolongar", name: "Prolongar Magia", adj: 1, durationMult: 2, note: "Duração dobrada." },
  { id: "dilatar", name: "Dilatar Magia", adj: 3, areaMult: 2, note: "Área dobrada." },
  { id: "ampliar", name: "Ampliar Magia", adj: 1, note: "Alcance dobrado (à mão)." },
  { id: "acelerar", name: "Acelerar Magia", adj: 4, note: "Conjurada com ação rápida." },
  { id: "explosiva", name: "Magia Explosiva", adj: 3, extraDice: "1d10", note: "+1d10 de dano; empurra 3 m (Força CD 22). Só magia ofensiva em área." },
  { id: "corrompida", name: "Magia Corrompida", adj: 1, flatPerCircle: 1, note: "+1 de dano necrótico por círculo (+1d8 se caótico: à mão)." },
  { id: "perturbadora", name: "Magia Perturbadora", adj: 1, dc: 3, note: "Alvos com -3 nos testes de resistência (CD +3)." },
  { id: "persistente", name: "Magia Persistente", adj: 2, note: "Quem passar no teste de resistência rola outro." },
  { id: "seletiva", name: "Magia Seletiva", adj: 4, note: "Exclui alvos da área (mod. de Inteligência)." },
  { id: "estilhaco", name: "Estilhaço Convergente", adj: 2, note: "Até dois oponentes a 6 m do alvo sofrem 1/3 do dano." },
  { id: "antidefesa", name: "Magia de Antidefesa", adj: 2, hit: "antidefesa", note: "Alvo que sofrer 10+ de dano perde 2 de CA por 3 rodadas (acumula)." },
  { id: "lentidao", name: "Magia de Lentidão", adj: 2, hit: "lentidao", note: "Alvo que sofrer 10+ de dano perde 3 m de deslocamento por 3 rodadas (acumula)." },
  { id: "ecoante", name: "Magia Ecoante", adj: 1, hit: "ecoante", note: "Área ofensiva: 4d6 de energia sem teste a quem seguir na área no início do próximo turno do conjurador (o sistema rola; aplique à mão)." },
  { id: "envenenada", name: "Magia Envenenada", adj: 3, hit: "envenenada", note: "Área ofensiva: Fortitude CD 22 ou 3 de ácido e um veneno de contato aleatório (à mão)." },
  { id: "enredamento", name: "Magia de Enredamento", adj: 1, hit: "enredamento", note: "Área ofensiva: quem sofrer dano faz Reflexo CD 15+metade do nível ou perde todo o deslocamento até o fim do próximo turno." },
  { id: "vincular", name: "Vincular Vida Mágica", adj: 5, note: "Conjurador recupera metade do dano causado." },
  { id: "necromantico", name: "Necromântico", adj: 4, hit: "necromantico", note: "Quem sofrer dano perde 1d6 de um atributo à escolha do conjurador por 1 hora (automático)." },
  { id: "corpo-amigo", name: "Corpo Amigo", adj: 1, note: "Magia pessoal conjurada num aliado tocado." },
  { id: "disfarcar", name: "Disfarçar Magia", adj: 1, note: "Não pode ser identificada nem contra-magia." },
  { id: "ectoplasmica", name: "Magia Ectoplásmica", adj: 1, note: "Afeta 100% criaturas etéreas/incorpóreas." },
  { id: "evitar-materiais", name: "Evitar Materiais", adj: 1, note: "Material de até 900 PO custa 1 PO." },
  { id: "guardia", name: "Magia Guardiã", adj: 1, guard: true, note: "Alvos de bônus numérico ganham +2 CA, +2 resistências e RD 7/- por 5 rodadas (automático em magia com efeito)." },
  { id: "acolhedora", name: "Magia Acolhedora", adj: 1, healCure: ["assustado", "abalado", "apavorado", "paralisado", "confuso"], note: "Cura remove assustado, abalado, apavorado, paralisado e confuso (automático nos efeitos com esses estados)." },
  { id: "temporaria-vital", name: "Magia Temporária Vital", adj: 1, healTemp: true, note: "Alvo da cura ganha PV temporários iguais à cura por 5 rodadas (automático em magias de cura)." },
  { id: "assegurada", name: "Cura Assegurada", adj: 1, healHalfMax: true, note: "Metade dos dados de cura divina [Cura] rola o máximo (automático em magias de cura)." },
  { id: "ritual-sombrio", name: "Ritual Sombrio", adj: 0, durationMult: 2, dc: 1, note: "Ação livre ao conjurar (gasta 1 uso): a magia vira ação total, dobra a duração e, se ofensiva, +1 na CD." },
  { id: "perfeita", name: "Magia Perfeita", adj: 0, free: true, note: "Gasta 1 uso: os talentos metamágicos marcados não ocupam níveis acima (magia de até 9º círculo)." },
  { id: "colossal", name: "Cura Colossal", adj: 3, note: "Alvo com 30% ou menos dos PV recupera todos." }
];
const BY_NAME = new Map(METAMAGIC.map(m => [n(m.name), m]));
export const metaByFeatName = (name: string): MetaDef | null => BY_NAME.get(n(name)) ?? null;
export interface MetaTotal { readonly hits: readonly string[]; readonly guard: boolean; readonly healCure: readonly string[]; readonly healHalfMax: boolean; readonly healTemp: boolean; readonly adj: number; readonly maximize: boolean; readonly extra: number; readonly durationMult: number; readonly areaMult: number; readonly dc: number; readonly extraDice: readonly string[]; readonly flatPerCircle: number; readonly notes: readonly string[]; readonly error: string | null }
/** Soma as metamagias marcadas; Maximizar/Potencializar/Intensificar não se combinam entre si (livro). */
export function combineMeta(sel: readonly MetaDef[]): MetaTotal {
  const numeric = sel.filter(m => m.noNumeric);
  return { hits: sel.flatMap(m => m.hit ? [m.hit] : []), guard: sel.some(m => m.guard), healCure: sel.flatMap(m => m.healCure ?? []), healHalfMax: sel.some(m => m.healHalfMax), healTemp: sel.some(m => m.healTemp), adj: sel.some(m => m.free) ? 0 : sel.reduce((a, m) => a + m.adj, 0), maximize: sel.some(m => m.maximize), extra: Math.max(0, ...sel.map(m => m.extra ?? 0)), durationMult: sel.reduce((a, m) => a * (m.durationMult ?? 1), 1), areaMult: sel.reduce((a, m) => a * (m.areaMult ?? 1), 1),
    dc: sel.reduce((a, m) => a + (m.dc ?? 0), 0), extraDice: sel.flatMap(m => m.extraDice ? [m.extraDice] : []), flatPerCircle: sel.reduce((a, m) => a + (m.flatPerCircle ?? 0), 0), notes: sel.map(m => `${m.name} (+${m.adj}): ${m.note}`),
    error: numeric.length > 1 ? "Maximizar, Potencializar e Intensificar não se combinam." : null };
}
/** Dano extra do «potencializar»/«intensificar»: sobre a soma dos dados (e do fixo no potencializar). */
export function metaExtraDamage(diceSum: number, flat: number, m: Pick<MetaTotal, "extra" | "maximize">): number {
  if (!m.extra) return 0;
  return m.extra === 1 ? diceSum : Math.floor((diceSum + flat) * m.extra);
}
