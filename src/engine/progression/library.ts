/**
 * Antecedentes e idiomas como itens (ADR-076). Antecedente = +1 de sorte na coluna «outros» de duas perícias (R95 p.37–38: lista dos antecedentes
 * mais comuns; o jogador pode criar o próprio com a aprovação do Mestre). Idioma: a cada 10 graduações de Linguística, um novo idioma (p.33). Puro.
 */
import { SKILL_CATALOG } from "./skills.js";
import { normalizeTag } from "../combat/item-rules.js";

export interface BackgroundRow { readonly name: string; readonly skills: readonly [string, string] }
/** Perícias de cada antecedente do livro (ids do catálogo de perícias). */
/** Posição Social (Livro do Jogador, cap. 6, p.294–298): os 4 traços de cada posição. Só informativos por enquanto: o bônus social não está ligado a uma lista de perícias no livro [?]. */
export interface SocialRow { readonly name: string; readonly cost: string; readonly bonus: string; readonly resources: string; readonly dwelling: string }
export const SOCIAL_TABLE: readonly SocialRow[] = [
  { name: "Miserável", cost: "0 PO", bonus: "-3", resources: "—", dwelling: "vulnerável" },
  { name: "Escravo", cost: "0 PO", bonus: "-3", resources: "—", dwelling: "segura ou impenetrável" },
  { name: "Artista/Prestador de Serviço", cost: "20 PO", bonus: "—", resources: "itens mundanos de até 15 PO", dwelling: "simples" },
  { name: "Aventureiro", cost: "90 PO", bonus: "—", resources: "itens mundanos de até 30 PO", dwelling: "simples ou segura" },
  { name: "Vassalo", cost: "150 PO", bonus: "+1", resources: "itens mundanos de até 80 PO", dwelling: "segura ou impenetrável" },
  { name: "Clero", cost: "200 PO", bonus: "+2", resources: "itens mundanos de até 90 PO", dwelling: "segura ou impenetrável" },
  { name: "Militar", cost: "450 PO", bonus: "+2", resources: "itens mundanos de até 150 PO", dwelling: "impenetrável" },
  { name: "Nobre", cost: "9.000 PO", bonus: "+3", resources: "itens mundanos de até 3.500 PO e mágicos de até 5.000 PO", dwelling: "impenetrável" },
  { name: "Lorde", cost: "40.000 PO", bonus: "+4", resources: "itens mundanos de até 4.000 PO e mágicos de até 30.000 PO", dwelling: "impenetrável" },
  { name: "Monarca", cost: "90.000 PO", bonus: "+5", resources: "itens mundanos de até 50.000 PO e mágicos de até 50.000 PO", dwelling: "impenetrável" }
];
export const BACKGROUND_TABLE: readonly BackgroundRow[] = [
  { name: "Artesão", skills: ["oficios", "operar-mecanismos"] },
  { name: "Caçador", skills: ["sobrevivencia", "adestrar-animais"] },
  { name: "Bibliotecário", skills: ["conhecimento-historia", "linguistica"] },
  { name: "Guarda", skills: ["cavalgar", "percepcao"] },
  { name: "Escrivão", skills: ["falsificacao", "linguistica"] },
  { name: "Criminoso", skills: ["furto", "furtividade"] },
  { name: "Cultista", skills: ["conhecimento-ocultismo", "obter-informacao"] },
  { name: "Construtor", skills: ["oficios", "conhecimento-construcao"] },
  { name: "Tutor", skills: ["conhecimento-ciencias", "linguistica"] },
  { name: "Ajudante de cozinha", skills: ["conhecimento-herborismo", "oficios"] },
  { name: "Charlatão", skills: ["manipulacao", "blefar"] },
  { name: "Músico Artista", skills: ["acrobacia", "atuacao"] },
  { name: "Eremita", skills: ["medicina", "conhecimento-natureza"] },
  { name: "Noviço", skills: ["conhecimento-religiao", "medicina"] },
  { name: "Ferreiro/Tecelão/Carpinteiro/Pintor/Escultor", skills: ["oficios", "concentracao"] },
  { name: "Mercenário", skills: ["atletismo", "investigacao"] },
  { name: "Comerciante", skills: ["avaliacao", "diplomacia"] },
  { name: "Sábio", skills: ["conhecimento-arcano", "artes-magicas"] },
  { name: "Meretriz", skills: ["atuacao", "manipulacao"] },
  { name: "Astrônomo", skills: ["conhecimento-planos", "conhecimento-historia"] },
  { name: "Serviçal", skills: ["conhecimento-nobreza", "obter-informacao"] },
  { name: "Detetive", skills: ["investigacao", "percepcao"] },
  { name: "Primeiro Imediato", skills: ["navegacao", "operar-mecanismos"] }
];
export const skillName = (id: string): string => SKILL_CATALOG.find(s => s.id === id)?.name ?? id;
/** Linhas de Efeitos: +1 de sorte em cada uma das duas perícias. */
export const backgroundEffects = (skills: readonly string[]): string => skills.map(id => `pericia:${id} +1 sorte`).join("\n");
/** Perícias (ids) que um texto de Efeitos de antecedente dá. */
export const backgroundSkills = (effects: string): string[] => [...effects.matchAll(/^\s*pericia:([a-z0-9-]+)\s+\+1\s+sorte\s*$/gim)].map(m => m[1]!);
export const validBackgroundSkills = (a: string, b: string): string | null => {
  const ids = new Set(SKILL_CATALOG.map(s => s.id));
  if (!ids.has(a) || !ids.has(b)) return "Escolha duas perícias da lista.";
  if (a === b) return "Escolha duas perícias diferentes.";
  return null;
};

