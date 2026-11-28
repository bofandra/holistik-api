import fs from 'node:fs';import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const s=read('openapi/sprint-01.json'),m=read('openapi/mastering-extension.json'),c=read('openapi/mastering-catalog.json');
const ops=x=>Object.entries(x.paths).flatMap(([p,v])=>Object.entries(v).map(([method,o])=>({key:method.toUpperCase()+' '+p,id:o.operationId,o})));
const base=ops(s),ext=ops(m);assert.equal(ext.length,c.new);assert.equal(c.operations.length,c.new+c.reuse);
assert.equal(new Set([...base,...ext].map(x=>x.id)).size,base.length+ext.length);
assert.equal(new Set([...base,...ext].map(x=>x.key)).size,base.length+ext.length);
assert.equal(c.operations.filter(x=>x.status==='reuse-sprint-01').length,c.reuse);
for(const x of c.operations){const a=(x.status==='reuse-sprint-01'?base:ext).find(y=>y.id===x.operationId&&y.key===x.method+' '+x.path);assert.ok(a,x.operationId);const doc=fs.readFileSync(new URL('../docs/mastering/'+x.group+'.md',import.meta.url),'utf8');assert.ok(doc.includes(x.operationId));if(x.status!=='reuse-sprint-01'){assert.ok(a.o['x-acceptance'].length>=3);assert.ok(a.o['x-response-dto-status']);}}
function refs(x){if(!x||typeof x!=='object')return;if(x.$ref)assert.ok(m.components.schemas[x.$ref.split('/').at(-1)],x.$ref);Object.values(x).forEach(refs);}refs(m);
console.log('PASS: mastering coverage, unique IDs/routes, module documentation, local refs.');