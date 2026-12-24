// Monta a lista de famílias de acessórios e o prompt de cada uma a partir dos nomes do catálogo.
// Uso: node acessorios-lista.mjs <acessorios.json> <saida-familias.json>
// Entrada: [{n,g,s,r,d}] extraído do mundo. Saída: [{slug, nome, grupo, prompt, itens:[{slug,nome,rarity,numero}]}]
import { readFileSync, writeFileSync } from "node:fs";

export const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ROMANOS = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;
// numeral mostrado na plaquinha: (II) → II, +3 → +3, (tipo II) → II, (3° círculo) → 3
export function familiaENumero(nome) {
  let m;
  if ((m = nome.match(/^(.*?)\s*\(([IVX]+)\)$/)) && ROMANOS.test(m[2])) return [m[1].trim(), m[2]];
  if ((m = nome.match(/^(.*?)\s*\(tipo ([IVX]+)\)$/))) return [m[1].trim(), m[2]];
  if ((m = nome.match(/^(.*?)\s*\((\d+)° círculo\)$/))) return [m[1].trim(), m[2]];
  if ((m = nome.match(/^(.*?)\s*\+(\d+)$/))) return [m[1].trim(), "+" + m[2]];
  return [nome.trim(), ""];
}

const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (arr, s, salt = "") => arr[hash(s + salt) % arr.length];

// motivos visuais por radical do nome (sem acento, minúsculo). Até 2 por item.
const MOTIVOS = [
  [/fogo|flamej|vulcan|torrida|chama|ardente|bolas de fogo/, "red-orange flame motif and a glowing ember gem"],
  [/frio|polar|gelo|congel/, "pale icy blue crystal and frost"],
  [/relampago|eletric|trovao|fio eletrico|condu[cç]ao eletrica/, "yellow lightning bolt motif"],
  [/acid/, "bright green acid drops"],
  [/sombri|trevas|negr|noturn|sombrio|ocult/, "dark shadowy black and violet tones"],
  [/\bluz\b|sol\b|solar|divin|santo|santidade|igreja|\bfe\b|deus|radiante|clareza/, "radiant golden sun rays and white light"],
  [/lua|lunar/, "silvery crescent moon"],
  [/estrela|cadente|astral|estelar/, "small shining stars"],
  [/dragao|draconic|dracolich|sopro/, "red dragon scales"],
  [/fenix/, "phoenix feathers of fire"],
  [/serpente|basilisco|escorpiao|aracnideo|aranha/, "snake or spider motif"],
  [/urso/, "bear head motif"], [/tigre/, "tiger stripes and fangs"], [/coruja/, "owl face motif"], [/tartaruga/, "turtle shell pattern"],
  [/lobo/, "wolf head motif"], [/morcego/, "bat wings"], [/gato|felin/, "cat face motif"], [/falcao/, "hawk feather"], [/macaco|primata/, "monkey face"],
  [/porco espinho/, "porcupine quills"], [/crocodilo/, "crocodile scales and teeth"], [/mamute/, "mammoth tusks"], [/troll/, "green troll hide"], [/coelh/, "rabbit"],
  [/caveira|morto|morte|necro|dracolich|colapso/, "bone and skull details"],
  [/sangue|sanguessuga|sangu/, "blood red details"],
  [/vida|cura|regenera|vital|curativ|saude|vigor|coracao|robust/, "green life energy and a heart shape"],
  [/arcan|magic|feitic|mistic|metamagia|conjur|varinha|encant/, "blue arcane runes"],
  [/forca|brut|poder|musculo|gigante|golpe|ataque|ofensiv|devastad|socar/, "heavy iron and a strong fist shape"],
  [/destreza|agil|rapid|reflexo|saque|esquiv|escaramuca|rapidez/, "light swift design with wings"],
  [/inteligenc|estudo|conhecimento|intelecto|teoria|sabedoria|manual/, "book and scholar symbols"],
  [/carisma|autoridade|lideranca|persuasao|empatia|coroa/, "regal gold and gems"],
  [/olho|visao|vista|lente|monoculo|oculos|horizonte|revelacao|adivinhacao|clarividen/, "an eye symbol"],
  [/invisib|fantasma|etere|espectr|desaparecer|assombr|translocacao|blink|blinkar|passagem|transpassagem/, "translucent pale ghostly shimmer"],
  [/vento|zefiro|aereo|queda suave|levitacao|zefiro|voo/, "wind swirls and feathers"],
  [/agua|natacao|aquatic|mergulho|chuva|profund/, "water droplets and waves"],
  [/terra|pedra|montanha|rocha|acidentado|ferro|aco/, "grey stone and iron texture"],
  [/silvest|natureza|folha|druida|selvag|galhado/, "green leaves and wood"],
  [/escudo|protecao|defesa|armadura|resistenc|absorv|barreira|santuario|integridade/, "a shield shape and sturdy plating"],
  [/tempo|temporal|futuro|eon|reutilizacao/, "hourglass and clock gears"],
  [/sorte|fortuna|trapaca|dado|abundancia/, "four-leaf clover and dice"],
  [/ladino|escapista|furtiv|pirata|saltimbanco/, "rogue look, dark leather"],
  [/musica|harmon|harpa|flauta|bandolim|tambor/, "musical notes"],
  [/portal|dimension|multiverso|extra-planar|planar/, "swirling portal energy"],
  [/psiquic|\\bmental|\\bmentais|vontade|concentracao|\\bmente/, "glowing purple mind energy"],
  [/elemental/, "four small elemental symbols of fire, ice, lightning and stone"],
  [/dourad|\\bouro\\b/, "shiny golden color"],
  [/multicolor|cintilante|cores/, "many bright rainbow colors"],
  [/veneno|peconh/, "poison green vial"],
];
const motivos = (nome) => {
  const n = slug(nome).replace(/-/g, " ");
  const out = []; for (const [re, txt] of MOTIVOS) if (re.test(n)) { out.push(txt); if (out.length === 2) break; }
  return out;
};
const GEMAS = ["blue sapphire", "red ruby", "green emerald", "purple amethyst", "amber topaz", "white diamond", "black onyx", "teal aquamarine"];
const METAIS = ["silver", "old gold", "bronze", "dark iron", "copper", "white gold"];
const FORMAS = ["round medallion","teardrop-shaped","star-shaped","hexagonal","oval cameo","crescent-shaped","coin-like","diamond-shaped","circular","cross-shaped","leaf-shaped","eye-shaped"];
const detalhe = (nome, extra = "") => { const m = motivos(nome); return m.length ? m.join(" and ") : `${pick(GEMAS, nome, extra)} accents`; };

