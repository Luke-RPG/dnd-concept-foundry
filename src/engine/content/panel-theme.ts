/**
 * Tema visual da aba lateral: cada classe, raça e divindade usa o fundo e os cantos do «grupo» a que pertence
 * (ex.: povos da floresta, povos da montanha, divindades sombrias). Só apresentação; não afeta regra de jogo.
 * O que não estiver na lista usa o tema padrão do tipo (guerra, floresta, celestial).
 */
import type { PanelKind } from "./browse-panel.js";

export const PANEL_THEMES: Record<PanelKind, readonly string[]> = {
  class: ["guerra", "arcano", "sagrado", "natureza", "astucia", "oficio"],
  race: ["floresta", "montanha", "engrenagem", "cidade", "sombrio", "vulcanico", "selvagem", "pantano", "mar", "etereo"],
  deity: ["celestial", "natureza", "sombrio", "cosmico", "forja"],
};
const DEFAULT: Record<PanelKind, string> = { class: "guerra", race: "floresta", deity: "celestial" };

const groups = (g: Record<string, string>): Map<string, string> => new Map(Object.entries(g).flatMap(([theme, names]) => names.split("|").map(n => [n, theme] as const)));
const MAP: Record<PanelKind, Map<string, string>> = {
  class: groups({
    guerra: "guerreiro|barbaro|cavaleiro|paladino|samurai|senhor da guerra|rompante|guardiao",
    arcano: "mago|feiticeiro|bruxo|magus|magimodelador|psionico|ritualista|invocador|lamina maldita",
    sagrado: "clerigo|sacerdote|inquisidor|oraculo|mistico|espiritualista|mediador|monge",
    natureza: "druida|patrulheiro|natiespirito|xama|geomante|arqueiro",
    astucia: "ladino|ninja|pirata|pistoleiro|odalisca|bardo",
    oficio: "alquimista|artifice|professor|cozinheiro|autocrata",
  }),
  race: groups({
    floresta: "alto elfo|elfo|fauno|pixie|selvio|centauro|kitsune|wukong|pandarem",
    montanha: "anao|golias|meio-gigante|kenku|kor",
    engrenagem: "automato|cybrius|vedalkeano|gnomo",
    cidade: "humano|meio-elfo|halfling|tauren",
    sombrio: "drow|camazotz|desalmado",
    vulcanico: "tiefling|draconato",
    selvagem: "feral|leonino|rinokh|loxodonte|meio-orc|thrall",
    pantano: "mokole|nukuri|orochi|nezumi",
    mar: "tritao|makuko",
    etereo: "celeste|eterno|etergenito|githyanki",
  }),
  deity: groups({
    celestial: "ajani|bahamute|heironeous|heliod|hanuman|iona|pelor|pharika|fharlanghn|keranos",
    natureza: "columeia|coriaceo|ehlonna|karametra|matriela|nileia|obad-hai|kyra|montoro|yondalla",
    sombrio: "an|ashiok|grumsh|hextor|nerull|phenax|tay|vecna|erebo|lolth|nyx|xenagos",
    cosmico: "a grande espiral|atreos|clotis|ephara|kruphix|wee jas|thassa",
    forja: "moradin|frexa|mogulkan|jontu",
  }),
};
/** Nome sem acentos, em minúsculas; para divindade vale só o que vem antes da vírgula («Iona, Escudo…» → «iona»). */
export const themeKey = (name: string): string => name.split(",")[0]!.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const panelTheme = (kind: PanelKind, name: string): string => MAP[kind].get(themeKey(name)) ?? DEFAULT[kind];
