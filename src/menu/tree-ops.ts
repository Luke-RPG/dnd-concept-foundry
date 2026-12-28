/**
 * Menu do sistema (ADR-091): edições das árvores genealógicas como funções puras sobre {people, trees}.
 * Cada função devolve null se deu certo, ou a chave de texto (lang `Tree.Err.*`) do motivo da recusa.
 */
import { isAncestor, relatives, type Person, type Tree } from "./data.js";

export type Graph = { people: Person[]; trees: Tree[] };
export type Kind = "parent" | "partner" | "child" | "sibling";

export const blankPerson = (id: string, name: string, extra: Partial<Person> = {}): Person =>
  ({ id, name, img: "", imgPos: null, titles: "", age: "", house: "", text: "", parents: [], partners: [], npc: "", ...extra });

const find = (g: Graph, id: string): Person | undefined => g.people.find(p => p.id === id);

/** Faz de `parent` pai ou mãe de `child`. */
function setParent(g: Graph, childId: string, parentId: string): string | null {
  const c = find(g, childId), p = find(g, parentId);
  if (!c || !p || c.id === p.id) return "Tree.Err.Same";
  if (c.parents.includes(p.id)) return null;
  if (c.parents.length >= 2) return "Tree.Err.TwoParents";
  if (isAncestor(g.people, c.id, p.id)) return "Tree.Err.Cycle";    // o pai seria descendente do filho
  c.parents.push(p.id);
  return null;
}

/** Liga `other` a `subject` com o parentesco `kind` (other é pai/mãe, cônjuge, filho ou irmão de subject). `withPartner`: no caso de filho, o outro pai/mãe. */
export function relate(g: Graph, subjectId: string, kind: Kind, otherId: string, withPartner = ""): string | null {
  const s = find(g, subjectId), o = find(g, otherId);
  if (!s || !o || s.id === o.id) return "Tree.Err.Same";
  switch (kind) {
    case "parent": return setParent(g, s.id, o.id);
    case "child": {
      const err = setParent(g, o.id, s.id);
      if (err) return err;
      if (withPartner && withPartner !== s.id) { const e2 = setParent(g, o.id, withPartner); if (e2) return e2; }
      return null;
    }
    case "partner":
      if (isAncestor(g.people, s.id, o.id) || isAncestor(g.people, o.id, s.id)) return "Tree.Err.Cycle";
      if (!s.partners.includes(o.id)) s.partners.push(o.id);
      if (!o.partners.includes(s.id)) o.partners.push(s.id);
      return null;
    case "sibling": {
      if (!s.parents.length) return "Tree.Err.NoParents";
      if (isAncestor(g.people, s.id, o.id) || isAncestor(g.people, o.id, s.id)) return "Tree.Err.Cycle";
      for (const par of s.parents) { const err = setParent(g, o.id, par); if (err && err !== "Tree.Err.TwoParents") return err; }
      return null;
    }
  }
}

/** Desfaz o vínculo direto (pai/mãe, filho ou cônjuge) entre duas pessoas, qualquer que seja o sentido. Irmãos não têm vínculo próprio: vêm dos pais em comum. */
export function unlink(g: Graph, aId: string, bId: string): boolean {
  const a = find(g, aId), b = find(g, bId);
  if (!a || !b) return false;
  const before = a.parents.length + b.parents.length + a.partners.length + b.partners.length;
  a.parents = a.parents.filter(x => x !== b.id); b.parents = b.parents.filter(x => x !== a.id);
  a.partners = a.partners.filter(x => x !== b.id); b.partners = b.partners.filter(x => x !== a.id);
  return a.parents.length + b.parents.length + a.partners.length + b.partners.length < before;
}

/** Traz um personagem do Dramatis Personae: só nome e imagem. Se ele já tem pessoa ligada, reaproveita. Devolve o id da pessoa. */
export function importNpc(g: Graph, treeId: string, npc: { id: string; name: string; img: string; imgPos: Person["imgPos"] }, newId: string): string {
  let p = g.people.find(x => x.npc === npc.id);
  if (!p) { p = blankPerson(newId, npc.name, { img: npc.img, imgPos: npc.imgPos, npc: npc.id }); g.people.push(p); }
  addToTree(g, treeId, p.id);
  return p.id;
}

/** Faz a pessoa aparecer na árvore (sem repetir). */
export function addToTree(g: Graph, treeId: string, personId: string): void {
  const t = g.trees.find(x => x.id === treeId);
  if (t && !t.members.includes(personId) && find(g, personId)) t.members.push(personId);
}

/** «Trazer a família»: põe na árvore pais, cônjuges, filhos e irmãos da pessoa. Devolve quantos entraram. */
export function bringFamily(g: Graph, treeId: string, personId: string): number {
  const t = g.trees.find(x => x.id === treeId); if (!t) return 0;
  let n = 0;
  for (const id of relatives(g.people, personId)) if (!t.members.includes(id)) { t.members.push(id); n++; }
  return n;
}

/** Tira só da árvore (a pessoa continua existindo e aparece em outras árvores). */
export function removeFromTree(g: Graph, treeId: string, personId: string): void {
  const t = g.trees.find(x => x.id === treeId);
  if (t) t.members = t.members.filter(x => x !== personId);
}

/** Exclui a pessoa do mundo: some de todas as árvores e de todas as relações. */
export function deletePerson(g: Graph, personId: string): void {
  g.people = g.people.filter(p => p.id !== personId);
  for (const p of g.people) { p.parents = p.parents.filter(x => x !== personId); p.partners = p.partners.filter(x => x !== personId); }
  for (const t of g.trees) t.members = t.members.filter(x => x !== personId);
}

/** Quem pode ser escolhido como parente: todos menos a própria pessoa e quem já é parente próximo dela. */
export function candidates(g: Graph, personId: string): Person[] {
  const close = new Set([personId, ...relatives(g.people, personId)]);
  return g.people.filter(p => !close.has(p.id)).sort((a, b) => a.name.localeCompare(b.name));
}
