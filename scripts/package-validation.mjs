import assert from "node:assert/strict";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const packageFiles = ["lang/pt-BR.json", "scripts/dnd-concept.js", "styles/dnd-concept.css", "styles/menu.css", "system.json",
  "templates/ui/actor.hbs", "templates/ui/check-chat.hbs", "templates/ui/item.hbs", "templates/ui/npc.hbs", "templates/ui/roll-dialog.hbs"];

// 0.68.0: ícones do sistema. Só PNG com nome simples nas pastas de tipo conhecidas, mais o mapa.json.
const tiposIcone = ["armas", "armaduras", "escudos", "consumiveis", "acessorios", "ferramentas", "outros", "magias", "talentos", "habilidades", "referencias", "racas", "classes", "divindades"];
// 0.76.0: prontas/ = imagens com a moldura já assada (nome <desenho>__<moldura>[__grupo][__tradição][__nNumeral][__cCurto].webp) + _indice.json
const iconeValido = (relative) => relative === "assets/icones/mapa.json" || relative === "assets/icones/prontas/_indice.json" || /^assets\/icones\/prontas\/[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)+\.webp$/.test(relative) || new RegExp("^assets/icones/(" + tiposIcone.join("|") + ")/[a-z0-9]+(-[a-z0-9]+)*\\.webp$").test(relative);
// 0.78.0: assets/ficha = imagens do visual «Catedral de Vitral» (só WebP com nome simples, sem texto).
const fichaValida = (relative) => /^assets\/ficha\/[a-z0-9]+(-[a-z0-9]+)*\.webp$/.test(relative);
// 0.87.15: assets/aba = aba lateral de detalhes (figuras .webp de classes e raças, artes .jpg de divindades, fundos e cantos por tipo).
const abaValida = (relative) => /^assets\/aba\/(classes|racas)\/[a-z0-9]+(-[a-z0-9]+)*\.webp$/.test(relative) || /^assets\/aba\/divindades\/[a-z0-9]+(-[a-z0-9]+)*\.jpg$/.test(relative) || /^assets\/aba\/(fundo|canto)-(classe|raca|divindade)-[a-z]+\.jpg$/.test(relative);
// 1.2.0 (ADR-089): assets/menu = fontes (.ttf), texturas (.jpg) e sons (.ogg) do menu em tela cheia; nomes simples, sem texto.
const menuValido = (relative) => /^assets\/menu\/fonts\/[A-Za-z]+-[A-Za-z]+\.ttf$/.test(relative) || /^assets\/menu\/img\/[a-z]+(-[a-z]+)*\.jpg$/.test(relative) || /^assets\/menu\/sounds\/[A-Za-z]+[0-9]*\.ogg$/.test(relative);
// 0.89.0: compêndios (packs/catalogo e packs/invocacoes) = bancos LevelDB montados por scripts/packs/montar-compendios.mjs. Opcionais no pacote (o conteúdo fica fora do Git).
export const PACKS = [
  { name: "catalogo", label: "Catálogo DnD Concept", path: "packs/catalogo", type: "Item", system: "dnd-concept", ownership: { PLAYER: "OBSERVER", ASSISTANT: "OWNER" } },
  { name: "invocacoes", label: "Invocações DnD Concept", path: "packs/invocacoes", type: "Actor", system: "dnd-concept", ownership: { PLAYER: "OBSERVER", ASSISTANT: "OWNER" } }
];
const packValido = (relative) => /^packs\/(catalogo|invocacoes)\/(CURRENT|LOCK|LOG|LOG\.old|MANIFEST-\d+|\d+\.(ldb|log))$/.test(relative);
const diretoriosPermitidos = ["packs", "packs/catalogo", "packs/invocacoes", "lang", "scripts", "styles", "templates", "templates/ui", "assets", "assets/ficha", "assets/aba", "assets/aba/classes", "assets/aba/racas", "assets/aba/divindades", "assets/menu", "assets/menu/fonts", "assets/menu/img", "assets/menu/sounds", "assets/icones", ...tiposIcone.map((t) => "assets/icones/" + t), "assets/icones/prontas"];

