/**
 * Espaços de magia adicionais pelo atributo de conjuração (Livro do Jogador, cap. I, p.5–7; tabela «Magias Adicionais»).
 * Toda classe que conjura (decisão de Lucas, 21/12/2026) ganha espaços extras por círculo conforme o modificador do seu atributo de conjuração (o da própria classe).
 * A tabela vale para modificadores de +1 a +24 (valor 12 a 59); a fórmula abaixo reproduz todas as linhas dela e continua o mesmo padrão acima
 * (ADR-079). Atributo 1–9 (modificador −5 a −1) = «incapaz de conjurar magia» (aviso, sem automatizar a perda das magias).
 * Pura, sem Foundry.
 */
/** Espaços adicionais por círculo (índice 0 = truques, sempre 0) para um modificador de atributo. */
export function abilityBonusSlots(mod: number): number[] {
  const out = new Array<number>(10).fill(0);
  if (!Number.isFinite(mod)) return out;
  for (let c = 1; c <= 9; c++) out[c] = mod >= c ? Math.floor((mod - c) / 4) + 1 : 0;
  return out;
}
/** Valor do atributo (não o modificador) que torna a pessoa incapaz de conjurar: 9 ou menos. */
export const cannotCast = (score: number): boolean => Number.isFinite(score) && score <= 9;
