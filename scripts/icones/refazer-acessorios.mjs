// Refaz desenhos de acessórios apontados na revisão. Uso: node refazer-acessorios.mjs <saidaDir> [conc]
// Saída: <saida>/lote-N/{p-01..16.png,nomes.json,prancha.png}; depois copie p-NN -> assets/icones/acessorios/<slug>.png
import { execFile } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const [, , saida, conc = "4"] = process.argv;
const ESTILO = "Fantasy magic items, aged metal, gemstones and worn leather, muted rich colors, painterly dark fantasy, subtle rim light on edges. Each object is a single clear item, no text, no letters.";
const L = [
 ["botas-de-pano","a pair of plain grey cloth boots with wooden fibre trim"],
 ["botas-de-pirata","a pair of black pirate boots with wide cuffs and a small skull buckle"],
 ["botas-de-tartaruga","a pair of green boots covered in turtle shell plates"],
 ["botas-de-tigre","a pair of orange boots with black tiger stripes and tiger claws"],
 ["brasao-solar","a golden sun emblem pendant on a chain with red flame rays"],
 ["bracadeiras-do-arqueiro-maior","a pair of metal and leather bracers with a bow and two arrows engraved"],
 ["bracadeiras-do-arqueiro-menor","a pair of leather bracers with a small bow and one arrow engraved"],
 ["bracadeira-de-navalhas","a pair of bracers with backwards curved razor blades along the forearm"],
 ["manopla-de-agarrar","a pair of leather gauntlets with strong gripping fingers and a short chain"],
 ["manopla-de-aumentar-energia","a pair of copper gauntlets with glowing red and blue elemental crystals"],
 ["manopla-da-bruxa","a pair of gauntlets with long curved witch claws on the fingers"],
 ["colar-da-boa-saude","a golden necklace with a glowing white holy gem and a small green cross"],
 ["colar-de-bolas-de-fogo","a necklace with twenty small red glowing fire beads"],
 ["colar-do-coracao-de-urso","a cloth and dried leaves necklace with a bear claw and a small red heart"],
 ["coroa-do-basilisco","a dark iron crown with a coiled basilisk snake with glowing green eyes"],
 ["coroa-do-beholder","a black steel crown with many twisted eyeballs"],
 ["elmo-galhado","a steel helmet with large deer antlers"],
 ["chapeu-extravagante-de-atencao","an extremely colorful hat with feathers, ribbons and bright jewels"],
 ["chapeu-multicolorido","a patchwork cloth hat in red, yellow, green and blue"],
 ["tapa-olho","a black leather eye patch with a small glowing rune"],
 ["ornato-de-perola","a jewel brooch with a large white pearl in a silver spiked setting"],
 ["tiara-da-vontade-plena","a green tinted metal tiara with an emerald"],
 ["tiara-de-compreender-idiomas","a thin golden tiara with a small speech bubble shaped gem"],
 ["tiara-da-persuasao","a fine silver tiara with a sparkling clear gem"],
 ["vestimenta-da-cura","white cloth vestments with a soft green healing glow and a red cross"],
 ["vestimenta-da-vida-absoluta","white vestments with gold details and a golden heart"],
 ["vestimenta-de-correntes","a leather vest covered with metal chain rings"],
 ["vestimenta-divina","white leather and silk vestments with golden trim and a golden sun"],
 ["manto-da-resistencia-a-magia-maior","a fine silver mantle with a bright shield sigil"],
 ["manto-da-resistencia-a-magia-menor","a thin silver mantle with a small shield sigil"],
 ["manto-do-aracnideo","a thin black mantle with a spider web pattern"],
 ["manto-da-vida-compartilhada","a blue mantle with two linked glowing hearts"],
 ["manto-do-carisma","a green mantle with a gem clasp"],
 ["manto-do-morcego","a black leather mantle with bat wings"],
 ["manto-do-porco-espinho","a gray mantle studded with small spikes"],
 ["manto-da-forma-eterea","a gray translucent misty mantle"],
 ["capa-da-resistencia-unica","a blue and white cloak with a single shield gem"],
 ["capa-do-mamute-encouracado","a heavy black leather cloak with mammoth tusk clasps"],
 ["capa-do-primeiro-outono","a cloth cloak decorated with dry autumn leaves"],
 ["capa-dos-quatro-ventos","a white silk cloak with four wind swirls"],
 ["capa-esquiva","a light black leather cloak"],
 ["capa-do-fantasma-vivo","a violet cloak with ghostly faces"],
 ["capa-do-lobo-solitario","a black cloth cloak with a silver wolf head clasp"],
 ["capa-da-pontaria-precisa","a red cloak with an archery target emblem"],
 ["robe-da-camuflagem-noturna","a gray robe with a crescent moon and night sky"],
 ["robe-da-evasao-torrida","a white silk robe with swirling wind patterns"],
 ["robe-da-vida-extra","a blue cloth robe with a glowing heart"],
 ["robe-do-arquimago","a white robe with golden threads and a golden star"],
 ["robe-do-escudo-arcano","a blue robe with a floating arcane shield sigil"],
 ["robe-do-santuario-verdadeiro","a gray robe with white holy light"],
 ["robe-do-diabo","a red robe with small horns pattern and dark flames"],
 ["robe-fixador","a plain brown cloth robe with a locked chain sigil"],
];
const pExec = (c, a) => new Promise((res, rej) => execFile(c, a, { maxBuffer: 1 << 24 }, (e, so, se) => (e ? rej(new Error(se || so || e.message)) : res(so))));
const fila = []; for (let i = 0; i * 16 < L.length; i++) fila.push({ n: i + 1, it: L.slice(i * 16, i * 16 + 16) });
async function lote({ n, it }) {
  const dir = join(saida, `lote-${n}`); mkdirSync(dir, { recursive: true });
  const prompts = it.map((x) => x[1]); while (prompts.length < 16) prompts.push("a plain simple wooden button");
  for (let t = 1; t <= 3; t++) {
    const folha = join(dir, "folha.png");
    await pExec("node", [join(aqui, "gerar-folha.mjs"), folha, ESTILO, prompts.join("|")]);
    const out = await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "fatiar-folha.ps1"), "-SrcPath", folha, "-OutDir", dir, "-Prefix", "p", "-Lo", "9", "-Hi", "30"]);
    const m = out.match(/encontrados:\s*(\d+)/);
    if (m && +m[1] === 16) {
      writeFileSync(join(dir, "nomes.json"), JSON.stringify(it.map((x) => x[0])));
      await pExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(aqui, "prancha-rotulada.ps1"), "-Dir", dir, "-Prefixo", "p", "-Nomes", it.map((x) => x[0]).join("|"), "-Saida", join(dir, "prancha.png")]);
      return `lote ${n} ok (tentativa ${t})`;
    }
    console.log(`lote ${n}: ${m ? m[1] : "?"} objetos, tentativa ${t}`);
  }
  return `lote ${n} FALHOU`;
}
const w = async () => { while (fila.length) { const x = fila.shift(); try { console.log(await lote(x)); } catch (e) { console.log("ERRO", String(e.message).slice(0, 120)); } } };
await Promise.all(Array.from({ length: +conc }, w)); console.log("fim");
