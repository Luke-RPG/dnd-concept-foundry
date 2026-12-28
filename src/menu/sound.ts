/** Menu do sistema (ADR-089): sons de ambiente medieval (CC0, assets/menu/sounds; ver assets/menu/CREDITOS.md). Volume próprio de cada pessoa, somado ao volume de interface do Foundry. */
import { G, NS } from "./foundry.js";

const route = (p: string): string => (foundry.utils as unknown as { getRoute?(p: string): string }).getRoute?.(p) ?? "/" + p;
const cache = new Map<string, HTMLAudioElement>(), last = new Map<string, number>();
const BASE = `systems/${NS}/assets/menu/sounds/`;

function play(key: string, names: string[], volume: number, minGap = 0): void {
  if (!G().settings.get(NS, "menuSound")) return;
  const now = performance.now();
  if (minGap && now - (last.get(key) ?? 0) < minGap) return;
  last.set(key, now);
  const name = names[Math.floor(Math.random() * names.length)]!;
  try {
    let a = cache.get(name);
    if (!a) { a = new Audio(route(`${BASE}${name}.ogg`)); cache.set(name, a); }
    const inst = a.cloneNode() as HTMLAudioElement;
    let master = Number(G().settings.get(NS, "menuVolume"));
    if (!Number.isFinite(master)) master = 0.8;
    try { master *= Number(G().settings.get("core", "globalInterfaceVolume") ?? 1); } catch { /* sem volume global */ }
    inst.volume = Math.max(0, Math.min(1, volume * master));
    void inst.play().catch(() => { /* o navegador só libera áudio depois de um clique */ });
  } catch { /* sem áudio disponível: seguir em silêncio */ }
}
const PAGES = ["pagina1", "pagina2", "pagina3", "pagina4", "pagina5", "pagina6", "bookFlip1", "bookFlip2", "bookFlip3"];

export const Sound = {
  hover: (): void => play("hover", ["drawKnife1", "drawKnife2", "drawKnife3"], 0.22, 160),   // retrato do grupo ou NPC
  ok: (): void => play("ok", ["handleSmallLeather", "handleSmallLeather2"], 0.6),
  back: (): void => play("back", ["bookPlace1"], 0.45),
  open: (): void => play("open", ["bookOpen"], 0.6),
  close: (): void => play("close", ["bookClose"], 0.6),
  page: (): void => play("page", PAGES, 0.7),
  paper: (): void => play("paper", ["pagina5", "pagina6", "bookFlip2"], 0.3, 120),            // quests: abrir, fechar, concluir
  get on(): boolean { return !!G().settings.get(NS, "menuSound"); },
  get volume(): number { const v = Number(G().settings.get(NS, "menuVolume")); return Number.isFinite(v) ? v : 0.8; },
  setVolume(v: number): Promise<unknown> { return G().settings.set(NS, "menuVolume", Math.max(0, Math.min(1, v))); },
  toggle(): Promise<unknown> { return G().settings.set(NS, "menuSound", !this.on); }
};
