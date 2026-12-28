/**
 * Menu do sistema (ADR-089): dados e regras puras, sem Foundry.
 * Tudo que os jogadores podem ver fica na configuração de mundo «menuData»; NPCs ainda ocultos ficam num diário só do Mestre (ver store.ts).
 *
 * Formato (v4; o v3 continua válido, só não tem people/trees):
 *   scene: id da cena do mapa de mundo («» = tenta achar uma cena de nome conhecido; ver world.ts)
 *   mapSpan: largura do recorte do mapa, em casas do grid
 *   mapActors: atores extras cujo token representa o grupo no mapa (além dos personagens da pasta «Party»)
 *   frames: enquadramento do retrato de cada personagem do grupo, por id do ator
 *   lore.sections: abas de seção, cada uma com suas entradas («livros») e páginas
 *   npcCats / npcs: abas e NPCs do Dramatis Personae (só os revelados); quests: lista com «originada de»
 *   people / trees: pessoas das árvores genealógicas (cadastro único do mundo, com pais e cônjuges) e as árvores, cada uma com os membros que mostra
 */
export type ImgPos = { x: number; y: number; z: number; fit: "cover" | "contain" };
export type LorePage = { title: string; text: string; img: string; imgPos: ImgPos | null };
/** Entrada da Lore. `parent` (id de outra entrada da mesma seção) faz dela uma subentrada: toda entrada pode ser também uma «pasta». */
export type LoreBook = { id: string; title: string; pages: LorePage[]; parent: string };
export type LoreSection = { id: string; title: string; books: LoreBook[] };
/** Aba do Dramatis. `parent` (id de outra aba) faz dela uma subaba; vazio = aba principal. Uma aba pode ter NPCs e subabas ao mesmo tempo. */
export type NpcCat = { id: string; name: string; parent: string };
export const ATTITUDES = ["ally", "neutral", "enemy"] as const;
export type Attitude = typeof ATTITUDES[number];
/** `attitude` colore o contorno do cartão: verde aliado, amarelo neutro, vermelho inimigo. Vazio = pela aba (Aliados/Neutros/Inimigos) ou sem cor. */
export type MenuNpc = { id: string; name: string; img: string; imgPos: ImgPos | null; who: string; history: string; cat: string; attitude: "" | Attitude; actorId?: string };
const CAT_ATTITUDE: Record<string, Attitude> = { aliados: "ally", neutros: "neutral", inimigos: "enemy" };
export const attitudeOf = (n: { attitude: "" | Attitude; cat: string }): "" | Attitude => n.attitude || CAT_ATTITUDE[n.cat] || "";
export type Quest = { id: string; title: string; text: string; done: boolean; parent: string };
/** Pessoa das árvores genealógicas. `parents` (até 2) e `partners` são ids de outras pessoas; `npc` liga ao Dramatis Personae. */
export type Person = { id: string; name: string; img: string; imgPos: ImgPos | null; titles: string; age: string; house: string; text: string; parents: string[]; partners: string[]; npc: string };
/** Evento da linha do tempo. `year` ordena (pode ser negativo); `end` torna o evento um período; `date` é um texto livre (ex.: dia e mês do calendário do jogo, quando existir). */
export type TimelineEvent = { id: string; year: number; end: number | null; date: string; title: string; text: string };
export type Timeline = { now: number | null; events: TimelineEvent[] };
/** Só o banner é usado hoje; o campo existe para o formato continuar compatível. */
export const TREE_STYLES = ["banner"] as const;
export type TreeStyle = typeof TREE_STYLES[number];
/** `colors`: linhas coloridas ligadas. `lineColor`: a cor da família (vazio = automática). `lines`: cor de linhas escolhidas uma a uma; a chave é
 *  `m:a+b` (casal), `f:p1+p2` (os filhos de um casal ou de um pai/mãe só) ou `c:filho` (a linha de um filho). Linha sem cor própria usa a da família. */
