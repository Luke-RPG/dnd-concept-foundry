/** Detecta conflito nos campos alterados, sem reenviar campos intactos ou derivados. */
export function changedFields(snapshot: object, current: object, submitted: object): Record<string, unknown> {
  const changes = foundry.utils.flattenObject(foundry.utils.diffObject(snapshot, submitted));
  for (const path of Object.keys(changes)) {
    if (JSON.stringify(foundry.utils.getProperty(snapshot, path)) !==
        JSON.stringify(foundry.utils.getProperty(current, path))) {
      throw new Error(game.i18n.localize("DNDCONCEPT.ErrorConflict"));
    }
  }
  return changes;
}

/** Números em branco representam ausência de entrada, nunca zero inventado. */
export function formObject(form: HTMLFormElement, data: foundry.applications.api.FormDataExtended): Record<string, unknown> {
  const result = { ...data.object };
  for (const input of form.querySelectorAll<HTMLInputElement>('input[type="number"][name]')) {
    if (input.validity.badInput) throw new Error(game.i18n.localize("DNDCONCEPT.ErrorInteger"));
    result[input.name] = input.value.trim() === "" ? null : Number(input.value);
  }
  // Imagem é texto; todo conteúdo é escapado pelo Handlebars, sem HTML importado.
  return result;
}
