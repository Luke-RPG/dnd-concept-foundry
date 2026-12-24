import assert from "node:assert/strict";
import { test } from "node:test";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { PACKS, packageFiles, validatePackage } from "../scripts/package-validation.mjs";

const fixtures = resolve(".local-tests");
mkdirSync(fixtures, { recursive: true });
function fixture() {
  const root = mkdtempSync(resolve(fixtures, "package-"));
  for (const path of packageFiles) {
    mkdirSync(dirname(resolve(root, path)), { recursive: true });
    if (path !== "scripts/dnd-concept.js") copyFileSync(path, resolve(root, path));
  }
  writeFileSync(resolve(root, "scripts/dnd-concept.js"), "console.info('fixture demo');\n");
  changeManifest(root, manifest => { manifest.packs = []; });   // sem compêndios montados, o system.json do pacote não os lista (vite.config.mjs faz o mesmo)
  return root;
}
function addPacks(root) {
  for (const p of PACKS) { mkdirSync(resolve(root, p.path), { recursive: true }); writeFileSync(resolve(root, p.path, "CURRENT"), "MANIFEST-000002\n"); writeFileSync(resolve(root, p.path, "000005.ldb"), "x"); }
  changeManifest(root, manifest => { manifest.packs = PACKS; });
}
function changeManifest(root, edit) {
  const manifest = JSON.parse(readFileSync(resolve(root, "system.json"), "utf8"));
  edit(manifest);
  writeFileSync(resolve(root, "system.json"), JSON.stringify(manifest));
}

test("pacote mínimo válido tem somente os arquivos públicos esperados", () => {
  assert.deepEqual(validatePackage(fixture()).files, packageFiles);
});

test("rejeita arquivo privado acidental no pacote", () => {
  const root = fixture();
  writeFileSync(resolve(root, "livro.PDF"), "fixture privada");
  assert.throws(() => validatePackage(root), /não autorizados/);
});

test("rejeita referências ausentes, externas ou com travessia de diretório", () => {
  const missing = fixture();
  renameSync(resolve(missing, "lang/pt-BR.json"), resolve(missing, "lang/errado.json"));
  assert.throws(() => validatePackage(missing));
  for (const reference of ["../privado.js", "https://example.invalid/script.js"]) {
    const root = fixture();
    changeManifest(root, manifest => { manifest.esmodules = [reference]; });
    assert.throws(() => validatePackage(root));
  }
});

test("rejeita ID, versão e compatibilidade incorretos", () => {
  for (const edit of [manifest => { manifest.id = "outro"; },
    manifest => { manifest.version = "9.9.9"; },
    manifest => { manifest.compatibility.maximum = "15"; },
    manifest => { manifest.download = manifest.download.replace("/v", "/x"); },
    manifest => { manifest.manifest = "https://exemplo.com/system.json"; }]) {
    const root = fixture();
    changeManifest(root, edit);
    assert.throws(() => validatePackage(root));
  }
});

test("rejeita localização incompleta e JS vazio", () => {
  const translation = fixture();
  writeFileSync(resolve(translation, "lang/pt-BR.json"), "{}");
  assert.throws(() => validatePackage(translation), /Localização/);
  const script = fixture();
  writeFileSync(resolve(script, "scripts/dnd-concept.js"), "");
  assert.throws(() => validatePackage(script), /vazio/);
});

test("compêndios: pacote com os dois bancos e o manifesto certo é válido", () => {
  const root = fixture(); addPacks(root);
  assert.equal(validatePackage(root).manifest.packs.length, 2);
});

test("compêndios: banco no pacote sem constar no manifesto, ou manifesto sem o banco, é rejeitado", () => {
  const semManifesto = fixture(); addPacks(semManifesto); changeManifest(semManifesto, manifest => { manifest.packs = []; });
  assert.throws(() => validatePackage(semManifesto), /compêndios/);
  const semBanco = fixture(); addPacks(semBanco); renameSync(resolve(semBanco, "packs/invocacoes/CURRENT"), resolve(semBanco, "packs/invocacoes/CURRENT.bak"));
  assert.throws(() => validatePackage(semBanco));
});

test("compêndios: arquivo estranho dentro de packs/ é rejeitado", () => {
  const root = fixture(); addPacks(root); writeFileSync(resolve(root, "packs/catalogo/livro.pdf"), "x");
  assert.throws(() => validatePackage(root), /compêndio não autorizado/);
});
