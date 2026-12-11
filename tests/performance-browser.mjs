// Local, isolated browser measurements. Backend config is blank, never live Auth.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {closeBrowser} from './browser-cleanup.mjs';
import {responseHeaders} from '../tools/security-headers.mjs';
import {allowedFiles} from '../tools/public-files.mjs';
const out=path.resolve('.checks');fs.mkdirSync(out,{recursive:true});
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if(!chrome)throw Error('No browser available.');
const profile=path.join(out,'perf-browser-'+process.pid+'-'+Date.now());
const browser=spawn(chrome,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--disable-background-networking','about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let port,ws,sequence=0;const pending=new Map(),errors=[],checks=[];
browser.stderr.on('data',d=>{const match=String(d).match(/ws:\/\/127\.0\.0\.1:(\d+)/);if(match)port=+match[1];});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence,timer=setTimeout(()=>{pending.delete(id);reject(Error('Browser command timed out: '+method));},30000);pending.set(id,{resolve:value=>{clearTimeout(timer);resolve(value);},reject:error=>{clearTimeout(timer);reject(error);}});ws.send(JSON.stringify({id,method,params}));});
const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;};
async function waitFor(expression){const until=Date.now()+12000;while(!await evaluate(expression)){if(Date.now()>until)throw Error('Timeout: '+expression);await pause(100);}}
function check(ok,label){if(!ok)throw Error(label);checks.push(label);console.log('PASS '+label);}
let server;
try{
 for(let i=0;!port&&i<150;i++)await pause(100);if(!port)throw Error('Browser startup failed');
 const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();ws=new WebSocket(tabs[0].webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
 ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(JSON.stringify(m.error))):p?.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Network.setCacheDisabled',{cacheDisabled:true});
 const measurements=[];
 for(const directory of ['chapters-globe','dist']){
  const root=path.resolve(directory),allowed=allowedFiles(root);
  server=http.createServer((req,res)=>{
   const pathname=new URL(req.url,'http://localhost').pathname;
   if(pathname==='/config.js'){res.setHeader('Content-Type','text/javascript');res.end("export const config={projectName:'UNFOLD',projectRef:'',supabaseUrl:'',publishableKey:'',turnstileSiteKey:''};");return;}
   let name=decodeURIComponent(pathname).slice(1)||'index.html';if(name.endsWith('/'))name+='index.html';
   if(!allowed.has(name)){res.writeHead(404);res.end();return;}
   const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(name)]||'application/octet-stream';
   res.writeHead(200,{...responseHeaders(name), 'Content-Type':type});res.end(fs.readFileSync(path.join(root,name)));
  });await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}`;
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await send('Page.navigate',{url:base+'/#home'});await send('Page.bringToFront');await waitFor("document.querySelectorAll('.orbit-card').length===8 && document.readyState==='complete'");await pause(2800);
  check(await evaluate("document.fonts.check('400 40px \"Bodoni Moda\"')"),directory+' heading font ready');
  const metrics=await evaluate(`new Promise(resolve=>{const intervals=[],start=performance.now();let previous=start;function frame(now){intervals.push(now-previous);previous=now;if(now-start<2000)return requestAnimationFrame(frame);const entries=performance.getEntriesByType('resource'),nav=performance.getEntriesByType('navigation')[0];intervals.shift();intervals.sort((a,b)=>a-b);resolve({loadMs:nav.loadEventEnd,requests:entries.length+1,resourceBytes:entries.reduce((n,e)=>n+e.encodedBodySize,0),transferredBytes:entries.reduce((n,e)=>n+e.transferSize,0),rafMedianMs:intervals[Math.floor(intervals.length*.5)],rafP95Ms:intervals[Math.floor(intervals.length*.95)],frames:intervals.length});}requestAnimationFrame(frame);})`);
  measurements.push({directory,...metrics});
  if(directory==='dist'){
   // Exercise the real pointer listeners after the recent motion cleanup.
   const drag=await evaluate(`(()=>{lastInteraction=performance.now();vx=vy=0;const r=stage.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,yaw};})()`);
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:drag.x,y:drag.y});
   await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',buttons:1,clickCount:1,x:drag.x,y:drag.y});
   for(const dx of [20,50,80])await send('Input.dispatchMouseEvent',{type:'mouseMoved',buttons:1,x:drag.x+dx,y:drag.y});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:drag.x+80,y:drag.y});
   const pointerResult=await evaluate(`({yaw,down,dragging:stage.classList.contains('dragging'),route})`);
   console.log('POINTER_DRAG_STATE',JSON.stringify({startYaw:drag.yaw,...pointerResult}));
   check(Math.abs(pointerResult.yaw-drag.yaw)>.2&&!pointerResult.down&&!pointerResult.dragging&&pointerResult.route==='home','production pointer drag rotates globe and releases without navigation');
   const hover=await evaluate(`(()=>{vx=vy=0;lastInteraction=performance.now();const e=orbitCards[depthOrder[depthOrder.length-1]],r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,index:[...orbitCards].indexOf(e)};})()`);
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:hover.x,y:hover.y});await pause(700);
   check(await evaluate(`orbitCards[${hover.index}].matches(':hover')&&getComputedStyle(orbitCards[${hover.index}].querySelector('.folder-art')).transform!=='none'`),'production folder hover animation responds to native pointer');
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
   await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
   await evaluate("location.hash='home';vx=vy=0;lastInteraction=performance.now();hoveredCard=false");
   await pause(400);
   const cardPoint=await evaluate("(()=>{const r=document.querySelector('.orbit-card').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...cardPoint});
   await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...cardPoint});
   await evaluate("window.__globeFrames=[];window.__globeFrameStart=performance.now();(function sample(t){window.__globeFrames.push(t);if(t-window.__globeFrameStart<1800)requestAnimationFrame(sample)})(performance.now())");
   for(let i=1;i<=30;i++){
    const point={x:cardPoint.x+i*5,y:cardPoint.y+(i%2?1:-1)*i*1.5};
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,...point});
    if(i===9||i===20)await pause(15);
   }
   const duringDrag=await evaluate("({down,dragged,yaw,vx,stageDragging:stage.classList.contains('dragging')})");
   check(duringDrag.down&&duringDrag.dragged&&duringDrag.stageDragging&&duringDrag.yaw!==0.32,'globe follows captured drag with rapid reversals');
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:cardPoint.x+150,y:cardPoint.y+45});
   const yawAtRelease=await evaluate("yaw");
   await pause(350);
   check(await evaluate("location.hash==='#home'"),'drag release suppresses accidental folder navigation');
   check(Math.abs(await evaluate("yaw")-yawAtRelease)>.001,'globe retains momentum after pointer release');
   const hoverPoint=await evaluate("(()=>{const r=document.querySelector('.orbit-card').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...hoverPoint});
   await pause(80);
   check(await evaluate('hoveredCard'),'folder hover state is tracked');
   await evaluate("vx=vy=0;lastInteraction=performance.now()-2000;globeDirty=true");
   const yawAtHover=await evaluate("yaw");await pause(180);
   check(Math.abs(await evaluate("yaw")-yawAtHover)<.0001,'folder hover pauses automatic globe rotation');
   const outside=await evaluate("(()=>{const r=stage.getBoundingClientRect();return {x:r.right+25,y:r.bottom+25};})()");
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...outside});
   await pause(50);
   await evaluate("if(document.activeElement)document.activeElement.blur();lastInteraction=performance.now()-2000;globeDirty=true");
   const yawBeforeResume=await evaluate("yaw");await pause(220);
   check(Math.abs(await evaluate("yaw")-yawBeforeResume)>.005,'automatic globe rotation resumes after interaction');
   const stagePoint=await evaluate("(()=>{const r=stage.getBoundingClientRect();return {x:r.left+r.width*.25,y:r.top+r.height*.25};})()");
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...stagePoint,id:1},{x:stagePoint.x+8,y:stagePoint.y,id:2}]});
   await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:stagePoint.x+42,y:stagePoint.y+25,id:1},{x:stagePoint.x+8,y:stagePoint.y+2,id:2}]});
   check(await evaluate('down&&dragged'),'touch dragging and concurrent pointer input remain responsive');
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await send('Emulation.setTouchEmulationEnabled',{enabled:false});
   await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
   await pause(80);
   const beforeReduced=await evaluate("yaw");
   await evaluate("vx=.02;vy=.01;lastInteraction=performance.now()-2000;globeDirty=true");
   await pause(150);
   const reducedState=await evaluate(`({beforeReduced:${beforeReduced},yaw,vx,vy,down,route,preference:reduced.matches})`);
   console.log('REDUCED_MOTION_STATE',JSON.stringify(reducedState));
   check(Math.abs(reducedState.yaw-reducedState.beforeReduced)<.0001&&reducedState.vx===0&&reducedState.vy===0&&reducedState.preference,'reduced-motion disables globe momentum and auto-rotation');
   await send('Emulation.setEmulatedMedia',{features:[]});
   const frameProfile=await evaluate("(()=>{const a=window.__globeFrames.slice(1).map((t,i)=>t-window.__globeFrames[i]).sort((x,y)=>x-y);return {frames:a.length,medianMs:a[Math.floor(a.length*.5)],p95Ms:a[Math.floor(a.length*.95)],maxMs:a[a.length-1]};})()");
   console.log('INTERACTIVE_GLOBE_PROFILE',JSON.stringify(frameProfile));
   check(frameProfile.frames>30,'interactive globe frame timing profile captured');
   for(const width of [1440,768,390,320]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width<500});
    await send('Emulation.setPageScaleFactor',{pageScaleFactor:1});await send('Page.navigate',{url:base+'/#home'});
    await waitFor("document.querySelectorAll('.orbit-card').length===8 && document.readyState==='complete'");await pause(2800);
    const viewport=await evaluate(`({innerWidth,scale:visualViewport.scale,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.getBoundingClientRect().width,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>${width}+1).slice(0,8).map(e=>({tag:e.tagName,id:e.id,className:String(e.className),right:e.getBoundingClientRect().right}))})`);
    console.log('VIEWPORT',width,JSON.stringify(viewport));
    check(Math.abs(viewport.innerWidth-width)<=1&&Math.abs(viewport.scale-1)<.01,`production viewport uses actual ${width}px CSS width without page zoom`);
    check(await evaluate("document.documentElement.scrollWidth<=innerWidth"),`production home fits ${width}px`);
    const geometry=await evaluate(`(()=>{hoveredCard=true;vx=vy=0;let overlaps=0,clipped=0,maxStep=0,previous;for(let frame=0;frame<360;frame++){yaw+=Math.PI*2/360;orbitFrame(16.67,performance.now());const rects=[...document.querySelectorAll('.orbit-card')].map(e=>e.getBoundingClientRect());for(let i=0;i<rects.length;i++){const a=rects[i];if(a.left<0||a.right>innerWidth||a.top<0||a.bottom>innerHeight)clipped++;if(previous)maxStep=Math.max(maxStep,Math.hypot(a.x-previous[i].x,a.y-previous[i].y));for(let j=i+1;j<rects.length;j++){const b=rects[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)overlaps++;}}previous=rects;}return {overlaps,clipped,maxStep};})()`);
    console.log('GEOMETRY',width,JSON.stringify(geometry));
    check(geometry.overlaps===0&&geometry.clipped===0,`production folders stay separated and unclipped across a full 360-sample rotation at ${width}px`);
    check(geometry.maxStep<30,`production folder motion has no large jumps at ${width}px (${geometry.maxStep.toFixed(1)}px maximum sampled step)`);
    const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`production-home-${width}.png`),Buffer.from(shot.data,'base64'));
   }
   await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
   for(let i=0;i<8;i++){
    const point=await evaluate(`(()=>{const r=document.querySelectorAll('.orbit-card')[${i}].getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});await pause(350);
    check(await evaluate(`location.hash==='#'+chapters[${i}].id`),`production globe destination ${i+1}`);
    await evaluate("location.hash='home'");await pause(350);
   }
   await evaluate("document.getElementById('menuToggle').click()");
   check(await evaluate("[...document.querySelectorAll('.dock-menu a span')].every(e=>parseFloat(getComputedStyle(e).fontSize)>=11)"),'production menu numerals readable');
   const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,'production-menu.png'),Buffer.from(shot.data,'base64'));
   for(const route of ['/admin/login/','/admin/']){
    await send('Page.navigate',{url:base+route});await waitFor("document.readyState==='complete'");await pause(700);
    check(await evaluate("!!document.querySelector('form')"),'production direct '+route+' loads protected login');
   }
  }
  server.closeAllConnections();await new Promise(r=>server.close(r));server=undefined;
 }
 check(errors.length===0,'no runtime exceptions under production CSP');
 const artifact={at:new Date().toISOString(),measurements,checks,errors,limitations:'Local headless Chromium, cold cache, blank backend configuration, sequential samples; not field performance or physical mobile FPS.'};
 fs.writeFileSync(path.join(out,'production-browser.json'),JSON.stringify(artifact,null,2));console.log(JSON.stringify(artifact));
}finally{server?.close();ws?.close();await closeBrowser(browser,profile);}
