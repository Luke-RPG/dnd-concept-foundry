// Referências sem tipo (tendências e posições sociais): um desenho para cada item (arquivo com o slug do nome), com o nome numa plaquinha dourada.
// Os desenhos saem de gerar-lote-condicoes-perigos.mjs (tipo medieval, linhas "medieval|nome|sujeito" do arquivo de sujeitos).
// Uso: node scripts/icones/montar-referencias-livres.mjs   (só escreve as seções no assets/icones/mapa.json; os PNG/WebP vêm do fluxo normal)
// Seções: referenciasLivres (slug → arquivo, o próprio slug), referenciasEtiqueta (slug → nome na plaquinha), referenciasEtiquetaCurta (slug → texto das listas pequenas).
import { readFileSync, writeFileSync } from "node:fs";
const slug = (n) => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const TENDENCIAS = [["Caótico e Bom (CB) — Rebelde", "Rebelde", "CB"], ["Caótico e Mau (CM) — Destruidor", "Destruidor", "CM"], ["Caótico e Neutro (CN) — Espírito Livre", "Espírito Livre", "CN"], ["Leal e Bom (LB) — Cruzado", "Cruzado", "LB"], ["Leal e Mau (LM) — Dominador", "Dominador", "LM"], ["Leal e Neutro (LN) — Juiz", "Juiz", "LN"], ["Neutro (N) — Indeciso", "Indeciso", "N"], ["Neutro e Bom (NB) — Benfeitor", "Benfeitor", "NB"], ["Neutro e Mau (NM) — Malfeitor", "Malfeitor", "NM"]];
const POSICOES = [["Artista/Prestador de Serviço", "Artista"], ["Aventureiro"], ["Clero"], ["Escravo"], ["Lorde"], ["Militar"], ["Miserável"], ["Monarca"], ["Nobre"], ["Vassalo"]];
const mp = "assets/icones/mapa.json", m = JSON.parse(readFileSync(mp, "utf8"));
m.referenciasLivres = {}; m.referenciasEtiquetaCurta = {};
for (const [nome, rotulo, curto] of TENDENCIAS) { const s = slug(nome); m.referenciasLivres[s] = s; m.referenciasEtiqueta[s] = rotulo; m.referenciasEtiquetaCurta[s] = curto; }
for (const [nome, rotulo] of POSICOES) { const s = slug(nome); m.referenciasLivres[s] = s; m.referenciasEtiqueta[s] = rotulo ?? nome; m.referenciasEtiquetaCurta[s] = rotulo ?? nome; }
writeFileSync(mp, JSON.stringify(m, null, 1) + "\n");
console.log(Object.keys(m.referenciasLivres).length, "itens livres");
