import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(root,'dist');
const vendor=path.join(root,'.cache/swagger/node_modules/swagger-ui-dist');
const pkg=JSON.parse(fs.readFileSync(path.join(vendor,'package.json'),'utf8'));
assert.equal(pkg.version,'5.36.0');
fs.rmSync(output,{recursive:true,force:true});
fs.mkdirSync(output,{recursive:true});
const copy=(src,dst=src)=>{const dest=path.join(output,dst);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,src),dest);};
for(const f of ['index.html','portal.css','portal.js']) copy('site/'+f,f);
for(const f of ['openapi/sprint-01.json','postman/sprint-01.postman_collection.json','postman/local.postman_environment.json']) copy(f);
for(const f of ['swagger-ui.css','swagger-ui-bundle.js','LICENSE','NOTICE']){const source=path.join(vendor,f);if(!fs.existsSync(source)&&f==='NOTICE')continue;fs.mkdirSync(path.join(output,'vendor'),{recursive:true});fs.copyFileSync(source,path.join(output,'vendor',f));}
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Built allowlisted static portal in dist/');
