/** Menu do sistema (ADR-092): ajudantes puros da linha do tempo (sem Foundry). */

/** «Ano 1.114» (separador de milhar à brasileira, sem depender do idioma do navegador). */
export function yearText(y: number): string {
  const s = String(Math.abs(Math.trunc(y))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Ano ${y < 0 ? "−" : ""}${s}`;
}

/** Passo «bonito» entre marcas do eixo, para que fiquem a pelo menos `minPx` de distância. */
export function tickStep(ppy: number, minPx = 70): number {
  const raw = minPx / ppy;
  const pow = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * pow >= raw) return Math.max(1, m * pow);
  return Math.max(1, 10 * pow);
}

/** Distribui os marcadores em faixas (0, 1, 2…) para os rótulos não se sobreporem. `xs` em pixels, em ordem; `width` é a largura do rótulo. */
export function assignLanes(xs: number[], width: number, lanes = 3): number[] {
  const end: number[] = Array(lanes).fill(-Infinity);
  return xs.map(x => {
    let best = 0;
    for (let l = 0; l < lanes; l++) { if (x - end[l]! >= width) { best = l; break; } if (end[l]! < end[best]!) best = l; }
    end[best] = x; return best;
  });
}