export type Tree = { id: string; name: string; style: TreeStyle; members: string[]; colors: boolean; folder: string; lineColor: string; lines: Record<string, string> };
const HEX = /^#[0-9a-fA-F]{6}$/;
export const isHexColor = (v: unknown): v is string => typeof v === "string" && HEX.test(v);
/** Pasta de árvores (ex.: «Alexandria» reúne as casas da cidade). Um nível só. */
export type TreeFolder = { id: string; name: string };
export type MenuData = {
  v: 4; scene: string; mapSpan: number; mapActors: string[]; frames: Record<string, ImgPos>;
  lore: { sections: LoreSection[] }; npcCats: NpcCat[]; npcs: MenuNpc[]; quests: Quest[]; people: Person[]; trees: Tree[]; treeFolders: TreeFolder[]; timeline: Timeline;
};

export const MAP_SPAN_MIN = 3, MAP_SPAN_MAX = 80, MAP_SPAN_DEFAULT = 12;
export const DEFAULT_CAT_IDS = ["aliados", "inimigos", "neutros"] as const;
export const DEFAULT_CATS = (): NpcCat[] => [{ id: "aliados", name: "Aliados", parent: "" }, { id: "inimigos", name: "Inimigos", parent: "" }, { id: "neutros", name: "Neutros", parent: "" }];

export const defaults = (): MenuData => ({
  v: 4, scene: "", mapSpan: MAP_SPAN_DEFAULT, mapActors: [], frames: {},
  lore: { sections: [{ id: "s1", title: "Histórias", books: [] }] },
  npcCats: DEFAULT_CATS(), npcs: [], quests: [], people: [], trees: [], treeFolders: [], timeline: { now: null, events: [] }
});

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const arr = (x: unknown): unknown[] => Array.isArray(x) ? x : [];
const str = (x: unknown, fallback = ""): string => typeof x === "string" ? x : fallback;
const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n));

/** Enquadramento válido (posição 0–100 %, zoom 1–4) ou null. Dados de mundo não são confiáveis: tudo é limitado aqui. */
export function cleanPos(raw: unknown): ImgPos | null {
  if (!isObj(raw)) return null;
  const x = Number(raw["x"]), y = Number(raw["y"]), z = Number(raw["z"]);
  if (![x, y, z].every(Number.isFinite)) return null;
  return { x: clamp(x, 0, 100), y: clamp(y, 0, 100), z: clamp(z, 1, 4), fit: raw["fit"] === "contain" ? "contain" : "cover" };
}

/** Quanto do objeto de imagem o CSS deve usar: posição, zoom e modo (preencher/inteira). */
export function posStyle(pos: ImgPos | null | undefined, fallback: ImgPos): { objectFit: string; objectPosition: string; transformOrigin: string; transform: string } {
  const p = pos ?? fallback;
  return { objectFit: p.fit === "contain" ? "contain" : "cover", objectPosition: `${p.x}% ${p.y}%`, transformOrigin: `${p.x}% ${p.y}%`, transform: p.z !== 1 ? `scale(${p.z})` : "" };
}

const fixPage = (raw: unknown): LorePage => {
  const p = isObj(raw) ? raw : {};
  return { title: str(p["title"]), text: str(p["text"]), img: str(p["img"]), imgPos: cleanPos(p["imgPos"]) };
};
const fixBook = (raw: unknown, i: number): LoreBook => {
  const b = isObj(raw) ? raw : {};
  return { id: str(b["id"]) || `b${i + 1}`, title: str(b["title"], "Sem título"), pages: arr(b["pages"]).map(fixPage), parent: str(b["parent"]) };
};

/** Entradas cuja «pasta» não existe nesta seção, é ela mesma ou está num ciclo voltam para a raiz. */
function fixBookParents(books: LoreBook[]): void {
  const byId = new Map(books.map(b => [b.id, b] as const));
  for (const b of books) if (b.parent && (b.parent === b.id || !byId.has(b.parent))) b.parent = "";
  for (const b of books) {
    const trail = new Set<string>([b.id]);
    for (let p = byId.get(b.parent); p; p = byId.get(p.parent)) { if (trail.has(p.id)) { b.parent = ""; break; } trail.add(p.id); }
  }
}

