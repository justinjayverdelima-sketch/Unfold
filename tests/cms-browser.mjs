import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {closeBrowser} from './browser-cleanup.mjs';
const root=path.resolve(process.env.UNFOLD_TEST_ROOT||'chapters-globe'), out=path.resolve('.checks');
let configuredFixture=false;
let holdAuth=false;const authWaiters=[];
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 if(u.pathname==='/config.js'){res.setHeader('Content-Type','text/javascript');res.end(configuredFixture?`export const config={projectName:'UNFOLD',projectRef:'unfoldtestfixture',supabaseUrl:'https://unfoldtestfixture.supabase.co',publishableKey:'sb_publishable_test_fixture',turnstileSiteKey:''};`:`export const config={projectName:'UNFOLD',projectRef:'',supabaseUrl:'',publishableKey:'',turnstileSiteKey:''};`);return;}
 let file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
 try{if(fs.statSync(file).isDirectory()){if(!u.pathname.endsWith('/')){res.writeHead(301,{Location:u.pathname+'/'});res.end();return;}file=path.join(file,'index.html');}res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}`;
const profile=path.join(out,'chrome-test-'+process.pid+'-'+Date.now());fs.mkdirSync(profile,{recursive:true});
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const child=spawn(chrome,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--disable-background-networking','--disable-default-apps','about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserPort;child.stderr.on("data",d=>{fs.appendFileSync(path.join(profile,"browser.log"),d);const m=String(d).match(/ws:\/\/127\.0\.0\.1:(\d+)/);if(m)browserPort=Number(m[1]);});
import crypto from "node:crypto";
import {validWebp} from "../supabase/functions/_shared/webp.ts";
// Browser/network fixtures need settling time on resource-constrained desktops.
const pause=ms=>new Promise(r=>setTimeout(r,ms>=150&&ms<=700?1000:ms));
let mockRequest;let ws, seq=0;const pending=new Map(),errors=[],failedRequests=[],results=[];
function check(ok,message){if(!ok)throw Error(message);results.push(message);console.log('PASS',message);}
browserRun: try{
  let port;for(let i=0;i<200;i++){port=browserPort;if(port)break;await pause(100);}
  if(!port)throw Error('Browser did not start');
  const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws=new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  ws.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p?.reject(Error(JSON.stringify(m.error))):p?.resolve(m.result);}else if(m.method==='Fetch.requestPaused'){mockRequest(m.params).catch(e=>{console.error(e);});}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text+': '+m.params.exceptionDetails.exception?.description);else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push(m.params.entry.text);else if(m.method==='Network.responseReceived'&&m.params.response.status>=400)failedRequests.push(m.params.response.url);};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
  const waitFor=async expression=>{const until=Date.now()+8000;while(!await ev(expression)){if(Date.now()>until)throw Error('Timed out: '+expression);await pause(80);}};
  const browserCheck=async(expression,label)=>{try{await waitFor(expression);}catch(error){throw Error(label+': '+error.message);}check(true,label);};
  await send('Runtime.enable');await send('Log.enable');await send('Network.enable');await send('Page.enable');
  const resize=async(w,h,touch=false)=>{await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:touch});await send('Emulation.setTouchEmulationEnabled',{enabled:touch});await pause(200);};
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));};
  const click=async selector=>{const r=await ev(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...r});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...r});};
  const key=async value=>{const windowsVirtualKeyCode=({Escape:27,ArrowLeft:37,ArrowRight:39,Enter:13,Tab:9})[value]||0;await send('Input.dispatchKeyEvent',{type:'keyDown',key:value,code:value,windowsVirtualKeyCode});await send('Input.dispatchKeyEvent',{type:'keyUp',key:value,code:value,windowsVirtualKeyCode});};
  const sections=['first-year','second-year','third-year','fourth-year','ojt','memories','about-me','contact'].map((slug,i)=>({slug,title:['1st Year','2nd Year','3rd Year','4th Year','OJT','Memories','About Me','Contact'][i],subtitle:'',description:'',sort_order:i,status:'published'}));
  let webpFixture;let memoryFixture=[];let projectRows=[{id:'10000000-0000-4000-8000-000000000001',chapter_slug:'first-year',title:'Existing draft',description:'Private draft reflection',reflection:'',occurred_on:null,academic_year:'',sort_order:10,status:'draft',updated_at:'2026-01-01T00:00:00Z'}],mediaRows=[],revoked=false;
  const profile={id:'40000000-0000-4000-8000-000000000001',display_name:'',bio:'',contact_description:'',public_email:'',website:'',status:'draft',updated_at:'2026-01-01T00:00:00Z'};
  function jwt(admin){return [Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:admin?'11111111-1111-4111-8111-111111111111':'22222222-2222-4222-8222-222222222222',aud:'authenticated',role:'authenticated',session_id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',exp:Math.floor(Date.now()/1000)+3600,iss:'https://unfoldtestfixture.supabase.co/auth/v1'})).toString('base64url'),'fixture'].join('.');}
  function user(admin){return {id:admin?'11111111-1111-4111-8111-111111111111':'22222222-2222-4222-8222-222222222222',aud:'authenticated',role:'authenticated',email:admin?'admin@unfold.test':'visitor@unfold.test',created_at:'2026-01-01T00:00:00Z',app_metadata:{provider:'email'},user_metadata:{}};}
  mockRequest=async({requestId,request})=>{
    if(request.method==='OPTIONS'){await send('Fetch.fulfillRequest',{requestId,responseCode:204,responseHeaders:[{name:'Access-Control-Allow-Origin',value:'*'},{name:'Access-Control-Allow-Methods',value:'GET,POST,PATCH,DELETE,OPTIONS'},{name:'Access-Control-Allow-Headers',value:request.headers['Access-Control-Request-Headers']||request.headers['access-control-request-headers']||'authorization,apikey,x-client-info,content-type,x-supabase-api-version'}]});return;}
    const u=new URL(request.url),method=request.method,auth=request.headers.Authorization||request.headers.authorization||'',admin=(()=>{try{return JSON.parse(Buffer.from(auth.split('.')[1],'base64url').toString()).sub==='11111111-1111-4111-8111-111111111111'&&!revoked;}catch{return false;}})();
    let status=200,data=null;const payload=request.postData?(()=>{try{return JSON.parse(request.postData);}catch{return {};}})():{};
    if(u.pathname==='/auth/v1/token'){
      if(holdAuth)await new Promise(resolve=>authWaiters.push(resolve));
      if(payload.password!=='correct-password'||!['admin@unfold.test','visitor@unfold.test'].includes(payload.email)){status=400;data={code:'invalid_credentials',msg:'Invalid login credentials'};}
      else{revoked=false;const a=payload.email==='admin@unfold.test';data={access_token:jwt(a),refresh_token:'fixture-refresh',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user:user(a)};}
    }else if(u.pathname==='/auth/v1/user'){
      if(revoked){status=401;data={code:'bad_jwt',msg:'Expired'};}else data=user(admin);
    }else if(u.pathname==='/auth/v1/logout'){revoked=true;status=204;}
    else if(u.pathname==='/rest/v1/rpc/is_admin')data=admin;
    else if(u.pathname==='/rest/v1/chapters'){if(method==='PATCH')Object.assign(sections.find(s=>s.slug===u.searchParams.get('slug')?.slice(3)),payload);data=sections;}
    else if(u.pathname==='/rest/v1/profile'){if(method==='PATCH')Object.assign(profile,payload);data=admin||profile.status==='published'?profile:null;}
    else if(u.pathname==='/rest/v1/media')data=mediaRows.filter(m=>['project_id','memory_id','profile_id'].every(k=>!u.searchParams.has(k)||m[k]===u.searchParams.get(k).slice(3)));
    else if(u.pathname.startsWith('/storage/v1/object/')){await send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'image/webp'},{name:'Access-Control-Allow-Origin',value:'*'}],body:webpFixture.toString('base64')});return;}
    else if(u.pathname==='/rest/v1/rpc/reorder_entries'){payload.ids.forEach((id,i)=>{const r=projectRows.find(p=>p.id===id);if(r)r.sort_order=(i+1)*10;});data=null;}
    else if(u.pathname==='/rest/v1/memories')data=memoryFixture.filter(m=>admin||m.status==='published');
    else if(u.pathname==='/functions/v1/public-media'){await send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'image/webp'}],body:webpFixture.toString('base64')});return;}
    else if(u.pathname==='/rest/v1/projects'){
      const id=u.searchParams.get('id')?.slice(3);
      if(method==='POST'){data={id:crypto.randomUUID(),...payload,updated_at:new Date().toISOString()};projectRows.push(data);}
      else if(method==='PATCH'){const row=projectRows.find(p=>p.id===id);Object.assign(row,payload,{updated_at:new Date().toISOString()});data=row;}
      else if(method==='DELETE'){projectRows=projectRows.filter(p=>p.id!==id);data={id};}
      else data=projectRows.filter(p=>(admin||p.status==='published')&&(!u.searchParams.get('chapter_slug')||p.chapter_slug===u.searchParams.get('chapter_slug').slice(3))).sort((a,b)=>a.sort_order-b.sort_order);
    }else if(u.pathname==='/functions/v1/admin-media'){
      if(!admin){status=403;data={error:'Denied'};}
      else if(method==='DELETE'){mediaRows=mediaRows.filter(m=>m.id!==u.searchParams.get('id'));data={ok:true};}
      else{const id=crypto.randomUUID();const fields=Object.fromEntries([...String(request.postData||'').matchAll(/name="(kind|entryId)"\r\n\r\n([^\r]+)/g)].map(m=>[m[1],m[2]]));
       const profileUpload=fields.kind==='profile';if(profileUpload&&profile.status!=='draft')throw Error('Profile image uploaded before draft save');
       const parent=profileUpload?profile.id:projectRows.at(-1).id;
       mediaRows.push({id,[profileUpload?'profile_id':'project_id']:parent,object_path:id+'.webp',alt:'Uploaded image'});data={id};}
    }else if(u.pathname==='/rest/v1/contact_messages')data=[];
    else{status=404;data={error:'Unknown fixture endpoint'};}
    await send('Fetch.fulfillRequest',{requestId,responseCode:status,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'*'},{name:'Access-Control-Allow-Headers',value:'*'}],body:status===204?'':Buffer.from(JSON.stringify(data)).toString('base64')});
  };
  await send('Fetch.enable',{patterns:[{urlPattern:'https://unfoldtestfixture.supabase.co/*'}]});
  await resize(1440,1000);
  await send('Page.navigate',{url:url+'/#home'});await pause(2600);
  await browserCheck(`orbitCards.length===8&&memoryCards.length===0&&$('.hero-title').textContent==='EVERY STORY UNFOLDS.'`,'Unconfigured public site keeps its globe and heading without exposing admin links');
  await browserCheck(`!document.body.innerHTML.includes('href="/admin')`,'No public admin login link');
  for(const [i,id] of ['first-year','second-year','third-year','fourth-year','ojt','memories','contact','about-me'].entries()){
    await ev(`location.hash='home'`);await pause(90);await ev(`document.querySelectorAll('.orbit-card')[${i}].click()`);await pause(130);
    await browserCheck(`location.hash==='#${id}'&&${i<5?"document.querySelector('#detail').open":"!document.querySelector('#"+id+"').hidden"}`,'Globe destination '+id+' opens');
  }
  await browserCheck(`document.querySelector('#aboutName').textContent==='Your name'&&document.querySelector('#aboutPortrait').naturalWidth>0&&getComputedStyle(orbitCards[7]).getPropertyValue('--folder').trim()==='#c7d3bc'`,'About Me has labeled placeholders and a sage folder');
  await send('DOM.enable');await send('CSS.enable');
  const aboutDom=await send('DOM.getDocument');const aboutHeading=await send('DOM.querySelector',{nodeId:aboutDom.root.nodeId,selector:'#aboutTitle'});
  const aboutFonts=await send('CSS.getPlatformFontsForNode',{nodeId:aboutHeading.nodeId});
  check(aboutFonts.fonts.some(f=>f.familyName.toLowerCase().includes('bodoni')&&f.glyphCount>0),'About Me renders actual Bodoni glyphs');
  for(const w of [1440,1024,768,390,320]){await resize(w,1000,w<600);await pause(950);await browserCheck(`document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#aboutTitle').getBoundingClientRect().right<=innerWidth`,'About Me fits '+w+'px');await shot('about-me-'+w);}
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await browserCheck(`getComputedStyle(document.querySelector('.about-folder-cover')).display==='none'&&getComputedStyle(document.querySelector('.about-story')).animationName==='none'`,'About Me respects reduced motion');
  await send('Emulation.setEmulatedMedia',{features:[]});await ev(`document.querySelector('.about-back').click()`);await pause(180);
  await browserCheck(`location.hash==='#home'&&!document.querySelector('#home').hidden`,'About Me returns to the globe');await resize(1440,1000);


  if(process.argv.includes('--about-capture')){console.log('ABOUT CAPTURE CHECKS PASSED',results.length);await send('Browser.close');break browserRun;}
  const trigger='#privateAccessTrigger';
  await browserCheck(`(()=>{const b=document.querySelector('#privateAccessTrigger'),p=b.parentElement,c=getComputedStyle(b),pc=getComputedStyle(p);const before=p.getBoundingClientRect();const t=document.createTextNode('A');p.replaceChild(t,b);const plain=p.getBoundingClientRect();p.replaceChild(b,t);return b.textContent==='A'&&p.textContent==='A PERSONAL ARCHIVE'&&c.fontFamily===pc.fontFamily&&c.fontSize===pc.fontSize&&c.fontWeight===pc.fontWeight&&c.letterSpacing===pc.letterSpacing&&c.color===pc.color&&Math.abs(before.width-plain.width)<.5&&Math.abs(before.height-plain.height)<.1})()`,'Only A is interactive and preserves the original header typography and dimensions');
  await click(trigger);await click(trigger);await browserCheck(`!document.querySelector('#privateAccess').open`,'One or two clicks do not open private access');
  await ev(`document.body.click()`);await click(trigger);await pause(800);await click(trigger);await pause(800);await click(trigger);
  await browserCheck(`!document.querySelector('#privateAccess').open`,'Three clicks spanning more than 1.5 seconds do not open private access');
  await ev(`document.body.click()`);await click(trigger);await ev(`document.querySelector('.edition').click()`);await click(trigger);await click(trigger);
  await browserCheck(`!document.querySelector('#privateAccess').open`,'Clicking another element breaks the consecutive sequence');
  await ev(`document.body.click()`);await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(400);
  await browserCheck(`document.querySelector('#privateAccess').open&&document.querySelector('#privateAccessForm fieldset').disabled&&document.querySelector('.private-login-status').textContent.includes('not configured')`,'Triple click opens a fail-closed centered modal without backend configuration');
  await browserCheck(`(()=>{const d=document.querySelector('#privateAccess'),r=d.getBoundingClientRect(),b=getComputedStyle(d,'::backdrop');return Math.abs(r.x+r.width/2-innerWidth/2)<2&&Math.abs(r.y+r.height/2-innerHeight/2)<2&&b.backdropFilter.includes('blur')})()`,'Modal is centered with a blurred backdrop');
  await shot('private-access-1440');await click('.private-access-close');await pause(240);
  await browserCheck(`!document.querySelector('#privateAccess').open&&document.activeElement.id==='privateAccessTrigger'&&document.body.style.overflow===''`,'Close button restores focus and page scrolling');
  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(100);await key('Escape');await pause(240);
  await browserCheck(`!document.querySelector('#privateAccess').open`,'Escape closes private access');
  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(100);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:2,y:2});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:2,y:2});await pause(240);
  await browserCheck(`!document.querySelector('#privateAccess').open`,'Backdrop click closes private access');
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(80);
  await browserCheck(`getComputedStyle(document.querySelector('#privateAccess')).animationName==='none'`,'Private access respects reduced motion');
  await key('Escape');await pause(30);await send('Emulation.setEmulatedMedia',{features:[]});
  for(const w of [390,320]){
    await resize(w,844,true);
    await browserCheck(`(()=>{const b=document.querySelector('#privateAccessTrigger').getBoundingClientRect(),label=document.querySelector('.edition').getBoundingClientRect(),brand=document.querySelector('.brand').getBoundingClientRect(),contact=document.querySelector('.contact-link').getBoundingClientRect();return b.width>0&&b.height>0&&brand.right<=label.left+1&&label.right<=contact.left+1&&document.documentElement.scrollWidth<=innerWidth})()`,'Mobile header exposes only the original A trigger without overlap at '+w+'px');
    await ev(`window.__touchEvidence=[];document.addEventListener('click',e=>window.__touchEvidence.push({at:performance.now(),target:e.target.id,tag:e.target.tagName,className:e.target.className,trusted:e.isTrusted}),{capture:true})`);
    const pos=await ev(`(()=>{const r=document.querySelector('#privateAccessTrigger').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    for(let i=0;i<3;i++){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...pos,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(60);}
    await pause(300);
    try{await browserCheck(`document.querySelector('#privateAccess').open&&document.querySelector('#privateAccess').getBoundingClientRect().width<=innerWidth-30&&document.documentElement.scrollWidth<=innerWidth`,'Three real touchscreen taps open the responsive modal at '+w+'px');}
    catch(error){console.error('TOUCH EVIDENCE',JSON.stringify(await ev(`({clicks:window.__touchEvidence,viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,modal:document.querySelector('#privateAccess').getBoundingClientRect().toJSON(),open:document.querySelector('#privateAccess').open})`)));await shot('touch-failure-'+w);throw error;}
    await shot('private-access-'+w);await click('.private-access-close');await pause(240);
  }

  await resize(1440,1000);
  await ev(`document.querySelector('#privateAccessTrigger').focus()`);
  for(let i=0;i<3;i++)await key('Enter');await pause(200);
  await browserCheck(`document.querySelector('#privateAccess').open`,'Three keyboard activations also open private access');
  for(let i=0;i<6;i++)await key('Tab');
  await browserCheck(`document.querySelector('#privateAccess').contains(document.activeElement)`,'Native modal traps keyboard focus');
  await key('Escape');await pause(240);

  await send('Page.navigate',{url:url+'/admin/login'});await pause(300);
  await browserCheck(`location.pathname==='/admin/login/'&&document.querySelector('fieldset').disabled&&document.querySelector('#loginStatus').textContent.includes('not configured')`,'Static /admin/login redirects to trailing slash and fails closed without config');

  configuredFixture=true;
  await send('Page.navigate',{url:url+'/#home'});await pause(2600);
  await ev(`(async()=>{const until=Date.now()+8000;while(getComputedStyle(document.querySelector('#intro')).visibility!=='hidden'){if(Date.now()>until)throw Error('Intro did not finish');await new Promise(r=>setTimeout(r,80));}})()`);
  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(500);
  await browserCheck(`document.querySelector('#privateAccess').open&&!document.querySelector('#privateAccessForm fieldset').disabled&&document.activeElement.id==='privateEmail'`,'Configured modal enables credentials and focuses email');
  await ev(`document.querySelector('#privateAccessForm').requestSubmit()`);
  await browserCheck(`!document.querySelector('#privateEmail').validity.valid&&location.pathname==='/'`,'Modal validates required credentials before authentication');
  await ev(`document.querySelector('#privateEmail').value='admin@unfold.test';document.querySelector('#privatePassword').value='wrong-password';document.querySelector('#privateAccessForm').requestSubmit()`);await pause(400);
  await browserCheck(`document.querySelector('.private-login-status').textContent==='Unable to sign in. Check your details and try again.'&&document.querySelector('#privateAccess').open`,'Modal unsuccessful authentication uses the same generic error');
  await ev(`document.querySelector('#privatePassword').value='correct-password';document.querySelector('#privateAccessForm [data-password-toggle]').click()`);
  await browserCheck(`document.querySelector('#privatePassword').type==='text'&&document.querySelector('#privateAccessForm [data-password-toggle]').getAttribute('aria-pressed')==='true'`,'Modal password visibility toggle works');
  await ev(`document.querySelector('#privateEmail').value='visitor@unfold.test';document.querySelector('#privateAccessForm').requestSubmit()`);await pause(400);
  await browserCheck(`location.pathname==='/'&&document.querySelector('#privateAccess').open&&document.querySelector('.private-login-status').textContent==='Unable to sign in. Check your details and try again.'`,'Modal rejects an authenticated non-admin without redirecting');
  await ev(`document.querySelector('#privatePassword').value='clear-on-close'`);await key('Escape');await pause(240);
  await browserCheck(`document.querySelector('#privatePassword').value===''&&document.querySelector('#privatePassword').type==='password'`,'Closing the modal clears credentials and password visibility');

  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(200);
  holdAuth=true;
  await ev(`document.querySelector('#privateEmail').value='admin@unfold.test';document.querySelector('#privatePassword').value='correct-password';document.querySelector('#privateAccessForm').requestSubmit()`);await pause(70);
  await browserCheck(`document.querySelector('#privateAccessForm fieldset').disabled&&document.querySelector('.private-login-status').textContent.includes('Signing in')`,'Pending modal authentication disables repeated submission');
  await key('Escape');await waitFor(`!document.querySelector('#privateAccess').open`);holdAuth=false;authWaiters.splice(0).forEach(resolve=>resolve());await pause(1100);
  await browserCheck(`location.pathname==='/'&&!document.querySelector('#privateAccess').open&&!sessionStorage.getItem('unfold-admin-session')`,'Closing during authentication prevents a late redirect and clears the resulting session');
  await ev(`for(let i=0;i<3;i++)document.querySelector('#privateAccessTrigger').click()`);await pause(200);
  await shot('private-access-configured-1440');
  await send('DOM.enable');await send('CSS.enable');
  const privateDom=await send('DOM.getDocument');const privateHeading=await send('DOM.querySelector',{nodeId:privateDom.root.nodeId,selector:'#privateAccessTitle'});
  const privateFonts=await send('CSS.getPlatformFontsForNode',{nodeId:privateHeading.nodeId});
  check(privateFonts.fonts.some(f=>f.familyName.toLowerCase().includes('bodoni')&&f.glyphCount>0),'Rendered private heading uses the actual Bodoni font');
  await ev(`document.querySelector('#privateEmail').value='admin@unfold.test';document.querySelector('#privatePassword').value='correct-password';document.querySelector('#privateAccessForm').requestSubmit()`);await pause(600);
  await waitFor(`location.pathname==='/admin/'&&document.querySelector('#dashboard')&&!document.querySelector('#dashboard').hidden`);
  await browserCheck(`location.pathname==='/admin/'&&!document.querySelector('#dashboard').hidden`,'Modal redirects only an authorized fixture administrator to the protected dashboard');
  await click('#logout');await pause(400);

  await send('Page.navigate',{url:url+'/admin/'});await pause(500);
  await browserCheck(`location.pathname==='/admin/login/'`,'Direct dashboard navigation redirects unauthenticated users');
  await ev(`document.querySelector('#email').value='admin@unfold.test';document.querySelector('#password').value='wrong-password';document.querySelector('#loginForm').requestSubmit()`);await pause(400);
  await browserCheck(`document.querySelector('#loginStatus').textContent==='Unable to sign in. Check your details and try again.'`,'Unsuccessful login shows a generic error');
  await ev(`document.querySelector('#password').value='test-password';document.querySelector('#togglePassword').click()`);
  await browserCheck(`document.querySelector('#password').type==='text'&&document.querySelector('#togglePassword').getAttribute('aria-pressed')==='true'`,'Password visibility toggle works');
  for(const [w,h]of [[1440,1000],[390,844],[320,740]]){await resize(w,h,w<600);await browserCheck(`document.documentElement.scrollWidth<=innerWidth`,'Login fits '+w+'px');await shot('admin-login-'+w);}
  await ev(`document.querySelector('#email').value='visitor@unfold.test';document.querySelector('#password').value='correct-password';document.querySelector('#loginForm').requestSubmit()`);await pause(450);
  await browserCheck(`location.pathname==='/admin/login/'&&document.querySelector('#loginStatus').textContent==='Unable to sign in. Check your details and try again.'`,'Valid non-admin account is rejected without revealing account role');
  await resize(1440,1000);
  await ev(`document.querySelector('#email').value='admin@unfold.test';document.querySelector('#password').value='correct-password';document.querySelector('#loginForm').requestSubmit()`);await pause(650);
  await browserCheck(`location.pathname==='/admin/'&&!document.querySelector('#dashboard').hidden&&document.querySelector('#entries').textContent.includes('Existing draft')`,'Authorized fixture session opens protected dashboard and private drafts');
  await shot('admin-dashboard-1440');
  await click('#newEntry');await pause(120);
  await ev(`document.querySelector('#entryForm').elements.title.value='<img src=x onerror="window.cmsXss=true">';document.querySelector('#entryForm').elements.description.value='Draft preview text';document.querySelector('#entryForm').elements.reflection.value='Full personal reflection';document.querySelector('#previewEntry').click()`);await pause(180);
  await browserCheck(`document.querySelector('#preview').open&&document.querySelector('#previewTitle').textContent.includes('<img')&&!window.cmsXss&&!document.querySelector('#previewTitle img')`,'Preview safely renders user content as text without XSS');
  await click('#closePreview');
  const imageData=await ev(`(async()=>{const c=document.createElement('canvas');c.width=32;c.height=24;c.getContext('2d').fillRect(0,0,32,24);const png=c.toDataURL('image/png').split(',')[1];const blob=await new Promise(r=>c.toBlob(r,'image/png'));const {prepareImage}=await import('/lib/images.js');const compressed=await prepareImage(new File([blob],'sample.png',{type:'image/png'}));const bytes=Array.from(new Uint8Array(await compressed.arrayBuffer()));let svgRejected=false;try{await prepareImage(new File(['<svg onload="alert(1)"></svg>'],'bad.svg',{type:'image/svg+xml'}));}catch{svgRejected=true;}return {png,bytes,type:compressed.type,svgRejected}})()`);
  webpFixture=Buffer.from(imageData.bytes);check(validWebp(webpFixture)&&imageData.type==='image/webp'&&imageData.svgRejected,'Real canvas compression produces server-accepted opaque WebP and rejects SVG');
  const uploadPath=path.join(out,'cms-upload-fixture.png');fs.writeFileSync(uploadPath,Buffer.from(imageData.png,'base64'));
  const dom=await send('DOM.getDocument');const fileNode=await send('DOM.querySelector',{nodeId:dom.root.nodeId,selector:'#upload'});await send('DOM.setFileInputFiles',{nodeId:fileNode.nodeId,files:[uploadPath]});
  await ev(`document.querySelector('#entryForm').elements.title.value='New draft';document.querySelector('#entryForm').requestSubmit(document.querySelector('#entryForm button[value="draft"]'))`);await pause(400);
  check(projectRows.some(p=>p.title==='New draft'&&p.status==='draft'),'Create and save draft UI calls the data API');
  check(mediaRows.length===1,'Image upload is staged on a draft through admin-media');
  await ev(`document.querySelectorAll('#entries .entry-row')[1].querySelectorAll('button')[1].click()`);await pause(300);
  check(projectRows.find(r=>r.title==='New draft').sort_order<projectRows.find(r=>r.title==='Existing draft').sort_order,'Reorder buttons invoke the atomic ordering RPC');
  await ev(`[...document.querySelectorAll('#entries .entry-row')].find(r=>r.querySelector('h3').textContent==='New draft').querySelector('button').click()`);await pause(200);
  await browserCheck(`document.querySelector('#entryImages img').complete&&document.querySelector('#entryImages img').naturalWidth>0`,'Private image preview loads through authenticated Storage');
  const existingMediaId=mediaRows[0].id;const dom2=await send('DOM.getDocument');const fileNode2=await send('DOM.querySelector',{nodeId:dom2.root.nodeId,selector:'#upload'});await send('DOM.setFileInputFiles',{nodeId:fileNode2.nodeId,files:[uploadPath]});
  await ev(`document.querySelector('#replaceImages').checked=true;document.querySelector('#entryForm').requestSubmit(document.querySelector('#entryForm button[value="draft"]'))`);await pause(350);
  check(mediaRows.length===1&&mediaRows[0].id!==existingMediaId,'Replacing an image uploads the new draft image and removes the old object');
  await ev(`[...document.querySelectorAll('#entries .entry-row')].find(r=>r.querySelector('h3').textContent==='New draft').querySelector('button').click()`);await pause(150);
  await ev(`document.querySelector('#entryForm').elements.title.value='Published project';document.querySelector('#entryForm').requestSubmit(document.querySelector('#entryForm button[value="published"]'))`);await pause(400);
  check(projectRows.some(p=>p.title==='Published project'&&p.status==='published'),'Edit and publish UI keeps the draft-first save sequence');
  await ev(`window.confirm=()=>true;[...document.querySelectorAll('#entries .entry-row')].find(r=>r.querySelector('h3').textContent==='Published project').querySelector('.danger').click()`);await pause(350);
  check(!projectRows.some(p=>p.title==='Published project'),'Delete UI removes the selected project');
  check(mediaRows.length===0,'Deleting an entry removes its stored images first');
  for(const value of ['second-year','third-year','fourth-year','ojt','memories','about-me','contact','first-year']){await ev(`document.querySelector('#section').value=${JSON.stringify(value)};document.querySelector('#section').dispatchEvent(new Event('change'))`);await pause(110);await browserCheck(`!document.querySelector('#dashboard').hidden`,'Admin section '+value+' loads');}
  await ev(`document.querySelector('#section').value='about-me';document.querySelector('#section').dispatchEvent(new Event('change'))`);await pause(150);
  await ev(`const f=document.querySelector('#profileForm');f.elements.display_name.value='Preview owner';f.elements.bio.value='Personal profile draft';document.querySelector('#previewProfile').click()`);await pause(120);
  await browserCheck(`document.querySelector('#preview').open&&document.querySelector('#previewTitle').textContent==='Preview owner'`,'Personal information can be previewed before publishing');await click('#closePreview');
  await ev(`document.querySelector('#profileForm').requestSubmit(document.querySelector('#profileForm button[value="draft"]'))`);await pause(220);check(profile.display_name==='Preview owner'&&profile.status==='draft','Profile edits save as a private draft');
  await ev(`const aboutForm=document.querySelector('#profileForm');aboutForm.elements.background.value='<script>window.aboutXss=true</script>';aboutForm.elements.interests.value='Test interests';aboutForm.elements.skills.value='Test skills';aboutForm.elements.ambitions.value='Test ambitions';aboutForm.elements.closing_message.value='Test closing';`);
  let profileDom=await send('DOM.getDocument');let profileFile=await send('DOM.querySelector',{nodeId:profileDom.root.nodeId,selector:'#profileUpload'});await send('DOM.setFileInputFiles',{nodeId:profileFile.nodeId,files:[uploadPath]});
  await ev(`document.querySelector('#profileForm').requestSubmit(document.querySelector('#profileForm button[value="draft"]'))`);await pause(600);
  check(profile.background.includes('<script>')&&profile.interests==='Test interests'&&profile.skills==='Test skills'&&profile.ambitions==='Test ambitions'&&profile.closing_message==='Test closing'&&profile.status==='draft','All About Me text fields save as a private draft');
  check(mediaRows.filter(m=>m.profile_id===profile.id).length===1,'Portrait uses existing profile media upload path');
  await browserCheck(`document.querySelector('#profileImages img').naturalWidth>0`,'Saved private portrait is visible to the administrator');
  const firstPortrait=mediaRows.find(m=>m.profile_id===profile.id).id;
  profileDom=await send('DOM.getDocument');profileFile=await send('DOM.querySelector',{nodeId:profileDom.root.nodeId,selector:'#profileUpload'});await send('DOM.setFileInputFiles',{nodeId:profileFile.nodeId,files:[uploadPath]});
  await ev(`document.querySelector('#profileForm').requestSubmit(document.querySelector('#profileForm button[value="published"]'))`);await pause(650);
  check(profile.status==='published'&&mediaRows.filter(m=>m.profile_id===profile.id).length===1&&!mediaRows.some(m=>m.id===firstPortrait),'Portrait replacement removes the old image before profile publication');
  await send('Page.navigate',{url:url+'/#about-me'});await pause(800);
  await waitFor(`document.querySelector('#aboutName')?.textContent==='Preview owner'&&document.querySelector('#aboutPortrait').naturalWidth>0`);
  await browserCheck(`document.querySelector('#aboutName').textContent==='Preview owner'&&document.querySelector('#aboutBackground').textContent.includes('<script>')&&!document.querySelector('#aboutBackground script')&&!window.aboutXss&&document.querySelector('#aboutPortrait').naturalWidth>0`,'Published About Me renders profile text safely and loads its portrait');await shot('about-me-published');
  await send('Page.navigate',{url:url+'/admin/'});await pause(550);await ev(`document.querySelector('#section').value='about-me';document.querySelector('#section').dispatchEvent(new Event('change'))`);await pause(200);
  await ev(`window.confirm=()=>true;document.querySelector('#removeProfilePortrait').click()`);await pause(500);
  check(!mediaRows.some(m=>m.profile_id===profile.id)&&profile.status==='draft','Portrait removal returns the profile to a private draft');
  await resize(390,844,true);await browserCheck(`document.documentElement.scrollWidth<=innerWidth`,'Dashboard fits mobile width');await shot('admin-dashboard-390');
  await click('#showMessages');await pause(180);await browserCheck(`!document.querySelector('#messagesArea').hidden&&document.querySelector('#messages').textContent.includes('No messages')`,'Contact inbox navigation works');
  await click('#logout');await pause(500);await browserCheck(`location.pathname==='/admin/login/'`,'Logout clears local session and returns to login');
  await ev(`document.querySelector('#email').value='admin@unfold.test';document.querySelector('#password').value='correct-password';document.querySelector('#loginForm').requestSubmit()`);await pause(600);
  revoked=true;await ev(`window.dispatchEvent(new Event('focus'))`);await pause(500);await browserCheck(`location.pathname==='/admin/login/'`,'Expired/revoked fixture session locks dashboard navigation');
  projectRows.push({id:'10000000-0000-4000-8000-000000000077',chapter_slug:'first-year',title:'Published project',description:'<script>window.cmsXss=true</script>',reflection:'Public reflection',status:'published',sort_order:0});
  memoryFixture=[{id:'20000000-0000-4000-8000-000000000001',title:'Published memory',description:'Published memory caption',reflection:'Full reflection',status:'published',sort_order:0},{id:'20000000-0000-4000-8000-000000000002',title:'Draft memory secret',description:'Not public',reflection:'',status:'draft',sort_order:1}];
  mediaRows=[{id:'30000000-0000-4000-8000-000000000001',memory_id:memoryFixture[0].id,alt:'Published memory image'}];
  await send('Page.navigate',{url:url+'/#first-year'});await pause(800);
  await browserCheck(`document.querySelector('#publishedProjects').textContent.includes('Published project')&&!document.querySelector('#publishedProjects').textContent.includes('Existing draft')&&!window.cmsXss&&!document.querySelector('#publishedProjects script')`,'Configured public site loads published projects and safely renders their text');
  await ev(`location.hash='memories'`);await pause(500);
  await browserCheck(`memories.length===1&&memories[0].title==='Published memory'&&memoryCards.length>0`,'Configured gallery uses published CMS memories and excludes drafts');

  const beforeArrow=await ev(`memoryTarget`);await click('#memoriesNext');await pause(250);
  check(await ev(`memoryTarget`)>beforeArrow,'Memory navigation arrows still scroll the card track after robot removal');
  const beforeWheel=await ev(`memoryTarget`);await ev(`document.querySelector('#memoriesStage').dispatchEvent(new WheelEvent('wheel',{deltaY:130,bubbles:true,cancelable:true}))`);await pause(200);
  check(await ev(`memoryTarget`)>beforeWheel,'Memory wheel scrolling remains functional');
  for(const w of [1440,390]){
    await resize(w,900,w<600);await pause(250);
    await browserCheck(`(()=>{const r=document.querySelector('#memoriesStage').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&memoryCards.filter(c=>!c.el.inert).every(c=>{const b=c.el.getBoundingClientRect();return b.top>=r.top&&b.bottom<=r.bottom})})()`,'Unobstructed memory cards fit the gallery at '+w+'px');
    await shot('memories-no-robot-'+w);
  }
  await ev(`memoryCards.find(c=>!c.el.inert).photo.click()`);await pause(400);
  await browserCheck(`document.querySelector('#memoryLightbox').open&&document.querySelector('#memoryOriginal').naturalWidth>0&&document.querySelector('#memoryDescription').textContent.includes('Full reflection')`,'Published CMS photo and complete reflection open in the existing lightbox');
  await key('Escape');await pause(220);await browserCheck(`!document.querySelector('#bot')&&!document.querySelector('#ripple')&&memoryCards.every(c=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(c.el).transform).m42)===30)`,'Robot and ripple are removed and cards pass through the unobstructed gallery');
  // This fixture suite checks browser behavior; it is NOT a hosted Auth or Storage test.
  fs.writeFileSync(path.join(out,'cms-ui-results.json'),JSON.stringify({scope:'Browser UI against explicitly mocked Auth/Data API endpoints. Real database RLS tested separately. Hosted verification pending.',passed:results,errors,failedRequests},null,2));
  console.log('UI FIXTURE CHECKS PASSED',results.length,JSON.stringify({errors,failedRequests}));
  send('Browser.close').catch(()=>{});await pause(150);
}finally{try{ws?.close();}catch{}await closeBrowser(child,profile);await new Promise(r=>server.close(r));}
