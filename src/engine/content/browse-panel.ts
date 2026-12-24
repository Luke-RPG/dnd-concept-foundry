/**
 * Aba lateral das janelas «Navegar» (classes e raças) e «Escolher divindade»: lê o texto de descrição do item (formato do ADR-054)
 * e devolve um modelo simples (subtítulo, informações-chave e seções) para a tela montar. Só leitura de texto, sem Foundry, sem regra de jogo.
 * Nada é inventado: o que o texto não traz fica de fora.
 */
export type PanelKind = "class" | "race" | "deity";
export interface PanelFact { label: string; value: string }
export interface PanelCard { title: string; text: string }
export interface PanelSection { title: string; paragraphs: string[]; cards: PanelCard[] }
export interface PanelModel { kind: PanelKind; title: string; subtitle: string; facts: PanelFact[]; sections: PanelSection[]; quote?: string }

const norm = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Tira marcas de link e de negrito; o texto da aba é só texto. */
export const plainText = (s: string): string => s.replace(/@(?:UUID|ficha)\[[^\]]*\]\{([^{}]*)\}/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\s+/g, " ").trim();
const cap = (s: string): string => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const clip = (s: string, n: number): string => s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;

/** Subtítulos escritos para o que o texto do livro não traz pronto (resumo da primeira frase da descrição). Chave: nome sem acentos, em minúsculas. */
const SUBTITULOS: Record<string, string> = {
  bruxo: "Poder vindo de um pacto", cozinheiro: "Pratos que curam e inspiram", feiticeiro: "Magia no sangue", geomante: "Mestre dos elementos da terra",
  invocador: "Abre portais e traz criaturas", magimodelador: "Lâminas e armaduras de energia", mediador: "Resolve pela palavra", mistico: "Magia arcana e divina",
  monge: "O corpo é a arma", natiespirito: "O poder de seis espíritos animais", oraculo: "Vê passado, presente e futuro", professor: "A magia como ciência",
  psionico: "A mente como arma", "senhor da guerra": "Comanda o campo de batalha", xama: "Entre os vivos e os espíritos",
  "a grande espiral": "A essência dos quatro elementos",
};
const subtituloPadrao = (name: string): string => SUBTITULOS[norm(name).trim()] ?? "";

interface Block { title: string; lines: string[] }
/** Divide o texto em blocos por «## Título»; o que vem antes do primeiro título é o bloco sem título. */
export function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [{ title: "", lines: [] }];
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) blocks.push({ title: h[1]!, lines: [] }); else blocks.at(-1)!.lines.push(line);
  }
  return blocks;
}
const isRow = (l: string): boolean => /^\s*\|.*\|\s*$/.test(l);
const cellsOf = (l: string): string[] => l.trim().replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map(c => plainText(c));
/** Tabela do texto: linhas de células (sem o cabeçalho e sem a linha «|---|»). */
export function tableRows(lines: string[]): { head: string[]; rows: string[][] } {
  const all = lines.filter(isRow).filter(l => !/^\s*\|[\s:|-]+\|?\s*$/.test(l)).map(cellsOf);
  return { head: all[0] ?? [], rows: all.slice(1) };
}
/** Parágrafos de texto corrido (sem tabelas, listas e títulos). */
export function paragraphsOf(lines: string[]): string[] {
  const out: string[] = []; let cur: string[] = [];
  const flush = (): void => { if (cur.length) { out.push(plainText(cur.join(" "))); cur = []; } };
  for (const l of lines) { if (!l.trim()) flush(); else if (isRow(l) || /^-\s+/.test(l)) flush(); else cur.push(l.trim()); }
  flush(); return out.filter(Boolean);
}
const blockOf = (blocks: Block[], re: RegExp): Block | undefined => blocks.find(b => re.test(norm(b.title)));
const rowValue = (rows: string[][], re: RegExp): string => rows.find(r => re.test(norm(r[0] ?? "")))?.[1] ?? "";

