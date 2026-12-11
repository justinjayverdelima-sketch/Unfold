import fs from 'node:fs';
import path from 'node:path';
import {transform} from 'esbuild';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {sourceRoot,allowedFiles} from './public-files.mjs';
import {vercelConfig} from './security-headers.mjs';
import {netlifyConfig,requireHostingApproval} from './netlify-config.mjs';
import {config as publicConfig} from '../chapters-globe/config.js';
requireHostingApproval();
if(fs.readFileSync('netlify.toml','utf8').replaceAll('\r\n','\n')!==netlifyConfig)throw Error('Netlify configuration differs from reviewed security policy.');
const workspace=fs.realpathSync('.'),output=path.resolve('dist');
const marker=path.resolve('.checks/unfold-output-owner.json');
if(path.dirname(output)!==workspace||path.basename(output)!=='dist')throw Error('Unsafe build destination.');
if(fs.existsSync(output)){
 const owned=fs.existsSync(marker)&&JSON.parse(fs.readFileSync(marker,'utf8')).root===output;
 if(fs.lstatSync(output).isSymbolicLink()||(!owned&&!fs.existsSync(path.join(output,'.unfold-build'))))throw Error('Refusing to replace an unrecognized output directory.');
 fs.rmSync(output,{recursive:true});
}
const files=allowedFiles();
const config=fs.readFileSync(path.join(sourceRoot,'config.js'),'utf8');
if(publicConfig.projectRef!=='wyymhlrjmugyvgbxqbkd'||publicConfig.supabaseUrl!=='https://wyymhlrjmugyvgbxqbkd.supabase.co'||publicConfig.projectName!=='UNFOLD'||!publicConfig.publishableKey?.startsWith('sb_publishable_')||/sb_secret_|SUPABASE_SERVICE_ROLE_KEY/.test(config))throw Error('Invalid production project configuration.');
const recorded=JSON.parse(fs.readFileSync('vercel.json','utf8'));
if(JSON.stringify(recorded)!==JSON.stringify(vercelConfig))throw Error('Vercel configuration differs from reviewed security headers.');
fs.mkdirSync(output,{recursive:true});
fs.mkdirSync('.checks',{recursive:true});fs.writeFileSync(marker,JSON.stringify({root:output}));
const inventory=[];
for(const file of files){
 const input=fs.readFileSync(path.join(sourceRoot,file));let result=input;
 // The pinned SDK is already bundled locally; do not resolve outside the
 // workspace or replace it through a network/CDN during a production build.
 if(file!=='assets/vendor/supabase.js'&&/\.(?:js|css)$/.test(file))result=Buffer.from((await transform(input.toString('utf8'),{loader:file.endsWith('.css')?'css':'js',minify:true,legalComments:'none',target:'es2022'})).code);
 const target=path.join(output,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,result);
 inventory.push({file,sourceBytes:input.length,outputBytes:result.length,gzipBytes:gzipSync(result).length,sourceHash:createHash('sha256').update(input).digest('hex'),outputHash:createHash('sha256').update(result).digest('hex')});
}
fs.mkdirSync('.checks',{recursive:true});
fs.writeFileSync('.checks/production-build.json',JSON.stringify({at:new Date().toISOString(),files:inventory,sourceBytes:inventory.reduce((n,f)=>n+f.sourceBytes,0),outputBytes:inventory.reduce((n,f)=>n+f.outputBytes,0),gzipBytes:inventory.reduce((n,f)=>n+f.gzipBytes,0)},null,2));
console.log(`UNFOLD built ${inventory.length} public files in dist/ (${inventory.reduce((n,f)=>n+f.outputBytes,0)} bytes). No deployment performed.`);
