import fs from 'node:fs';
import assert from 'node:assert/strict';
const report=JSON.parse(fs.readFileSync('.checks/preview-build.json','utf8'));
const base='http://127.0.0.1:5500';
const list=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?list(dir+'/'+d.name):[dir+'/'+d.name]);
const files=list(report.root).map(f=>f.slice(report.root.length+1).replaceAll('\\','/')).sort();
assert.deepEqual(files,report.files);
assert.ok(files.every(f=>!/(?:^|\/)(?:admin|lib|vendor|\.env|\.git|\.vscode|supabase|graphify-out)(?:\/|$)|config\.js|content\.js|private-access/.test(f)));
for(const file of files){const r=await fetch(base+'/'+file);assert.equal(r.status,200,file);assert.equal(r.headers.get('x-content-type-options'),'nosniff');}
const home=await fetch(base+'/');const html=await home.text();
assert.equal(html,fs.readFileSync(report.root+'/index.html','utf8'));
assert.ok(!/privateAccess|private-access|supabase|<form|content\.js/i.test(html));
assert.match(home.headers.get('content-security-policy'),/connect-src 'none'; form-action 'none'/);
for(const file of ['/admin/','/admin/login','/admin/login/','/config.js','/content.js','/private-access.js','/.env','/.git/config','/.vscode/settings.json','/supabase/config.jsonc','/graphify-out/graph.json','/tools/preview.mjs','/%2e%2e%5csupabase/config.jsonc']){
 assert.equal((await fetch(base+file)).status,404,file);
}
assert.equal((await fetch(base+'/',{method:'POST',body:'test'})).status,404);
assert.equal((await fetch(base+'/',{method:'HEAD'})).status,200);
console.log(`PASS: ${files.length} public files load; private paths and submissions are denied; no backend/admin entry point is shipped.`);
