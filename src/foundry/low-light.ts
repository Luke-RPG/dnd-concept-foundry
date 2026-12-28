/**
 * Visão na Penumbra com as cores normais (pedido de Lucas, 28/12/2026, ADR-097).
 * O modo «lightAmplification» do Foundry pinta tudo de verde e tira metade da cor; aqui ele continua clareando a penumbra
 * (penumbra vira luz plena, luz plena vira ofuscante) mas sem tingir nem dessaturar: a imagem fica com as mesmas cores da visão normal.
 */
type Ns = { canvas?: { perception?: { VisionMode?: (new (data: object) => unknown) & { LIGHTING_LEVELS: Record<string, number>; LIGHTING_VISIBILITY: Record<string, number> } } } };
type Cfg = { Canvas?: { visionModes?: Record<string, unknown> } };

export function activateLowLightColors(): void {
  try {
    const VM = (foundry as unknown as Ns).canvas?.perception?.VisionMode, modes = (CONFIG as unknown as Cfg).Canvas?.visionModes;
    if (!VM || !modes || !modes["lightAmplification"]) return;
    const L = VM.LIGHTING_LEVELS, white = [1, 1, 1];
    modes["lightAmplification"] = new VM({
      id: "lightAmplification",
      label: "VISION.ModeLightAmplification",
      lighting: {
        background: { visibility: VM.LIGHTING_VISIBILITY["REQUIRED"], postProcessingModes: ["EXPOSURE"], uniforms: { exposure: 1.5, tint: white } },
        illumination: {},
        coloration: { postProcessingModes: ["EXPOSURE"], uniforms: { exposure: 1.5, tint: white } },
        levels: { [L["DIM"]!]: L["BRIGHT"], [L["BRIGHT"]!]: L["BRIGHTEST"] },
      },
      vision: { darkness: { adaptive: false }, defaults: { attenuation: 0, contrast: 0, saturation: 0, brightness: 1 } },
    });
    // Visão no Escuro em cores (anão): igual à «darkvision» do Foundry, sem tirar a cor.
    modes["dndDarkvisionColor"] = new VM({
      id: "dndDarkvisionColor",
      label: "DNDCONCEPT.Vision.DarkvisionColor",
      lighting: { levels: { [L["DIM"]!]: L["BRIGHT"] }, background: { visibility: VM.LIGHTING_VISIBILITY["REQUIRED"] } },
      vision: { darkness: { adaptive: false }, defaults: { attenuation: 0, contrast: 0, saturation: 0, brightness: 0 } },
    });
  } catch (e) { console.warn("dnd-concept | visão na penumbra com cores normais não aplicada:", e); }
}
