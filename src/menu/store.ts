/**
 * Menu do sistema (ADR-089): camada de dados no Foundry.
 * - O que os jogadores podem ver fica na configuração de mundo «menuData» (todos a recebem).
 * - NPCs ainda ocultos ficam num diário que só o Mestre enxerga (permissão padrão NENHUMA), para o texto secreto nunca chegar ao navegador dos jogadores.
 */
import { planNpcImport, type BundleNpc } from "./bundle.js";
import { defaults, fallbackCat, fixNpc, normalize, type MenuData, type MenuNpc } from "./data.js";
import { G, NS, T, type JournalDoc } from "./foundry.js";

export const KEY = "menuData", SECRET_NAME = "D&D Concept — NPCs ocultos do menu (não apagar)";
type NpcView = MenuNpc & { revealed: boolean };

export function registerMenuSettings(): void {
  const s = G().settings;
  s.register(NS, KEY, { scope: "world", config: false, type: Object, default: defaults() });
  s.register(NS, "menuAutoOpen", { name: "DNDCONCEPT.Menu.AutoOpenName", hint: "DNDCONCEPT.Menu.AutoOpenHint", scope: "client", config: true, type: Boolean, default: false });
  s.register(NS, "menuSound", { scope: "client", config: false, type: Boolean, default: true });
  s.register(NS, "menuVolume", { scope: "client", config: false, type: Number, default: 0.8 });
}

const secretJournal = (): JournalDoc | null => G().journal.contents.find(j => j.getFlag(NS, "menuSecret") === true) ?? null;

