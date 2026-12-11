import {clients,cors,env,json,boundedBody} from '../_shared/core.ts';
Deno.serve(async req=>{
 let headers:Record<string,string>={};
 try {
  headers=cors(req);if(req.method==='OPTIONS')return new Response(null,{headers});
  if(req.method!=='POST')return json({error:'Method not allowed'},405,headers);
  if(Number(req.headers.get('content-length'))>16000)return json({error:'Invalid request'},413,headers);
  const raw=new TextDecoder().decode(await boundedBody(req,16000));
  const b=JSON.parse(raw),name=String(b.name||'').trim(),email=String(b.email||'').trim(),message=String(b.message||'').trim();
  if(b.website||name.length<1||name.length>100||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||message.length<10||message.length>4000||typeof b.token!=='string'||b.token.length>4096)return json({error:'Unable to send message.'},400,headers);
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  const {service}=clients();
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env('RATE_LIMIT_SECRET')),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(ip));
  const hash=Array.from(new Uint8Array(signature),v=>v.toString(16).padStart(2,'0')).join('');
  const limit=await service.rpc('consume_contact_limit',{p_key_hash:hash});if(limit.error||limit.data!==true)return json({error:'Please try again later.'},429,headers);
  const emailSignature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('email:'+email.toLowerCase()));
  const emailHash=Array.from(new Uint8Array(emailSignature),v=>v.toString(16).padStart(2,'0')).join('');
  const emailLimit=await service.rpc('consume_contact_limit',{p_key_hash:emailHash});if(emailLimit.error||emailLimit.data!==true)return json({error:'Please try again later.'},429,headers);
  const form=new URLSearchParams({secret:env('TURNSTILE_SECRET_KEY'),response:b.token,remoteip:ip});
  const verified=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:form}).then(r=>r.json());
  const host=new URL(req.headers.get('origin')!).hostname;
  if(!verified.success||verified.hostname!==host||verified.action!=='contact')return json({error:'Unable to send message.'},400,headers);
  const saved=await service.from('contact_messages').insert({name,email,message});if(saved.error)throw saved.error;
  return json({ok:true},201,headers);
 }catch{return json({error:'Unable to send message.'},400,headers);}
});
