import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';

for(const production of [false,true])test(`${production?'production dist':'source'} server serves only the public root and supports static admin routes`,async()=>{
 const child=spawn(process.execPath,['tools/serve.mjs',...(production?['--production']:[])],{env:{...process.env,PORT:'0'},windowsHide:true,stdio:['ignore','pipe','pipe']});
 try {
  const base=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Server startup timed out')),10000);
   child.stdout.on('data',data=>{const m=String(data).match(/http:\/\/127\.0\.0\.1:\d+/);if(m){clearTimeout(timer);resolve(m[0]);}});
   child.on('error',reject);
  });
  const route=await fetch(base+'/admin/login',{redirect:'manual'});
  assert.equal(route.status,301);assert.equal(route.headers.get('location'),'/admin/login/');
  assert.equal((await fetch(base+'/admin/login/')).status,200);
  for(const file of ['/.env','/.git/config','/supabase/SETUP.md','/node_modules/package.json','/.checks/cms-ui-results.json','/%2e%2e%5csupabase/config.jsonc','/README.md','/_headers','/_redirects','/assets/vendor/supabase.js.map'])assert.equal((await fetch(base+file)).status,404,file);
  for(const file of ['/netlify.toml','/vercel.json','/NETLIFY-SETUP.md','/PRE-DEPLOYMENT-REPORT.md','/tests/security.test.mjs','/tools/build.mjs'])assert.equal((await fetch(base+file)).status,404,file);
  for(const file of ['/__security-test/','/__security-test/model.js','/.local-security-harness/index.html'])assert.equal((await fetch(base+file)).status,404,file);
  const config=await fetch(base+'/config.js');assert.equal(config.status,200);assert.equal(config.headers.get('x-content-type-options'),'nosniff');
  assert.equal(config.headers.get('cache-control'),'no-store');
  assert.match(config.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  assert.ok(!config.headers.get('content-security-policy').includes('*.supabase.co'));
  assert.equal(config.headers.get('x-frame-options'),'DENY');
  assert.match((await fetch(base+'/admin/')).headers.get('x-robots-tag'),/noindex/);
  assert.equal((await fetch(base+'/',{method:'POST'})).status,404);
 }finally{child.kill();}
});
