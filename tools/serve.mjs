import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {allowedFiles} from './public-files.mjs';
import {responseHeaders} from './security-headers.mjs';
const production=process.argv.includes('--production');
const root=path.resolve(production?'dist':'chapters-globe'),allowed=allowedFiles(root);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
  for(const [key,value]of Object.entries(responseHeaders('',{production})))res.setHeader(key,value);
  try {
    const url=new URL(req.url,'http://localhost');
    const pathname=decodeURIComponent(url.pathname);
    if(pathname.split('/').some(p=>p.startsWith('.'))||!['GET','HEAD'].includes(req.method))throw Error();
    let target=path.resolve(root,'.'+pathname);
    if(target!==root&&!target.startsWith(root+path.sep))throw Error();
    if(fs.statSync(target).isDirectory()) {
      if(!pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return;}
      target=path.join(target,'index.html');
    }
    const relative=path.relative(root,target).replaceAll('\\','/');
    if(!allowed.has(relative)||fs.lstatSync(target).isSymbolicLink()||fs.realpathSync(target)!==target)throw Error();
    for(const [key,value]of Object.entries(responseHeaders(relative,{production})))res.setHeader(key,value);
    res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');
    res.end(req.method==='HEAD'?undefined:fs.readFileSync(target));
  }catch{res.writeHead(404);res.end('Not found');}
}).listen(Number(process.env.PORT||(production?5502:5500)),'127.0.0.1',()=>console.log(`UNFOLD: http://127.0.0.1:${server.address().port} (allowlisted ${production?'dist':'chapters-globe'}/ files only)`));
