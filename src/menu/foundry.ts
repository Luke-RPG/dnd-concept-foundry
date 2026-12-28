/** Menu do sistema (ADR-089): recorte tipado da API do Foundry usado só pela seção do menu, mais ajudantes de texto e de DOM. */
import { partyActors } from "../foundry/party.js";

export const NS = "dnd-concept";

export type Doc = {
  id: string; name: string; img?: string | null; type: string; hasPlayerOwner?: boolean; folder?: unknown;
  system: Record<string, any>; items?: { contents: { name: string; type: string; system: Record<string, any> }[] };
  sheet?: { render(options?: unknown): unknown } | null;
  testUserPermission?(user: unknown, level: string | number): boolean;
};
export type TokenDoc = { id: string; name: string; actorId: string | null; x: number; y: number; width: number; height: number; hidden: boolean; object?: { center: { x: number; y: number } } | null };
export type SceneDoc = {
  id: string; name: string; navName?: string; thumb?: string | null; background?: { src?: string | null } | null;
  initialLevel?: { background?: { src?: string | null } } | null;
  dimensions?: { size: number; sceneX: number; sceneY: number; sceneWidth: number; sceneHeight: number };
  tokens?: { contents: TokenDoc[] }; view(): Promise<unknown>;
};
export type JournalDoc = { id: string; name: string; getFlag(scope: string, key: string): unknown; setFlag(scope: string, key: string, value: unknown): Promise<unknown> };

type MenuGame = {
  ready: boolean;
  i18n: { localize(key: string): string; format(key: string, data: Record<string, unknown>): string };
  user: { id: string; isGM: boolean };
  settings: { get(ns: string, key: string): unknown; set(ns: string, key: string, value: unknown): Promise<unknown>; register(ns: string, key: string, data: Record<string, unknown>): void };
  keybindings: { register(ns: string, key: string, data: Record<string, unknown>): void };
  actors: { contents: Doc[]; get(id: string): Doc | undefined };
  scenes: { contents: SceneDoc[]; get(id: string): SceneDoc | undefined };
  journal: { contents: JournalDoc[] };
};
export const G = (): MenuGame => game as unknown as MenuGame;

export type MenuCanvas = {
  ready: boolean; scene?: { id: string } | null; dimensions?: { size: number };
  stage: { pivot: { x: number; y: number }; scale: { x: number }; worldTransform: { apply(p: { x: number; y: number }): { x: number; y: number } } };
  app: { view: HTMLCanvasElement; screen: { width: number; height: number }; renderer: { resolution: number }; render(): void };
  pan(view: { x?: number; y?: number; scale?: number }): unknown;
};
export const CV = (): MenuCanvas | undefined => (globalThis as unknown as { canvas?: MenuCanvas }).canvas;

/** Texto do menu: chave DNDCONCEPT.Menu.<k>; com dados, usa format. */
export const T = (k: string, data?: Record<string, unknown>): string =>
  data ? G().i18n.format(`DNDCONCEPT.Menu.${k}`, data) : G().i18n.localize(`DNDCONCEPT.Menu.${k}`);

export const esc = (s: unknown): string => foundry.utils.escapeHTML(String(s ?? ""));
export const isGM = (): boolean => G().user.isGM;

/** Personagens do grupo (pasta «Party» do diretório de atores, ver foundry/party.ts); sem pasta, nenhum. */
export const partyMembers = (): Doc[] => partyActors() as unknown as Doc[];

export type Notice = { error(m: string): void; warn(m: string): void; info(m: string): void };
export const notify = (): Notice => ui.notifications;
