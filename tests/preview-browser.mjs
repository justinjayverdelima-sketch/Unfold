import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {closeBrowser} from './browser-cleanup.mjs';
const out=path.resolve('.checks'),url='http://127.0.0.1:5500';
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(out,'preview-browser-'));
const browser=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if(!browser)throw Error('Chrome or Edge is required');
const child=spawn(browser,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--disable-background-networking','about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let port,ws,id=0;const pending=new Map(),errors=[],requests=[],checks=[];
child.stderr.on('data',data=>{const match=String(data).match(/ws:\/\/127\.0\.0\.1:(\d+)/);if(match)port=Number(match[1]);});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const check=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);console.log('PASS',name);};
try{
 for(let i=0;i<200&&!port;i++)await pause(100);if(!port)throw Error('Browser startup failed');
 const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();ws=new WebSocket(tabs[0].webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(JSON.stringify(m.error))):p?.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Network.responseReceived'&&m.params.response.status>=400)errors.push(m.params.response.url+' '+m.params.response.status);else if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);};
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 const until=async expression=>{for(let i=0;i<100;i++){if(await ev(expression))return;await pause(100);}throw Error('Timed out: '+expression);};
 const key=async key=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:{Escape:27,ArrowRight:39}[key]||0});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code:key});};
 const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
 await send('Runtime.enable');await send('Network.enable');await send('Page.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url});await until(`typeof orbitCards!=='undefined'&&document.querySelector('#intro').classList.contains('done')`);await pause(800);
 check(await ev(`document.title==='UNFOLD'&&document.querySelector('.hero-title').textContent==='EVERY STORY UNFOLDS.'&&orbitCards.length===8`),'Homepage, heading and eight globe folders load');
 check(await ev(`!document.querySelector('#privateAccessTrigger,#privateAccess,#bot,form')&&document.querySelector('.edition').textContent==='A PERSONAL ARCHIVE'`),'Admin trigger, robot, and all submission forms are absent');
 const yaw=await ev('yaw');await ev(`document.querySelector('#orbitStage').focus()`);await key('ArrowRight');await pause(120);
 check(await ev('yaw')!==yaw,'Globe keyboard rotation remains functional');
 for(let i=0;i<8;i++){
  await ev(`document.querySelectorAll('.orbit-card')[${i}].click()`);await pause(200);
  check(await ev(i<5?`document.querySelector('#detail').open&&document.querySelector('#detailTitle').textContent===chapters[${i}].title`:`location.hash==='#'+chapters[${i}].id&&!document.querySelector('#'+chapters[${i}].id).hidden`),'Public folder '+['1st Year','2nd Year','3rd Year','4th Year','OJT','Memories','Contact','About Me'][i]+' opens');
  if(i<5){await key('Escape');await pause(100);}else{await ev(`document.querySelector('.dock a[data-route="home"]').click()`);await pause(100);}
 }
 await ev(`document.querySelector('.dock a[data-route="index"]').click()`);await pause(900);
 check(await ev(`!document.querySelector('#index').hidden&&document.querySelectorAll('.index-card').length===8`),'Explore index retains all eight cards');
 await ev(`document.querySelectorAll('.index-card')[0].click()`);await pause(100);await ev(`document.querySelector('#detailNext').click()`);await pause(100);
 check(await ev(`document.querySelector('#detailTitle').textContent==='2nd Year'`),'Chapter next interaction works');await key('Escape');
 await ev(`document.querySelector('.dock a[data-route="memories"]').click()`);await until(`memoryCards.length>0`);await pause(300);
 check(await ev(`memories.length===6&&memoryCards.filter(c=>!c.el.inert).some(c=>c.photo.querySelector('img').naturalWidth>0)`),'Six local placeholder memories load without Supabase');
 const scroll=await ev('memoryTarget');await ev(`document.querySelector('#memoriesNext').click()`);await pause(180);check(await ev('memoryTarget')>scroll,'Gallery arrows scroll the track');
 await ev(`memoryCards.find(c=>!c.el.inert).photo.click()`);await until(`document.querySelector('#memoryOriginal').naturalWidth>0`);
 check(await ev(`document.querySelector('#memoryLightbox').open&&document.querySelector('#memoryTitle').textContent.startsWith('Memory ')`),'Memory image and caption open in the lightbox');await key('Escape');await pause(240);
 check(await ev(`!document.querySelector('#memoryLightbox').open`),'Lightbox closes with Escape');
 for(const width of [1440,390,320]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
  await ev(`document.querySelector('.dock a[data-route="home"]').click()`);await pause(600);
  check(await ev(`document.documentElement.scrollWidth<=innerWidth&&document.querySelectorAll('.orbit-card').length===8`),'Homepage fits '+width+'px');await shot('preview-home-'+width);
  await ev(`document.querySelector('#menuToggle').click()`);check(await ev(`!document.querySelector('#dockMenu').hidden`),'Navigation menu opens at '+width+'px');
  await ev(`document.querySelector('#dockMenu a[href="#memories"]').click()`);await pause(500);
  check(await ev(`!document.querySelector('#memories').hidden&&document.documentElement.scrollWidth<=innerWidth`),'Memories fits '+width+'px');await shot('preview-memories-'+width);
 }
 check(!requests.some(u=>/supabase|turnstile|challenges\.cloudflare|\/admin|config\.js|content\.js|private-access/.test(u)),'No backend, CAPTCHA, admin, or credential configuration requests');
 check(errors.length===0,'No browser exceptions, missing images, font failures, or failed public requests');
 fs.writeFileSync(path.join(out,'preview-verification.json'),JSON.stringify({url,passed:checks,errors,requestCount:requests.length,publicFiles:JSON.parse(fs.readFileSync('.checks/preview-build.json')).files},null,2));
 console.log('PUBLIC PREVIEW CHECKS PASSED',checks.length);send('Browser.close').catch(()=>{});await pause(100);
}finally{try{ws?.close();}catch{}await closeBrowser(child,profile);}
