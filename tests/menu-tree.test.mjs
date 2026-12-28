import test from "node:test"; import assert from "node:assert/strict";
import { normalize, isAncestor, relatives, bookPath, bookDescendants, childBooks } from "../.local-tests/compiled/menu/data.js";
import { layoutTree } from "../.local-tests/compiled/menu/tree-layout.js";
import { addToTree, blankPerson, bringFamily, candidates, deletePerson, relate, removeFromTree } from "../.local-tests/compiled/menu/tree-ops.js";
import { cleanLabel, findMentions, makeToken, parseRef, parseSegments, plainText, refExists, refKey } from "../.local-tests/compiled/menu/refs.js";

const DIMS = { w: 200, h: 66, gapX: 36, gapY: 70, partnerGap: 26 };
const P = (id, extra = {}) => blankPerson(id, id.toUpperCase(), extra);
const graph = (...people) => ({ people, trees: [{ id: "t", name: "T", style: "diagram", members: people.map(p => p.id) }] });

test("árvore: normalizar limpa ids soltos, repetidos, ciclos e deixa cônjuges nos dois sentidos", () => {
  const d = normalize({ people: [
    { id: "a", name: "A", partners: ["b", "zz", "a"], parents: ["b", "a"] },
    { id: "b", name: "B", parents: ["a"] },
    { id: "a", name: "repetido" },
    { id: "c", name: "C", parents: ["a", "b", "d"] },
    { id: "d", name: "D" }, 42, { name: "sem id" }
  ], trees: [{ id: "t", name: "T", style: "qualquer", members: ["a", "x", "a", "c"] }, { id: "t", name: "repetida" }] });
  assert.deepEqual(d.people.map(p => p.id), ["a", "b", "c", "d"]);
  const [a, b, c] = d.people;
  assert(b.partners.includes("a") && a.partners.includes("b"), "cônjuge nos dois sentidos");
  assert(!a.partners.includes("a") && !a.partners.includes("zz"));
  assert(!(a.parents.includes("b") && b.parents.includes("a")), "sem ciclo pai↔filho");
  assert(c.parents.length <= 2);
  assert.deepEqual(d.trees.length, 1); assert.deepEqual(d.trees[0].members, ["a", "c"]); assert.equal(d.trees[0].style, "banner");   // só existe o banner (ADR-092)
  assert.deepEqual(normalize(d), d, "normalizar de novo não muda");
});

test("árvore: normalizar nunca lança com lixo em people/trees", () => {
  for (const raw of [{ people: "x", trees: 3 }, { people: [null, [], { id: 1 }], trees: [null, { id: "" }] }, { people: [{ id: "a", parents: "b", partners: 7 }] }]) assert.doesNotThrow(() => normalize(raw));
});

test("relações: pai, filho, cônjuge, irmão e as recusas", () => {
  const g = graph(P("avo"), P("pai"), P("mae"), P("filho"), P("irmao"), P("tio"));
  assert.equal(relate(g, "pai", "parent", "avo"), null);
  assert.equal(relate(g, "pai", "partner", "mae"), null);
  assert.equal(relate(g, "pai", "child", "filho", "mae"), null);
  assert.deepEqual(g.people.find(p => p.id === "filho").parents.sort(), ["mae", "pai"]);
  assert.equal(relate(g, "filho", "sibling", "irmao"), null);
  assert.deepEqual(g.people.find(p => p.id === "irmao").parents.sort(), ["mae", "pai"]);
  assert.equal(relate(g, "avo", "parent", "filho"), "Tree.Err.Cycle", "o neto não pode ser pai do avô");
  assert.equal(relate(g, "avo", "partner", "filho"), "Tree.Err.Cycle");
  assert.equal(relate(g, "filho", "parent", "tio"), "Tree.Err.TwoParents");
  assert.equal(relate(g, "pai", "sibling", "tio"), null, "irmão do pai herda o avô");
  assert.equal(relate(g, "avo", "sibling", "tio"), "Tree.Err.NoParents");
  assert.equal(relate(g, "pai", "parent", "pai"), "Tree.Err.Same");
  assert.equal(relate(g, "pai", "parent", "naoexiste"), "Tree.Err.Same");
  assert(isAncestor(g.people, "avo", "filho") && !isAncestor(g.people, "filho", "avo"));
  assert.deepEqual(relatives(g.people, "filho").sort(), ["irmao", "mae", "pai"]);
  assert(!candidates(g, "filho").some(p => ["irmao", "mae", "pai", "filho"].includes(p.id)));
});

