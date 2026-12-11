import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';

const workspace=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(workspace,'chapters-globe');
const base=path.join(workspace,'.preview');
fs.mkdirSync(base,{recursive:true});
const root=fs.mkdtempSync(path.join(base,'unfold-'));
const files=new Set(['index.html','style.css','about.css','data.js','script.js']);
function readPublic(file){
 const target=path.resolve(source,file);
 if(!target.startsWith(source+path.sep)||fs.lstatSync(target).isSymbolicLink())throw Error('Invalid public source');
 return fs.readFileSync(target);
}
let html=readPublic('index.html').toString('utf8');
html=html.replace('<link rel="stylesheet" href="content.css">','')
 .replace('<link rel="stylesheet" href="private-access.css">','')
 .replace(/<(?:span|button)[^>]*id="privateAccessTrigger"[^>]*>A<\/(?:span|button)>/,'A')
 .replace(/<dialog id="privateAccess"[\s\S]*?<\/dialog>/,'')
 .replace('<script type="module" src="private-access.js"></script>','')
 .replace('<script type="module" src="content.js"></script>','<script src="script.js"></script>');
if(/privateAccess|private-access|content\.js|\/admin|supabase/i.test(html))throw Error('Preview still contains a private entry point');
fs.writeFileSync(path.join(root,'index.html'),html);
for(const file of [...files].filter(f=>f!=='index.html'))fs.writeFileSync(path.join(root,file),readPublic(file));
// Follow only local public asset references. No directory-wide copy can pull in
// credentials, generated graphs, admin modules, or the unused Supabase bundle.
for(const file of files){
 const content=fs.readFileSync(path.join(root,file),'utf8');
 for(const match of content.matchAll(/assets\/[a-zA-Z0-9_./-]+\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|mp4|webm)/g)){
  const asset=match[0];
  if(asset.includes('..')||asset.startsWith('assets/vendor/'))throw Error('Invalid preview asset');
  if(!fs.existsSync(path.join(source,asset))){if(asset==='assets/your-file.mp4')continue;throw Error('Missing asset: '+asset);}
  if(files.has(asset))continue;
  fs.mkdirSync(path.dirname(path.join(root,asset)),{recursive:true});
  fs.writeFileSync(path.join(root,asset),readPublic(asset));files.add(asset);
 }
}
// Retain the license required by the locally hosted heading font.
const license='assets/fonts/OFL-Bodoni-Moda.txt';
fs.copyFileSync(path.join(source,license),path.join(root,license));files.add(license);
const report={root,files:[...files].sort(),createdAt:new Date().toISOString(),port:5500,host:'127.0.0.1'};
fs.mkdirSync(path.join(workspace,'.checks'),{recursive:true});
fs.writeFileSync(path.join(workspace,'.checks/preview-build.json'),JSON.stringify(report,null,2));
console.log(`Isolated preview: ${root} (${files.size} public files)`);
if(!process.argv.includes('--build-only')){
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.gif':'image/gif','.ico':'image/x-icon','.mp4':'video/mp4','.webm':'video/webm'};
 const server=http.createServer((req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  try{
   if(!['GET','HEAD'].includes(req.method))throw Error();
   const url=new URL(req.url,'http://localhost');
   const name=decodeURIComponent(url.pathname).replace(/^\//,'')||'index.html';
   if(!files.has(name)||name.includes('\\')||name.split('/').some(p=>p.startsWith('.')))throw Error();
   const target=path.resolve(root,name);
   if(!target.startsWith(root+path.sep)||fs.lstatSync(target).isSymbolicLink())throw Error();
   const bytes=fs.readFileSync(target);res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');
   res.setHeader('Content-Length',bytes.length);res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404);res.end('Not found');}
 });
 server.on('error',error=>{console.error(`Preview could not listen on localhost:5500 (${error.code}).`);process.exitCode=1;});
 server.listen(5500,'127.0.0.1',()=>console.log('UNFOLD public-only preview ready: http://127.0.0.1:5500 — forward port 5500 in VS Code.'));
}
