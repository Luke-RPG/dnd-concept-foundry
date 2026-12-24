/**
 * AUT-4 (ADR-060) — habilidades e talentos que pedem uma escolha (Poder de Linhagem: cor do dragão; Domínio do Clérigo etc.).
 * Formato do campo `system.choices` da ficha de origem: uma linha por opção ("Preto", "Azul"…); uma primeira linha começando por "?" é a pergunta.
 * A resposta fica na CÓPIA do personagem (flag `choice` com o id da opção), nunca na ficha original. O nome da cópia vira "Nome (Opção)";
 * a identidade continua sendo a chave (`refData.key`), por isso renomear não quebra nada. Pura, sem Foundry.
 */
export interface ChoiceOption { readonly id: string; readonly label: string; /** grupo (0 = único); linhas «--- Título» abrem novo grupo */ readonly group?: number }
export interface ChoiceSpec { readonly prompt: string; readonly options: readonly ChoiceOption[]; readonly errors: readonly string[]; /** quantas opções escolher em cada grupo («?[2,1] pergunta»); padrão [1] */ readonly picks: readonly number[]; readonly groupTitles: readonly string[] }
export const MAX_CHOICE_OPTIONS = 100;
export const optionId = (label: string): string => label.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export function parseChoices(text: string): ChoiceSpec {
  const options: ChoiceOption[] = [], errors: string[] = [], seen = new Set<string>(), groupTitles: string[] = []; let prompt = "", picks: number[] = [1], group = 0, grouped = false;
  for (const raw of (text ?? "").split(/\r?\n/)) {
    const line = raw.trim().replace(/\s+/g, " "); if (!line) continue;
    if (line.startsWith("?")) { if (!prompt) { const m = /^\?\s*\[(\d{1,2}(?:,\d{1,2}){0,3})\]\s*(.*)$/.exec(line); if (m) { picks = m[1]!.split(",").map(Number); prompt = m[2]!.trim().slice(0, 200); } else prompt = line.slice(1).trim().slice(0, 200); } continue; }
    if (line.startsWith("---")) { if (grouped || options.length) group++; grouped = true; groupTitles[group] = line.replace(/^-+\s*/, "").slice(0, 80); continue; }
    const id = optionId(line);
    if (!id) { errors.push(`"${line.slice(0, 40)}" não tem letras ou números`); continue; }
    if (seen.has(group + ":" + id)) { errors.push(`"${line.slice(0, 40)}" repete outra opção`); continue; }
    if (options.length >= MAX_CHOICE_OPTIONS) { errors.push(`no máximo ${MAX_CHOICE_OPTIONS} opções`); break; }
    seen.add(group + ":" + id); options.push({ id, label: line.slice(0, 80), ...(group > 0 || grouped ? { group } : {}) });
  }
  const nGroups = Math.max(1, ...options.map(o => (o.group ?? 0) + 1));
  if (picks.length !== nGroups) { if (picks.length === 1 && nGroups > 1) picks = Array.from({ length: nGroups }, () => 1); else errors.push("a quantidade de escolhas não bate com os grupos"); }
  return { prompt, options, errors, picks, groupTitles };
}
export const needsChoice = (text: string): boolean => parseChoices(text).options.length > 0;
export const findOption = (text: string, id: string): ChoiceOption | undefined => parseChoices(text).options.find(o => o.id === id);
/** Nome exibido: "Poder de Linhagem (Preto)". */
export const choiceName = (base: string, label: string): string => `${base.trim()} (${label.trim()})`.slice(0, 200);
/** Tira do nome o sufixo da escolha atual, para renomear ao trocar. */
export const baseName = (name: string, label: string | null): string => {
  if (!label) return name; const suffix = ` (${label})`; return name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
};

/** Id gravado de uma escolha múltipla: grupos separados por «/», opções do grupo por «+». Escolha simples = o próprio id. */
export const joinPicks = (groups: readonly (readonly string[])[]): string => groups.map(g => g.join("+")).join("/");
export const splitPicks = (cid: string): string[][] => cid.split("/").map(g => g.split("+").filter(Boolean));