/** Entradas da raiz (parent vazio) ou filhas de `parent`, na ordem em que foram criadas. */
export const childBooks = (books: LoreBook[], parent: string): LoreBook[] => books.filter(b => b.parent === parent);
/** Ids de todas as subentradas, em qualquer nível (para não mover uma entrada para dentro dela mesma). */
export function bookDescendants(books: LoreBook[], id: string): Set<string> {
  const out = new Set<string>(), todo = [id];
  while (todo.length) { const cur = todo.pop()!; for (const b of books) if (b.parent === cur && !out.has(b.id)) { out.add(b.id); todo.push(b.id); } }
  return out;
}
/** Caminho de pastas até a entrada, ex.: «Alexandria › Torre Estrelada». */
export function bookPath(books: LoreBook[], id: string): string {
  const byId = new Map(books.map(b => [b.id, b] as const)), parts: string[] = [];
  for (let b = byId.get(id), n = 0; b && n < 50; b = byId.get(b.parent), n++) parts.unshift(b.title);
  return parts.join(" › ");
}
const fixSection = (raw: unknown, i: number): LoreSection => {
  const s = isObj(raw) ? raw : {};
  const books = arr(s["books"]).map(fixBook);
  fixBookParents(books);
  return { id: str(s["id"]) || `s${i + 1}`, title: str(s["title"], "Seção"), books };
};
export const fixNpc = (raw: unknown): MenuNpc | null => {
  if (!isObj(raw) || !str(raw["id"])) return null;
  const out: MenuNpc = { id: str(raw["id"]), name: str(raw["name"], "NPC"), img: str(raw["img"]), imgPos: cleanPos(raw["imgPos"]), who: str(raw["who"]), history: str(raw["history"]), cat: str(raw["cat"]), attitude: (ATTITUDES as readonly string[]).includes(str(raw["attitude"])) ? str(raw["attitude"]) as Attitude : "" };
  if (str(raw["actorId"])) out.actorId = str(raw["actorId"]);
  return out;
};

const fixPerson = (raw: unknown): Person | null => {
  if (!isObj(raw) || !str(raw["id"])) return null;
  const strs = (x: unknown): string[] => arr(x).filter((v): v is string => typeof v === "string" && !!v);
  return { id: str(raw["id"]), name: str(raw["name"], "Sem nome"), img: str(raw["img"]), imgPos: cleanPos(raw["imgPos"]), titles: str(raw["titles"]), age: str(raw["age"]),
    house: str(raw["house"]), text: str(raw["text"]), parents: strs(raw["parents"]), partners: strs(raw["partners"]), npc: str(raw["npc"]) };
};

/** Limpa as relações: ids que não existem, a própria pessoa e repetidos saem; no máximo 2 pais; cônjuges sempre nos dois sentidos; quem seria o próprio ancestral perde esse pai. */
function fixPeople(list: Person[]): Person[] {
  const seen = new Set<string>();
  const people = list.filter(p => !seen.has(p.id) && seen.add(p.id));
  const ids = new Set(people.map(p => p.id)), byId = new Map(people.map(p => [p.id, p] as const));
  for (const p of people) {
    p.parents = [...new Set(p.parents)].filter(x => x !== p.id && ids.has(x)).slice(0, 2);
    p.partners = [...new Set(p.partners)].filter(x => x !== p.id && ids.has(x));
  }
  for (const p of people) for (const q of p.partners) { const o = byId.get(q); if (o && !o.partners.includes(p.id)) o.partners.push(p.id); }
  for (const p of people) {
    p.parents = p.parents.filter(par => !isAncestor(people, p.id, par));   // «par» não pode descender de «p»
  }
  return people;
}

/** `a` é ancestral de `b` (pai, avô…)? Protegido contra ciclos. */
export function isAncestor(people: Person[], a: string, b: string): boolean {
  const byId = new Map(people.map(p => [p.id, p] as const)), seen = new Set<string>(), todo = [b];
  while (todo.length) {
    const cur = todo.pop()!;
    for (const par of byId.get(cur)?.parents ?? []) { if (par === a) return true; if (!seen.has(par)) { seen.add(par); todo.push(par); } }
  }
  return false;
}

