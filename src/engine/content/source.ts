/**
 * Fonte de todo item (decisão de Lucas, 19/12/2026): "<Nome do livro>_<versão>, p.<página>" — ex.: "DnD Concept_95, p.275",
 * "Livro dos Itens Mágicos_09, p.73", "Livro das Magias Arcanas_23, p.34". O Livro do Jogador R95 chama-se "DnD Concept_95".
 */
export const SOURCE_PATTERN = /^[^_,]+_\d{2,3}, p\.\d{1,4}(?:-\d{1,4})?$/;
export const SOURCE_EXAMPLE = "DnD Concept_95, p.275";
/** Mensagem de erro (ou null se a fonte é válida). Vazia só é aceita quando `required` é falso. */
export function checkSource(value: string, required: boolean): string | null {
  const v = value.trim();
  if (v === "") return required ? `a fonte é obrigatória (livro, versão e página, ex.: "${SOURCE_EXAMPLE}")` : null;
  return SOURCE_PATTERN.test(v) ? null : `fonte "${v}" fora do padrão; use "Nome do livro_versão, p.página" (ex.: "${SOURCE_EXAMPLE}")`;
}
/** Nome de livro limpo a partir do nome do arquivo: tira ".pdf", troca " - " por espaço, "D&D" por "DnD" e "_R23" por "_23". */
export function bookLabel(fileName: string): string {
  let base = fileName.replace(/\.pdf$/i, "").trim();
  if (/^Livro do Jogador\s*-\s*D&D Concept/i.test(base)) base = base.replace(/^Livro do Jogador\s*-\s*D&D Concept/i, "DnD Concept");
  else base = base.replace(/\s*-\s*D&D Concept/i, "").replace(/\s*-\s*/g, " ");
  base = base.replace(/\s+/g, " ").trim();
  const m = /^(.*?)[\s_]*R_?(\d{2,3})$/i.exec(base);
  return m ? `${m[1]!.replace(/[_\s]+$/, "").trim()}_${m[2]}` : base;
}
