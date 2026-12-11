import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {transform} from 'esbuild';

// Execute the actual Edge entrypoint with only network/database boundaries mocked.
const source=fs.readFileSync('supabase/functions/contact/index.ts','utf8').replace(/^import .*\n/,'');
async function fixture(options={}){
 const claims=new Set(),messages=[];let handler,claimCalls=0;
 const service={rpc:async(name,args)=>{
  if(name==='consume_contact_limit')return {data:true};
  claimCalls++;if(options.claimError)return {error:true};
  if(Date.parse(args.p_challenge_at)<Date.now()-300000||claims.has(args.p_token_hash))return {data:false};
  claims.add(args.p_token_hash);return {data:true};
 },from:()=>({insert:async data=>{if(options.insertError)return {error:true};messages.push(data);return {};}})};
 const verification={success:true,hostname:'localhost',action:'contact',challenge_ts:new Date().toISOString(),...options.verification};
 const injected={Deno:{serve:h=>handler=h},clients:()=>({service}),cors:()=>({}),env:()=> 'synthetic-test-secret',json:(b,s,h)=>Response.json(b,{status:s,headers:h}),boundedBody:async r=>new Uint8Array(await r.arrayBuffer()),fetch:async()=>Response.json(verification,{status:options.verifyStatus||200})};
 const code=(await transform(source,{loader:'ts',format:'esm'})).code;
 new Function(...Object.keys(injected),code)(...Object.values(injected));
 return {send:(token='synthetic-contact-token')=>handler(new Request('http://localhost/contact',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify({name:'Replay fixture',email:'fixture@example.invalid',message:'Disposable verification message.',token})})),messages,claims,get claimCalls(){return claimCalls;}};
}
test('sequential and concurrent successful Siteverify replays produce one message',async()=>{
 for(const concurrent of [false,true]){
  const f=await fixture();let responses;
  if(concurrent)responses=await Promise.all(Array.from({length:8},()=>f.send()));
  else responses=[await f.send(),await f.send()];
  assert.equal(responses.filter(r=>r.status===201).length,1);assert.equal(f.messages.length,1);
  assert.ok([...f.claims].every(hash=>/^[a-f0-9]{64}$/.test(hash)));
 }
});
test('verification failures never claim or insert; claim failures never insert',async()=>{
 for(const options of [{verification:{success:false}},{verification:{hostname:'attacker.invalid'}},{verification:{action:'login'}},{verification:{challenge_ts:'invalid'}},{verifyStatus:503},{claimError:true},{verification:{challenge_ts:new Date(Date.now()-360000).toISOString()}}]){
  const f=await fixture(options);assert.equal((await f.send()).status,400);assert.equal(f.messages.length,0);
 }
});
test('failed insertion retains the claim and replay remains denied',async()=>{
 const f=await fixture({insertError:true});assert.equal((await f.send()).status,400);assert.equal(f.claims.size,1);
 assert.equal((await f.send()).status,400);assert.equal(f.messages.length,0);
});
test('empty and overlong tokens are rejected before verification',async()=>{
 const f=await fixture();for(const token of ['', 'x'.repeat(2049)])assert.equal((await f.send(token)).status,400);
 assert.equal(f.claimCalls,0);
});
