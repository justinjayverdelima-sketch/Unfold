import fs from 'node:fs';
import path from 'node:path';
export const sourceRoot=path.resolve('chapters-globe');
export const publicFiles=[
 'index.html','style.css','about.css','content.css','private-access.css',
 'data.js','script.js','content.js','private-access.js','config.js',
 'lib/client.js','lib/admin-login.js','lib/images.js',
 'admin/index.html','admin/login/index.html','admin/login.js','admin/dashboard.js','admin/admin.css'
];
export function assetFiles(root=sourceRoot){
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
  if(e.isSymbolicLink())throw Error('Symlinks are not permitted in public assets.');
  const file=path.join(dir,e.name);
  if(e.name.startsWith('.'))throw Error('Hidden files are not permitted in public assets.');
  return e.isDirectory()?walk(file):[file];
 });
 return walk(path.join(root,'assets')).map(f=>path.relative(root,f).replaceAll('\\','/')).filter(f=>{
  if(!/\.(?:svg|png|jpe?g|webp|avif|gif|ico|woff2|mp4|webm)$/.test(f)&&f!=='assets/vendor/supabase.js'&&f!=='assets/fonts/OFL-Bodoni-Moda.txt')throw Error('Unapproved public asset: '+f);
  return true;
 });
}
export function allowedFiles(root=sourceRoot){return new Set([...publicFiles,...assetFiles(root)]);}
