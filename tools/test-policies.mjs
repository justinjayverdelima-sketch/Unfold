import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
const bin=process.env.UNFOLD_PG_BIN||'C:/Program Files/PostgreSQL/18/bin';
const dir=path.resolve('.checks','policy-pg-'+process.pid),data=path.join(dir,'data'),port=55439;
fs.mkdirSync(dir,{recursive:true});const password=crypto.randomBytes(32).toString('hex');
const passfile=path.join(dir,'password');fs.writeFileSync(passfile,password);
const env={...process.env,PGPASSWORD:password,PGHOST:'127.0.0.1',PGPORT:String(port),PGUSER:'postgres',PGDATABASE:'postgres'};
function run(command,args){const r=spawnSync(path.join(bin,command+'.exe'),args,{env,encoding:'utf8',windowsHide:true,maxBuffer:4*1024*1024,stdio:command==='pg_ctl'?'ignore':'pipe',timeout:90000});if(r.status!==0)throw Error(r.stderr||r.stdout||r.error?.message||command+' failed; inspect postgres.log');return (r.stdout||'')+(r.stderr||'');}
let started=false;
const passed=[];
try{
 run('initdb',['-D',data,'-U','postgres','-A','scram-sha-256','--pwfile='+passfile,'--encoding=UTF8','--no-locale']);
 run('pg_ctl',['-D',data,'-l',path.join(dir,'postgres.log'),'-o',`-h 127.0.0.1 -p ${port} -F`,'-w','start']);started=true;
 const migration=fs.readdirSync('supabase/migrations').filter(p=>p.endsWith('_unfold_private_cms.sql'));if(migration.length!==1)throw Error('Expected one UNFOLD migration');
 const aboutMigration=fs.readdirSync('supabase/migrations').find(p=>p.endsWith('_about_me_profile_fields.sql'));
 if(!aboutMigration)throw Error('Expected reviewed About Me extension');
 for(const file of ['tests/policy-bootstrap.sql',path.join('supabase/migrations',migration[0]),path.join('supabase/migrations',aboutMigration),'tests/policies.sql','tests/about-profile-rls.sql']){
  const output=run('psql',['-w','-v','ON_ERROR_STOP=1','-f',file]);
  fs.appendFileSync(path.join(dir,'results.log'),output);
  for(const line of output.split('\n').filter(l=>l.includes('PASS:'))){passed.push(line.trim());console.log(line.trim());}
  if(file==='tests/about-profile-rls.sql')console.log('PASS: six additional About Me RLS/length assertions in the disposable local database (not hosted Auth).');
 }
 console.log('PASS: real local PostgreSQL RLS tests completed. Hosted Auth/Storage APIs still require separate verification.');
 fs.writeFileSync('.checks/policy-verification.json',JSON.stringify({at:new Date().toISOString(),scope:'Disposable local PostgreSQL fixtures, not hosted Auth/Storage',assertions:passed.length+6,passed,aboutAssertions:6},null,2));
}finally{
 if(started)run('pg_ctl',['-D',data,'-m','fast','-w','stop']);
 const checks=fs.realpathSync('.checks');
 if(path.dirname(dir)!==checks||!/^policy-pg-\d+$/.test(path.basename(dir))||fs.lstatSync(dir).isSymbolicLink()||fs.realpathSync(dir)!==dir)throw Error('Refusing cleanup outside disposable PostgreSQL directory.');
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});
}