/** Classe: «Visão geral», «Como jogar», resumo e progressão (primeiros níveis). */
export function classPanel(name: string, text: string): PanelModel {
  const blocks = splitBlocks(text);
  const overview = paragraphsOf(blockOf(blocks, /^visao geral/)?.lines ?? []), how = paragraphsOf(blockOf(blocks, /^como jogar/)?.lines ?? []);
  const sum = tableRows(blockOf(blocks, /^resumo/)?.lines ?? []).rows;
  const facts: PanelFact[] = [];
  const cast = rowValue(sum, /^conjuracao/); if (cast && !/^(nenhuma|nao|—|-)/.test(norm(cast))) facts.push({ label: "Conjuração", value: cast.replace(/;\s*atributo de conjuração:/i, " ·") });
  const skills = rowValue(sum, /^pontos de pericia/); if (skills) facts.push({ label: "Perícias", value: skills.replace(/mod\. de /i, "") });
  const gear = rowValue(sum, /^armas e armaduras/); if (gear) facts.push({ label: "Equipamento", value: gear.replace(/\.$/, "") });
  const prog = tableRows(blockOf(blocks, /^progressao/)?.lines ?? []), hi = prog.head.findIndex(h => /^habilidades/.test(norm(h)));
  const cards: PanelCard[] = []; const nm = (h: string): string => h.split(/\s*,\s*/).map(x => x.trim()).filter(x => x && x !== "—").join(" · ");
  if (hi >= 0) { const txt = (rows: string[][]): string => nm(rows.map(r => r[hi] ?? "").filter(Boolean).join(", ")); const r1 = txt(prog.rows.slice(0, 1)), r23 = txt(prog.rows.slice(1, 3)); if (r1) cards.push({ title: "1º nível", text: r1 }); if (r23) cards.push({ title: "2º e 3º níveis", text: r23 }); }
  const first = overview[0] ?? ""; const sentence = first.split(/(?<=[.!?])\s/)[0] ?? "", m = /(?:^|\s)é\s+(.+?)(?:[:.]|$)/.exec(sentence);
  const cut = (t: string): string => t.length > 40 && t.includes(",") ? t.slice(0, t.indexOf(",")) : t;
  const subtitle = (m && m[1]!.length <= 90 ? cap(cut(m[1]!.trim())) : "") || subtituloPadrao(name);
  const sections: PanelSection[] = [];
  if (overview.length) sections.push({ title: "Visão geral", paragraphs: overview, cards: [] });
  if (how.length) sections.push({ title: "Como jogar", paragraphs: how, cards: [] });
  if (cards.length) sections.push({ title: "Primeiros níveis", paragraphs: [], cards });
  return { kind: "class", title: name, subtitle, facts, sections };
}

