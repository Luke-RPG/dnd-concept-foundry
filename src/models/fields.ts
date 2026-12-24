const fields = foundry.data.fields;
export const text = (initial = "", maxLength = 200) => new fields.StringField({
  required: true, blank: true, initial,
  validate: (value: string) => value.length <= maxLength,
  validationError: "DNDCONCEPT.ErrorText"
});
export const integer = (initial: number | null = null) => new fields.NumberField({
  // integer:true arredonda antes de validar na V14; aqui a fração deve ser rejeitada.
  required: true, nullable: true, integer: false, initial,
  validate: Number.isSafeInteger, validationError: "DNDCONCEPT.ErrorInteger"
});
export const decimal = () => new fields.NumberField({
  required: true, nullable: true, initial: null,
  validate: (value: number) => Number.isFinite(value) && value >= 0,
  validationError: "DNDCONCEPT.ErrorNonNegative"
});
export const adjustment = (initial = 0) => new fields.NumberField({
  required: true, nullable: false, initial, validate: Number.isSafeInteger,
  validationError: "DNDCONCEPT.ErrorInteger"
});
export const stableId = () => new fields.StringField({
  required: true, blank: false,
  validate: (value: string) => /^[a-zA-Z0-9_-]{1,64}$/.test(value),
  validationError: "DNDCONCEPT.ErrorId"
});
/** Deslocamento em metros: vazio (null) ou número de 0 a 200. */
export const moveField = () => new fields.NumberField({
  required: true, nullable: true, initial: null,
  validate: (v: number | null) => v === null || (Number.isFinite(v) && v >= 0 && v <= 200), validationError: "DNDCONCEPT.ErrorInteger"
});
