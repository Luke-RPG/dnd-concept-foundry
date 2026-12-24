/**
 * Fichas antigas guardam uma CÓPIA da classe (tabela de níveis). Quando a tabela do mundo é corrigida, a cópia fica velha.
 * Aqui há duas ferramentas só para o Mestre, expostas em `game.system.api`:
 *  - `classCopies()`: relatório (não muda nada) de quais fichas têm cópia diferente da classe do mundo e em quais níveis;
 *  - `refreshClass(actorId, true)`: com a confirmação, guarda a tabela antiga na própria ficha (flag `classBackup`) e troca pela do mundo.
 * Nunca roda sozinho: precisa de chamada explícita e confirmação (dados do usuário).
 */
const NS = "dnd-concept";
type Cls = { id: string; name: string; system: { category?: string; classData?: { levels?: Record<string, unknown> } & Record<string, unknown> }; getFlag?(s: string, k: string): unknown; update(d: object): Promise<unknown> };
type Act = { id: string; name: string; items: { contents: Cls[] }; getFlag(s: string, k: string): unknown; setFlag(s: string, k: string, v: unknown): Promise<unknown> };
const isGM = (): boolean => (game as unknown as { user: { isGM: boolean } }).user.isGM;
const worldClass = (name: string): Cls | undefined => ((game as unknown as { items: { contents: Cls[] } }).items.contents).find(i => i.system.category === "class" && i.name === name);
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
export interface ClassCopyDiff { readonly actor: string; readonly actorId: string; readonly classe: string; readonly niveis: string[]; readonly outrosCampos: boolean }
export function classCopies(): ClassCopyDiff[] {
  if (!isGM()) return [];
  const out: ClassCopyDiff[] = [];
  for (const a of (game as unknown as { actors: { contents: Act[] } }).actors.contents) for (const c of a.items.contents) {
    if (c.system.category !== "class") continue; const w = worldClass(c.name); if (!w?.system.classData || !c.system.classData) continue;
    const lv = new Set([...Object.keys(w.system.classData.levels ?? {}), ...Object.keys(c.system.classData.levels ?? {})]);
    const niveis = [...lv].filter(k => !same((w.system.classData!.levels ?? {})[k], (c.system.classData!.levels ?? {})[k]));
    const { levels: _a, ...restW } = w.system.classData, { levels: _b, ...restC } = c.system.classData;
    const outros = !same(restW, restC);
    if (niveis.length || outros) out.push({ actor: a.name, actorId: a.id, classe: c.name, niveis, outrosCampos: outros });
  }
  return out;
}
/** Atualiza as cópias de classe de UMA ficha. Sem `confirmar === true` só avisa o que faria. */
export async function refreshClass(actorId: string, confirmar = false): Promise<string> {
  if (!isGM()) return "Só o Mestre pode atualizar classes.";
  const a = (game as unknown as { actors: { get(id: string): Act | undefined } }).actors.get(actorId); if (!a) return "Ficha não encontrada.";
  const alvos = a.items.contents.filter(c => c.system.category === "class" && worldClass(c.name) && !same(worldClass(c.name)!.system.classData, c.system.classData));
  if (!alvos.length) return `${a.name}: as classes já estão iguais às do mundo.`;
  if (confirmar !== true) return `${a.name}: atualizaria ${alvos.map(c => c.name).join(", ")}. Chame refreshClass("${actorId}", true) para confirmar (a tabela antiga fica guardada na ficha).`;
  const backup = { ...((a.getFlag(NS, "classBackup") as Record<string, unknown> | undefined) ?? {}) };
  for (const c of alvos) { backup[c.id + "@" + new Date().toISOString()] = { classe: c.name, classData: c.system.classData }; await c.update({ "system.classData": JSON.parse(JSON.stringify(worldClass(c.name)!.system.classData)) }); }
  await a.setFlag(NS, "classBackup", backup);
  return `${a.name}: ${alvos.length} classe(s) atualizada(s); tabela antiga guardada em flags.${NS}.classBackup.`;
}
export function activateClassRefresh(): void {
  Hooks.once("ready", () => { const sys = (game as unknown as { system: { api?: Record<string, unknown> } }).system; sys.api = { ...(sys.api ?? {}), classCopies, refreshClass }; });
}