export function validatePackage(root, version = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version) {
  const files = [];
  function walk(directory, prefix = "") {
    assert(!lstatSync(directory).isSymbolicLink(), "Diretório com link não permitido no pacote.");
    for (const name of readdirSync(directory)) {
      const relative = prefix + name;
      const path = join(directory, name);
      const stat = lstatSync(path);
      assert(!stat.isSymbolicLink(), `Link não permitido: ${relative}`);
      if (stat.isDirectory()) {
        assert(diretoriosPermitidos.includes(relative), `Diretório inesperado: ${relative}`);
        walk(path, relative + "/");
      } else {
        assert(stat.isFile(), `Entrada não regular: ${relative}`);
        files.push(relative);
      }
    }
  }
  walk(root);
  const packFiles = files.filter((f) => f.startsWith("packs/"));
  for (const f of packFiles) assert(packValido(f), `Arquivo de compêndio não autorizado: ${f}`);
  const icones = files.filter((f) => f.startsWith("assets/"));
  for (const f of icones) assert(iconeValido(f) || fichaValida(f) || abaValida(f) || menuValido(f), `Arquivo de asset não autorizado: ${f}`);
  assert.deepEqual(files.filter((f) => !f.startsWith("assets/") && !f.startsWith("packs/")).sort(), packageFiles, "Pacote incompleto ou contém arquivos não autorizados.");
  const manifest = JSON.parse(readFileSync(join(root, "system.json"), "utf8"));
  assert.deepEqual(Object.keys(manifest).sort(), [
    "authors", "bugs", "changelog", "compatibility", "description", "documentTypes", "download", "esmodules", "id", "languages",
    "license", "manifest", "media", "packs", "readme", "socket", "styles", "title", "type", "url", "version"
  ]);
  assert.equal(manifest.id, "dnd-concept", "ID de sistema incorreto.");
  assert.equal(manifest.title, "DnD Concept");
  assert.equal(manifest.type, "system");
  assert.equal(manifest.version, version, "Versões de package.json e system.json divergem.");
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(typeof manifest.description, "string");
  assert(manifest.description.length > 0);
  assert.deepEqual(manifest.authors, [{ name: "Luke-RPG", url: "https://github.com/Luke-RPG" }]);
  // 0.90.0: endereços de instalação por URL (GitHub). O zip do lançamento tem o nome da versão; o manifesto é sempre o do último lançamento.
  const repo = "https://github.com/Luke-RPG/dnd-concept-foundry";
  assert.equal(manifest.url, repo);
  assert.equal(manifest.manifest, repo + "/releases/latest/download/system.json");
  assert.equal(manifest.download, `${repo}/releases/download/v${version}/dnd-concept-${version}.zip`, "O endereço de download não corresponde à versão.");
  assert.equal(manifest.license, repo + "/blob/main/LICENSE");
  assert.equal(manifest.readme, repo + "#readme");
  assert.equal(manifest.bugs, repo + "/issues");
  assert.equal(manifest.changelog, repo + "/blob/main/CHANGELOG.md");
  assert.deepEqual(manifest.compatibility, { minimum: "14.371", verified: "14.371" });
  assert.deepEqual(manifest.esmodules, ["scripts/dnd-concept.js"]);
  assert.deepEqual(manifest.styles, ["styles/dnd-concept.css", "styles/menu.css"]);
  // O sistema só tem textos em português; o mesmo arquivo também é declarado como "en" (o idioma de reserva do Foundry), senão quem usa o Foundry em outro idioma vê só as chaves (DNDCONCEPT.HP...).
  assert.deepEqual(manifest.languages, [
    { lang: "pt-BR", name: "Português (Brasil)", path: "lang/pt-BR.json" },
    { lang: "en", name: "Português (Brasil) — padrão para qualquer idioma", path: "lang/pt-BR.json" }
  ]);
  assert.deepEqual(manifest.documentTypes, { Actor: { character: {}, creature: {} }, Item: { basic: {} } });
  // Sem compêndios no pacote, o manifesto deve listar nenhum; com eles, os dois (cada um com CURRENT e ao menos um .ldb/.log).
  if (packFiles.length === 0) assert.deepEqual(manifest.packs, []);
  else {
    assert.deepEqual(manifest.packs, PACKS, "Manifesto de compêndios diferente do esperado.");
    for (const p of PACKS) { assert(packFiles.includes(`${p.path}/CURRENT`), `Compêndio sem CURRENT: ${p.name}`); assert(packFiles.some((f) => f.startsWith(p.path + "/") && /\.(ldb|log)$/.test(f)), `Compêndio sem dados: ${p.name}`); }
  }
  assert.deepEqual(manifest.media, []);
  assert.equal(manifest.socket, false);
  const translations = JSON.parse(readFileSync(join(root, "lang/pt-BR.json"), "utf8"));
  for (const value of [translations.TYPES?.Actor?.character, translations.DNDCONCEPT?.Init,
    translations.DNDCONCEPT?.Ready]) {
    assert.equal(typeof value, "string", "Localização necessária ausente.");
    assert(value.trim().length > 0);
  }
  const entry = readFileSync(join(root, "scripts/dnd-concept.js"), "utf8");
  assert(entry.trim().length > 0, "Ponto de entrada vazio.");
  assert(!entry.includes("sourceMappingURL"), "Source maps não devem integrar a instalação.");
  return { manifest, files };
}