/** Filhos, irmãos (mesmo pai ou mãe), cônjuges e pais de uma pessoa, sem repetir. */
export function relatives(people: Person[], id: string): string[] {
  const me = people.find(p => p.id === id); if (!me) return [];
  const out = new Set<string>([...me.parents, ...me.partners]);
  for (const o of people) {
    if (o.id === id) continue;
    if (o.parents.includes(id)) out.add(o.id);
    else if (o.parents.some(x => me.parents.includes(x))) out.add(o.id);
  }
  return [...out];
}

export const YEAR_LIMIT = 1_000_000;
const year = (x: unknown): number | null => { const n = Number(x); return x !== "" && x != null && Number.isFinite(n) ? Math.max(-YEAR_LIMIT, Math.min(YEAR_LIMIT, Math.round(n))) : null; };
function fixTimeline(raw: unknown): Timeline {
  const t = isObj(raw) ? raw : {};
  const seen = new Set<string>();
  const events: TimelineEvent[] = [];
  for (const e of arr(t["events"])) {
    if (!isObj(e) || !str(e["id"]) || seen.has(str(e["id"]))) continue;
    const y = year(e["year"]); if (y == null) continue;
    seen.add(str(e["id"]));
    const end = year(e["end"]);
    events.push({ id: str(e["id"]), year: y, end: end != null && end > y ? end : null, date: str(e["date"]), title: str(e["title"], "Evento"), text: str(e["text"]) });
  }
  events.sort((a, b) => a.year - b.year);           // estável: eventos do mesmo ano ficam na ordem em que foram escritos
  return { now: year(t["now"]), events };
}

/** Garante todos os campos com o tipo certo. Aceita qualquer coisa vinda do mundo (nunca lança). Ids de quest inexistentes ou em ciclo viram «sem origem». */
export function normalize(raw: unknown): MenuData {
  const r = isObj(raw) ? raw : {};
  const lore = isObj(r["lore"]) ? r["lore"] : {};
  let sections = arr(lore["sections"]).map(fixSection);
  if (!sections.length) sections = defaults().lore.sections;
  const seen = new Set<string>();
  sections = sections.filter(s => !seen.has(s.id) && seen.add(s.id));

  let cats: NpcCat[] = arr(r["npcCats"]).filter(isObj).map(c => ({ id: str(c["id"]), name: str(c["name"], "Aba"), parent: str(c["parent"]) })).filter(c => c.id);
  if (!cats.length) cats = DEFAULT_CATS();
  { const cseen = new Set<string>(); cats = cats.filter(c => !cseen.has(c.id) && cseen.add(c.id)); }
  fixCatParents(cats);

  const questsRaw = arr(r["quests"]).filter(isObj).filter(q => str(q["id"]));
  const ids = new Set(questsRaw.map(q => str(q["id"])));
  const quests: Quest[] = questsRaw.map(q => {
    const parent = str(q["parent"]);
    return { id: str(q["id"]), title: str(q["title"]), text: str(q["text"]), done: !!q["done"], parent: parent && parent !== q["id"] && ids.has(parent) ? parent : "" };
  });
  breakCycles(quests);

  const people = fixPeople(arr(r["people"]).map(fixPerson).filter((x): x is Person => !!x));
  const pids = new Set(people.map(p => p.id)), tseen = new Set<string>();
  const fseen = new Set<string>();
  const treeFolders: TreeFolder[] = arr(r["treeFolders"]).filter(isObj).filter(f => str(f["id"])).map(f => ({ id: str(f["id"]), name: str(f["name"], "Pasta") })).filter(f => !fseen.has(f.id) && fseen.add(f.id));
  const trees: Tree[] = arr(r["trees"]).filter(isObj).filter(t => str(t["id"])).map(t => ({
    id: str(t["id"]), name: str(t["name"], "Árvore"), style: "banner" as TreeStyle,
    members: [...new Set(arr(t["members"]).filter((x): x is string => typeof x === "string" && pids.has(x)))], colors: t["colors"] !== false,
    folder: fseen.has(str(t["folder"])) ? str(t["folder"]) : "",
    lineColor: isHexColor(t["lineColor"]) ? t["lineColor"].toLowerCase() : "",
    lines: isObj(t["lines"]) ? Object.fromEntries(Object.entries(t["lines"]).filter(([k, v]) => /^[mfc]:[^\s]{1,200}$/.test(k) && isHexColor(v)).map(([k, v]) => [k, String(v).toLowerCase()])) : {}
  })).filter(t => !tseen.has(t.id) && tseen.add(t.id));

  const span = Number(r["mapSpan"]);
  const frames: Record<string, ImgPos> = {};
  if (isObj(r["frames"])) for (const [k, v] of Object.entries(r["frames"])) { const p = cleanPos(v); if (p) frames[k] = p; }
  return {
    v: 4, scene: str(r["scene"]),
    mapSpan: Number.isFinite(span) && span >= MAP_SPAN_MIN && span <= MAP_SPAN_MAX ? span : MAP_SPAN_DEFAULT,
    mapActors: arr(r["mapActors"]).filter((x): x is string => typeof x === "string" && !!x),
    frames, lore: { sections }, npcCats: cats,
    npcs: arr(r["npcs"]).map(fixNpc).filter((n): n is MenuNpc => !!n),
    quests, people, trees, treeFolders, timeline: fixTimeline(r["timeline"])
  };
}