test("árvore: trazer a família, tirar da árvore e excluir limpa tudo", () => {
  const g = graph(P("a"), P("b"), P("c"), P("d"));
  g.trees[0].members = ["a"];
  relate(g, "a", "partner", "b"); relate(g, "a", "child", "c", "b");
  assert.equal(bringFamily(g, "t", "a"), 2);
  assert.equal(bringFamily(g, "t", "a"), 0, "não repete");
  addToTree(g, "t", "d"); addToTree(g, "t", "d"); assert.equal(g.trees[0].members.filter(x => x === "d").length, 1);
  removeFromTree(g, "t", "d"); assert(!g.trees[0].members.includes("d"));
  deletePerson(g, "b");
  assert(!g.people.some(p => p.id === "b") && !g.trees[0].members.includes("b"));
  assert.deepEqual(g.people.find(p => p.id === "a").partners, []);
  assert.deepEqual(g.people.find(p => p.id === "c").parents, ["a"]);
});

test("layout: gerações em linhas, casal lado a lado, filhos abaixo e sem sobreposição", () => {
  const g = graph(P("avo"), P("avo2"), P("pai"), P("mae"), P("f1"), P("f2"), P("f3"));
  relate(g, "avo", "partner", "avo2"); relate(g, "avo", "child", "pai", "avo2"); relate(g, "pai", "partner", "mae");
  relate(g, "pai", "child", "f1", "mae"); relate(g, "pai", "child", "f2", "mae"); relate(g, "mae", "child", "f3", "pai");
  const L = layoutTree(g.people, g.trees[0].members, DIMS);
  const at = id => L.nodes.find(n => n.id === id);
  assert.equal(L.generations, 3);
  assert.equal(at("avo").y, at("avo2").y); assert.equal(at("avo2").x - at("avo").x, DIMS.w + DIMS.partnerGap);
  assert(at("pai").y > at("avo").y && at("f1").y > at("pai").y);
  assert.equal(at("pai").gen, at("mae").gen);
  for (const row of [0, 1, 2]) {
    const r = L.nodes.filter(n => n.gen === row).sort((a, b) => a.x - b.x);
    for (let i = 1; i < r.length; i++) assert(r[i].x - r[i - 1].x >= DIMS.w, `sem sobreposição na linha ${row}`);
  }
  assert(L.nodes.every(n => n.x >= 0 && n.x + DIMS.w <= L.width + 0.001));
  assert(L.paths.some(p => p.kind === "partner") && L.paths.some(p => p.kind === "child"));
});

test("layout: vazio, pessoas soltas, membro inexistente e dados em ciclo não travam", () => {
  assert.deepEqual(layoutTree([], [], DIMS).nodes, []);
  assert.equal(layoutTree([P("a")], ["a", "fantasma"], DIMS).nodes.length, 1);
  const a = P("a", { parents: ["b"] }), b = P("b", { parents: ["a"] });   // ciclo vindo de dado ruim: só precisa terminar
  assert.equal(layoutTree([a, b], ["a", "b"], DIMS).nodes.length, 2);
  const many = Array.from({ length: 60 }, (_, i) => P("p" + i));
  assert.equal(layoutTree(many, many.map(p => p.id), DIMS).nodes.length, 60);
});

test("vínculos: criar, ler e limpar marcadores", () => {
  assert.equal(makeToken("o rei [Aldo]", { type: "npc", id: "n1" }), "[[o rei Aldo|npc:n1]]");
  assert.equal(cleanLabel("  a | b\n c "), "a b c");
  assert.deepEqual(parseRef("book:b1#3"), { type: "book", id: "b1", n: 3 });
  assert.deepEqual(parseRef("npc:n1#3"), { type: "npc", id: "n1" }, "página só vale para livro");
  assert.equal(parseRef("coisa:1"), null); assert.equal(parseRef("npc:"), null);
  assert.equal(refKey({ type: "book", id: "b", n: 0 }), "book:b#0");
  const seg = parseSegments("Ontem [[Aldo|npc:n1]] viu [[a torre|book:b2#1]] e [[x|lixo:1]]!");
  assert.deepEqual(seg.map(s => s.text), ["Ontem ", "Aldo", " viu ", "a torre", " e ", "x", "!"]);
  assert.equal(seg[1].ref.id, "n1"); assert.equal(seg[3].ref.n, 1); assert.equal(seg[5].ref, undefined, "tipo desconhecido vira texto");
  assert.equal(plainText("[[a|npc:1]]b"), "ab"); assert.deepEqual(parseSegments("sem nada"), [{ text: "sem nada" }]); assert.deepEqual(parseSegments(""), []);
});

