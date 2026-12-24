// Prova de conceito isolada: NÃO é o motor de produção nem código Foundry.
// Regras limitadas às amostras indicadas; não define precedência/limites globais.
// Os três cálculos auditados são compartilhados com o núcleo; demais protótipos continuam isolados.
export { stamina, touchAC, halfFloor } from "../src/engine/base-rules.ts";
const ints = (...values) => {
  if (!values.every(Number.isSafeInteger)) throw new TypeError("Valores inteiros esperados");
};
// Caso base, sem talentos ou propriedades excepcionais.
export function brutalBaseExtra({count,faces}) {
  ints(count,faces);
  if (count<1 || faces<2) throw new RangeError("Dado inválido");
  return `1d${faces}`;
}
export function ataqueCerteiroLuck({transmutationSpecialist}) {
  if (typeof transmutationSpecialist !== "boolean") throw new TypeError("Especialização deve ser booleana");
  return transmutationSpecialist?2:1;
}
export function skillTrainingLevel({level}) {
  ints(level);
  return [2,5,7,10,11,13,14,17,19].includes(level);
}
export function canForce({failed,alreadyForced,automaticSuccess}) {
  if (![failed,alreadyForced,automaticSuccess].every(x=>typeof x==="boolean")) throw new TypeError("Estados booleanos esperados");
  return failed&&!alreadyForced&&!automaticSuccess;
}
