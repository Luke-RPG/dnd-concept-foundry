/**
 * ADR-086 — Aprimoramentos de armas, armaduras e escudos (Livro dos Itens Mágicos: «Propriedades para armas / para armaduras e escudos»).
 * Só mecânica; não reproduz o texto dos livros. A LISTA de propriedades, minérios e seus preços vem dos itens do mundo (pastas «Propriedades…» e «Minérios…»);
 * este catálogo diz apenas o que o sistema SABE automatizar de cada propriedade (chave = nome normalizado). O resto fica «manual»: aparece no nome e na ficha,
 * mas o jogador/mestre aplica o efeito à mão (como já acontecia).
 */
export type UpgradeTarget = "weapon" | "armor";
export type ParamKind = "text" | "choice";
export interface ParamDef { readonly kind: ParamKind; readonly label: string; readonly options?: readonly { readonly id: string; readonly label: string }[] }
export interface PropDef {
  readonly id: string; readonly target: UpgradeTarget;
  /** propriedades em degraus (Impactante Menor → Maior → Superior): no nome só aparece o degrau mais alto; cada degrau exige o anterior */
  readonly tier?: { readonly group: string; readonly rank: number };
  readonly param?: ParamDef;
}
const ELEMENTS: ParamDef["options"] = [["fogo", "Fogo"], ["frio", "Frio"], ["eletrico", "Elétrico"], ["acido", "Ácido"], ["veneno", "Veneno"], ["radiante", "Radiante"], ["necrotico", "Necrótico"], ["sonico", "Sônico"], ["energia", "Energia"]].map(([id, label]) => ({ id: id!, label: label! }));
export const PROP_DEFS: readonly PropDef[] = [
  { id: "afiada", target: "weapon" }, { id: "comandante", target: "weapon" }, { id: "congelante", target: "weapon" }, { id: "flamejante", target: "weapon" },
  { id: "trovejante", target: "weapon" }, { id: "malevola", target: "weapon" }, { id: "sagrada", target: "weapon" },
  { id: "explosao-congelante", target: "weapon" }, { id: "explosao-flamejante", target: "weapon" }, { id: "explosao-trovejante", target: "weapon" },
  { id: "impactante-menor", target: "weapon", tier: { group: "impactante", rank: 1 } }, { id: "impactante-maior", target: "weapon", tier: { group: "impactante", rank: 2 } }, { id: "impactante-superior", target: "weapon", tier: { group: "impactante", rank: 3 } },
  { id: "ruina", target: "weapon", param: { kind: "choice", label: "Subtipo de criatura (itens «Subtipos» do mundo)" } },
  { id: "celere", target: "armor" }, { id: "translucida", target: "armor" }, { id: "brisas", target: "armor" },
  { id: "resistencia-a-energia", target: "armor", param: { kind: "choice", label: "Elemento e força", options: ELEMENTS.flatMap(e => [10, 20, 30].map(n => ({ id: `${e.id}:${n}`, label: `${e.label} ${n}` }))) } },
  { id: "resistencia-a-magia", target: "armor", param: { kind: "choice", label: "Grau", options: [{ id: "15", label: "Menor (RM 15)" }, { id: "19", label: "Maior (RM 19)" }, { id: "23", label: "Superior (RM 23)" }] } },
  { id: "fortificacao", target: "armor", param: { kind: "choice", label: "Grau", options: [{ id: "25", label: "Leve (25%)" }, { id: "75", label: "Moderada (75%)" }, { id: "90", label: "Pesada (90%)" }] } }
];
export const PROP_BY_ID: ReadonlyMap<string, PropDef> = new Map(PROP_DEFS.map(d => [d.id, d]));
/** Nome do degrau/grau para o nome do item (Resistência a Energia 10/20/30 = Menor/Maior/Superior). */
export const TIER_WORD: Readonly<Record<string, string>> = { "10": "Menor", "20": "Maior", "30": "Superior" };