test("vínculos: citado em e alvo existente (jogador não vê NPC oculto)", () => {
  const d = normalize({ lore: { sections: [{ id: "s", title: "S", books: [{ id: "b", title: "Livro", pages: [{ title: "P1", text: "[[Aldo|npc:n1]]" }, { title: "P2", text: "nada" }] }] }] },
    people: [{ id: "p1", name: "P" }], quests: [{ id: "q1", title: "Q" }] });
  const m = findMentions(d, "npc", "n1");
  assert.deepEqual(m.map(x => [x.bookId, x.page]), [["b", 0]]); assert.deepEqual(findMentions(d, "npc", "zz"), []);
  const vis = new Set(["n1"]);
  assert(refExists(d, { type: "npc", id: "n1" }, vis)); assert(!refExists(d, { type: "npc", id: "n1" }, new Set()));
  assert(refExists(d, { type: "person", id: "p1" }, vis) && !refExists(d, { type: "person", id: "x" }, vis));
  assert(refExists(d, { type: "book", id: "b", n: 1 }, vis) && !refExists(d, { type: "book", id: "b", n: 2 }, vis));
  assert(refExists(d, { type: "quest", id: "q1" }, vis));
});

/* ---- ADR-092 ---- */
import { importNpc, unlink } from "../.local-tests/compiled/menu/tree-ops.js";
import { findMentionsAny } from "../.local-tests/compiled/menu/refs.js";
import { assignLanes, tickStep, yearText } from "../.local-tests/compiled/menu/timeline-util.js";
import { makeBundle, mergeData, parseBundle } from "../.local-tests/compiled/menu/bundle.js";

test("parentesco: filho só de um dos pais e desvincular em qualquer sentido", () => {
  const g = graph(P("pai"), P("mae"), P("bastardo"), P("legitimo"));
  relate(g, "pai", "partner", "mae");
  assert.equal(relate(g, "pai", "child", "bastardo"), null);                 // sem o outro pai/mãe
  assert.deepEqual(g.people.find(p => p.id === "bastardo").parents, ["pai"]);
  assert.equal(relate(g, "pai", "child", "legitimo", "mae"), null);
  assert.deepEqual(g.people.find(p => p.id === "legitimo").parents.sort(), ["mae", "pai"]);
  assert(unlink(g, "legitimo", "mae"), "tira só a mãe");
  assert.deepEqual(g.people.find(p => p.id === "legitimo").parents, ["pai"]);
  assert(unlink(g, "mae", "pai") && !g.people.find(p => p.id === "pai").partners.length, "cônjuge some dos dois lados");
  assert(!unlink(g, "mae", "bastardo"), "sem vínculo: nada muda");
  assert(unlink(g, "pai", "bastardo") && g.people.find(p => p.id === "bastardo").parents.length === 0, "pelo lado do pai também");
});

test("Dramatis: trazer um NPC leva só nome e imagem e não duplica", () => {
  const g = { people: [], trees: [{ id: "t", name: "T", style: "diagram", members: [], colors: true }] };
  const npc = { id: "n1", name: "Aldo", img: "a.png", imgPos: null, who: "segredo", history: "mais segredo" };
  const id = importNpc(g, "t", npc, "novo");
  assert.equal(id, "novo");
  const p = g.people[0];
  assert.deepEqual([p.name, p.img, p.npc, p.titles, p.house, p.age, p.text], ["Aldo", "a.png", "n1", "", "", "", ""]);
  g.trees[0].members = [];
  assert.equal(importNpc(g, "t", npc, "outro"), "novo", "reaproveita a pessoa já ligada");
  assert.equal(g.people.length, 1); assert.deepEqual(g.trees[0].members, ["novo"]);
});

test("linha do tempo: normalizar ordena, limita e descarta lixo", () => {
  const d = normalize({ timeline: { now: "1135", events: [
    { id: "b", year: 500, title: "B" }, { id: "a", year: -20, end: 10, title: "A" }, { id: "a", year: 1, title: "repetido" },
    { id: "c", year: "x" }, { id: "d", year: 5, end: 3, title: "D" }, { year: 4 }, null, { id: "e", year: 9e12, title: "E" }
  ] } });
  assert.deepEqual(d.timeline.events.map(e => e.id), ["a", "d", "b", "e"]);
  assert.equal(d.timeline.events[0].end, 10); assert.equal(d.timeline.events[1].end, null, "fim antes do começo some");
  assert.equal(d.timeline.events[3].year, 1000000); assert.equal(d.timeline.now, 1135);
  assert.deepEqual(normalize({ timeline: 7 }).timeline, { now: null, events: [] });
  assert.deepEqual(normalize(d), d);
});

