import { createAllTemplates } from "./foundry/summon.js";
import { activateReactions } from "./foundry/reactions.js";
import { ConceptActorModel } from "./models/actor.js";
import { ConceptItemModel } from "./models/item.js";
import { activateCombat, registerCombatSettings } from "./foundry/combat-runtime.js";
import { activateSpells } from "./foundry/spell-runtime.js";
import { activateAutoStamp, activateContentIo } from "./foundry/content-io.js";
import { activateWizardButton, activateAutoProgress } from "./foundry/progression.js";
import { activateGrants } from "./foundry/grants.js";
import { activateLibrary } from "./foundry/library.js";
import { activateChoices } from "./foundry/choices.js";
import { activateSplit } from "./foundry/damage-split.js";
import { activateAdjust } from "./foundry/object-adjust.js";
import { activateMagicDurability } from "./foundry/magic-durability.js";
import { activateClassRefresh } from "./foundry/class-refresh.js";
import { activateRegeneration } from "./foundry/regeneration.js";
import { activateTrueSight } from "./foundry/true-sight.js";
import { activateNaturalWeapons } from "./foundry/natural-weapons.js";
import { activateUnarmed } from "./foundry/unarmed.js";
import { activateConditionTurns } from "./foundry/condition-turns.js";
import { activateOpportunity } from "./foundry/opportunity.js";
import { activateNeeds, registerNeeds } from "./foundry/needs.js";
import { activateStrikeSeal, registerStrikeSeal } from "./foundry/strike-seal.js";
import { activateHazards } from "./foundry/hazards.js";
import { activatePartySheet, registerPartySheet } from "./applications/party-sheet.js";
import { activateCombatTools } from "./applications/combat-tools.js";
import { activateHud, registerHud } from "./applications/hud.js";
import { activateIconFrame, CAMPOS_ICONE, registerIconFrame } from "./foundry/icon-frame.js";
import { maintenanceOn, registerMaintenance } from "./foundry/maintenance.js";
import { activateCatalogImport, registerCatalogImport } from "./foundry/catalog-import.js";
import { activateConditions, registerConditionStatuses } from "./foundry/conditions.js";
import { activateItemMacros } from "./foundry/item-macro.js";
import { activateVitals } from "./foundry/vitals.js";
import { activateLoad } from "./foundry/load-sync.js";
import { activateVision } from "./foundry/vision.js";
import { activateCalendar, registerCalendar } from "./foundry/calendar.js";
import { activateClockTicker } from "./foundry/clock-run.js";
import { activateWorldClock } from "./applications/world-clock.js";
import { activateMasterTools, registerMasterTools } from "./applications/master-tools.js";
import { activateAuras } from "./foundry/aura-runtime.js";
import { activateHitDie } from "./foundry/hit-die.js";
import { activateChatDice } from "./foundry/chat-dice.js";
import { activateSpellTools } from "./foundry/spell-tools.js";
import { activateProficiency } from "./foundry/proficiency.js";
import { ConceptActorSheet, ConceptNpcSheet } from "./applications/actor-sheet.js";
import { ConceptItemSheet } from "./applications/item-sheet.js";
import { installTooltipDelay } from "./foundry/tooltip-delay.js";
import { npcDefaults } from "./engine/npc/overrides.js";
import { activateMenu, registerMenu } from "./menu/menu.js";
import { activateHalo, addHaloHeaderControl, registerHalo } from "./foundry/effects-halo.js";
import { activateLowLightColors } from "./foundry/low-light.js";
export { ConceptCore } from "./concept-core.js";
export { openCoreDemoInspector } from "./foundry/demo-inspector.js";
export { openCorePilotLaboratory } from "./foundry/pilot-laboratory.js";

