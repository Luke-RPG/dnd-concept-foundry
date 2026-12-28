/**
 * Visão da ficha → visão do token (pedido de Lucas, 21/12/2026). Pura, sem Foundry.
 * Os sentidos e suas distâncias (em metros) vêm da ficha (`traits.senses`, ADR-055). O Foundry enxerga assim:
 *  - `sight.range` = até onde o token vê com o modo de visão escolhido; sem sentido especial a visão é «básica» (vê o que está iluminado até 12 m).
 *  - Visão no Escuro → modo «darkvision»; Visão na Penumbra → «lightAmplification».
 *  - Ver o Invisível / Visão Verdadeira → detecção «seeInvisibility»; Sentido Sísmico → «feelTremor»; Ecolocalização → «seeAll» (vê tudo no alcance, respeitando paredes).
 *  - Faro não tem equivalente no Foundry (continua só na ficha).
 * Alcance padrão de qualquer tipo de visão = 12 m (decisão de Lucas, 21/12/2026): vale para a visão básica, para cada sentido sem distância escrita e para os modos de detecção. A distância escrita na ficha manda por cima. As distâncias estão em metros, a unidade da cena do sistema.
 */
export const DEFAULT_RANGE = 12;
/** Modo de visão próprio: Visão no Escuro que enxerga em cores (anões; ADR-097). Definido em foundry/low-light.ts. */
export const DARKVISION_COLOR_MODE = "dndDarkvisionColor";
/** Anão (e sub-raças: «Anão da Colina»…) enxerga cores no escuro; as demais raças com Visão no Escuro enxergam em preto e branco. */
export const seesColorInDark = (race: string): boolean => /(^|[^a-z])anao([^a-z]|$)/.test(race.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase());
export interface SenseLike { readonly id: string; readonly distance: number | null }
export interface VisionPlan {
  readonly sight: { readonly enabled: true; readonly range: number; readonly visionMode: string };
  readonly detection: Readonly<Record<string, { enabled: true; range: number }>>;
  readonly unmapped: readonly string[];
}
export const DETECTION_KEYS = ["seeInvisibility", "feelTremor", "seeAll"] as const;
const DETECTION_OF: Readonly<Record<string, (typeof DETECTION_KEYS)[number]>> = { verVisivel: "seeInvisibility", visaoVerdadeira: "seeInvisibility", sismico: "feelTremor", ecolocalizacao: "seeAll" };
const range = (d: number | null): number => (d === null ? DEFAULT_RANGE : Math.max(0, d));
export function visionPlan(senses: readonly SenseLike[], trueSightSpell = false, colorDark = false): VisionPlan {
  const by = new Map(senses.map(s => [s.id, s.distance] as const));
  let visionMode = "basic", sightRange = DEFAULT_RANGE;
  if (by.has("escuro")) { visionMode = colorDark ? DARKVISION_COLOR_MODE : "darkvision"; sightRange = range(by.get("escuro")!); }
  else if (by.has("penumbra")) { visionMode = "lightAmplification"; sightRange = range(by.get("penumbra")!); }
  const detection: Record<string, { enabled: true; range: number }> = {}, unmapped: string[] = [];
  for (const s of senses) {
    const key = DETECTION_OF[s.id]; if (!key) { if (s.id !== "escuro" && s.id !== "penumbra") unmapped.push(s.id); continue; }
    const r = range(s.distance); detection[key] = { enabled: true, range: Math.max(detection[key]?.range ?? 0, r) };
  }
  if (trueSightSpell) detection.seeInvisibility = { enabled: true, range: DEFAULT_RANGE };   // o estado «visão verdadeira» de uma magia não tem alcance na ficha: o padrão de 12 m
  return { sight: { enabled: true, range: sightRange, visionMode }, detection, unmapped };
}
type Cur = { sight?: { enabled?: boolean; range?: number | null; visionMode?: string }; detectionModes?: Record<string, { enabled?: boolean; range?: number | null } | undefined> };
/** Alteração do documento do token (ou null se já está igual). `prefix` = "prototypeToken." para o token-modelo. Só mexe nas chaves que o sistema controla. */
export function visionChange(cur: Cur, plan: VisionPlan, prefix = ""): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  if (cur.sight?.enabled !== true) out[`${prefix}sight.enabled`] = true;
  if ((cur.sight?.range ?? 0) !== plan.sight.range) out[`${prefix}sight.range`] = plan.sight.range;
  if ((cur.sight?.visionMode ?? "basic") !== plan.sight.visionMode) out[`${prefix}sight.visionMode`] = plan.sight.visionMode;
  for (const k of DETECTION_KEYS) {
    const want = plan.detection[k], have = cur.detectionModes?.[k];
    if (want) { if (have?.enabled !== true || (have.range ?? null) !== want.range) out[`${prefix}detectionModes.${k}`] = { enabled: true, range: want.range }; }
    else if (have) out[`${prefix}detectionModes.-=${k}`] = null;
  }
  return Object.keys(out).length ? out : null;
}
