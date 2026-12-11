import fs from 'node:fs';
import path from 'node:path';

export async function closeBrowser(browser, profile) {
 const checks=fs.realpathSync('.checks'),target=path.resolve(profile);
 if(path.dirname(target)!==checks||!/^(?:chrome-test-|perf-browser-|preview-browser-)/.test(path.basename(target))||fs.lstatSync(target).isSymbolicLink()||fs.realpathSync(target)!==target)throw Error('Refusing cleanup outside a disposable browser profile.');
 if(browser.exitCode===null&&browser.signalCode===null&&browser.pid){
  await new Promise(resolve=>{
   browser.once('exit',resolve);
   browser.kill();
  });
 }
 fs.rmSync(target,{recursive:true,force:true,maxRetries:10,retryDelay:100});
}
