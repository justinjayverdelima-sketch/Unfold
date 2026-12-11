import fs from 'node:fs';
import {config} from '../chapters-globe/config.js';
const expected='https://wyymhlrjmugyvgbxqbkd.supabase.co';
if(config.supabaseUrl!==expected||config.projectRef!=='wyymhlrjmugyvgbxqbkd'||!config.publishableKey.startsWith('sb_publishable_'))throw Error('Project identity mismatch; no requests sent');
const report={projectRef:config.projectRef,passed:[],failed:[],pending:[],responses:[]};
async function request(route,options={}){
 const r=await fetch(expected+route,{...options,headers:{apikey:config.publishableKey,...options.headers},signal:AbortSignal.timeout(20000)});
 const text=await r.text();let body;try{body=JSON.parse(text);}catch{body=null;}
 report.responses.push({route:route.split('?')[0],method:options.method||'GET',status:r.status});
 return {r,body};
}
function check(ok,name){if(!ok){report.failed.push(name);throw Error(name);}report.passed.push(name);console.log('PASS',name);}
try{
 const chapters=await request('/rest/v1/chapters?select=slug,title');check(chapters.r.status===200&&chapters.body.length===8,'Published chapter seed is readable through the real Data API');
 for(const table of ['projects','memories','profile','media']){
  const columns=table==='media'?'id':'id,status';
  const x=await request('/rest/v1/'+table+'?select='+columns);
  check(x.r.status===200&&Array.isArray(x.body)&&(table==='media'||x.body.every(row=>row.status==='published')),'Anonymous '+table+' reads succeed and exposed entries are published');
 }
 const inbox=await request('/rest/v1/contact_messages?select=id');check([401,403].includes(inbox.r.status),'Anonymous contact inbox access is denied');
 const admin=await request('/rest/v1/rpc/is_admin',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});check([401,403].includes(admin.r.status),'Anonymous administrator RPC access is denied');
 const allowlist=await request('/rest/v1/admin_users?select=user_id',{headers:{'Accept-Profile':'private'}});check(allowlist.r.status===406&&allowlist.body?.code==='PGRST106','Private administrator schema is not exposed by the Data API');
 const insert=await request('/rest/v1/projects',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({chapter_slug:'first-year',title:'[TEST] Unauthorized HTTP insert'})});check([401,403].includes(insert.r.status),'Real anonymous project insertion is denied');
 const missing=await request('/functions/v1/public-media?id=97000000-0000-4000-8000-000000000001');check(missing.r.status===404,'Deployed public-media denies an unpublished/nonexistent media identifier');
 check(missing.r.headers.get('cache-control')?.includes('no-store'),'Public-media denial is not cached');
 for(const fn of ['admin-media','contact']){
  const options={method:'POST',headers:{Origin:'http://localhost:5501','Content-Type':'application/json'},body:'{}'};
  const x=await request('/functions/v1/'+fn,options);check([400,401,403].includes(x.r.status),'Deployed '+fn+' rejects an unauthenticated/invalid request');
  const preflight=await request('/functions/v1/'+fn,{method:'OPTIONS',headers:{Origin:'http://localhost:5501','Access-Control-Request-Method':'POST'}});
  if(preflight.r.ok&&preflight.r.headers.get('access-control-allow-origin')==='http://localhost:5501')report.passed.push(fn+' accepts the configured local CORS origin');
  else report.pending.push(fn+': local CORS preflight is not configured; set ALLOWED_ORIGINS in Edge secrets');
 }
 // Final remote check: stop if signup/anonymous settings conflict with the brief.
 const settings=await request('/auth/v1/settings');check(settings.r.status===200,'Real Supabase Auth settings endpoint is reachable');
 report.auth={publicRegistrationDisabled:settings.body?.disable_signup===true,emailEnabled:settings.body?.external?.email,anonymousProvider:settings.body?.external?.anonymous};
 check(settings.body?.disable_signup===true,'Public registration is disabled in real Supabase Auth');
 if(typeof settings.body?.external?.anonymous==='boolean')check(settings.body.external.anonymous===false,'Anonymous Auth provider is disabled');
 else report.pending.push('Anonymous sign-in setting is not exposed by this endpoint; verify disabled in dashboard');
 report.pending.push('Real successful Auth/CAPTCHA, authorized/non-admin accounts, uploaded private-file delivery, publish/unpublish, logout replay, and contact submission require manual setup and accounts');
}catch(error){if(!report.failed.length)report.failed.push(error.message);console.error('STOP:',error.message);process.exitCode=1;}
finally{fs.mkdirSync('.checks',{recursive:true});fs.writeFileSync('.checks/live-http-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
