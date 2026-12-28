import test from "node:test"; import assert from "node:assert/strict";
import { cleanPos, defaults, descendantIds, fallbackCat, normalize, posStyle, questRoots, MAP_SPAN_DEFAULT } from "../.local-tests/compiled/menu/data.js";

test("menu: dados vazios ou lixo viram o padrão, sem lançar", () => {
  for (const raw of [undefined, null, 5, "x", [], {}, { lore: 7, quests: "a", npcCats: {}, mapSpan: "abc" }]) {
    const d = normalize(raw);
    assert.equal(d.v, 4); assert.equal(d.mapSpan, MAP_SPAN_DEFAULT);
    assert.equal(d.lore.sections.length, 1); assert.deepEqual(d.npcCats.map(c => c.id), ["aliados", "inimigos", "neutros"]);
    assert.deepEqual(d.quests, []); assert.deepEqual(d.npcs, []);
  }
  assert.deepEqual(normalize(defaults()), defaults(), "normalizar o padrão não muda nada");
});

test("menu: enquadramento é limitado (posição 0–100, zoom 1–4) e inválido vira null", () => {
  assert.deepEqual(cleanPos({ x: -5, y: 500, z: 9, fit: "contain" }), { x: 0, y: 100, z: 4, fit: "contain" });
  assert.deepEqual(cleanPos({ x: 10, y: 20, z: 0.2, fit: "xx" }), { x: 10, y: 20, z: 1, fit: "cover" });
  for (const bad of [null, 3, "a", { x: "a", y: 1, z: 1 }, { x: 1, y: 1 }]) assert.equal(cleanPos(bad), null);
  assert.equal(posStyle({ x: 30, y: 40, z: 2, fit: "contain" }, { x: 50, y: 0, z: 1, fit: "cover" }).transform, "scale(2)");
  assert.equal(posStyle(null, { x: 50, y: 0, z: 1, fit: "cover" }).objectPosition, "50% 0%");
  assert.equal(posStyle(null, { x: 50, y: 0, z: 1, fit: "cover" }).transform, "");
});

test("menu: seções, livros e páginas ganham ids e campos; ids repetidos de seção são descartados; enquadramento ruim some", () => {
  const d = normalize({ lore: { sections: [
    { title: "A", books: [{ title: "L", pages: [{ title: "p", text: 3, img: "i.webp", imgPos: { x: 1, y: 2, z: 99 } }, null] }, 5] },
    { id: "s1", title: "B" }, { id: "s1", title: "dup" }] }, mapSpan: 200 });
  assert.equal(d.mapSpan, MAP_SPAN_DEFAULT, "fora do intervalo");
  assert.deepEqual(d.lore.sections.map(s => s.id), ["s1"], "a seção sem id ganha s1 e as duas seguintes, também s1, são descartadas");
  const pages = d.lore.sections[0].books[0].pages;
  assert.equal(pages.length, 2); assert.equal(pages[0].text, ""); assert.equal(pages[0].imgPos.z, 4); assert.equal(pages[1].title, "");
  assert.equal(d.lore.sections[0].books.length, 2, "item inválido de livro vira livro vazio, não some");
});

test("menu: NPCs sem id somem; aba ausente cai em «neutros»", () => {
  const d = normalize({ npcs: [{ name: "x" }, { id: "n1", name: "Ana", cat: "nao-existe", actorId: "a1" }, 4] });
  assert.equal(d.npcs.length, 1); assert.equal(d.npcs[0].actorId, "a1");
  assert.equal(fallbackCat(d.npcCats), "neutros");
  assert.equal(fallbackCat([{ id: "x", name: "X" }, { id: "y", name: "Y" }]), "y");
});

test("menu: quests — origem inexistente, própria ou em ciclo é removida", () => {
  const d = normalize({ quests: [
    { id: "a", title: "A", parent: "a" }, { id: "b", title: "B", parent: "zzz" },
    { id: "c", parent: "d" }, { id: "d", parent: "e" }, { id: "e", parent: "c" }, { id: "f", parent: "a" }] });
  const by = Object.fromEntries(d.quests.map(q => [q.id, q.parent]));
  assert.equal(by.a, ""); assert.equal(by.b, ""); assert.equal(by.f, "a");
  for (const id of ["c", "d", "e"]) { const seen = new Set(); let p = by[id]; while (p) { assert(!seen.has(p), "ciclo restante"); seen.add(p); p = by[p]; } }
});

test("menu: raízes por coluna e descendentes", () => {
  const q = (id, parent = "", done = false) => ({ id, title: id, text: "", done, parent });
  const quests = [q("1"), q("2", "1"), q("3", "2", true), q("4", "", true), q("5", "4", true)];
  assert.deepEqual(questRoots(quests, false).map(x => x.id), ["1"], "2 é filha de 1 na mesma coluna");
  assert.deepEqual(questRoots(quests, true).map(x => x.id), ["3", "4"], "3 vem de uma ativa: é raiz da coluna das concluídas");
  assert.deepEqual([...descendantIds(quests, "1")].sort(), ["2", "3"]);
  assert.deepEqual([...descendantIds(quests, "5")], []);
});

test("menu: enquadramento do grupo só guarda posições válidas; atores do mapa só texto", () => {
  const d = normalize({ frames: { a1: { x: 10, y: 10, z: 2 }, a2: "x", a3: { x: 1 } }, mapActors: ["z1", 4, "", "z2"] });
  assert.deepEqual(Object.keys(d.frames), ["a1"]); assert.deepEqual(d.mapActors, ["z1", "z2"]);
});
