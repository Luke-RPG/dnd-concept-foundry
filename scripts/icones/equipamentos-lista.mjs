// Lista de desenhos (famílias) dos equipamentos que não são arma/armadura/escudo/acessório: consumíveis, ferramentas e outros.
// Uso: node equipamentos-lista.mjs <world-items.json> <saida-familias.json>
// Entrada: itens do mundo (campos n=nome, c=categoria, g=gear). Saída: [{slug, nome, pasta, prompt, itens:[{slug,nome}]}] (a mesma forma de acessorios-lista, para gerar-lote.mjs).
// Famílias: minérios de arma e de armadura (mesmo material) dividem o desenho; Poção de Cura I..V, Estamina I..III e Mana I..III usam um desenho com plaquinha de numeral.
import { readFileSync, writeFileSync } from "node:fs";

export const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const PASTA = { consumable: "consumiveis", tool: "ferramentas", other: "outros" };

// slug da família a partir do nome do item
export function familiaDe(nome, kind) {
  let n = nome.replace(/\s*\((armas|armaduras e escudos)\)$/, "");
  if (kind === "consumable") n = n.replace(/^(Poção de (?:Cura|Estamina|Mana))\s+(?:I|II|III|IV|V)$/, "$1");
  return slug(n);
}

// pedido de imagem em inglês (o gerador entende melhor), por família. Objeto único, isolado, sem texto.
const P = {
  // --- Minérios e materiais (armas e armaduras) ---
  "adamante": "a dark violet-black ingot of adamantine metal with a glossy faceted surface",
  "aco-runico": "a steel ingot engraved with glowing blue runes",
  "ferro-enrijecido": "a thick hardened iron bar with a ridged rough surface",
  "ferro-estelar": "a dark meteorite iron ingot speckled with tiny silver star-like spots",
  "ferro-frio": "a pale bluish iron ingot covered in frost",
  "ferro-infernal": "a black iron ingot with glowing red cracks like embers",
  "mica-cinzenta": "a chunk of grey layered mica mineral with a pearly sheen",
  "minerio-escuro": "a rough black ore chunk with dull dark facets",
  "minerio-espiritual": "a translucent pale blue ghostly ore crystal with a faint glow",
  "minerio-robusto": "a heavy solid brown-grey ore block with metallic veins",
  "minerio-selado": "an ore chunk bound with iron bands and sealed with red wax and a small padlock",
  "minerio-de-aco-reforcado": "a large reinforced steel ingot with riveted steel plates",
  "mithril": "a bright silvery-blue mithril ingot that gleams",
  "obra-prima": "a perfectly polished fine steel ingot with a small star mark",
  "obsidiana": "a black glassy obsidian shard with sharp edges",
  "rocha-bruta": "a rough grey rock chunk with a few metal veins",
  "rocha-magnetica": "a dark rock chunk with small iron filings clinging to it and tiny blue sparks",
  "tecido-folha": "a folded bundle of lightweight green fabric with a leaf pattern",
  "amolada": "a grey whetstone with a freshly sharpened steel blade edge on it",
  "aco-celeste": "a sky-blue steel ingot with white cloud swirls",
  "aco-imperial": "a golden-tinted steel ingot with an imperial crest stamped on it",
  "aco-rubi": "a ruby-red steel ingot with a glossy finish",
  "minerio-corrompido": "a sickly purple-black ore chunk with dripping dark ooze",
  "pirita-dupla": "two linked golden pyrite cubes",
  "prata": "a shiny silver ingot",
  "quartzo-de-pressao": "a large clear quartz crystal cluster with a faint inner glow",
  "silex-descomunal": "a huge chipped grey flint stone",
  // --- Itens para viagens ---
  "algemas": "a pair of iron handcuffs joined by a short chain",
  "aljava-para-flechas": "a plain leather quiver with a few arrows",
  "ampulheta": "a wooden hourglass with golden sand",
  "ariete-portatil": "a small wooden battering ram with iron head and rope handles",
  "barraca-para-2-pessoas": "a small canvas two-person tent with wooden poles and ropes",
  "bau-medio": "a medium wooden chest with iron bands and a lock",
  "bau-pequeno": "a small wooden chest with leather straps",
  "caneta-com-tinta-em-vidrinho": "a feather quill pen beside a small glass bottle of black ink",
  "cantil": "a leather water skin canteen with a cork stopper",
  "cobertor-de-inverno": "a thick folded wool blanket in red and grey",
  "corda-15m": "a coil of strong hemp rope",
  "corrente-com-cadeado-3m": "a heavy iron chain coil with a big padlock",
  "escada-3m": "a simple wooden ladder",
  "estrepes-4-quadrados": "a small pile of iron caltrops with four sharp spikes each",
  "folhas-de-papel-10-unidades": "a small stack of blank parchment paper sheets tied with string",
  "garrafa-de-vidro": "an empty clear glass bottle with a cork",
  "giz-1-pedaco": "a single white chalk stick",
  "lanterna": "a small brass hooded lantern with a lit candle",
  "luneta": "a brass telescope with leather grip",
  "mochila": "a brown leather adventurer backpack with straps and buckles",
  "pederneira-e-isqueiro": "a steel striker, flint stone and a small tinderbox",
  "porta-papeis": "a leather scroll case tube with a strap",
  "pe-de-cabra": "an iron crowbar",
  "racao-de-viagem": "a cloth wrapped bundle of dried meat, hard bread and fruit",
  "saco-de-dormir": "a rolled up bedroll sleeping bag tied with a leather strap",
  "saco-de-pano": "a plain cloth sack tied at the top with string",
  "tocha": "a wooden torch burning with a bright flame",
  // --- Transporte ---
  "carroca-reforcada": "a sturdy wooden wagon with iron reinforcements and two wheels",
  "carroca-simples": "a simple wooden hand cart with two wheels",
  "carruagem-nobre": "an elegant noble carriage with gilded decorations and four wheels",
  "cavalo": "a strong brown horse standing, side view, with a bridle",
  "ponei": "a small shaggy pony standing, side view, with a bridle",
  "sela-freio-redea": "a leather horse saddle with a bridle and reins",
  // --- Trajes ---
  "traje-de-clero": "a white and gold priest robe with a holy symbol",
  "traje-de-clima-frio": "a heavy fur-lined winter coat with a hood and gloves",
  "traje-de-combatente": "a sturdy dark leather and cloth fighter outfit with a belt and bracers",
  "traje-de-entretenimento": "a colorful jester performer costume with bells",
  "traje-de-nobreza": "a rich velvet noble outfit with gold embroidery and a jeweled brooch",
  "traje-de-plebeu": "a plain brown rough cloth commoner outfit",
  "trajes-normais": "a simple folded set of everyday cloth clothes, tunic and trousers",
  // --- Ferramentas ---
  "ferramenta-de-escavacao": "an iron shovel and a pickaxe crossed",
  "ferramenta-de-ladino": "a roll of leather with several steel lockpicks and small tools",
  "ferramenta-para-cozinhar": "an iron cooking pot with a ladle and a pan",
  "ferramenta-para-escalada": "a climbing kit with grappling hook, rope and iron pitons",
  "kit-de-artesao": "a leather roll of craftsman tools: hammer, chisel, file and pliers",
  "kit-de-disfarce": "a small box of disguise supplies: false beard, face paint and a mirror",
  "kit-de-falsificacao": "a small kit of forgery supplies: wax seal, quill, ink and stamped parchment",
  "kit-de-mercador": "a merchant kit with a brass balance scale, weights and a coin pouch",
  "kit-de-primeiros-socorros": "a first aid kit: white bandages, a small bottle and a needle in a leather case",
  // --- Itens alquímicos ---
  "antidoto": "a small glass vial of clear green antidote liquid with a cork",
  "bastao-solar": "a glowing golden alchemical stick like a sunrod, bright light",
  "bastao-de-fumaca": "a grey alchemical smoke stick with a fuse and rising smoke",
  "balsamo-de-cura": "a small round tin jar of green healing salve with the lid open",
  "capsula-antitoxina": "a small green capsule pill with a white cross",
  "capsula-da-velocidade": "a small yellow capsule pill with lightning streaks",
  "capsula-do-vigor": "a small red capsule pill with a heart mark",
  "capsula-para-batalha": "a small orange and black capsule pill with a sword mark",
  "fedegato": "a stoppered flask of foul-smelling murky yellow-green liquid with stink fumes",
  "fogo-alquimico": "a round glass flask filled with burning orange liquid",
  "pedra-trovao": "a smooth grey stone crackling with small blue lightning",
  "pelota-luminosa": "a small bright glowing white pellet orb",
  "prata-liquida": "a small glass vial of shiny liquid silver",
  "polvora-500-g": "a small cloth pouch spilling black gunpowder",
  "acido": "a glass flask of bright green bubbling acid, with a small drip",
  "agua-benta": "a clear glass flask of glowing holy water with a small golden cross on the cork",
  "oleo-inflamavel": "a small clay jar of dark oil with a cloth wick",
  "oleo-de-dureza": "a small steel-grey glass bottle of thick metallic oil",
  "oleo-de-vistalonga": "a small glass bottle of amber oil with an eye shape on it",
  // --- Bombas ---
  "bomba-congelante": "a round black iron bomb with a fuse, covered in ice and frost",
  "bomba-corrosiva": "a round black iron bomb with a fuse, dripping green corrosive goo",
  "bomba-de-cola": "a round clay bomb with a fuse, oozing sticky amber glue",
  "bomba-de-fumaca": "a round black bomb with a fuse releasing grey smoke",
  "bomba-eletrica": "a round iron bomb with a fuse and crackling yellow lightning",
  "bomba-estilhacante": "a round spiked iron bomb with a fuse and metal shards",
  "bomba-flamejante": "a round black iron bomb with a lit fuse and orange flames",
  "bomba-inteligente": "a round bomb with brass gears and a small glowing blue eye-like lens",
  "bomba-magnetica": "a round iron bomb with a horseshoe magnet shape and small sparks",
  "bomba-necrotica": "a round dark bomb with a fuse and purple-black skull-like swirls",
  "bomba-radiante": "a round white and gold bomb with a fuse glowing with bright light",
  "bomba-sonica": "a round brass bomb with a fuse and visible sound wave rings",
  "bomba-acida": "a round glass bomb filled with bright green acid with a fuse",
  // --- Munição: balas ---
  "bala-antitoxina": "a single round lead bullet with a green tint and a white cross",
  "bala-atordoante": "a single round lead bullet with yellow stars around it",
  "bala-boleada": "a single round lead bullet linked by a short chain to another small ball",
  "bala-critica": "a single round lead bullet with a red target mark",
  "bala-curativa": "a single bright pink-red glowing bullet with a heart mark",
  "bala-de-adamante": "a single dark violet-black adamantine bullet that gleams",
  "bala-de-clarao": "a single bullet with a white flash burst around it",
  "bala-de-fumaca": "a single grey bullet trailing smoke",
  "bala-de-prata": "a single shiny silver bullet",
  "bala-desconcertante": "a single colorful swirling-patterned bullet",
  "bala-eletrica": "a single bullet crackling with yellow lightning",
  "bala-energetica": "a single bullet glowing with purple and blue energy",
  "bala-estilhacante": "a single cracked bullet bursting with metal shards",
  "bala-fogo": "a single bullet wrapped in orange flames",
  "bala-gelo": "a single bullet covered in blue ice crystals",
  "bala-mata-magia": "a single bullet with a crossed-out purple arcane rune",
  "bala-necrotica": "a single dark bullet with a purple-black aura and a tiny skull",
  "bala-nega-vida": "a single black bullet with a faint grey wisp and cracked veins",
  "bala-pegajosa": "a single bullet dripping sticky yellow glue",
  "bala-potente": "a single oversized heavy bullet with a red band",
  "bala-prego": "a single bullet with a long iron nail tip",
  "bala-radiante": "a single white-gold bullet glowing with holy light",
  "bala-ricochete": "a single bullet with curved bounce arrows around it",
  "bala-rompe-chao": "a single bullet with brown cracked ground fissure marks and dirt",
  "bala-sonica": "a single brass bullet with sound wave rings",
  "bala-acida": "a single bullet dripping bright green acid",
  // --- Munição: flechas e virotes ---
  "flecha-atordoante": "a single arrow with a blunt yellow-starred head",
  "flecha-boleada": "a single arrow whose head is linked by a short chain to a small ball",
  "flecha-comum": "a single plain wooden arrow with grey feathers",
  "flecha-corda": "a single arrow with a coil of rope tied behind its head",
  "flecha-curativa": "a single arrow with a glowing pink-red head and a small heart",
  "flecha-de-adamante": "a single arrow with a dark violet-black adamantine head",
  "flecha-de-prata": "a single arrow with a shiny silver head",
  "flecha-desconcertante": "a single arrow with a colorful swirling-patterned head",
  "flecha-eletrica": "a single arrow crackling with yellow lightning",
  "flecha-energetica": "a single arrow glowing with purple and blue energy",
  "flecha-estilhacante": "a single arrow with a cracked head bursting into metal shards",
  "flecha-fogo": "a single arrow with a flaming head",
  "flecha-fumaca": "a single arrow trailing grey smoke",
  "flecha-gelo": "a single arrow with an icy blue head covered in frost",
  "flecha-mata-magia": "a single arrow with a crossed-out purple arcane rune",
  "flecha-navalha": "a single arrow with a wide razor-blade head",
  "flecha-necrotica": "a single dark arrow with a purple-black aura and a tiny skull",
  "flecha-nega-vida": "a single black arrow with a faint grey wisp and cracked veins",
  "flecha-prego": "a single arrow with a long iron nail head",
  "flecha-radiante": "a single white-gold arrow glowing with holy light",
  "flecha-serrilhada": "a single arrow with a serrated saw-like barbed head",
  "flecha-sonica": "a single brass-tipped arrow with sound wave rings",
  "flecha-acida": "a single arrow dripping bright green acid",
  "virote-comum": "a single plain short wooden crossbow bolt with an iron head",
  // --- Poções ---
  "pocao-de-cura": "a round glass potion bottle with a cork, filled with glowing red liquid",
  "pocao-de-estamina": "a round glass potion bottle with a cork, filled with glowing yellow-orange liquid",
  "pocao-de-mana": "a round glass potion bottle with a cork, filled with glowing blue liquid",
  "pocao-de-erva-amarela": "a glass potion bottle with yellow liquid and a yellow herb leaf inside",
  "pocao-de-erva-branca": "a glass potion bottle with milky white liquid and a white herb flower inside",
  "pocao-de-erva-cintilante": "a glass potion bottle with sparkling multicolor liquid and a glittering herb",
  "pocao-de-erva-doce": "a glass potion bottle with light pink liquid and a sweet herb sprig",
  "pocao-de-erva-dourada": "a glass potion bottle with golden liquid and a golden herb leaf",
  "pocao-de-erva-forte": "a thick dark glass potion bottle with deep green liquid and a thick strong herb root",
  "pocao-de-erva-mata-tudo": "a glass potion bottle with dark red liquid and a thorny poisonous herb with a tiny skull",
  "pocao-de-erva-preta": "a glass potion bottle with black liquid and a black herb leaf",
  "pocao-de-erva-rosa": "a glass potion bottle with pink liquid and a pink herb flower",
  "pocao-de-erva-roxa": "a glass potion bottle with purple liquid and a purple herb leaf",
  "pocao-de-erva-verde": "a glass potion bottle with green liquid and a green herb leaf",
  "pocao-de-erva-vermelha": "a glass potion bottle with red liquid and a red herb leaf",
  "pocao-de-erva-volta-vida": "an ornate glass potion bottle with radiant white-gold liquid and a glowing herb with a small heart",
  // --- Proteções químicas (revestimentos) ---
  "recobrir-com-adamante": "a small clay jar of thick dark violet-black metallic coating paste with a brush",
  "recobrir-com-cesio": "a small clay jar of soft pale gold metallic coating paste with a brush",
  "recobrir-com-fosforo": "a small clay jar of pale glowing yellow-white coating paste with a brush",
  "recobrir-com-litio": "a small clay jar of soft light silver coating paste with a brush",
  "recobrir-com-nitrogenio": "a small clay jar of frosty blue-white coating paste with cold vapor and a brush",
  "recobrir-com-niquel": "a small clay jar of grey-silver metallic coating paste with a brush",
  "recobrir-com-prata": "a small clay jar of shiny silver coating paste with a brush",
  "recobrir-com-sodio": "a small clay jar of soft waxy silvery coating paste with a tiny spark and a brush",
  "recobrir-com-titanio": "a small clay jar of bright steel-grey coating paste with a brush",
  "recobrir-com-zinco": "a small clay jar of blue-grey metallic coating paste with a brush",
  "recobrir-com-acido": "a small clay jar of bubbling green acidic coating paste with a brush",
  "recobrir-com-agua-benta": "a small clay jar of clear glowing holy coating gel with a golden cross and a brush",
  "recobrir-com-astato": "a small clay jar of dark purple metallic coating paste with a faint glowing aura and a brush",
};

