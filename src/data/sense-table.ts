/**
 * 28/12/2026 — sentidos (visão no escuro/penumbra, faro, sísmico, ecolocalização, ver o invisível…) concedidos por raça, habilidade, talento, magia ativa
 * e item usado. Tabela de dados: «Nome :: sentidos» (mesma sintaxe do campo Sentidos da ficha: «escuro penumbra faro sismico:12»). Só o que o Livro do Jogador diz;
 * sem distância escrita = sem limite informado (a visão do token usa 12 m, decisão de 21/12). Texto dos livros não é copiado aqui.
 */
export const SENSE_TABLE_TEXT = String.raw`
# ==== raças (Livro do Jogador R95, p.48 em diante)
Alto Elfo :: penumbra
Anão :: escuro
Camazotz :: penumbra ecolocalizacao:18
Desalmado :: escuro
Draconato :: escuro
Drow :: escuro
Elfo :: penumbra
Etergênito :: escuro
Fauno :: penumbra
Feral :: penumbra faro
Githyanki :: escuro
Gnomo :: penumbra
Halfling :: penumbra
Kenku :: penumbra
Kitsune :: penumbra faro
Leonino :: faro
Loxodonte :: sismico:12
Meio-Elfo :: penumbra
Meio-Gigante :: penumbra
Meio-Orc :: penumbra
Mokolé :: penumbra
Nezumi :: penumbra faro
Nukuri :: penumbra
Pixie :: penumbra
Sélvio :: escuro
Tauren :: penumbra faro
Thrall :: penumbra
Tiefling :: escuro
Tritão :: escuro
# ==== habilidades raciais (itens da ficha)
Visão na Penumbra :: penumbra
Visão no Escuro :: escuro
Visão Dracônica :: escuro
Sentidos Cadavéricos :: escuro
Sentido Elefante :: sismico:12
Ecolocalização :: ecolocalizacao:18
Traços Animais :: faro
Habilidades de Rato :: faro
Olfato Perceptivo :: faro
Sentidos de Raposa :: faro
Instintos de Caçador :: faro
# ==== talentos
Faro Sutil :: faro
Olhos e Faro de Troll :: escuro faro
Sensores Aprimorados :: escuro
Ecolocalização Aprimorada :: ecolocalizacao:24
Sentido de Elefante Aprimorado :: sismico:21
# ==== itens (só valem equipados)
Óculos da Visão Dracônica :: escuro verVisivel:6
Robe dos 100 Olhos :: verVisivel
# ==== magias (só valem enquanto o efeito está ativo)
Visão no Escuro :: escuro
Ver no Escuro :: escuro
Forma da Noite :: escuro
Faro :: faro
Ver o Invisível :: verVisivel
Visão Verdadeira :: visaoVerdadeira
`;
/** Magias que precisam de uma linha de efeito para existir como efeito ativo na ficha (marcadores; não mudam números). */
export const SENSE_SPELL_FX: Readonly<Record<string, string>> = Object.freeze({
  "Visão no Escuro": "estado visao-no-escuro", "Ver no Escuro": "estado visao-no-escuro", "Forma da Noite": "estado visao-no-escuro",
  "Faro": "estado faro", "Ver o Invisível": "estado ver-invisivel"
});
const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
let MAP: Map<string, string> | null = null;
const table = (): Map<string, string> => {
  if (MAP) return MAP; MAP = new Map();
  for (const l of SENSE_TABLE_TEXT.split("\n")) { if (!l.trim() || l.startsWith("#")) continue; const [n, s] = l.split(" :: "); if (n && s) MAP.set(slug(n), s.trim()); }
  return MAP;
};
/** Sentidos que o nome concede, no formato do campo da ficha; "" se nenhum. */
export const sensesOf = (name: string): string => table().get(slug(name)) ?? "";
/** Talento «Sentido Sísmico Golias»: 9 m + 1,5 m por ponto de modificador NATURAL de Sabedoria (livro). */
export const goliasSeismic = (naturalWisMod: number | null): string => `sismico:${Math.max(0, 9 + 1.5 * (naturalWisMod ?? 0))}`;
