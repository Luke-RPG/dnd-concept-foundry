import { object, list, id, fail, diagnostic, type Diagnostic } from "../data-validation.js";
import { isModifierPhase, isModifierSelector, selectorPhase, type ModifierPhase } from "../modifiers/catalog.js";
import { NUMERIC_KEYS, FORMULA_LIMITS as L } from "./contracts.js";
export interface DependencyNode { readonly id: string; readonly subjectId: string; readonly phase: ModifierPhase; readonly selector: string; readonly discriminant: string | null; readonly dependsOn: readonly string[] }
export interface DependencyOrder { readonly status: "ok" | "partial" | "invalid"; readonly nodes: readonly DependencyNode[]; readonly order: readonly string[]; readonly blocked: readonly string[]; readonly diagnostics: readonly Diagnostic[] }
export function orderDependencies(input: unknown): DependencyOrder {
  try {
    const nodes: DependencyNode[] = list(input, "$", L.graphNodes).map((raw, i) => {
      const n = object(raw, `$[${i}]`, ["id", "subjectId", "phase", "selector", "discriminant", "dependsOn"]);
      if (!isModifierPhase(n.phase) || (!NUMERIC_KEYS.includes(n.selector as never) && !isModifierSelector(n.selector)) ||
          (isModifierSelector(n.selector) && selectorPhase(n.selector) !== n.phase)) fail("node-query", `$[${i}]`, "Seletor/fase do nó inválido.");
      return { id: id(n.id, `$[${i}].id`), subjectId: id(n.subjectId, `$[${i}].subjectId`), phase: n.phase, selector: n.selector as string,
        discriminant: n.discriminant === null ? null : id(n.discriminant, `$[${i}].discriminant`), dependsOn: [...new Set(list(n.dependsOn, `$[${i}].dependsOn`, L.edges).map(d => id(d, `$[${i}].dependsOn`)))].sort() };
    }).sort((a,b)=>a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    if (new Set(nodes.map(n=>n.id)).size !== nodes.length || new Set(nodes.map(n=>JSON.stringify([n.subjectId,n.phase,n.selector,n.discriminant]))).size !== nodes.length) fail("duplicate-node", "$", "ID ou identidade semântica de nó duplicada.");
    if (nodes.reduce((sum,n)=>sum+n.dependsOn.length,0) > L.edges) fail("limit", "$", "Excesso de arestas.");
    const map = new Map(nodes.map(n=>[n.id,n]));
    for (const node of nodes) for (const depId of node.dependsOn) {
      const dep = map.get(depId);
      if (!dep) fail("missing-node", node.id, "Dependência não declarada no grafo.");
      if (dep.subjectId !== node.subjectId || (node.phase === "stat" && dep.phase === "check")) fail("dependency-phase", node.id, "Dependência de outro sujeito ou fase futura.");
    }
    const order: string[] = []; const done = new Set<string>();
    while (true) { const ready = nodes.filter(n=>!done.has(n.id) && n.dependsOn.every(d=>done.has(d))); if (!ready.length) break; for (const n of ready) { done.add(n.id); order.push(n.id); } }
    const blocked = nodes.filter(n=>!done.has(n.id)).map(n=>n.id); const diagnostics: Diagnostic[] = [];
    const visited = new Set<string>(), stack: string[] = [];
    function visit(nodeId: string): void {
      const at = stack.indexOf(nodeId);
      if (at >= 0) { const chain = [...stack.slice(at),nodeId]; diagnostics.push({ code: "dependency-cycle", path: nodeId, message: "Dependência circular: " + chain.join(" -> ") }); return; }
      if (visited.has(nodeId) || done.has(nodeId)) return;
      visited.add(nodeId); stack.push(nodeId); for (const dep of map.get(nodeId)!.dependsOn) visit(dep); stack.pop();
    }
    for (const nodeId of blocked) visit(nodeId);
    return { status: blocked.length ? "partial" : "ok", nodes, order, blocked, diagnostics };
  } catch (error) { return { status: "invalid", nodes: [], order: [], blocked: [], diagnostics: [diagnostic(error)] }; }
}
