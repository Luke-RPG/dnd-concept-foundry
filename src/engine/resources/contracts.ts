import { object,id,integer,fail } from "../data-validation.js";
import { subjectRef,type SubjectRef } from "../events/contracts.js";
import { validatedReference } from "../provenance.js";
import type { ModifierReference } from "../modifiers/contracts.js";
export interface ResourceSnapshot {readonly id:string;readonly subject:SubjectRef;readonly revision:string;readonly current:number|null;readonly capacity:number|null;readonly unit:"demo.point";readonly minimum:number|null;readonly maximum:"capacity"|"unbounded";readonly overflow:"reject";readonly reference:ModifierReference}
export interface ResourceIntent {readonly operationId:string;readonly stepId:string;readonly resourceId:string;readonly kind:"spend"|"recover";readonly quantity:number}
export function resourceSnapshot(input:unknown):ResourceSnapshot {
 const r=object(input,"$.resource",["id","subject","revision","current","capacity","unit","minimum","maximum","overflow","reference"]);
 if(r.unit!=="demo.point"||!["capacity","unbounded"].includes(r.maximum as string)||r.overflow!=="reject")fail("resource-policy","$.resource","Somente unidade demo e limites explícitos suportados.");
 return {id:id(r.id,"$.resource.id"),subject:subjectRef(r.subject),revision:id(r.revision,"$.resource.revision"),current:r.current===null?null:integer(r.current,"$.resource.current"),capacity:r.capacity===null?null:integer(r.capacity,"$.resource.capacity"),unit:r.unit,minimum:r.minimum===null?null:integer(r.minimum,"$.resource.minimum"),maximum:r.maximum as ResourceSnapshot["maximum"],overflow:r.overflow,reference:validatedReference(r.reference)};
}
export function resourceIntent(input:unknown):ResourceIntent {
 const r=object(input,"$.intent",["operationId","stepId","resourceId","kind","quantity"]);
 if(r.kind!=="spend"&&r.kind!=="recover")fail("resource-kind","$.intent","Intenção desconhecida.");
 const quantity=integer(r.quantity,"$.intent.quantity");if(quantity<=0)fail("resource-quantity","$.intent.quantity","Custo/recuperação deve ser inteiro positivo.");
 return {operationId:id(r.operationId,"$.intent.operationId"),stepId:id(r.stepId,"$.intent.stepId"),resourceId:id(r.resourceId,"$.intent.resourceId"),kind:r.kind,quantity};
}
