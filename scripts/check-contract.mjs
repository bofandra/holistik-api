import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const s=read('openapi/sprint-01.json'), c=read('postman/sprint-01.postman_collection.json');
const list=Object.entries(s.paths).flatMap(([p,v])=>Object.entries(v).map(([m,o])=>({key:m.toUpperCase()+' '+p,id:o.operationId,o})));
const items=c.item.flatMap(f=>f.item);
assert.equal(list.length,12); assert.equal(items.length,list.length);assert.equal(new Set(list.map(x=>x.id)).size,list.length);
for(const {key,id,o} of list){const i=items.find(x=>x.name===id);assert.ok(i,id);assert.equal(i.request.method+' /'+i.request.url.path.map(p=>p.startsWith(':')?'{'+p.slice(1)+'}':p).join('/'),key);const success=o.responses['201']?'201':'200';assert.ok(i.response.some(r=>String(r.code)===success));assert.deepEqual(JSON.parse(i.response.find(r=>String(r.code)===success).body),o.responses[success].content['application/json'].example);if(o.requestBody) assert.deepEqual(JSON.parse(i.request.body.raw),o.requestBody.content['application/json'].example);if(success==='201') assert.ok(i.request.header.some(h=>h.key==='Idempotency-Key'));}
function refs(x){if(!x||typeof x!=='object')return;if(x.$ref){assert.ok(x.$ref.startsWith('#/components/schemas/'));assert.ok(s.components.schemas[x.$ref.split('/').at(-1)],x.$ref);}Object.values(x).forEach(refs);}refs(s);assert.equal(c.variable.find(v=>v.key==='accessToken').value,'');console.log('PASS: 12 operations; path/method, examples, local refs, idempotency header and empty token.');
