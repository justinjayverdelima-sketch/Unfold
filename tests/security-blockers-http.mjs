import fs from 'node:fs';
import assert from 'node:assert/strict';
import {config} from '../chapters-globe/config.js';
assert.equal(config.projectRef,'wyymhlrjmugyvgbxqbkd');
assert.equal(config.supabaseUrl,'https://wyymhlrjmugyvgbxqbkd.supabase.co');
const passed=[];
async function request(fn,method,body){return fetch(config.supabaseUrl+'/functions/v1/'+fn,{method,headers:{apikey:config.publishableKey,Origin:'http://localhost:5501','Content-Type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(25000)});}
try{
 for(const fn of ['admin-media','contact']){
  const r=await request(fn,'OPTIONS');assert.equal(r.status,200,fn+' boots and serves preflight');
  assert.equal(r.headers.get('access-control-allow-origin'),'http://localhost:5501');passed.push(fn+' boots, including bundled dependencies, and accepts the existing exact origin');
 }
 const admin=await request('admin-media','POST',{});assert.equal(admin.status,403);passed.push('admin-media still denies unauthenticated mutation');
 for(const token of ['', 'x'.repeat(2049)]){
  const r=await request('contact','POST',{name:'[TEST] boundary',email:'boundary@example.invalid',message:'Disposable rejected input.',token});assert.equal(r.status,400);
 }
 passed.push('contact rejects empty/overlong CAPTCHA tokens before verification or insertion');
 console.log(JSON.stringify({passed}));
}catch(error){console.error(error.message);process.exitCode=1;}
finally{fs.writeFileSync('.checks/security-blockers-http.json',JSON.stringify({at:new Date().toISOString(),project:config.projectRef,passed,success:!process.exitCode},null,2));}
