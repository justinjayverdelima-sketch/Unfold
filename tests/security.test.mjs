import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validWebp} from '../supabase/functions/_shared/webp.ts';
test('image boundary rejects scripts, SVG, oversized, metadata and corrupt RIFF',()=>{
 for(const s of ['<svg onload="alert(1)"></svg>','<script>alert(1)</script>','RIFFxxxxWEBPVP8 '])assert.equal(validWebp(new TextEncoder().encode(s)),false);
 assert.equal(validWebp(new Uint8Array(2097153)),false);
 const bytes=new Uint8Array(30);const v=new DataView(bytes.buffer);bytes.set(new TextEncoder().encode('RIFF'));v.setUint32(4,22,true);bytes.set(new TextEncoder().encode('WEBPVP8 '),8);v.setUint32(16,10,true);bytes.set([0x9d,1,0x2a],23);v.setUint16(26,1,true);v.setUint16(28,1,true);assert.equal(validWebp(bytes),true);
 v.setUint16(26,3000,true);assert.equal(validWebp(bytes),false);
});
test('frontend config has no secrets, no MEMOIR configuration, and no registration flow',()=>{
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(dir+'/'+d.name):[dir+'/'+d.name]);
 for(const file of walk('chapters-globe').filter(f=>/\.(js|html|css)$/.test(f)&&!f.includes('/vendor/'))){
  const s=fs.readFileSync(file,'utf8');assert.ok(!/sb_secret_|eyJhbGci[A-Za-z0-9_-]+\.|vwmbdsbkeepchgcqlyud|uytjcosueufqauhbrpwm/.test(s),file);
 }
 const admin=fs.readFileSync('chapters-globe/admin/login.js','utf8');assert.ok(!/signUp\(|signInAnonymously/.test(admin));
 assert.ok(!fs.readFileSync('chapters-globe/index.html','utf8').includes('/admin'));
});
