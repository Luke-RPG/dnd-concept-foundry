/** 0.42 — «estado visao-verdadeira»: o token ganha o modo de detecção «seeInvisibility» enquanto o efeito durar (e perde ao acabar). Só quem fez a mudança aplica. No Foundry 14 os modos são um objeto indexado pelo id (campo tipado). */

export const MODE = "seeInvisibility";
type Modes = Record<string, { enabled?: boolean; range?: number | null } | undefined> | undefined;

/** Alteração a aplicar (ou null se já está certo): liga com {enabled, range: null}; desliga removendo a chave. */
export const modeChange = (modes: Modes, on: boolean, prefix = ""): Record<string, unknown> | null => {
  const has = modes?.[MODE]?.enabled === true;
  if (on === has) return null;
  return on ? { [`${prefix}detectionModes.${MODE}`]: { enabled: true, range: null } } : { [`${prefix}detectionModes.-=${MODE}`]: null };
};
/** Desde 0.63.0 o modo de detecção «ver o invisível» é aplicado por `foundry/vision.ts` (junta a magia com os sentidos da ficha, para um não apagar o outro); este módulo só guarda as regras `modeChange`/`MODE`. */
export function activateTrueSight(): void { /* sincronização movida para activateVision */ }
