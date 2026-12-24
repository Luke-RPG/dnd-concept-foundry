import type { ExplanationView } from "../engine/explanations/projection.js";
import { explanationPage } from "../engine/explanations/projection.js";
import { STAT_SELECTORS } from "../engine/modifiers/catalog.js";
export type InspectorTranslate=(key:string)=>string;
const valueText=(value:number|null)=>value===null?"—":String(value);
/** DOM de leitura: todo conteúdo externo entra como textContent, sem aritmética. */
export function renderInspector(view:ExplanationView,t:InspectorTranslate,page=0):HTMLElement {
 const root=document.createElement("section");root.className="concept-inspector-body";
 const add=(parent:HTMLElement,tag:string,text:string)=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;};
 add(root,"h1",view.query.label);
 add(root,"p",`${t("Snapshot")}: ${view.query.snapshotRevision} · ${t("Status")}: ${t(view.status)}`);
 add(root,"p",`${t("Total")}: ${valueText(view.total)}${view.modifier!==undefined?` · ${t("Modifier")}: ${valueText(view.modifier)}`:""} · ${t(view.query.unit)}`);
 const toolbar=add(root,"div","");toolbar.className="concept-inspector-toolbar";
 const label=add(toolbar,"label",t("Statistic"));const select=document.createElement("select");select.dataset.inspectorSelector="";select.setAttribute("aria-label",t("Statistic"));
 for(const selector of STAT_SELECTORS){const option=document.createElement("option");option.value=selector;option.textContent=t(selector);option.selected=selector===view.query.selector;select.append(option);}label.append(select);
 const refresh=add(toolbar,"button",t("Refresh")) as HTMLButtonElement;refresh.type="button";refresh.dataset.inspectorRefresh="";
 const detail=(title:string)=>{const details=add(root,"details","");add(details,"summary",title);return details;};
 const base=detail(t("Inputs"));for(const input of view.inputs)add(base,"p",`${input.id}: ${valueText(input.value)} · ${input.classificationLabel} · ${input.source||t("UnknownSource")}`);
 const rule=detail(t("Rule"));add(rule,"p",`${view.calculation.rule.id} · ${view.calculation.rule.bookId} ${view.calculation.rule.revision} · ${view.calculation.rule.pages.join(", ")}`);if(view.calculation.rule.decision)add(rule,"p",view.calculation.rule.decision);
 const sources=detail(t("Sources"));const slice=explanationPage(view,page);
 for(const c of slice.contributions){const row=add(sources,"details","");add(row,"summary",`${c.contribution.label}: ${valueText(c.contribution.value)} · ${t(c.integrationState)}`);add(row,"p",`${c.id} · ${t("Reason."+c.reason)}`);for(const ref of c.references)add(row,"p",ref.kind==="book"?`${ref.bookId} ${ref.revision} · ${(ref.printedPages??[ref.printedPage]).join(", ")}${ref.decision?" · "+ref.decision:""}`:`${ref.kind}: ${ref.contentId}`);}
 if(!slice.contributions.length)add(sources,"p",t("NoSources"));
 if(slice.pages>1){const nav=add(sources,"div",`${page+1}/${slice.pages}`);for(const [offset,key] of [[-1,"Previous"],[1,"Next"]] as const){const button=add(nav,"button",t(key)) as HTMLButtonElement;button.type="button";button.dataset.inspectorPage=String(page+offset);button.disabled=page+offset<0||page+offset>=slice.pages;}}
 const deps=detail(t("Dependencies"));for(const dep of view.dependencies){const row=add(deps,"details","");add(row,"summary",`${dep.id}: ${valueText(dep.calculation.value)}`);for(const p of dep.calculation.inputs)add(row,"p",`${p.id}: ${valueText(p.value)}`);}
 const steps=detail(t("Steps"));function step(parent:HTMLElement,calc:ExplanationView["calculation"]){for(const child of calc.steps??[]){const row=add(parent,"details","");add(row,"summary",`${child.rule.id}: ${valueText(child.value)}`);for(const input of child.inputs)add(row,"p",`${input.id}: ${valueText(input.value)} · ${input.source}`);
  for(const c of child.modifierResolution?.decisions??[]){add(row,"p",`${c.contribution.label}: ${valueText(c.contribution.value)} · ${t(c.state)} · ${c.id} · ${t("Reason."+c.reason)}`);for(const ref of c.references)add(row,"p",ref.kind==="book"?`${ref.bookId} ${ref.revision} · ${(ref.printedPages??[ref.printedPage]).join(", ")}${ref.decision?" · "+ref.decision:""}`:`${ref.kind}: ${ref.contentId}`);}
  for(const [id,result] of Object.entries(child.predicateResults??{}))add(row,"p",`${id}: ${result.truth??t("invalid")}`);
  for(const d of [...(child.integrationIssues??[]),...(child.modifierResolution?.diagnostics??[])])add(row,"p",`${d.code}: ${d.message}`);
  step(row,child);}}step(steps,view.calculation);
 const predicates=detail(t("Predicates"));for(const [id,result] of Object.entries(view.predicates)){add(predicates,"p",`${id}: ${result.truth??t("invalid")}`);for(const node of result.nodes)add(predicates,"p",`${node.path} · ${node.op} · ${node.truth}`);}
 const formulas=detail(t("Formulas"));for(const [id,result] of Object.entries(view.formulas)){add(formulas,"p",`${id}: ${valueText(result.value)} · ${t(result.status)}`);for(const node of result.nodes)add(formulas,"p",`${node.path} · ${node.op} · ${valueText(node.value)}${node.origin?" · "+node.origin:""}`);}
 const diagnostics=detail(t("Diagnostics"));for(const item of [...view.calculation.pending,...(view.calculation.warnings??[])])add(diagnostics,"p",item);for(const d of [...(view.calculation.integrationIssues??[]),...(view.calculation.modifierResolution?.diagnostics??[]),...view.graphDiagnostics,...Object.values(view.formulas).flatMap(r=>r.diagnostics)])add(diagnostics,"p",`${d.code}: ${d.message}`);
 if(view.historicalCheck){const history=detail(t("History"));add(history,"pre",JSON.stringify(view.historicalCheck,null,2));}
 return root;
}