/** Quantos idiomas extras o personagem pode ter: 1 a cada 10 graduações de Linguística (p.33) + os «escolher um regional» da raça. */
export const languageAllowance = (linguisticsRanks: number | null, regionalPicks: number): number => Math.floor(Math.max(0, linguisticsRanks ?? 0) / 10) + Math.max(0, regionalPicks);
/** Quantos «escolher um regional» o texto de idiomas da raça pede. */
export const regionalPicksOf = (raceLanguages: string): number => (normalizeTag(raceLanguages).match(/escolher-um-regional/g) ?? []).length;

/** Idiomas raciais da tabela da p.33 do Livro do Jogador (R95): nome, significado e grupo pertencente. */
export interface LanguageRow { readonly name: string; readonly meaning: string; readonly group: string }
export const LANGUAGE_TABLE: readonly LanguageRow[] = [
  { name: "eldarin", meaning: "élfico antigo", group: "alto elfos, elfos, drows" },
  { name: "elarin", meaning: "élfico comum", group: "alto elfos, elfos, drows, meio-elfos" },
  { name: "kazad", meaning: "anão antigo", group: "anões" },
  { name: "khardûm", meaning: "anão comum", group: "anões" },
  { name: "celesthar", meaning: "celestial primordial", group: "anjos, criaturas astrais, seres de luz" },
  { name: "aelíria", meaning: "celestial comum", group: "anjos, criaturas astrais, seres de luz, eternos, celestes" },
  { name: "grull", meaning: "silvestre comum", group: "centauros, halflings, gnomos, seres da floresta e seres faéricos" },
  { name: "vharkrûn", meaning: "dracônico milenar", group: "deuses, semi-deuses, dragões" },
  { name: "drazhakar", meaning: "dracônico ancestral", group: "dragões" },
  { name: "arkhazar", meaning: "dracônico antigo", group: "dragões, draconatos" },
  { name: "vhalerio", meaning: "dracônico comum", group: "dragões, draconatos, feiticeiros" },
  { name: "jotuvar", meaning: "gigante primordial", group: "gigantes, deuses, semi-deuses" },
  { name: "storvar", meaning: "gigante ancestral", group: "gigantes, deuses, semi-deuses" },
  { name: "jotnar", meaning: "gigante antigo", group: "gigantes, meio-gigantes, golias" },
  { name: "gor-khar", meaning: "gigante comum", group: "gigantes, orcs, ogros, meio-gigantes, meio-orcs, golias, taurens etc" },
  { name: "trok", meaning: "tauren comum", group: "taurens" },
  { name: "zyna", meaning: "thrall comum", group: "thralls" },
  { name: "lathyrin", meaning: "faérico primordial", group: "seres da floresta, seres faéricos, semi-deuses" },
  { name: "feyri", meaning: "faérico comum", group: "halflings, gnomos, seres da floresta e seres faéricos" },
  { name: "liri", meaning: "halfling comum", group: "halflings, seres da floresta e seres faéricos" },
  { name: "gnomar", meaning: "gnomo comum", group: "gnomos, seres da floresta e seres faéricos" },
  { name: "tu'zhari", meaning: "githyanki antigo", group: "githyankis" },
  { name: "vlaakyr", meaning: "githyanki comum", group: "githyankis" },
  { name: "sizzai", meaning: "orochi antigo", group: "orochis" },
  { name: "ssarashi", meaning: "orochi comum", group: "orochis" },
  { name: "kitshanti", meaning: "kitsune antigo", group: "kitsunes" },
  { name: "kitsuri", meaning: "kitsune comum", group: "kitsunes" },
  { name: "yku", meaning: "nukuri antigo", group: "nukuris" },
  { name: "nukuru", meaning: "nukuri comum", group: "nukuris" },
  { name: "kor", meaning: "kor comum", group: "kor" },
  { name: "nacau", meaning: "leonino antigo", group: "leoninos" },
  { name: "leonar", meaning: "leonino comum", group: "leoninos" },
  { name: "othuun", meaning: "loxodonte antigo", group: "loxodontes" },
  { name: "loxara", meaning: "loxodonte comum", group: "loxodontes" },
  { name: "kumono", meaning: "makuko ancestral", group: "makukos" },
  { name: "tokura", meaning: "makuko antigo", group: "makukos" },
  { name: "makura", meaning: "makuko comum", group: "makukos" },
  { name: "lox", meaning: "nezumi comum", group: "nezumis (sons de chia/guincha)" },
  { name: "shan'yu", meaning: "pandarem antigo", group: "pandarens" },
  { name: "pandari", meaning: "pandarem comum", group: "pandarens" },
  { name: "zha'gorath", meaning: "infernal primordial", group: "demônios, criaturas infernais, seres das trevas" },
  { name: "morgûn", meaning: "infernal ancestral", group: "demônios, criaturas infernais, seres das trevas, tieflings" },
  { name: "thalassir", meaning: "tritão milenar", group: "deuses, semi-deuses, seres primordiais do oceano" },
  { name: "thalassi", meaning: "tritão ancestral", group: "seres aquáticos" },
  { name: "thessari", meaning: "tritão antigo", group: "seres aquáticos, tritões" },
  { name: "aqualir", meaning: "tritão comum", group: "seres aquáticos, tritões" },
  { name: "vedrashi", meaning: "vedalkeano antigo", group: "vedalkeanos" },
  { name: "vedalk", meaning: "vedalkeano comum", group: "vedalkeanos" },
  { name: "houjin", meaning: "wukong antigo", group: "wukongs" },
  { name: "tal", meaning: "wukong comum", group: "wukongs" },
  { name: "rukul", meaning: "rinokh antigo", group: "rinokhs" },
  { name: "rinokhar", meaning: "rinokh comum", group: "rinokhs" },
  { name: "mukundû", meaning: "mokolé comum", group: "mokolés" },
  { name: "tzaruk", meaning: "camazotz comum", group: "camazotzs" },
  { name: "karasu", meaning: "kenku comum", group: "kenkus" },
  { name: "uldraz", meaning: "subterrâneo comum", group: "criaturas do subterrâneo" },
];
/** Idiomas regionais (p.33): Essos, Uran e Pampeia. */
export interface RegionalLanguage { readonly name: string; readonly region: string; readonly desc: string }
export const REGIONAL_LANGUAGES: readonly RegionalLanguage[] = [
  { name: "essar antigo", region: "Essos", desc: "língua dos primeiros homens de Essos" },
  { name: "azhariano", region: "Essos", desc: "língua da região de Azharat" },
  { name: "essariano", region: "Essos", desc: "principal língua humana de Essos da atualidade" },
  { name: "tarkari", region: "Essos", desc: "língua dos povos guerreiros das grandes desertos" },
  { name: "sahari", region: "Essos", desc: "língua comercial das extensas tribos do deserto" },
  { name: "djeshar", region: "Essos", desc: "idioma muito antigo e preservado, utilizado pelos sacerdotes e xamãs" },
  { name: "theriano", region: "Essos", desc: "língua das cidades costeiras e das grandes ilhas de Essos" },
  { name: "jintai ancestral", region: "Uran", desc: "língua dos primeiros homens de Uran" },
  { name: "kami-ao", region: "Uran", desc: "língua das cidades de Kamigawa" },
  { name: "tenzai", region: "Uran", desc: "língua de regiões montanhosas e monásticas" },
  { name: "renzai", region: "Uran", desc: "língua de regiões guerreiras e antigos clãs goblinóides" },
  { name: "yamori", region: "Uran", desc: "idioma rural e tradicional dos primeiros vilarejos costeiros" },
  { name: "pampeano antigo", region: "Pampeia", desc: "língua dos primeiros homens de Pampeia" },
  { name: "franco ocidental", region: "Pampeia", desc: "norte de Pampeia" },
  { name: "frânio sulista", region: "Pampeia", desc: "sul de Pampeia" },
];
export const LANGUAGE_NAMES: readonly string[] = [...LANGUAGE_TABLE.map(r => r.name), ...REGIONAL_LANGUAGES.map(r => r.name)];
/** As nove tendências (cap. 10 do Livro do Jogador, p.385+): código, nome e apelido. */
export const ALIGNMENTS: readonly { readonly id: string; readonly label: string }[] = [
  ["LB", "Leal e Bom", "Cruzado"], ["NB", "Neutro e Bom", "Benfeitor"], ["CB", "Caótico e Bom", "Rebelde"],
  ["LN", "Leal e Neutro", "Juiz"], ["N", "Neutro", "Indeciso"], ["CN", "Caótico e Neutro", "Espírito Livre"],
  ["LM", "Leal e Mau", "Dominador"], ["NM", "Neutro e Mau", "Malfeitor"], ["CM", "Caótico e Mau", "Destruidor"],
].map(([id, name, nick]) => ({ id: id!, label: `${name} (${id}) — ${nick}` }));
/** Descrição do item de idioma (texto curto, só o dado da tabela). */
export function languageDescription(name: string): string {
  const k = normalizeTag(name), r = LANGUAGE_TABLE.find(x => normalizeTag(x.name) === k);
  if (r) return `${r.meaning.charAt(0).toLocaleUpperCase("pt-BR")}${r.meaning.slice(1)}. Grupo: ${r.group}.`;
  const g = REGIONAL_LANGUAGES.find(x => normalizeTag(x.name) === k);
  return g ? `Idioma de ${g.region}: ${g.desc}.` : "Grupo: —";
}
/** Significado e grupo/região separados (para listas em colunas); vazios se o nome não está na tabela. */
export function languageParts(name: string): { meaning: string; group: string } {
  const k = normalizeTag(name), r = LANGUAGE_TABLE.find(x => normalizeTag(x.name) === k);
  if (r) return { meaning: r.meaning.charAt(0).toLocaleUpperCase("pt-BR") + r.meaning.slice(1), group: r.group };
  const g = REGIONAL_LANGUAGES.find(x => normalizeTag(x.name) === k);
  return g ? { meaning: g.desc.charAt(0).toLocaleUpperCase("pt-BR") + g.desc.slice(1), group: g.region } : { meaning: "", group: "" };
}
export const languageTitle = (n: string): string => n.charAt(0).toLocaleUpperCase("pt-BR") + n.slice(1);
