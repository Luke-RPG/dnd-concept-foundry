/** Plano puro da importação do catálogo (compêndio → mundo): ordem das pastas, lotes e o que ainda falta. Sem Foundry, para ser testado. */
export interface PastaLeve { _id: string; folder?: string | null }

/** Pastas com a mãe sempre antes das filhas (o Foundry exige a mãe já criada). Mãe que não existe na lista é tratada como raiz. */
export function pastasMaesPrimeiro<T extends PastaLeve>(pastas: T[]): T[] {
  const ids = new Set(pastas.map(p => p._id)), feitas = new Set<string>(), saida: T[] = [];
  let restantes = pastas.slice();
  while (restantes.length) {
    const prontas = restantes.filter(p => !p.folder || !ids.has(p.folder) || feitas.has(p.folder));
    if (!prontas.length) { saida.push(...restantes); break; }   // ciclo (não deve existir): grava como está
    for (const p of prontas) { feitas.add(p._id); saida.push(p); }
    restantes = restantes.filter(p => !feitas.has(p._id));
  }
  return saida;
}
export function emLotes<T>(lista: T[], tamanho: number): T[][] {
  const n = Math.max(1, Math.floor(tamanho)), saida: T[][] = [];
  for (let i = 0; i < lista.length; i += n) saida.push(lista.slice(i, i + n));
  return saida;
}
/** Só o que ainda não existe no mundo: o Foundry sobrescreve documentos com o mesmo ID, então quem já existe fica intocado. */
export const soOsQueFaltam = <T extends { _id: string }>(docs: T[], existentes: ReadonlySet<string>): T[] => docs.filter(d => !existentes.has(d._id));
