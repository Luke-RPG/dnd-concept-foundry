import { copyFileSync, writeFileSync, mkdirSync } from "node:fs";
const S = process.env.PASTA_TEMP ?? ".local/tmp";
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// base -> [folha, posição]
const base = {
  "adaga":["w1",1],"azagaia":["w1",2],"besta-leve":["w1",3],"besta-pesada":["w1",4],"bordao-cajado":["w1",5],"clava-porrete":["w1",6],"foice":["w1",7],"lanca":["w1",8],
  "lanca-curta":["w1",9],"lanca-longa":["w1",10],"maca-leve":["w1",11],"maca-pesada":["w1",12],"maca-estrela":["w1",13],"zarabatana":["w1",15],"alabarda":["w1",16],
  "soqueira":["w5",3],"arco-curto":["w5",1],"arco-longo":["w5",13],"espada-curta":["w5",15],"espada-grande":["w5",16],"chakram":["w5",14],"katar":["w5",11],"devastadora-ferrea":["w5",7],
  "arco-elfico":["w2",3],"cimitarra":["w2",4],"clava-porrete-grande":["w2",5],"espada-longa":["w2",8],"lanca-de-cavalaria":["w2",9],"machadinha":["w2",10],"machado-grande":["w2",11],
  "machado-de-batalha":["w2",12],"mangual":["w2",13],"mangual-pesado":["w2",14],"martelo-de-guerra-leve":["w2",15],"martelo-de-guerra-pesado":["w2",16],
  "montante":["w3",1],"rapieira":["w3",2],"tridente-curto":["w3",3],"tridente-longo":["w6",12],"besta-de-repeticao":["w3",5],"chicote":["w3",7],"disparadora-de-polvora":["w3",8],
  "espada-bastarda":["w3",9],"gancho-kor":["w3",10],"guisarme":["w3",11],"katana":["w3",12],"kukri":["w3",14],"kusarigama":["w3",15],"machado-exotico-anao":["w3",16],
  "machado-orc-atroz":["w4",1],"nunchaku":["w4",2],"pau-de-ferro":["w4",3],"pistola-de-polvora":["w4",4],"sabre-serrilhado":["w4",5],"shuriken":["w4",6],"totem-de-batalha":["w4",7],"trabuco":["w4",8],
};
mkdirSync("assets/icones/armas", { recursive: true });
for (const [s, [f, p]] of Object.entries(base)) copyFileSync(`${S}/${f}/${f}-${String(p).padStart(2, "0")}.png`, `assets/icones/armas/${s}.png`);
// variantes (nome do item no catálogo) -> arma-base
const variantes = {
  "adaga":["Adaga do Assassino"],"arco-curto":["Arco Curto da Inteligência Superior"],
  "arco-longo":["Arco Longo Rompedor","Arco Longo da Dissipação de Resistência","Arco do Impacto Profundo","Arco do Juramento"],
  "besta-leve":["Besta Leve da Marcação Arcana","Besta Leve do Sono"],"bordao-cajado":["Bordão do Juízo Final"],"cimitarra":["Cimitarra da Destruição"],
  "espada-curta":["Espada Curta da Sorte"],"espada-grande":["Espada Grande da Lâmina do Sol"],
  "espada-longa":["Espada Longa Feral","Espada Longa Vingadora Sagrada","Espada Longa da Luz Flamejante","Espada Longa das Nove Vidas","Espada Longa de Frio Congelante","Espada Longa do Furto de Vidas","Espada Longa do Relâmpago"],
  "katana":["Katana do Corte Infinito"],"lanca-longa":["Lança Longa Matadora de Dragões"],"lanca-de-cavalaria":["Lança de Cavalaria Abissal"],
  "machado-de-batalha":["Machado de Batalha Estilhaçador","Machado de Batalha da Força Bruta"],
  "mangual":["Mangual da Proteção Absoluta"],"mangual-pesado":["Mangual Pesado do Escorpião"],"martelo-de-guerra-pesado":["Martelo da Desconstrução"],
  "maca-estrela":["Maça Estrela da Caça aos Orcs","Maça Estrela da Eucaristia"],"maca-pesada":["Maça da Punição"],
  "rapieira":["Rapieira Inteceptadora","Rapieira da Perfuração","Rapieira da Sutiliza"],
  "soqueira":["Soqueira Extrema","Soqueira de Cravos","Soqueira de Lâminas"],"tridente-curto":["Tridente Curto da Explosão Elemental"],
};
const mapa = {};
for (const s of Object.keys(base)) mapa[s] = s;
for (const [b, vs] of Object.entries(variantes)) for (const v of vs) mapa[slug(v)] = b;
// nomes de arma do catálogo cujo slug difere do identificador da base
for (const [n, b] of [["Bordão/Cajado","bordao-cajado"],["Clava/Porrete","clava-porrete"],["Clava/Porrete Grande","clava-porrete-grande"],["Maça-Estrela","maca-estrela"],["Devastadora Férrea","devastadora-ferrea"],["Machado Exótico Anão","machado-exotico-anao"]]) mapa[slug(n)] = b;
writeFileSync("assets/icones/mapa.json", JSON.stringify({ versao: 1, observacao: "chave = identificador do nome do item no catálogo; valor = arquivo (sem .png) na pasta do tipo", armas: Object.fromEntries(Object.entries(mapa).sort()) }, null, 2) + "\n");
console.log("bases:", Object.keys(base).length, "entradas no mapa:", Object.keys(mapa).length);