/** Raça: o texto de abertura começa com o título em maiúsculas («ALTOS ELFOS FRUTOS DA MAGIA…»); separa o título do texto. */
export function splitRaceIntro(name: string, firstParagraph: string): { subtitle: string; text: string } {
  const words = firstParagraph.split(/\s+/); let i = 0;
  const isCaps = (w: string): boolean => /[A-ZÀ-Ý]/.test(w) && w === w.toUpperCase();
  while (i < words.length && isCaps(words[i]!)) i++;
  if (i < 2) return { subtitle: "", text: firstParagraph };
  const nameWords = norm(name).split(/\s+/); let k = 0;
  const same = (w: string): boolean => { const x = norm(w).replace(/[^a-z]/g, ""); return x.length >= 3 && nameWords.some(n => n.length >= 3 && n.slice(0, 2) === x.slice(0, 2) && Math.abs(n.length - x.length) <= 3); };
  while (k < i - 1 && same(words[k]!)) k++;
  const sub = words.slice(k, i).join(" ").toLowerCase();
  return { subtitle: cap(sub), text: words.slice(i).join(" ") };
}
/** Raça: características (tabela), texto do povo e habilidades raciais (lista «- Nome — texto»). */
export function racePanel(name: string, text: string): PanelModel {
  const blocks = splitBlocks(text); const intro = paragraphsOf(blocks[0]!.lines);
  const rows = tableRows(blockOf(blocks, /^caracteristicas/)?.lines ?? []).rows;
  const { subtitle, text: first } = intro.length ? splitRaceIntro(name, intro[0]!) : { subtitle: "", text: "" };
  const facts: PanelFact[] = [];
  const attrs = rowValue(rows, /^atributos/); if (attrs) facts.push({ label: "Atributos", value: clip(attrs.replace(/ em /g, " ").replace(/Inteligência/g, "Int").replace(/Constituição/g, "Con").replace(/Força/g, "For").replace(/Destreza/g, "Des").replace(/Sabedoria/g, "Sab").replace(/Carisma/g, "Car").replace(/\s*\/\s*/g, " · ").replace(/ - /g, " −"), 60) });
  const dv = rowValue(rows, /^dado de vida/); if (dv) facts.push({ label: "Dado de vida", value: dv.replace(/\.$/, "") });
  const size = rowValue(rows, /^tamanho/); if (size) facts.push({ label: "Tamanho", value: size.split(/\s+[—-]\s+/)[0]!.trim() });
  const speed = rowValue(rows, /^deslocamento/); if (speed) { const sm = /(\d+(?:[.,]\d+)?)\s*m\b/.exec(speed); facts.push({ label: "Deslocamento", value: sm ? `${sm[1]} m` : clip(speed, 30) }); }
  const sections: PanelSection[] = [];
  const paras = [first, ...intro.slice(1)].filter(Boolean); if (paras.length) sections.push({ title: "Sobre o povo", paragraphs: paras, cards: [] });
  const feats = (blockOf(blocks, /^habilidades raciais/)?.lines ?? []).filter(l => /^-\s+/.test(l)).map(l => { const t = plainText(l.replace(/^-\s+/, "")); const p = t.split(/\s+[—–]\s+/); return { title: p[0]!.trim(), text: p.slice(1).join(" — ").trim() }; }).filter(c => c.title);
  if (feats.length) sections.push({ title: "Habilidades raciais", paragraphs: [], cards: feats.map(f => ({ title: f.title, text: clip(f.text, 170) })) });
  const info: PanelCard[] = []; const age = rowValue(rows, /^idade/), lang = rowValue(rows, /^idiomas/);
  if (age) info.push({ title: "Idade", text: age }); if (lang) info.push({ title: "Idiomas", text: lang });
  if (info.length) sections.push({ title: "Em jogo", paragraphs: [], cards: info });
  return { kind: "race", title: name, subtitle, facts, sections };
}

/** Divindade: tabela (posto, tendência) e o texto do livro. O nome «Iona, Escudo da Humanidade» vira título e subtítulo. */
export function deityPanel(name: string, text: string, extra?: { domains?: string }): PanelModel {
  const blocks = splitBlocks(text); const rows = tableRows(blocks[0]!.lines).rows;
  const facts: PanelFact[] = []; const rank = rowValue(rows, /^posto/), al = rowValue(rows, /^tendencia/);
  if (rank) facts.push({ label: "Posto", value: rank }); if (al) facts.push({ label: "Tendência", value: al });
  if (extra?.domains) facts.push({ label: "Domínios", value: extra.domains });
  const paras = paragraphsOf(blocks[0]!.lines); const i = name.indexOf(",");
  const quote = paras[0] && /^[“"]/.test(paras[0]) ? paras[0] : undefined;
  const sections: PanelSection[] = paras.length ? [{ title: "Sobre a divindade", paragraphs: quote ? paras.slice(1) : paras, cards: [] }] : [];
  const model: PanelModel = { kind: "deity", title: i > 0 ? name.slice(0, i).trim() : name, subtitle: i > 0 ? name.slice(i + 1).trim() : subtituloPadrao(name), facts, sections };
  if (quote) model.quote = quote;
  return model;
}
