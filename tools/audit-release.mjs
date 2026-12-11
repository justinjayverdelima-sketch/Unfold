// Sanitized local inventory: never emits matching credential values.
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
const root=process.cwd();
const skip=new Set(['node_modules','.git','.preview']);
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 if(e.isSymbolicLink()||skip.has(e.name))return [];
 const f=path.join(dir,e.name);return e.isDirectory()?walk(f):[f];
});
const files=walk(root), relative=f=>path.relative(root,f).replaceAll('\\','/');
const patterns=[
 ['Supabase secret',/sb_secret_[A-Za-z0-9_-]{20,}/g],
 ['private key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
 ['database URI',/postgres(?:ql)?:\/\/[^\s'"<>]+:[^\s'"<>@]+@/g],
 ['access token',/(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[0-9A-Z]{16})/g],
 ['privileged JWT',/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g]
];
const findings=[];let scanned=0;
for(const file of files){
 if(!/\.(?:m?js|cjs|ts|jsonc?|toml|html|css|md|txt|sql|log|ya?ml|map)$|(?:^|[/\\])\.env(?:\.[^/\\]+)?$/.test(file)||fs.statSync(file).size>3_000_000)continue;
 const source=fs.readFileSync(file,'utf8');scanned++;
 for(const [type,pattern]of patterns){
  for(const match of source.matchAll(pattern)){
   if(type==='privileged JWT'){
    try{const claims=JSON.parse(Buffer.from(match[0].split('.')[1],'base64url'));if(claims.role!=='service_role')continue;}catch{continue;}
   }
   findings.push({file:relative(file),type,line:source.slice(0,match.index).split('\n').length});
  }
 }
}
const website=files.filter(f=>relative(f).startsWith('chapters-globe/')).map(f=>({file:relative(f),bytes:fs.statSync(f).size,gzipBytes:gzipSync(fs.readFileSync(f)).length}));
const report={at:new Date().toISOString(),gitAvailable:fs.existsSync('.git'),scannedTextFiles:scanned,findings,websiteFiles:website.length,websiteBytes:website.reduce((n,f)=>n+f.bytes,0),websiteGzipBytes:website.reduce((n,f)=>n+f.gzipBytes,0),inventory:website,workspaceTopLevel:fs.readdirSync(root).filter(f=>f!=='node_modules')};
fs.mkdirSync('.checks',{recursive:true});
const output=process.argv.includes('--baseline')?'.checks/release-baseline.json':'.checks/release-audit.json';
fs.writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify({output,scannedTextFiles:scanned,findings,websiteFiles:report.websiteFiles,websiteBytes:report.websiteBytes,websiteGzipBytes:report.websiteGzipBytes,gitAvailable:report.gitAvailable}));
if(findings.length)process.exitCode=1;