test("linha do tempo: marcas do eixo, faixas dos rótulos e texto do ano", () => {
  assert.equal(yearText(1114), "Ano 1.114"); assert.equal(yearText(-20), "Ano −20"); assert.equal(yearText(7), "Ano 7");
  for (const ppy of [0.02, 0.1, 1, 7, 60]) assert(tickStep(ppy) * ppy >= 69, `espaçamento com ${ppy}`);
  const lanes = assignLanes([0, 10, 20, 400, 410], 120);
  assert.deepEqual(lanes.slice(0, 3), [0, 1, 2]); assert.equal(lanes[3], 0); assert.equal(lanes[4], 1);
  assert.deepEqual(assignLanes([], 100), []);
});

test("vínculos: evento como alvo e «citado em» juntando NPC e a pessoa ligada a ele", () => {
  const d = normalize({ timeline: { events: [{ id: "ev1", year: 5, title: "E" }] }, people: [{ id: "p1", name: "P", npc: "n1" }],
    lore: { sections: [{ id: "s", title: "S", books: [{ id: "b", title: "L", pages: [{ title: "1", text: "[[x|event:ev1]] [[y|person:p1]]" }, { title: "2", text: "[[z|npc:n1]]" }, { title: "3", text: "nada" }] }] }] } });
  assert.deepEqual(parseRef("event:ev1"), { type: "event", id: "ev1" });
  assert(refExists(d, { type: "event", id: "ev1" }, new Set()) && !refExists(d, { type: "event", id: "no" }, new Set()));
  assert(refExists(d, { type: "npc", id: "n1" }, new Set()), "NPC oculto vale se a pessoa ligada é pública");
  assert(!refExists(d, { type: "npc", id: "n2" }, new Set()));
  const m = findMentionsAny(d, [{ type: "npc", id: "n1" }, { type: "person", id: "p1" }]);
  assert.deepEqual(m.map(x => x.page), [0, 1]);
});

test("pacote: exportar, ler e juntar sem apagar nada do que já existe", () => {
  const cur = normalize({ lore: { sections: [{ id: "s1", title: "Meu nome", books: [{ id: "b1", title: "Velho", pages: [{ title: "p", text: "meu" }] }] }] },
    npcCats: [{ id: "aliados", name: "Renomeada" }], quests: [{ id: "q1", title: "Q" }], people: [{ id: "a", name: "Antiga" }] });
  const incoming = normalize({ lore: { sections: [{ id: "s1", title: "Outro nome", books: [{ id: "b1", title: "Novo", pages: [] }, { id: "b2", title: "B2", pages: [] }] }, { id: "s2", title: "S2", books: [] }] },
    npcCats: [{ id: "novo", name: "Nova aba" }], people: [{ id: "a", name: "Atualizada" }, { id: "b", name: "B" }], timeline: { now: 1135, events: [{ id: "e", year: 1, title: "E" }] } });
  const m = mergeData(cur, incoming);
  assert.equal(m.lore.sections.find(s => s.id === "s1").title, "Meu nome", "seção existente mantém o nome");
  assert.deepEqual(m.lore.sections.find(s => s.id === "s1").books.map(b => [b.id, b.title]), [["b1", "Novo"], ["b2", "B2"]]);
  assert(m.lore.sections.some(s => s.id === "s2"));
  assert.equal(m.npcCats.find(c => c.id === "aliados").name, "Renomeada"); assert(m.npcCats.some(c => c.id === "novo"));
  assert.equal(m.quests.length, 1); assert.deepEqual(m.people.map(p => [p.id, p.name]), [["a", "Atualizada"], ["b", "B"]]);
  assert.equal(m.timeline.now, 1135); assert.equal(m.timeline.events.length, 1);
  assert.deepEqual(mergeData(m, m), m, "juntar duas vezes dá o mesmo");
  const bundle = makeBundle(m, [{ id: "n", name: "N", img: "", imgPos: null, who: "", history: "", cat: "novo", revealed: true }]);
  const back = parseBundle(JSON.parse(JSON.stringify(bundle)));
  assert.deepEqual(back.data, m); assert.equal(back.npcs[0].revealed, true);
  assert.equal(parseBundle({ format: "outro" }), null); assert.equal(parseBundle(null), null); assert.equal(parseBundle("x"), null);
  assert.equal(parseBundle({ format: "dnd-concept-menu", data: 5, npcs: [null, { id: "x" }] }).npcs.length, 1);
});

