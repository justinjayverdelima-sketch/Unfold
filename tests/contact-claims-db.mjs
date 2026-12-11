import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {spawn,spawnSync} from 'node:child_process';
const bin=process.env.UNFOLD_PG_BIN||'C:/Program Files/PostgreSQL/18/bin';
const dir=path.resolve('.checks','contact-pg-'+process.pid),data=path.join(dir,'data');
fs.mkdirSync(dir,{recursive:true});const password=crypto.randomBytes(32).toString('hex');
const passfile=path.join(dir,'password');fs.writeFileSync(passfile,password);
const env={...process.env,PGPASSWORD:password,PGHOST:'127.0.0.1',PGPORT:'55440',PGUSER:'postgres',PGDATABASE:'postgres'};
function run(command,args,input){const r=spawnSync(path.join(bin,command+'.exe'),args,{input,env,encoding:'utf8',windowsHide:true,timeout:60000,stdio:command==='pg_ctl'?'ignore':'pipe'});if(r.status!==0)throw Error(r.stderr||r.error?.message||command+' failed');return r.stdout||'';}
const sql=q=>run('psql',['-X','-w','-At','-v','ON_ERROR_STOP=1','-c',q]).trim();
let started=false;
try{
 run('initdb',['-D',data,'-U','postgres','-A','scram-sha-256','--pwfile='+passfile,'--encoding=UTF8','--no-locale']);
 run('pg_ctl',['-D',data,'-l',path.join(dir,'postgres.log'),'-o','-h 127.0.0.1 -p 55440 -F','-w','start']);started=true;
 sql('create role anon; create role authenticated; create role service_role; create schema private; grant usage on schema private to service_role;');
 run('psql',['-X','-w','-v','ON_ERROR_STOP=1'],fs.readFileSync('supabase/migrations/20261211173928_contact_token_single_use.sql','utf8'));
 const claim=(hash,when='now()')=>`select public.claim_contact_token('${hash}',${when});`;
 const one='a'.repeat(64);assert.equal(sql(claim(one)),'t');assert.equal(sql(claim(one)),'f');
 for(const value of ["null","now()-interval '6 minutes'","now()+interval '2 minutes'"])
  assert.equal(sql(claim('b'.repeat(64),value)),'f');
 assert.equal(sql(claim('invalid')),'f');
 for(const role of ['anon','authenticated']){
  assert.equal(sql(`select has_function_privilege('${role}','public.claim_contact_token(text,timestamptz)','execute');`),'f');
  assert.equal(sql(`select has_table_privilege('${role}','private.contact_token_claims','select');`),'f');
 }
 const race='c'.repeat(64);
 const results=await Promise.all(Array.from({length:8},()=>new Promise((resolve,reject)=>{
  const child=spawn(path.join(bin,'psql.exe'),['-X','-w','-At','-v','ON_ERROR_STOP=1','-c',`set role service_role; ${claim(race)}`],{env,windowsHide:true});
  let out='',err='';child.stdout.on('data',b=>out+=b);child.stderr.on('data',b=>err+=b);child.on('error',reject);child.on('close',code=>code===0?resolve(out.trim().split(/\s+/).at(-1)):reject(Error(err)));
 })));
 assert.equal(results.filter(r=>r==='t').length,1);assert.equal(results.filter(r=>r==='f').length,7);
 assert.equal(sql("select relrowsecurity from pg_class where oid='private.contact_token_claims'::regclass;"),'t');
 const report={at:new Date().toISOString(),scope:'Disposable local PostgreSQL, actual unique-key contention',sequentialReplay:'pass',concurrentClaims:8,winners:1,clientPrivileges:'denied',invalidAndExpired:'denied',rls:true};
 fs.writeFileSync('.checks/contact-claims-db.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{
 if(started)run('pg_ctl',['-D',data,'-m','fast','-w','stop']);
 const checks=fs.realpathSync('.checks');
 if(path.dirname(dir)!==checks||!/^contact-pg-\d+$/.test(path.basename(dir))||fs.lstatSync(dir).isSymbolicLink()||fs.realpathSync(dir)!==dir)throw Error('Refusing cleanup outside disposable database directory');
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});
}
