// Check Git's index, not just the working tree. Never print credential values.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:8*1024*1024});
const files=git('ls-files','-z').split('\0').filter(Boolean),findings=[];
const forbidden=/(?:^|\/)(?:node_modules|dist|graphify-out|\.git|\.checks|\.preview|\.vercel|\.vscode|\.codex|__pycache__|coverage|test-results|playwright-report)(?:\/|$)|(?:^|\/)\.env(?:\.|$)|\.(?:pem|key|p12|pfx|log|dmp|tmp|bak)$/i;
const patterns=[
 ['Supabase secret',/sb_secret_[A-Za-z0-9_-]{20,}/g],
 ['private key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
 ['database credentials',/postgres(?:ql)?:\/\/[^\s'"<>]+:[^\s'"<>@]+@/g],
 ['access credential',/(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16})/g],
 ['privileged JWT',/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g]
];
for(const file of files){
 if(file!=='.env.example'&&forbidden.test(file))findings.push({file,type:'Sensitive/generated path'});
 if(git('ls-files','-s','--',file).startsWith('120000')){findings.push({file,type:'Unexpected symlink'});continue;}
 const source=git('show',':'+file);
 for(const [type,pattern] of patterns)for(const match of source.matchAll(pattern)){
  if(type==='privileged JWT'){
   try{if(JSON.parse(Buffer.from(match[0].split('.')[1],'base64url')).role!=='service_role')continue;}catch{continue;}
  }
  findings.push({file,type});
 }
}
const result={files:files.length,findings};
fs.mkdirSync('.checks',{recursive:true});fs.writeFileSync('.checks/staging-audit.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
if(!files.length||findings.length)process.exitCode=1;