Hooks.once("init", () => {
  (CONFIG as unknown as { Item: { compendiumIndexFields: string[] } }).Item.compendiumIndexFields = [...CAMPOS_ICONE];   // 0.89.2: ícones e molduras na janela dos compêndios
  CONFIG.Actor.dataModels["character"] = ConceptActorModel;
  CONFIG.Actor.dataModels["creature"] = ConceptActorModel;
  CONFIG.Item.dataModels["basic"] = ConceptItemModel;
  registerCombatSettings(); registerHalo(); addHaloHeaderControl();
  registerConditionStatuses();
  registerStrikeSeal(); activateStrikeSeal(); registerCalendar(); registerNeeds(); registerPartySheet(); registerHud(); registerIconFrame(); activateIconFrame(); registerMaintenance(); registerCatalogImport(); registerMasterTools(); registerMenu(); activateMenu();   // 0.63.0: calendário do mundo e aba lateral «Ferramentas do Mestre» (precisam existir antes da interface ser montada)
  // O chat é desenhado antes do hook "ready": registrar aqui garante que mensagens antigas também recebam os botões e dados do Mestre.
  activateCombat();
  activateReactions();
  activateSpells();
  (CONFIG as unknown as { Combat: { initiative: { formula: string; decimals: number } } }).Combat.initiative = { formula: "1d20 + @derived.initiative.value", decimals: 2 };   // iniciativa = d20 + valor da ficha (também no botão do rastreador de combate)
  (CONFIG as unknown as { time: { roundTime: number } }).time.roundTime = 6;   // F6: 1 rodada = 6 s de mundo, para durações de magia (R95 p.341: rodada de 6 s) expirarem ao passar as rodadas do combate
  activateContentIo(); activateCatalogImport();
  activateAutoStamp();
  activateWizardButton();
  activateAutoProgress();
  activateGrants();
  activateLibrary();
  activateChoices();
  activateAuras();
  activateSplit();
  activateAdjust();
  activateMagicDurability();
  activateClassRefresh();
  activateRegeneration();
  activateTrueSight();
  activateNaturalWeapons();
  activateUnarmed();
  activateConditions(); activateConditionTurns(); activateOpportunity(); activateNeeds(); activateHazards(); activatePartySheet(); activateCombatTools(); activateHud(); activateVitals(); activateLoad(); activateVision(); activateCalendar(); activateClockTicker(); activateWorldClock(); activateMasterTools();
  activateSpellTools();
  activateItemMacros();
  activateHitDie();
  activateChatDice();
  activateProficiency();
  // Bônus passivos de itens (F4-02): ao criar/alterar/apagar um item, o personagem recalcula e a ficha redesenha.
  const refresh = (item: { parent?: { reset?: () => void; sheet?: { rendered: boolean; render: (force?: boolean) => unknown } | undefined; documentName?: string } | null }) => {
    const owner = item.parent; if (owner?.documentName !== "Actor") return; owner.reset?.(); if (owner.sheet?.rendered) void owner.sheet.render(false);
  };
  for (const event of ["createItem", "updateItem", "deleteItem"] as const) Hooks.on(event, refresh as never);
  const sheets = foundry.applications.apps.DocumentSheetConfig;
  sheets.registerSheet(Actor, "dnd-concept", ConceptActorSheet, {
    types: ["character"], makeDefault: true, label: "DNDCONCEPT.Sheet"
  });
  sheets.registerSheet(Actor, "dnd-concept", ConceptNpcSheet, {
    types: ["creature"], makeDefault: true, label: "DNDCONCEPT.CreatureSheet"
  });
  sheets.registerSheet(Item, "dnd-concept", ConceptItemSheet, {
    types: ["basic"], makeDefault: true, label: "DNDCONCEPT.ItemEditor"
  });
});

Hooks.on("renderActorDirectory", (_app: unknown, html: unknown) => {
  if (!game.user?.isGM || !maintenanceOn()) return; const root = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) as HTMLElement | undefined; if (!root || root.querySelector(".concept-summon-templates")) return;
  const head = root.querySelector(".header-actions") ?? root.querySelector("header"); if (!head) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "concept-summon-templates"; b.textContent = game.i18n.localize("DNDCONCEPT.Summon.Templates");
  b.addEventListener("click", async () => { const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: game.i18n.localize("DNDCONCEPT.Summon.Templates") }, content: `<p>${game.i18n.localize("DNDCONCEPT.Summon.TemplatesHelp")}</p>`, rejectClose: false }); if (!ok) return; const r = await createAllTemplates(); ui.notifications.warn(game.i18n.format("DNDCONCEPT.Summon.TemplatesDone", { made: r.made, had: r.had })); });
  head.append(b);
});

// O registro de combate é um diário técnico do sistema (não apagar): some da lista para não confundir.
Hooks.on("renderJournalDirectory", ((_app: unknown, html: unknown) => {
  const root = (html instanceof HTMLElement ? html : (html as { 0?: HTMLElement })[0]) as HTMLElement | undefined; if (!root) return;
  const hidden = (game as unknown as { journal?: { contents: { id: string; name: string }[] } }).journal?.contents.filter(j => j.name.startsWith("D&D Concept — registro de combate")) ?? [];
  for (const j of hidden) root.querySelectorAll<HTMLElement>(`[data-entry-id="${j.id}"]`).forEach(li => li.remove());
}) as never);

Hooks.on("preCreateActor", ((actor: { type: string; system?: never; prototypeToken?: { actorLink: boolean }; updateSource(d: object): unknown }) => {
  if (actor.type === "creature") actor.updateSource(npcDefaults(actor.system));   // NPC novo já abre com números nos campos (PV, resistências, BBA), todos editáveis
  if (actor.type === "character" && actor.prototypeToken?.actorLink === false) actor.updateSource({ "prototypeToken.actorLink": true });   // personagens de jogador: token vinculado por padrão
}) as never);

Hooks.once("ready", () => {
  installTooltipDelay();
  activateLowLightColors();
  try { activateHalo(); } catch (e) { console.error("dnd-concept | halo de efeitos:", e); }
  // A localização já está carregada neste hook.
  console.info(game.i18n.localize("DNDCONCEPT.Init"));
  console.info(game.i18n.localize("DNDCONCEPT.Ready"));
});