test("lore: subentradas (pastas) — parent inválido, próprio ou em ciclo volta para a raiz; caminho e descendentes", () => {
  const book = (id, parent) => ({ id, title: id.toUpperCase(), pages: [], parent });
  const d = normalize({ lore: { sections: [{ id: "s", title: "Locais", books: [
    book("alex"), book("torre", "alex"), book("bosque", "alex"), book("sala", "torre"),
    book("solto", "nao-existe"), book("eu", "eu"), book("c1", "c2"), book("c2", "c1")
  ] }] } });
  const bs = d.lore.sections[0].books, by = id => bs.find(b => b.id === id);
  assert.equal(by("torre").parent, "alex"); assert.equal(by("sala").parent, "torre");
  assert.equal(by("solto").parent, ""); assert.equal(by("eu").parent, "");
  assert.ok(!(by("c1").parent && by("c2").parent && by("c1").parent === "c2" && by("c2").parent === "c1"), "ciclo desfeito");
  assert.deepEqual(childBooks(bs, "alex").map(b => b.id), ["torre", "bosque"]);
  assert.equal(bookPath(bs, "sala"), "ALEX › TORRE › SALA");
  assert.deepEqual([...bookDescendants(bs, "alex")].sort(), ["bosque", "sala", "torre"]);
  // dados antigos (sem parent) continuam na raiz
  assert.equal(normalize({ lore: { sections: [{ id: "s", title: "x", books: [{ id: "b", title: "B", pages: [] }] }] } }).lore.sections[0].books[0].parent, "");
});

test("árvores: pastas — árvore numa pasta que não existe volta para a lista principal; só banner", () => {
  const d = normalize({ treeFolders: [{ id: "f", name: "Alexandria" }, { id: "f", name: "repetida" }, { name: "sem id" }], trees: [
    { id: "t1", name: "Valedorn", folder: "f", style: "portrait", members: [] },
    { id: "t2", name: "Serrane", folder: "nao-existe", members: [] },
    { id: "t3", name: "Solta", members: [] }
  ] });
  assert.deepEqual(d.treeFolders, [{ id: "f", name: "Alexandria" }]);
  assert.deepEqual(d.trees.map(t => t.folder), ["f", "", ""]);
  assert.ok(d.trees.every(t => t.style === "banner"));
});

test("pacote: pastas de árvores e subentradas viajam e se juntam", async () => {
  const { mergeData, parseBundle, makeBundle } = await import("../.local-tests/compiled/menu/bundle.js");
  const inc = normalize({ treeFolders: [{ id: "f", name: "Alexandria" }], trees: [{ id: "t", name: "T", folder: "f", members: [] }],
    lore: { sections: [{ id: "s", title: "Locais", books: [{ id: "a", title: "A", pages: [] }, { id: "b", title: "B", parent: "a", pages: [] }] }] } });
  const m = mergeData(normalize({}), inc);
  assert.equal(m.treeFolders.length, 1); assert.equal(m.trees[0].folder, "f");
  assert.equal(m.lore.sections.find(s => s.id === "s").books.find(b => b.id === "b").parent, "a");
  const back = parseBundle(JSON.parse(JSON.stringify(makeBundle(m, []))));
  assert.deepEqual(back.data.treeFolders, m.treeFolders);
});

test("Dramatis: subabas — pai inexistente, próprio ou em ciclo volta à raiz; caminho e descendentes", async () => {
  const { catPath, catDescendants, catChildren } = await import("../.local-tests/compiled/menu/data.js");
  const d = normalize({ npcCats: [
    { id: "alex", name: "Alexandria" }, { id: "val", name: "Casa Valedorn", parent: "alex" }, { id: "ala", name: "Ala Norte", parent: "val" },
    { id: "solta", name: "Solta", parent: "nao-existe" }, { id: "eu", name: "Eu", parent: "eu" }, { id: "c1", name: "C1", parent: "c2" }, { id: "c2", name: "C2", parent: "c1" }, { id: "alex", name: "repetida" }
  ] });
  const by = id => d.npcCats.find(c => c.id === id);
  assert.equal(d.npcCats.filter(c => c.id === "alex").length, 1);
  assert.equal(by("val").parent, "alex"); assert.equal(by("solta").parent, ""); assert.equal(by("eu").parent, "");
  assert.ok(!(by("c1").parent === "c2" && by("c2").parent === "c1"));
  assert.equal(catPath(d.npcCats, "ala"), "Alexandria › Casa Valedorn › Ala Norte");
  assert.deepEqual([...catDescendants(d.npcCats, "alex")].sort(), ["ala", "val"]);
  assert.deepEqual(catChildren(d.npcCats, "alex").map(c => c.id), ["val"]);
  assert.equal(normalize({}).npcCats.every(c => c.parent === ""), true);
});

