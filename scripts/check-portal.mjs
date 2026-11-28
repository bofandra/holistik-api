import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const html=read('dist/index.html'),js=read('dist/portal.js');
for(const m of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)){assert.ok(fs.existsSync(new URL('dist/'+m[1],root)),m[1]);}
assert.equal(read('dist/contract-manifest.json'),read('site/contract-manifest.json'));
const manifest=JSON.parse(read('dist/contract-manifest.json'));
assert.deepEqual(manifest.map(d=>d.id),['sprint-01','mastering-extension','patient-extension','visit-extension','assessment-extension','clinical-extension','referral-extension','pharmacy-extension']);
for(const d of manifest){
  for(const p of [d.openapi,d.postman]) assert.equal(read('dist/'+p),read(p));
  assert.ok(Object.keys(JSON.parse(read(d.openapi)).paths).length>0,d.id);
  assert.ok(JSON.parse(read(d.postman)).item.length>0,d.id);
}
assert.equal(read('dist/postman/local.postman_environment.json'),read('postman/local.postman_environment.json'));
assert.match(js,/domains\.find\(d => d\.id === requested\)/);
assert.match(html,/id="contract-domain"/);
assert.match(js,/supportedSubmitMethods:\s*\[\]/);
assert.match(js,/validatorUrl:\s*null/);
assert.match(js,/queryConfigEnabled:\s*false/);
assert.match(html,/connect-src 'self'/);
assert.ok(!fs.existsSync(new URL('dist/docs/',root)));
console.log('PASS: portal assets, identical contract downloads and read-only settings.');