// objeto manual (itens que não seguem regra por prefixo)
const MANUAL = {
  "algemas dimensionais": "ornate magical shackles with glowing runes and a chain",
  "bandolim da morte": "a small dark wooden mandolin with bone details",
  "corda da escalada perfeita": "a coil of strong silvery rope with a steel hook",
  "codice do multiverso": "an ancient huge tome with a glowing metal clasp and a swirling portal on the cover",
  "flauta desafinada": "a crooked bent wooden flute",
  "flauta da assombracao": "a pale bone flute with a faint ghostly glow",
  "harpa harmonica": "a small elegant golden harp",
  "lanterna da revelacao": "a brass lantern with bright revealing light",
  "manual da constituicao": "a sturdy training manual book with a red leather cover and a heart symbol",
  "manual da destreza": "a training manual book with a green leather cover and a feather symbol",
  "manual da forca": "a training manual book with an orange leather cover and a fist symbol",
  "manual da inteligencia": "a training manual book with a blue leather cover and a lightbulb-like star symbol",
  "manual da sabedoria": "a training manual book with a white leather cover and an owl symbol",
  "manual do carisma": "a training manual book with a purple leather cover and a crown symbol",
  "mochila extra-planar": "a leather adventurer backpack with glowing portal runes",
  "pele de defesa selvagem maior": "a large rolled thick animal hide with leather ties",
  "pele de defesa selvagem menor": "a small rolled animal hide with leather ties",
  "saco de dormir encantado": "a rolled magical sleeping bag with glowing stitching",
  "tambor de guerra": "a big war drum with leather skin and wooden sticks",
  "aljava eficiente": "a leather quiver full of arrows",
  "bijuteria irritante": "a gaudy cheap jewelry brooch with colorful glass beads",
  "bolsa de truques arcanos": "a small velvet pouch with arcane stars and a drawstring",
  "broche fantasma": "a pale translucent ghostly brooch",
  "broche pulo de coelhinho": "a brooch shaped like a jumping rabbit",
  "broche da abundancia": "a brooch with grapes and wheat",
  "broche da confirmacao critica": "a brooch with a target and crosshair",
  "broche de papel": "a folded paper origami brooch",
  "broche de protecao": "a brooch with a small shield",
  "broche do macaco": "a brooch shaped like a monkey",
  "cachimbo do descanso": "a wooden smoking pipe with a curl of smoke",
  "chave ajustavel": "an adjustable brass key with gears",
  "escaravelho de protecao": "a golden scarab beetle amulet with blue stones",
  "fruta infinita": "a glowing golden apple",
  "incenso da concentracao": "incense sticks in a small brass burner with smoke",
  "pedra da boa sorte": "a smooth stone with a carved four-leaf clover",
  "pena de galinha": "a single white chicken feather",
  "penduricalhos silvestres": "a bundle of wooden charms, feathers and beads on cords",
  "perola do poder": "a large shimmering magical pearl on a small gold stand",
  "adaptador de varinhas": "a wrist cuff with a holster for magic wands",
  "bracelete para varinhas": "a leather wrist bracelet with a wand holster",
  "braçadeira de navalhas": "a forearm bracer with small razor blades",
  "tapa-olho": "a black leather eye patch with a strap",
  "veu da discordia": "a dark red veil with thorny embroidery",
  "oferenda de vladmir": "an ornate ritual headpiece of dark bone and red gems",
  "botao de panico": "a brooch with a big red button",
  "tunica do inquisidor": "a dark inquisitor tunic with a red cross",
  "disco de eons": "an ancient round bronze disc with clock engravings, on a chain",
  "esfera de linkens": "a glowing blue sphere in a metal cage, on a chain",
  "fragmento lunar": "a glowing silvery shard of moon stone on a chain",
  "mekans": "a strange mechanical pendant with gears, on a chain",
  "mao arcana": "an amulet shaped like an open hand with arcane runes, on a chain",
  "mao dos deuses": "a golden amulet shaped like a divine open hand, on a chain",
  "nucleo octarina": "a glowing octarine crystal core pendant on a chain",
  "orbe de lotus": "a glass orb with a lotus flower inside, on a chain",
  "orquidea malevolente": "a dark purple malevolent orchid pendant on a chain",
  "pedra do impeto": "a rough red stone with a carved rune, on a cord",
  "coracao do tarrasque": "a huge dark crimson monster heart pendant on a chain",
  "brasao solar": "a golden sun crest emblem pendant on a chain",
};