test("árvores: cores — hex válido, linhas só com chave conhecida; importar de novo não apaga as cores do Mestre", async () => {
  const { mergeData } = await import("../.local-tests/compiled/menu/bundle.js");
  const d = normalize({ trees: [{ id: "t", name: "T", members: [], lineColor: "#ABCDEF", lines: { "c:a": "#112233", "x:a": "#112233", "m:a+b": "vermelho", "f:a+b": "#12" } }, { id: "u", name: "U", lineColor: "azul" }] });
  assert.equal(d.trees[0].lineColor, "#abcdef"); assert.deepEqual(d.trees[0].lines, { "c:a": "#112233" });
  assert.equal(d.trees[1].lineColor, ""); assert.deepEqual(d.trees[1].lines, {});
  const incoming = normalize({ trees: [{ id: "t", name: "T novo", members: [] }] });
  const m = mergeData(d, incoming);
  assert.equal(m.trees.find(t => t.id === "t").name, "T novo"); assert.equal(m.trees.find(t => t.id === "t").lineColor, "#abcdef"); assert.deepEqual(m.trees.find(t => t.id === "t").lines, { "c:a": "#112233" });
  const cats = mergeData(normalize({ npcCats: [{ id: "valedorn", name: "Minha casa" }] }), normalize({ npcCats: [{ id: "alexandria", name: "Alexandria" }, { id: "valedorn", name: "Casa Valedorn", parent: "alexandria" }] }));
  assert.equal(cats.npcCats.find(c => c.id === "valedorn").name, "Minha casa"); assert.equal(cats.npcCats.find(c => c.id === "valedorn").parent, "alexandria");
});

test("árvores: layout dá chave a cada linha (casal, filhos do casal, cada filho)", () => {
  const a = P("a", { partners: ["b"] }), b = P("b", { partners: ["a"] }), c = P("c", { parents: ["a", "b"] }), e = P("e", { parents: ["a"] });
  const L = layoutTree([a, b, c, e], ["a", "b", "c", "e"], DIMS);
  const keys = L.paths.map(p => p.key);
  assert.ok(keys.includes("m:a+b")); assert.ok(keys.includes("f:a+b")); assert.ok(keys.includes("c:c")); assert.ok(keys.includes("f:a")); assert.ok(keys.includes("c:e"));
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(L.paths.find(p => p.key === "c:c").parent, "f:a+b");
});

test("importar pacote: NPCs de uma vez, mesmo id atualiza e muda de aba, os outros ficam", async () => {
  const { planNpcImport } = await import("../.local-tests/compiled/menu/bundle.js");
  const mk = (id, cat, extra = {}) => ({ id, name: id, img: "", imgPos: null, who: "", history: "", cat, attitude: "", ...extra });
  const pub = [mk("a", "neutros"), mk("z", "aliados")], sec = [mk("b", "neutros"), mk("c", "neutros")];
  const out = planNpcImport(pub, sec, [
    { ...mk("b", "valedorn", { who: "Lorde" }), revealed: false },     // oculto continua oculto, muda de aba
    { ...mk("c", "serrane"), revealed: true },                          // oculto passa a revelado
    { ...mk("a", "outras"), revealed: false },                          // revelado passa a oculto
    { ...mk("n", "valedorn"), revealed: false },                        // novo
  ]);
  assert.deepEqual(out.pub.map(n => n.id).sort(), ["c", "z"]);
  assert.deepEqual(out.sec.map(n => n.id).sort(), ["a", "b", "n"]);
  assert.equal(out.sec.find(n => n.id === "b").cat, "valedorn"); assert.equal(out.sec.find(n => n.id === "b").who, "Lorde");
  assert.equal(out.pub.find(n => n.id === "z").cat, "aliados", "o que não veio no pacote fica como está");
  assert.equal(planNpcImport([], [], Array.from({ length: 14 }, (_, i) => ({ ...mk("n" + i, "x"), revealed: false }))).sec.length, 14);
});