export const Store = {
  get data(): MenuData { return normalize(G().settings.get(NS, KEY)); },

  /** Aplica `fn` a uma cópia e grava. Só o Mestre consegue gravar. */
  async update(fn: (d: MenuData) => void): Promise<MenuData> {
    if (!G().user.isGM) throw new Error(T("Err.GmOnly"));
    const d = structuredClone(this.data);
    fn(d);
    await G().settings.set(NS, KEY, d);
    return d;
  },

  // ---- NPCs ocultos (diário só do Mestre) ----
  get secretNpcs(): MenuNpc[] {
    if (!G().user.isGM) return [];
    const list = secretJournal()?.getFlag(NS, "menuNpcs");
    return Array.isArray(list) ? list.map(fixNpc).filter((n): n is MenuNpc => !!n) : [];
  },

  async _journal(): Promise<JournalDoc> {
    let j = secretJournal();
    if (!j) {
      const JE = (globalThis as unknown as { JournalEntry: { create(data: Record<string, unknown>): Promise<JournalDoc> } }).JournalEntry;
      j = await JE.create({ name: SECRET_NAME, ownership: { default: 0 }, flags: { [NS]: { menuSecret: true, menuNpcs: [] } } });
    }
    return j;
  },

  async _setSecret(list: MenuNpc[]): Promise<void> { await (await this._journal()).setFlag(NS, "menuNpcs", list); },

  /** Lista para o Mestre: reveladas e ocultas. Jogadores só recebem as reveladas. */
  allNpcs(): NpcView[] {
    const cats = this.data.npcCats, valid = new Set(cats.map(c => c.id)), fb = fallbackCat(cats);
    const fix = (n: MenuNpc, revealed: boolean): NpcView => ({ ...n, cat: valid.has(n.cat) ? n.cat : fb, revealed });
    const pub = this.data.npcs.map(n => fix(n, true));
    return G().user.isGM ? pub.concat(this.secretNpcs.map(n => fix(n, false))) : pub;
  },

  async addNpc(npc: Partial<MenuNpc>, revealed = false): Promise<string> {
    const full: MenuNpc = { id: foundry.utils.randomID(), name: T("Npc.New"), img: "", imgPos: null, who: "", history: "", cat: fallbackCat(this.data.npcCats), attitude: "", ...npc };
    if (revealed) await this.update(d => { d.npcs.push(full); });
    else await this._setSecret([...this.secretNpcs, full]);
    return full.id;
  },

  /** Importar um pacote: todos os NPCs de uma vez (poucas gravações, sem uma por NPC). Primeiro grava onde o NPC passa a existir, depois tira de onde saiu: nunca perde um. */
  async importNpcs(items: readonly BundleNpc[]): Promise<void> {
    const plan = planNpcImport(this.data.npcs, this.secretNpcs, items), moved = new Set(items.filter(i => i.revealed).map(i => i.id));
    const stillSecret = (list: MenuNpc[]): MenuNpc[] => list.filter(n => !moved.has(n.id));
    await this._setSecret(plan.sec.concat(this.secretNpcs.filter(n => moved.has(n.id) && !plan.sec.some(x => x.id === n.id))));   // 1) ocultos novos/atualizados (os que serão revelados ainda ficam aqui)
    await this.update(d => { d.npcs = plan.pub; });                                                                             // 2) reveladas
    if (this.secretNpcs.some(n => moved.has(n.id))) await this._setSecret(stillSecret(plan.sec));                              // 3) tira dos ocultos o que foi revelado
  },

  async updateNpc(id: string, patch: Partial<MenuNpc>): Promise<void> {
    if (this.data.npcs.some(n => n.id === id)) await this.update(d => { const n = d.npcs.find(x => x.id === id); if (n) Object.assign(n, patch); });
    else await this._setSecret(this.secretNpcs.map(n => n.id === id ? { ...n, ...patch } : n));
  },

  async setRevealed(id: string, revealed: boolean): Promise<void> {
    const npc = this.allNpcs().find(n => n.id === id);
    if (!npc || npc.revealed === revealed) return;
    const { revealed: _r, ...clean } = npc;
    if (revealed) {
      // Primeiro publica, depois tira do diário secreto (nunca perde o NPC se algo falhar).
      await this.update(d => { d.npcs.push(clean); });
      await this._setSecret(this.secretNpcs.filter(n => n.id !== id));
    } else {
      await this._setSecret([...this.secretNpcs, clean]);
      await this.update(d => { d.npcs = d.npcs.filter(n => n.id !== id); });
    }
  },

  async deleteNpc(id: string): Promise<void> {
    if (this.data.npcs.some(n => n.id === id)) await this.update(d => { d.npcs = d.npcs.filter(n => n.id !== id); });
    else await this._setSecret(this.secretNpcs.filter(n => n.id !== id));
  },

  // ---- Abas do Dramatis Personae ----
  async addCat(name: string, parent = ""): Promise<string> {
    const id = foundry.utils.randomID();
    await this.update(d => { d.npcCats.push({ id, name: name || T("Cat.New"), parent }); });
    return id;
  },

  /** Apaga a aba e manda seus NPCs (revelados e ocultos) para a aba padrão. Sempre sobra pelo menos uma aba. */
  async deleteCat(id: string): Promise<void> {
    const left = this.data.npcCats.filter(c => c.id !== id);
    if (!left.length) throw new Error(T("Err.KeepOneCat"));
    const fb = fallbackCat(left);
    await this.update(d => { const gone = d.npcCats.find(c => c.id === id); for (const c of d.npcCats) if (c.parent === id) c.parent = gone?.parent ?? ""; d.npcCats = d.npcCats.filter(c => c.id !== id); for (const n of d.npcs) if (n.cat === id) n.cat = fb; });
    const sec = this.secretNpcs;
    if (sec.some(n => n.cat === id)) await this._setSecret(sec.map(n => n.cat === id ? { ...n, cat: fb } : n));
  }
};

/** O diário técnico do menu some da lista de diários, como o registro de combate do sistema, para ninguém apagá-lo sem querer. */
export function activateSecretJournalHiding(): void {
  Hooks.on("renderJournalDirectory", ((_app: unknown, html: unknown) => {
    const root = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) as HTMLElement | undefined;
    if (!root) return;
    for (const j of G().journal.contents.filter(x => x.name === SECRET_NAME)) root.querySelectorAll<HTMLElement>(`[data-entry-id="${j.id}"]`).forEach(li => li.remove());
  }) as never);
}
