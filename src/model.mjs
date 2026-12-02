import { z } from 'zod';
export const idSchema = z.string().min(1).max(160);
const text = z.string().max(20000);
export const nodeSchema = z.object({ id: idSchema, type: z.enum(['开始/结束','处理','判断','输入/输出','子流程','存储','模块','入口','服务']), name: z.string().min(1).max(300), desc: text.default(''), note: text.default(''), x: z.number().finite().min(0).max(2210), y: z.number().finite().min(0).max(1580), example: z.boolean().optional(), exampleEdited: z.record(z.boolean()).optional() });
export const edgeSchema = z.object({ id: idSchema, from: idSchema, to: idSchema, kind: z.string().max(300).default(''), note: text.default(''), example: z.boolean().optional(), exampleEdited: z.record(z.boolean()).optional() });
export const commentSchema = z.object({ id: idSchema, target: idSchema, text, resolved: z.boolean().default(false), example: z.boolean().optional(), exampleEdited: z.record(z.boolean()).optional() });
export const graphSchema = z.object({ version: z.literal(1), nodes: z.array(nodeSchema).max(300), edges: z.array(edgeSchema).max(1000), comments: z.array(commentSchema).max(2000) }).superRefine((g,ctx)=>{
 const ids=new Set(), nodes=new Set(g.nodes.map(n=>n.id));
 for(const item of [...g.nodes,...g.edges,...g.comments]){if(ids.has(item.id))ctx.addIssue({code:'custom',message:`Duplicate ID: ${item.id}`});ids.add(item.id)}
 const targets=new Set([...nodes,...g.edges.map(e=>e.id)]);
 for(const e of g.edges)if(!nodes.has(e.from)||!nodes.has(e.to))ctx.addIssue({code:'custom',message:`Dangling connection: ${e.id}`});
 for(const c of g.comments)if(!targets.has(c.target))ctx.addIssue({code:'custom',message:`Dangling annotation: ${c.id}`});
});
export const snapshotSchema=z.object({graph:graphSchema,view:z.object({zoom:z.number().min(.5).max(1.5),scrollLeft:z.number().finite().min(0),scrollTop:z.number().finite().min(0)}).optional(),annotationDraft:z.object({target:idSchema.nullable(),text}).optional(),aiRequest:z.unknown().nullable().optional()});
export const patchSchema=z.object({name:z.string().min(1).max(300).optional(),type:nodeSchema.shape.type.optional(),desc:text.optional(),note:text.optional(),x:nodeSchema.shape.x.optional(),y:nodeSchema.shape.y.optional()}).strict();
export const operationSchema=z.discriminatedUnion('type',[
 z.object({type:z.literal('add_node'),node:nodeSchema}),
 z.object({type:z.literal('update_node'),id:idSchema,changes:patchSchema}),
 z.object({type:z.literal('delete_node'),id:idSchema}),
 z.object({type:z.literal('add_edge'),edge:edgeSchema}),
 z.object({type:z.literal('update_edge'),id:idSchema,changes:z.object({kind:z.string().max(300).optional(),note:text.optional(),from:idSchema.optional(),to:idSchema.optional()}).strict()}),
 z.object({type:z.literal('delete_edge'),id:idSchema}),
 z.object({type:z.literal('add_comment'),comment:commentSchema}),
 z.object({type:z.literal('resolve_comment'),id:idSchema,resolved:z.boolean()})
]);
export function applyOperations(graph,operations){const next=structuredClone(graph);for(const op of operations){if(op.type==='add_node')next.nodes.push(op.node);if(op.type==='add_edge')next.edges.push(op.edge);if(op.type==='add_comment')next.comments.push(op.comment);
 if(op.type==='update_node'||op.type==='update_edge'){const list=op.type==='update_node'?next.nodes:next.edges,item=list.find(i=>i.id===op.id);if(!item)throw Error(`Object not found: ${op.id}`);Object.assign(item,op.changes);item.example=false}
 if(op.type==='delete_node'||op.type==='delete_edge'){const list=op.type==='delete_node'?next.nodes:next.edges;if(!list.some(i=>i.id===op.id))throw Error(`Object not found: ${op.id}`);const removed=new Set([op.id,...next.edges.filter(e=>e.from===op.id||e.to===op.id).map(e=>e.id)]);next.nodes=next.nodes.filter(n=>!removed.has(n.id));next.edges=next.edges.filter(e=>!removed.has(e.id));next.comments=next.comments.filter(c=>!removed.has(c.target))}
 if(op.type==='resolve_comment'){const c=next.comments.find(c=>c.id===op.id);if(!c)throw Error(`Annotation not found: ${op.id}`);c.resolved=op.resolved}}
 return graphSchema.parse(next)}
export const emptyGraph=()=>({version:1,nodes:[],edges:[],comments:[]});
