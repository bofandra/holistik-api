import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
const html=read('dist/index.html'),js=read('dist/portal.js');
for(const m of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)){assert.ok(fs.existsSync(new URL('dist/'+m[1],root)),m[1]);}
for(const p of ['openapi/sprint-01.json','postman/sprint-01.postman_collection.json','postman/local.postman_environment.json'])assert.equal(read('dist/'+p),read(p));
assert.match(js,/supportedSubmitMethods:\s*\[\]/);
assert.match(js,/validatorUrl:\s*null/);
assert.match(js,/queryConfigEnabled:\s*false/);
assert.match(html,/connect-src 'self'/);
assert.ok(!fs.existsSync(new URL('dist/docs/',root)));
console.log('PASS: portal assets, identical contract downloads and read-only settings.');
