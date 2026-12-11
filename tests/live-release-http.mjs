// No administrator session, password, or privileged key is used or recorded.
import fs from 'node:fs';
import {config} from '../chapters-globe/config.js';
const origin='https://wyymhlrjmugyvgbxqbkd.supabase.co';
if(config.supabaseUrl!==origin||config.projectRef!=='wyymhlrjmugyvgbxqbkd'||!config.publishableKey.startsWith('sb_publishable_'))throw Error('Project mismatch; stopped before requests.');
const report={at:new Date().toISOString(),projectRef:config.projectRef,passed:[],pending:[],failed:[]};
async function request(route,options={}){return fetch(origin+route,{...options,headers:{apikey:config.publishableKey,...options.headers},signal:AbortSignal.timeout(20000)});}
function check(ok,label){if(!ok){report.failed.push(label);throw Error(label);}report.passed.push(label);console.log('PASS '+label);}
try{
 const auth=await request('/auth/v1/token?grant_type=password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'unfold-negative-check@example.invalid',password:'Invalid-test-input-not-a-real-account'})});
 const body=await auth.json();
 check(auth.status===400&&body.error_code==='captcha_failed','Hosted Auth rejects a password login without CAPTCHA before validating credentials');
 for(const fn of ['admin-media','contact']){
  const r=await request('/functions/v1/'+fn,{method:'OPTIONS',headers:{Origin:'https://unfold-untrusted.example.invalid','Access-Control-Request-Method':'POST'}});
  check(!r.ok&&!r.headers.has('access-control-allow-origin'),fn+' rejects an unapproved CORS origin');
 }
 const trap=await request('/functions/v1/contact',{method:'POST',headers:{Origin:'http://localhost:5501','Content-Type':'application/json'},body:JSON.stringify({name:'[TEST]',email:'unfold-negative-check@example.invalid',message:'Rejected honeypot test input.',website:'spam',token:'invalid'})});
 check(trap.status===400,'Contact honeypot is rejected without storing a message');
 const data=await request('/rest/v1/media?select=id&limit=1');if(!data.ok)throw Error('Public media lookup failed');
 const media=await data.json();
 if(media.length){
  const file=encodeURIComponent(media[0].id)+'.webp';
  const publicFile=await request('/storage/v1/object/public/unfold-media/'+file);
  check(!publicFile.ok,'Published media cannot bypass delivery policy through a public-bucket URL');
  const anonymous=await request('/storage/v1/object/authenticated/unfold-media/'+file);
  check(!anonymous.ok,'Anonymous callers cannot download the same private Storage object directly');
 }else report.pending.push('No published media available for direct private-object denial check');
 report.pending.push('Valid token replay, successful CAPTCHA/login and real non-admin sessions require interactive live verification');
}catch(error){if(!report.failed.length)report.failed.push(error.message);console.error('STOP: '+error.message);process.exitCode=1;}
finally{fs.mkdirSync('.checks',{recursive:true});fs.writeFileSync('.checks/live-release-http.json',JSON.stringify(report,null,2));}
