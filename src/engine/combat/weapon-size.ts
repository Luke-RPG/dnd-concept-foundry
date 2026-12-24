/**
 * Dano da arma por tamanho de quem a empunha (tabelas de armas do Livro do Jogador, colunas «Dano (M)» e «Dano (G)»).
 * Criatura Grande ou maior usa a coluna G; Média ou menor, a M. O livro não lista colunas para Enorme em diante (usa-se G: decisão simples, ver CHANGELOG 0.51.1).
 * A troca só acontece quando o dado da ficha da arma é exatamente o dado M da tabela (arma com dado alterado à mão não é mexida). Pura.
 */
import { slugOf } from "../items/automation.js";
/** nome → [dado M, dado G]. Soqueiras (+1/+2) não mudam de tamanho e ficam de fora. */
const RAW: Readonly<Record<string, readonly [string, string]>> = {
  "Adaga": ["1d4", "1d6"], "Clava/Porrete": ["1d6", "1d8"], "Foice": ["1d6", "1d8"], "Lança Curta": ["1d6", "1d8"], "Maça Leve": ["1d6", "1d8"], "Maça Pesada": ["1d8", "2d6"], "Maça-Estrela": ["1d8", "2d6"],
  "Bordão/Cajado": ["1d6", "1d8"], "Lança": ["1d8", "2d6"], "Lança Longa": ["1d8", "2d6"], "Azagaia": ["1d6", "1d8"], "Besta Leve": ["1d8", "2d6"], "Besta Pesada": ["1d10", "2d8"], "Zarabatana": ["1d3", "1d4"],
  "Espada Curta": ["1d6", "1d8"], "Machadinha": ["1d6", "1d8"], "Martelo de Guerra Leve": ["1d8", "2d6"], "Espada Longa": ["1d8", "2d6"], "Machado de Batalha": ["1d8", "2d6"], "Mangual": ["1d8", "2d6"], "Rapieira": ["1d6", "1d8"], "Cimitarra": ["1d6", "1d8"], "Tridente Curto": ["1d6", "1d8"],
  "Montante": ["2d6", "3d6"], "Clava/Porrete Grande": ["1d10", "2d8"], "Lança de Cavalaria": ["1d10", "2d8"], "Machado Grande": ["1d12", "3d6"], "Mangual Pesado": ["1d10", "2d8"], "Martelo de Guerra Pesado": ["1d10", "2d8"], "Alabarda": ["1d8", "2d6"], "Tridente Longo": ["1d10", "2d8"], "Arco Curto": ["1d6", "1d8"], "Arco Longo": ["1d8", "2d6"],
  "Kukri": ["1d4", "1d6"], "Katar": ["1d6", "1d8"], "Chakram": ["1d8", "1d10"], "Disparadora de Pólvora": ["1d8", "1d10"], "Pistola de Pólvora": ["1d10", "2d10"], "Devastadora Férrea": ["1d12", "2d12"], "Trabuco": ["1d8", "1d10"], "Besta de Repetição": ["1d8", "1d10"],
  "Nunchaku": ["1d6", "1d8"], "Shuriken": ["1d4", "1d6"], "Espada Bastarda": ["1d10", "2d6"], "Machado Exótico Anão": ["1d8", "2d6"], "Sabre Serrilhado": ["1d6", "1d8"], "Chicote": ["1d4", "1d6"], "Gancho Kor": ["1d8", "1d10"],
  "Katana": ["2d8", "3d8"], "Kusarigama": ["2d6", "3d6"], "Machado Orc Atroz": ["2d8", "3d8"], "Guisarme": ["1d8", "2d6"], "Arco Élfico": ["1d8", "2d6"], "Totem de Batalha": ["3d6", "4d6"]
};
const BY_SLUG = new Map(Object.entries(RAW).map(([n, d]) => [slugOf(n), d] as const));
const LARGE = new Set(["large", "huge", "immense", "colossal", "gargantuan"]);
const parse = (s: string): { count: number; sides: number } => { const m = /^(\d+)d(\d+)$/.exec(s)!; return { count: Number(m[1]), sides: Number(m[2]) }; };
/** Dado de dano efetivo da arma para o tamanho do portador; `null` = nada a trocar. */
export function sizedWeaponDice(weaponName: string, wielderSize: string, current: { readonly count: number; readonly sides: number }): { count: number; sides: number } | null {
  if (!LARGE.has(wielderSize)) return null;
  const base = weaponName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(exotic[ao]\)/g, "").replace(/\s*[+(].*$/, "").trim();
  const row = BY_SLUG.get(slugOf(base)) ?? BY_SLUG.get(slugOf(weaponName)); if (!row) return null;
  const m = parse(row[0]); if (m.count !== current.count || m.sides !== current.sides) return null;
  return parse(row[1]);
}
