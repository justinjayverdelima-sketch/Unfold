import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {netlifyConfig,requireHostingApproval} from '../tools/netlify-config.mjs';
import {securityHeaders,csp} from '../tools/security-headers.mjs';

test('Netlify publishes only dist with the shared security policy and safe directory routing',()=>{
 assert.equal(fs.readFileSync('netlify.toml','utf8').replaceAll('\r\n','\n'),netlifyConfig);
 for(const [key,value] of Object.entries({...securityHeaders,'Content-Security-Policy':csp+'; upgrade-insecure-requests'})){
  assert.ok(netlifyConfig.includes(`${JSON.stringify(key)} = ${JSON.stringify(value)}`),key);
 }
 assert.match(netlifyConfig,/publish = "dist"/);
 assert.match(netlifyConfig,/command = "npm run build"/);
 assert.match(netlifyConfig,/pretty_urls = true/);
 assert.ok(!netlifyConfig.includes('[[redirects]]'),'No wildcard fallback or slash-loop redirect');
 assert.match(netlifyConfig,/for = "\/assets\/\*"\n\[headers.values\]\n"Cache-Control" = "public, max-age=3600, must-revalidate"/);
 for(const url of ['/','/config.js','/admin','/admin/','/admin/login','/admin/login/']){
  assert.ok(netlifyConfig.includes(`for = ${JSON.stringify(url)}\n[headers.values]\n"Cache-Control" = "no-store"`),url);
 }
});

test('Netlify hosting is blocked by default without changing local builds',()=>{
 assert.doesNotThrow(()=>requireHostingApproval({}));
 assert.throws(()=>requireHostingApproval({NETLIFY:'true'}),/publishing blocked/);
 assert.throws(()=>requireHostingApproval({NETLIFY:'true',UNFOLD_HOSTING_APPROVED:'false'}),/publishing blocked/);
 assert.doesNotThrow(()=>requireHostingApproval({NETLIFY:'true',UNFOLD_HOSTING_APPROVED:'true'}));
 const before=fs.readFileSync('.checks/production-build.json','utf8');
 const result=spawnSync(process.execPath,['tools/build.mjs'],{env:{...process.env,NETLIFY:'true',UNFOLD_HOSTING_APPROVED:''},encoding:'utf8',windowsHide:true});
 assert.equal(result.status,1);
 assert.match(result.stderr,/Netlify publishing blocked/);
 assert.equal(fs.readFileSync('.checks/production-build.json','utf8'),before,'Blocked build leaves existing output manifest intact');
});