function objeto(nome, grupo) {
  const n = slug(nome).replace(/-/g, " ");
  const m = MANUAL[n.replace(/ maior$| menor$/, "")] ?? MANUAL[n] ?? MANUAL[slug(nome)];
  if (m) return { obj: m, manual: true };
  const w = n.split(" ")[0];
  const metal = pick(METAIS, nome, "m");
  switch (true) {
    case grupo === "Anéis": return { obj: `a magic ring of ${metal} with a ${pick(GEMAS, nome)} gemstone` };
    case w === "amuleto": return { obj: `a ${pick(FORMAS, nome, "f")} amulet pendant of ${metal} with a ${pick(GEMAS, nome)} gem, on a chain` };
    case w === "colar": return { obj: `a ${pick(["beaded","chain","cord","pearl","gold link"], nome, "c")} necklace of ${metal} with a ${pick(FORMAS, nome, "g")} ${pick(GEMAS, nome)} pendant` };
    case w === "medalhao": return { obj: `a ${metal} medallion on a chain` };
    case w === "rosario": return { obj: `a prayer rosary of beads with a holy symbol` };
    case w === "bracelete" || w === "braceletes": return { obj: `a pair of ${pick(["wide cuff","thin chain","braided","engraved","spiked"], nome, "b")} ${metal} bracelets set with a ${pick(GEMAS, nome)} stone` };
    case w === "bracadeira" || w === "bracadeiras": return { obj: `a pair of leather and metal forearm bracers` };
    case w === "bandana": return { obj: "a cloth bandana" };
    case w === "chapeu": return { obj: /mago|arcana|capacidade|sorte arcana/.test(n) ? "a tall pointed wizard hat" : `a ${pick(["wide-brimmed","feathered","soft cloth","tricorn"], nome)} hat` };
    case w === "coroa": return { obj: "an ornate crown" };
    case w === "elmo": return { obj: "a steel helmet" };
    case w === "tiara": return { obj: `a delicate ${metal} tiara with a ${pick(GEMAS, nome)} gem` };
    case w === "bota" || w === "botas": return { obj: `a pair of ${pick(["leather","soft cloth","sturdy","tall"], nome)} boots` };
    case w === "sandalias": return { obj: "a pair of sandals" };
    case w === "grevas": return { obj: "a pair of steel shin greaves" };
    case w === "tornozeleira": return { obj: "a metal anklet bracelet" };
    case w === "vestimenta" || w === "vestimentas": return { obj: `an enchanted ${pick(["tunic","vestment","tabard","robe vest"], nome)}` };
    case w === "protecao": return { obj: "an elemental ward vest with four elemental symbols" };
    case w === "brinco": return { obj: `a pair of ${metal} earrings with ${pick(GEMAS, nome)} gems` };
    case w === "lente" || w === "monoculo": return { obj: "a monocle with a brass frame and a chain" };
    case w === "mascara": return { obj: "a theatrical mask" };
    case w === "ornato": return { obj: `an ornamental face jewel with a ${n.split(" ").pop()} gem` };
    case w === "terceiro": return { obj: `a forehead jewel circlet with an all-seeing eye gem of ${pick(GEMAS, nome)} color` };
    case w === "oculos": return { obj: "a pair of enchanted goggles" };
    case w === "capa": return { obj: `a ${pick(["dark green","deep blue","grey","brown","crimson"], nome)} hooded travel cloak with a clasp` };
    case w === "manto": return { obj: `a flowing ${pick(["dark green","deep blue","grey","brown","crimson"], nome)} mantle with a brooch` };
    case w === "ombreira" || w === "ombreiras": return { obj: "a shoulder pauldron guard of leather and metal" };
    case w === "cinto": return { obj: `a ${pick(["brown","black","dark red"], nome)} leather belt with an ornate buckle` };
    case w === "luva" || w === "luvas": return { obj: `a pair of ${pick(["leather","cloth","studded"], nome)} gloves` };
    case w === "manopla" || w === "manoplas": return { obj: "a pair of steel gauntlets" };
    case w === "robe": return { obj: `an ornate mage robe in ${pick(["deep blue","dark red","purple","emerald green","black"], nome)} cloth` };
    default: return { obj: `a ${grupo.toLowerCase()} magic item` };
  }
}

export function montar(itens) {
  const fams = new Map();
  for (const i of itens) {
    const [f, num] = familiaENumero(i.n);
    const key = slug(f);
    if (!fams.has(key)) fams.set(key, { slug: key, nome: f, grupo: i.g, itens: [] });
    fams.get(key).itens.push({ slug: slug(i.n), nome: i.n, rarity: i.r, numero: num });
  }
  return [...fams.values()].map((f) => {
    const { obj, manual } = objeto(f.nome, f.grupo);
    const det = manual ? "" : `, with ${detalhe(f.nome)}`;
    return { ...f, prompt: `${obj}${det}` };
  });
}

if (process.argv[1]?.endsWith("acessorios-lista.mjs")) {
  const [, , ent, sai] = process.argv;
  const f = montar(JSON.parse(readFileSync(ent, "utf8")));
  writeFileSync(sai, JSON.stringify(f, null, 1));
  console.log(f.length, "famílias,", f.reduce((a, x) => a + x.itens.length, 0), "itens");
}