/** Quem não consegue chegar a uma raiz sem repetir uma quest está num ciclo: a origem dele é removida. */
function breakCycles(quests: Quest[]): void {
  const byId = new Map(quests.map(q => [q.id, q] as const));
  for (const q of quests) {
    const trail = new Set<string>([q.id]);
    for (let p = byId.get(q.parent); p; p = byId.get(p.parent)) {
      if (trail.has(p.id)) { q.parent = ""; break; }
      trail.add(p.id);
    }
  }
}

/** Pai que não existe, é a própria aba ou forma ciclo volta para a raiz. */
function fixCatParents(cats: NpcCat[]): void {
  const byId = new Map(cats.map(c => [c.id, c] as const));
  for (const c of cats) if (c.parent && (c.parent === c.id || !byId.has(c.parent))) c.parent = "";
  for (const c of cats) {
    const trail = new Set<string>([c.id]);
    for (let p = byId.get(c.parent); p; p = byId.get(p.parent)) { if (trail.has(p.id)) { c.parent = ""; break; } trail.add(p.id); }
  }
}
export const catChildren = (cats: NpcCat[], parent: string): NpcCat[] => cats.filter(c => c.parent === parent);
export function catDescendants(cats: NpcCat[], id: string): Set<string> {
  const out = new Set<string>(), todo = [id];
  while (todo.length) { const cur = todo.pop()!; for (const c of cats) if (c.parent === cur && !out.has(c.id)) { out.add(c.id); todo.push(c.id); } }
  return out;
}
/** «Alexandria › Casa Valedorn». */
export function catPath(cats: NpcCat[], id: string): string {
  const byId = new Map(cats.map(c => [c.id, c] as const)), parts: string[] = [];
  for (let c = byId.get(id), n = 0; c && n < 50; c = byId.get(c.parent), n++) parts.unshift(c.name);
  return parts.join(" › ");
}

/** Aba padrão para NPCs sem aba (ou cuja aba foi apagada): «neutros» se existir, senão a última. */
export function fallbackCat(cats: NpcCat[]): string {
  return (cats.find(c => c.id === "neutros") ?? cats[cats.length - 1])?.id ?? "neutros";
}

/** Ids de todas as quests que descendem de `id` (para impedir que uma quest seja «originada» de uma descendente). */
export function descendantIds(quests: Quest[], id: string): Set<string> {
  const out = new Set<string>(), todo = [id];
  while (todo.length) { const cur = todo.pop()!; for (const q of quests) if (q.parent === cur && !out.has(q.id)) { out.add(q.id); todo.push(q.id); } }
  return out;
}

/** Raízes de uma coluna (ativas ou concluídas): quests do estado cuja origem não está na mesma coluna ou não existe. */
export function questRoots(quests: Quest[], done: boolean): Quest[] {
  const byId = new Map(quests.map(q => [q.id, q] as const));
  return quests.filter(q => q.done === done && !(q.parent && byId.get(q.parent)?.done === done));
}

/** Tamanho do recorte do mapa em casas do grid, escolhido entre os valores oferecidos. */
export const MAP_SPANS = [6, 9, 12, 18, 26, 40] as const;
