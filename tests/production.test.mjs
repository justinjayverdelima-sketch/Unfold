import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {allowedFiles} from '../tools/public-files.mjs';
import {vercelConfig} from '../tools/security-headers.mjs';
test('production output contains exactly the public allowlist and reviewed Vercel policy',()=>{
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
 const actual=walk('dist').map(f=>path.relative('dist',f).replaceAll('\\','/'));
 assert.deepEqual(actual.sort(),[...allowedFiles()].sort());
 const manifest=JSON.parse(fs.readFileSync('.checks/production-build.json','utf8'));
 for(const entry of manifest.files){
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join('chapters-globe',entry.file))).digest('hex'),entry.sourceHash,'Source changed since build: '+entry.file);
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join('dist',entry.file))).digest('hex'),entry.outputHash,'Output changed since build: '+entry.file);
 }
 assert.deepEqual(JSON.parse(fs.readFileSync('vercel.json','utf8')),vercelConfig);
 for(const f of actual)assert.ok(!/\.map$|(?:^|\/)(?:README\.md|\.env[^/]*|(?:supabase|tests|tools|node_modules|graphify-out|\.checks)\/)/.test(f),f);
 for(const file of actual.filter(f=>f.endsWith('.html'))){
  const html=fs.readFileSync(path.join('dist',file),'utf8');
  for(const [,url]of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(/^(?:https?:|#|data:)/.test(url))continue;
   const local=path.posix.normalize(path.posix.join(path.posix.dirname(file),url.split(/[?#]/)[0]));
   if(local.endsWith('/')||local==='.')continue;
   assert.ok(actual.includes(local),`${file}: ${url}`);
  }
 }
});
