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
const manifest=JSON.parse(fs.readFileSync(path.join(root,'site/contract-manifest.json'),'utf8'));
const allowed=['sprint-01','mastering-extension','patient-extension','visit-extension','assessment-extension','clinical-extension','referral-extension','pharmacy-extension'];
assert.deepEqual(manifest.map(d=>d.id),allowed);
copy('site/contract-manifest.json','contract-manifest.json');
for(const d of manifest){
  assert.equal(d.openapi,'openapi/'+d.id+'.json');
  assert.equal(d.postman,'postman/'+d.id+'.postman_collection.json');
  copy(d.openapi); copy(d.postman);
}
copy('postman/local.postman_environment.json');
for(const f of ['swagger-ui.css','swagger-ui-bundle.js','LICENSE','NOTICE']){const source=path.join(vendor,f);if(!fs.existsSync(source)&&f==='NOTICE')continue;fs.mkdirSync(path.join(output,'vendor'),{recursive:true});fs.copyFileSync(source,path.join(output,'vendor',f));}
fs.writeFileSync(path.join(output,'.nojekyll'),'');
console.log('Built allowlisted static portal in dist/');
