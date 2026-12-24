import { object, list, id, textValue, integer, safeNumber, fail, diagnostic, type Diagnostic } from "../data-validation.js";
import { isModifierPhase } from "../modifiers/catalog.js";
import { NUMERIC_KEYS, FORMULA_LIMITS as L, type NumericKey, type Formula, type NumericContext, type NumericFact, type FormulaNode, type FormulaResult } from "./contracts.js";
function key(value: unknown, path: string): NumericKey { if (!NUMERIC_KEYS.includes(value as NumericKey)) fail("numeric-key", path, "Referência fora do catálogo numérico."); return value as NumericKey; }
export function validateNumericContext(input: unknown): NumericContext {
  const c = object(input, "$.context", ["subjectId", "phase", "values", "classId", "instanceId", "operationId", "snapshotRevision"], ["subjectId", "phase", "values"]);
  if (!isModifierPhase(c.phase)) fail("phase", "$.context", "Fase numérica desconhecida.");
  const values = object(c.values, "$.context.values", NUMERIC_KEYS, []);
  if (Object.keys(values).length > L.context) fail("limit", "$.context", "Excesso de referências.");
  const clean: Partial<Record<NumericKey, NumericFact>> = {};
  for (const [k, raw] of Object.entries(values)) {
    const f = object(raw, `$.context.values.${k}`, ["state", "value", "origin", "reason"], ["state"]);
    if (f.state === "known") { object(f, k, ["state", "value", "origin"]); clean[key(k, k)] = { state: "known", value: integer(f.value, k), origin: id(f.origin, k) }; }
    else if (f.state === "unknown") { object(f, k, ["state", "reason"]); clean[key(k, k)] = { state: "unknown", reason: textValue(f.reason, k) }; }
    else fail("fact-state", k, "Estado numérico desconhecido.");
  }
  if (clean["source.classLevel"]?.state === "known" && !Object.hasOwn(c, "classId")) fail("class-id", "$.context", "Nível de classe conhecido exige classId explícito.");
  return { subjectId: id(c.subjectId, "$.context.subjectId"), phase: c.phase, values: clean,
    ...Object.fromEntries(["classId", "instanceId", "operationId", "snapshotRevision"].filter(k => Object.hasOwn(c, k)).map(k => [k, id(c[k], `$.context.${k}`)])) };
}
export function validateFormula(input: unknown, budget = { visits: 0 }): Formula {
  let nodes = 0; const ancestors = new Set<unknown>();
  function walk(raw: unknown, path: string, depth: number): Formula {
    if (++nodes > L.nodes || ++budget.visits > L.visits || depth > L.depth) fail("limit", path, "Fórmula excede o orçamento operacional.");
    if (ancestors.has(raw)) fail("cycle", path, "AST cíclica.");
    const f = object(raw, path, ["op", "value", "key", "args", "left", "right", "arg"], ["op"]); ancestors.add(raw);
    let result: Formula;
    switch (f.op) {
      case "literal": object(f, path, ["op", "value"]); result = { op: f.op, value: integer(f.value, path) }; break;
      case "ref": object(f, path, ["op", "key"]); result = { op: f.op, key: key(f.key, path) }; break;
      case "add": case "mul": case "min": case "max": {
        object(f, path, ["op", "args"]); const args = list(f.args, path, L.args); if (args.length < 2) fail("arity", path, "Informe de 2 a 32 argumentos.");
        result = { op: f.op, args: args.map((arg, i) => walk(arg, `${path}.args[${i}]`, depth + 1)) }; break;
      }
      case "sub": case "div": object(f, path, ["op", "left", "right"]); result = { op: f.op, left: walk(f.left, `${path}.left`, depth + 1), right: walk(f.right, `${path}.right`, depth + 1) }; break;
      case "abs": case "neg": object(f, path, ["op", "arg"]); result = { op: f.op, arg: walk(f.arg, `${path}.arg`, depth + 1) }; break;
      default: return fail("formula-op", path, "Operação aritmética não permitida.");
    }
    ancestors.delete(raw); return result;
  }
  return walk(input, "$", 1);
}
export function formulaReferences(input: unknown): readonly NumericKey[] {
  const f = validateFormula(input); const keys = new Set<NumericKey>();
  function walk(node: Formula): void { if (node.op === "ref") keys.add(node.key); else if ("args" in node) node.args.forEach(walk); else if ("arg" in node) walk(node.arg); else if ("left" in node) { walk(node.left); walk(node.right); } }
  walk(f); return [...keys].sort();
}
export function evaluateFormula(input: unknown, received: unknown, budget = { visits: 0 }): FormulaResult {
  const nodes: FormulaNode[] = []; const diagnostics: Diagnostic[] = [];
  try {
    const f = validateFormula(input, budget); const context = validateNumericContext(received);
    function evaluate(node: Formula, path: string): FormulaNode {
      const refs = node.op === "ref" ? [node.key] : [];
      let value: number | null = null; let status: FormulaNode["status"] = "ok"; let origin: string | undefined;
      const children = "args" in node ? node.args.map((arg, i) => evaluate(arg, `${path}.args[${i}]`)) : "arg" in node ? [evaluate(node.arg, `${path}.arg`)] :
        "left" in node ? [evaluate(node.left, `${path}.left`), evaluate(node.right, `${path}.right`)] : [];
      refs.push(...children.flatMap(c => c.references));
      if (node.op === "literal") value = node.value;
      else if (node.op === "ref") {
        const fact = context.values[node.key];
        if (!fact || fact.state === "unknown") { status = "pending"; diagnostics.push({ code: "missing-reference", path, message: "Referência numérica não disponível." }); }
        else { value = fact.value; origin = fact.origin; }
      } else {
        status = children.some(c => c.status === "invalid") ? "invalid" : children.some(c => c.status === "pending") ? "pending" : "ok";
        try {
          if (node.op === "div" && children[1]!.value === 0) fail("division-zero", path, "Divisão por zero.");
          if (status === "ok") {
            const args = children.map(c => BigInt(c.value!)); let result: bigint;
            switch (node.op) {
              case "add": case "mul": result = args.slice(1).reduce((acc, n) => BigInt(safeNumber(node.op === "add" ? acc + n : acc * n, path)), args[0]!); break;
              case "sub": result = args[0]! - args[1]!; break;
              case "div": { const a = args[0]!, b = args[1]!; result = a / b; if (a % b !== 0n && (a < 0n) !== (b < 0n)) result--; break; }
              case "min": result = args.reduce((a,b)=>a < b ? a : b); break;
              case "max": result = args.reduce((a,b)=>a > b ? a : b); break;
              case "abs": result = args[0]! < 0n ? -args[0]! : args[0]!; break;
              case "neg": result = -args[0]!; break;
            }
            value = safeNumber(result, path);
          }
        } catch (error) { status = "invalid"; value = null; diagnostics.push(diagnostic(error)); }
      }
      const result: FormulaNode = { path, op: node.op, value, status, references: [...new Set(refs)].sort(), ...(origin ? { origin } : {}) }; nodes.push(result); return result;
    }
    const root = evaluate(f, "$");
    const details={nodes:nodes.sort((a,b)=>a.path < b.path ? -1 : a.path > b.path ? 1 : 0),diagnostics:diagnostics.sort((a,b)=>a.path < b.path ? -1 : a.path > b.path ? 1 : 0),references:root.references};
    return root.status==="ok"?{...details,status:"ok",value:root.value!}:{...details,status:root.status,value:null};
  } catch (error) { return { status: "invalid", value: null, nodes: [], diagnostics: [diagnostic(error)], references: [] }; }
}