export function montar(itens) {
  const fam = new Map();
  for (const it of itens) {
    if (it.c !== "equipment") continue; const kind = it.g?.kind; if (!PASTA[kind]) continue;
    const f = familiaDe(it.n, kind); const k = PASTA[kind] + "/" + f;
    if (!fam.has(k)) fam.set(k, { slug: f, nome: it.n.replace(/\s*\((armas|armaduras e escudos)\)$/, "").replace(/\s+(I|II|III|IV|V)$/, ""), pasta: PASTA[kind], grupo: it.g.group, prompt: P[f] ?? null, itens: [] });
    fam.get(k).itens.push({ slug: slug(it.n), nome: it.n });
  }
  return [...fam.values()];
}

if (process.argv[1] && process.argv[1].endsWith("equipamentos-lista.mjs")) {
  const [, , entrada, saida] = process.argv;
  const lista = montar(JSON.parse(readFileSync(entrada, "utf8")));
  const semPrompt = lista.filter((f) => !f.prompt).map((f) => f.slug);
  const usados = new Set(lista.map((f) => f.slug)); const sobra = Object.keys(P).filter((k) => !usados.has(k));
  if (semPrompt.length || sobra.length) { console.error("sem pedido:", semPrompt, "pedido sem item:", sobra); process.exit(1); }
  // ordem: ferramentas, outros (materiais, viagem, transporte, trajes), consumíveis; dentro, por grupo para que cada folha seja coerente
  const ordemPasta = { ferramentas: 0, outros: 1, consumiveis: 2 };
  lista.sort((a, b) => ordemPasta[a.pasta] - ordemPasta[b.pasta] || a.grupo.localeCompare(b.grupo) || a.slug.localeCompare(b.slug));
  writeFileSync(saida, JSON.stringify(lista, null, 1));
  console.log(lista.length, "desenhos para", lista.reduce((s, f) => s + f.itens.length, 0), "itens;", Math.ceil(lista.length / 16), "folhas");
}
