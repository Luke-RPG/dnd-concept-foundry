/**
 * D&D Concept — Kit de teste F3 (REMOVER). Macro de script para colar no Foundry, executar como Mestre.
 * Apaga SOMENTE Actors e Scenes marcados com flags.dnd-concept.testKit = "f3-test-kit" (itens e tokens vão junto com eles).
 * Não toca em nada sem a marca, nem no registro de combate (JournalEntry oculto). Pede confirmação listando o que será apagado (irreversível).
 */
(async () => {
  const NS = "dnd-concept", TAG = "f3-test-kit";
  if (!game.user.isGM) return ui.notifications.error("Kit F3: somente o Mestre.");
  if (game.system.id !== NS || game.world.id !== "dandd-concept-laboratorio") return ui.notifications.error("Kit F3: só no mundo de laboratório.");
  const marked = (d) => d.getFlag(NS, "testKit") === TAG;
  const actors = game.actors.filter(marked), scenes = game.scenes.filter(marked);
  if (!actors.length && !scenes.length) return ui.notifications.info("Kit F3: nada para remover.");
  const list = [...scenes.map((s) => "Cena: " + s.name), ...actors.map((a) => "Ator: " + a.name)].map((n) => `<li>${foundry.utils.escapeHTML(n)}</li>`).join("");
  const ok = await foundry.applications.api.DialogV2.confirm({ window: { title: "Kit de teste F3 — remover" }, modal: true, rejectClose: false,
    content: `<p>Vai <strong>apagar definitivamente</strong>:</p><ul>${list}</ul><p>Só documentos com a marca do kit. Continuar?</p>` });
  if (!ok) return ui.notifications.info("Kit F3: cancelado.");
  for (const s of scenes) await s.delete();
  for (const a of actors) await a.delete();
  ui.notifications.info(`Kit F3 removido: ${scenes.length} cena(s), ${actors.length} ator(es).`);
})();
