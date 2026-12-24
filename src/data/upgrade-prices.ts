/**
 * ADR-086 — preços de refinação e propriedades mágicas: tabelas «Propriedades Mágicas para Armas» e «… para Armaduras e Escudos»
 * (Livro dos Itens Mágicos, Cap. 1; valores informados por Lucas em 23/12/2026). Valores em PO. Chaves = id estável da propriedade
 * (nome sem acento, minúsculo, com hífen), ou «id:parâmetro» quando o preço depende do grau.
 */
export type PriceTable = Readonly<Record<string, number>>;
/** Índice 0 = +1 … índice 4 = +5 (iguais para armas, armaduras e escudos). */
export const REFINEMENT_PRICE_PO: Readonly<Record<"weapon" | "armor", readonly (number | null)[]>> = {
  weapon: [1000, 4000, 9000, 16000, 25000],
  armor: [1000, 4000, 9000, 16000, 25000]
};
export const PROP_PRICE_PO: Readonly<Record<"weapon" | "armor", PriceTable>> = {
  weapon: {
    "espectral": 2000, "defensora": 2000, "ruina": 2000, "trovejante": 3000, "flamejante": 3000, "congelante": 3000, "malevola": 3000,
    "afiada": 4000, "impactante-menor": 4000, "armazenar-magia": 6000, "disruptora": 7000,
    "explosao-flamejante": 8000, "explosao-congelante": 8000, "explosao-trovejante": 8000, "comandante": 8000, "sagrada": 9000,
    "impactante-maior": 11000, "estrondosa": 12000, "dancarina": 14000, "agravante": 18000, "velocidade": 20000,
    "energia-brilhante": 32000, "impactante-superior": 46000, "vorpal": 90000
  },
  armor: {
    "fortificacao:25": 1800, "fortificacao:75": 2400, "fortificacao:90": 5800, "camuflagem": 2700, "translucida": 2800, "empurrao": 7000,
    "deflexao-de-flechas": 11000, "cegante": 12000, "alpha": 12000, "selvagem": 14000, "toque-espectral": 17000,
    "resistencia-a-energia:10": 18000, "resistencia-a-energia:20": 32000, "resistencia-a-energia:30": 64000, "animado": 18000, "brisas": 18000,
    "resistencia-a-magia:15": 20000, "resistencia-a-magia:19": 32000, "resistencia-a-magia:23": 48000,
    "absorcao-cinetica": 22000, "boa-confianca": 23000, "celere": 24000, "cura-canalizada": 27000, "devolucao": 50000, "reflexao": 65000
  }
};
