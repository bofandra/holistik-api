import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const s=read('openapi/pharmacy-extension.json'),c=read('openapi/pharmacy-catalog.json'),p=read('postman/pharmacy-extension.postman_collection.json');
const ops=Object.entries(s.paths).flatMap(([path,methods])=>Object.entries(methods).map(([method,o])=>({path,method:method.toUpperCase(),o})));
assert.equal(ops.length,c.operations.length);assert.equal(ops.length,p.item.length);
assert.equal(new Set(ops.map(x=>x.o.operationId)).size,ops.length);
for(const {path,method,o} of ops){
 const a=c.operations.find(x=>x.operationId===o.operationId),b=p.item.find(x=>x.name===o.operationId);
 assert.ok(a&&b,o.operationId);assert.equal(a.path,path);assert.equal(a.method,method);assert.equal(a.permission,o['x-permission']);
 assert.equal(b.request.method,method);assert.equal(b.request.url.raw,'{{baseUrl}}'+path.replace(/\{([^}]+)\}/g,'{{$1}}'));
 if(o.requestBody)assert.deepEqual(JSON.parse(b.request.body.raw),o.requestBody.content['application/json'].example);
 if(method==='POST')assert.ok(b.request.header.some(h=>h.key==='Idempotency-Key'));
 for(const [code,r] of Object.entries(o.responses)){
  const j=r.content?.['application/json'];if(!j)continue;
  for(const x of j.examples?Object.values(j.examples).map(v=>v.value):[j.example])assert.ok(b.response.some(v=>v.code===Number(code)&&JSON.stringify(JSON.parse(v.body))===JSON.stringify(x)),o.operationId+' '+code);
 }
}
function refs(x){if(!x||typeof x!=='object')return;if(x.$ref){assert.ok(x.$ref.startsWith('#/components/schemas/'));assert.ok(s.components.schemas[x.$ref.split('/').at(-1)],x.$ref);}Object.values(x).forEach(refs);}
refs(s);assert.equal(p.variable.find(v=>v.key==='accessToken').value,'');
for(const id of ['createPrescriptionDraft','placePrescription','reviewPrescription'])assert.ok(ops.some(x=>x.o.operationId===id),id);
assert.ok(fs.existsSync(new URL('../docs/pharmacy/README.md',import.meta.url)));
console.log('PASS: pharmacy registry, operations, local refs, baseline IDs, idempotency and JSON example parity. Not UAT or full schema validation.');
