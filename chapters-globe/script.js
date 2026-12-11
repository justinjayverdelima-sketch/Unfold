'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const colors=['#dcd2f4','#f2dba6','#d7d5ee','#f0cfc1','#f3e0b1','#e5d8f1','#d9d4ed','#c7d3bc'];
let hoveredCard=false;
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const folder=c=>`<span class="folder-art" aria-hidden="true"><span class="folder-back"></span><span class="folder-paper"></span><span class="folder-front"></span></span>`;
function media(c){if(!c.media||!/^assets\/[a-zA-Z0-9_./-]+$/.test(c.media)||c.media.includes('..'))return folder(c);return /\.(mp4|webm)$/i.test(c.media)?`<video src="${escapeHTML(c.media)}" muted loop playsinline preload="metadata"></video>`:`<img class="upload" src="${escapeHTML(c.media)}" alt="${escapeHTML(c.title)} project preview">`}
function openCard(i){const c=chapters[i];location.hash=c.id;}
chapters.forEach((c,i)=>{const orb=document.createElement('button');orb.type='button';orb.className='orbit-card';orb.style.setProperty('--folder',colors[i]);orb.innerHTML=`${folder(c)}<strong>${escapeHTML(c.title)}</strong>`;orb.dataset.i=i;orb.addEventListener('click',e=>{if(e.detail===0||performance.now()>suppressClickUntil)openCard(i)});orb.onpointerenter=e=>{if(e.pointerType==='mouse')hoveredCard=true;$('#orbitCaption').textContent=c.title;};orb.onpointerleave=e=>{if(e.pointerType==='mouse')hoveredCard=false;$('#orbitCaption').textContent='Drag to explore';};$('#orbitCards').append(orb);
const tile=document.createElement('button');tile.className='index-card';tile.style.cssText=`--i:${i};--tile:${colors[i]};--folder:${colors[i]}`;tile.innerHTML=`<div class="index-media"><span class="chip">0${i+1}</span>${media(c)}<span class="view-bubble">View</span></div><h3>${escapeHTML(c.title)}</h3>`;tile.onclick=()=>openCard(i);const v=tile.querySelector('video');if(v){tile.onpointerenter=()=>v.play().catch(()=>{});tile.onpointerleave=()=>v.pause();}$('#indexCards').append(tile);
});
let route='home',returnView='home',activeDetail=-1,lastFocus=null;const dialog=$('#detail');const viewNames=['home','index','memories','contact','about-me'];let scrambleToken=0;
function scramble(el){const original=el.dataset.original||el.textContent;el.dataset.original=original;const token=++scrambleToken;if(reduced.matches){el.textContent=original;return;}const start=performance.now();function draw(t){if(token!==scrambleToken)return;let progress=Math.min(1,(t-start)/800);el.textContent=[...original].map((ch,i)=>ch===' '||progress>i/original.length*.7+.3?ch:'.:·,_'[Math.floor(Math.random()*5)]).join('');if(progress<1)requestAnimationFrame(draw);else el.textContent=original;}requestAnimationFrame(draw);}
function showView(next){if(!viewNames.includes(next))next='home';const previous=route,changed=route!==next||$('#'+next).hidden;route=next;$$('.view').forEach(el=>{el.hidden=el.id!==next;el.classList.remove('enter')});const view=$('#'+next);$('#home').classList.toggle('about-return',previous==='about-me'&&next==='home');if(changed){void view.offsetWidth;view.classList.add('enter');window.scrollTo(0,0);if(next==='index')scramble($('[data-scramble]'));if(next==='about-me')requestAnimationFrame(()=>$('#aboutTitle').focus({preventScroll:true}));if(previous==='about-me'&&next==='home')requestAnimationFrame(()=>orbitCards[chapters.findIndex(c=>c.id==='about-me')]?.focus({preventScroll:true}));}$$('.dock [data-route]').forEach(a=>{const on=a.dataset.route===next;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(next!=='index')$$('.index-card video').forEach(v=>v.pause());closeMenu();}
function showDetail(i){activeDetail=i;const c=chapters[i];$('#detailNumber').textContent=`CHAPTER 0${i+1} / ${String(chapters.length).padStart(2,'0')}`;$('#detailTitle').textContent=c.title;$('#detailSubtitle').textContent=c.subtitle;$('#detailCopy').textContent=c.description;$('#detailVisual').style.setProperty('--tile',colors[i]);$('#detailVisual').style.setProperty('--folder',colors[i]);$('#detailVisual').innerHTML=media(c);$('#detailVisual video')?.play().catch(()=>{});$('#detailPrev').disabled=i===0;$('#detailNext').disabled=i===chapters.length-1;if(!dialog.open){lastFocus=document.activeElement;dialog.showModal();document.body.style.overflow='hidden';}dialog.scrollTop=0;window.dispatchEvent(new CustomEvent('unfold:chapter',{detail:{id:c.id}}));}
function closeDetail(){if(dialog.open)dialog.close();location.hash=returnView;}
function sync(){if($('#memoryLightbox').open)closeMemory(true);const id=location.hash.slice(1)||'home';if(id==='about'){location.replace('#about-me');return;}if(id==='orbit'){location.replace('#home');return;}const i=chapters.findIndex(c=>c.id===id);if(i>=0&&i<5){if(!dialog.open)returnView=route;showDetail(i);return;}if(dialog.open)dialog.close();showView(viewNames.includes(id)?id:'home');}
$('#closeDetail').onclick=closeDetail;dialog.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});dialog.addEventListener('click',e=>{if(e.target===dialog)closeDetail()});dialog.addEventListener('close',()=>{document.body.style.overflow='';$('#detailVisual').replaceChildren();if(lastFocus?.isConnected&&!lastFocus.closest('[hidden]'))lastFocus.focus();});$('#detailPrev').onclick=()=>{if(activeDetail>0)openCard(activeDetail-1)};$('#detailNext').onclick=()=>{if(activeDetail<chapters.length-1)openCard(activeDetail+1)};window.addEventListener('hashchange',sync);
function closeMenu(){$('#dockMenu').hidden=true;$('#menuToggle').setAttribute('aria-expanded','false')}$('#menuToggle').onclick=()=>{const menu=$('#dockMenu');menu.hidden=!menu.hidden;$('#menuToggle').setAttribute('aria-expanded',String(!menu.hidden))};document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let introStart=performance.now();function introFrame(t){let p=Math.min(1,(t-introStart)/1900);$('#counter').textContent=String(Math.max(1,Math.round(p*100))).padStart(3,'0');if(p<1)requestAnimationFrame(introFrame);else $('#intro').classList.add('done');}if(reduced.matches||location.hash&&!['#home'].includes(location.hash))$('#intro').classList.add('done');else requestAnimationFrame(introFrame);
// Perspective-projected 3D sphere, shared by all eight interactive folders.
const stage=$('#orbitStage'),orbitCards=$$('.orbit-card'),canvas=$('#globeLines'),ctx=canvas.getContext('2d');
let yaw=0.32,pitch=-0.12,vx=0,vy=0,down=false,dragged=false,px=0,py=0,startX=0,startY=0,total=0,pointerId=null,captureTarget=null,suppressClickUntil=0,lastMove=0,lastInteraction=-1500,globeW=0,globeH=0,globeDpr=0,folderSizes=[],globeDirty=true,compact=innerWidth<=580;
const sphere=chapters.map((_,i)=>{const y=1-(i+.5)*2/chapters.length,a=Math.PI*(3-Math.sqrt(5))*i,r=Math.sqrt(1-y*y);return [r*Math.cos(a),y,r*Math.sin(a)]});
const folderPositions=orbitCards.map(()=>({x:0,y:0,z:0,scale:1,hw:0,hh:0}));
const folderOffsets=orbitCards.map(()=>({x:0,y:0}));
const depthOrder=orbitCards.map((_,i)=>i);
const projectedFolders=sphere.map(()=>[0,0,0,0]);
const globeCurves=[];
for(let j=0;j<8;j++){const phi=j*Math.PI/8;globeCurves.push(Array.from({length:65},(_,k)=>{const t=k*Math.PI*2/64;return [Math.cos(t)*Math.cos(phi),Math.sin(t),Math.cos(t)*Math.sin(phi)];}));}
for(let j=-2;j<=2;j++){const y=j*.31,r=Math.sqrt(1-y*y);globeCurves.push(Array.from({length:65},(_,k)=>{const a=k*Math.PI*2/64;return [r*Math.cos(a),y,r*Math.sin(a)];}));}
const segmentCapacity=globeCurves.reduce((count,curve)=>count+curve.length-1,0);
const frontSegments=new Float32Array(segmentCapacity*4),backSegments=new Float32Array(segmentCapacity*4);
const projectedA=[0,0,0,0],projectedB=[0,0,0,0],projection={cy:1,sy:0,cp:1,sp:0,rx:0,ry:0};
function project(x,y,z,out){const {cy,sy,cp,sp,rx,ry}=projection,a=x*cy+z*sy,b=-x*sy+z*cy,c=y*cp-b*sp,d=y*sp+b*cp,perspective=1/(1-d*.19);out[0]=a*rx*perspective;out[1]=-c*ry*perspective;out[2]=d;out[3]=perspective;return out;}
function resizeGlobe(width=stage.clientWidth,height=stage.clientHeight){const dpr=Math.min(devicePixelRatio||1,2);if(width===globeW&&height===globeH&&dpr===globeDpr)return;globeW=width;globeH=height;globeDpr=dpr;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);folderSizes=orbitCards.map(el=>[el.offsetWidth,el.offsetHeight]);folderOffsets.forEach(offset=>{offset.x=0;offset.y=0;});globeDirty=true;}
const stageResizeObserver='ResizeObserver'in window?new ResizeObserver(entries=>{const entry=entries[entries.length-1];resizeGlobe(entry.contentRect.width,entry.contentRect.height);}):null;
stageResizeObserver?.observe(stage);
window.addEventListener('resize',()=>{compact=innerWidth<=580;resizeGlobe();});
resizeGlobe();
function markInteraction(){lastInteraction=performance.now();globeDirty=true;}
function finishDrag(e){if(e.pointerId!==pointerId)return;down=false;pointerId=null;captureTarget=null;stage.classList.remove('dragging');if(dragged)suppressClickUntil=performance.now()+300;if(reduced.matches||performance.now()-lastMove>100)vx=vy=0;lastInteraction=performance.now();if(e.pointerType==='mouse')hoveredCard=!!document.elementFromPoint(e.clientX,e.clientY)?.closest('.orbit-card');globeDirty=true;}
stage.addEventListener('pointerdown',e=>{if(e.button!==0||e.isPrimary===false||down)return;down=true;pointerId=e.pointerId;dragged=false;total=0;startX=px=e.clientX;startY=py=e.clientY;lastMove=performance.now();lastInteraction=lastMove;vx=vy=0;globeDirty=true;captureTarget=e.target instanceof Element?e.target.closest('.orbit-card')||stage:stage;if(captureTarget.setPointerCapture)captureTarget.setPointerCapture(e.pointerId);});
window.addEventListener('pointermove',e=>{if(!down||e.pointerId!==pointerId)return;const now=performance.now(),dx=e.clientX-px,dy=e.clientY-py,wasDragged=dragged;px=e.clientX;py=e.clientY;total+=Math.hypot(dx,dy);if(total>7&&!dragged){dragged=true;stage.classList.add('dragging');}if(dragged){const moveX=wasDragged?dx:e.clientX-startX,moveY=wasDragged?dy:e.clientY-startY,sensitivity=0.0055,frameScale=16.67/Math.max(1,now-lastMove);yaw+=moveX*sensitivity;pitch-=moveY*sensitivity;vx=Math.max(-.055,Math.min(.055,moveX*sensitivity*frameScale*.65));vy=Math.max(-.055,Math.min(.055,-moveY*sensitivity*frameScale*.65));lastInteraction=now;globeDirty=true;}lastMove=now;});
window.addEventListener('pointerup',finishDrag);window.addEventListener('pointercancel',finishDrag);stage.addEventListener('lostpointercapture',finishDrag);
stage.addEventListener('wheel',e=>{if(route!=='home'||dialog.open)return;e.preventDefault();lastInteraction=performance.now();globeDirty=true;vx=Math.max(-.08,Math.min(.08,vx+(e.deltaY+e.deltaX)*.00025));},{passive:false});
stage.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();lastInteraction=performance.now();globeDirty=true;if(e.key==='ArrowLeft')yaw-=.24;if(e.key==='ArrowRight')yaw+=.24;if(e.key==='ArrowUp')pitch+=.24;if(e.key==='ArrowDown')pitch-=.24;vx=vy=0;});
$('#resetGlobe').onclick=()=>{yaw=.32;pitch=-.12;vx=vy=0;markInteraction();};
window.addEventListener('blur',()=>{if(down){const target=captureTarget,id=pointerId;down=false;pointerId=null;captureTarget=null;stage.classList.remove('dragging');if(dragged)suppressClickUntil=performance.now()+300;if(target?.hasPointerCapture(id))target.releasePointerCapture(id);}vx=vy=0;hoveredCard=false;globeDirty=true;});
// Resolve close projected folders together, reserving room for the existing
// hover lift. Depth, perspective, spherical anchors, and rotation stay intact.
function separateFolders(points,w,h,dt){
 const decay=reduced.matches?0:Math.pow(.97,Math.min(2.5,dt/16.67));
 for(let i=0;i<points.length;i++){const [x,y,z,perspective]=points[i],offset=folderOffsets[i],position=folderPositions[i],scale=(.86+z*.15)*perspective;position.x=x+offset.x*decay;position.y=y+offset.y*decay;position.z=z;position.scale=scale;position.hw=folderSizes[i][0]*scale*.58+6;position.hh=folderSizes[i][1]*scale*.58+10;}
 const positions=folderPositions;
 for(let pass=0;pass<16;pass++){
  let moved=false;
  for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
   const a=positions[i],b=positions[j],dx=b.x-a.x,dy=b.y-a.y;
   const ox=a.hw+b.hw-Math.abs(dx),oy=a.hh+b.hh-Math.abs(dy);
   if(ox<=0||oy<=0)continue;
   moved=true;
   // Retained offsets keep a passing pair on its current side until clear.
   if(oy<ox){const shift=(oy+.5)*.5*(dy>=0?1:-1);a.y-=shift;b.y+=shift;}
   else{const shift=(ox+.5)*.5*(dx>=0?1:-1);a.x-=shift;b.x+=shift;}
  }
  for(const p of positions){p.x=Math.max(-w/2+p.hw,Math.min(w/2-p.hw,p.x));p.y=Math.max(-h/2+p.hh,Math.min(h/2-p.hh,p.y));}
  if(!moved)break;
 }
 for(let i=0;i<positions.length;i++){folderOffsets[i].x=positions[i].x-points[i][0];folderOffsets[i].y=positions[i].y-points[i][1];}
 return positions;
}
function orbitFrame(dt,now){const w=globeW,h=globeH;if(!w||!h)return;const dpr=globeDpr,motion=reduced.matches?0:Math.min(2.5,dt/16.67);
if(!down){yaw+=vx*motion;pitch+=vy*motion;const friction=Math.pow(.94,motion);vx*=friction;vy*=friction;if(Math.abs(vx)<.00001)vx=0;if(Math.abs(vy)<.00001)vy=0;if(!reduced.matches&&now-lastInteraction>=1500&&!hoveredCard&&!stage.contains(document.activeElement))yaw+=.002*motion;}else if(reduced.matches)vx=vy=0;
const mobile=w<520,rx=Math.min(w*(mobile?.31:.38),h*.57,340),ry=Math.min(h*.35,rx*(mobile?1.32:.84),205);projection.cy=Math.cos(yaw);projection.sy=Math.sin(yaw);projection.cp=Math.cos(pitch);projection.sp=Math.sin(pitch);projection.rx=rx;projection.ry=ry;
ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.lineWidth=.8;let frontCount=0,backCount=0;
for(const curve of globeCurves){let previous=project(curve[0][0],curve[0][1],curve[0][2],projectedA),current=projectedB;for(let k=1;k<curve.length;k++){const point=curve[k];project(point[0],point[1],point[2],current);const front=(previous[2]+current[2])*.5>0,segments=front?frontSegments:backSegments,index=(front?frontCount++:backCount++)*4;segments[index]=w/2+previous[0];segments[index+1]=h/2+previous[1];segments[index+2]=w/2+current[0];segments[index+3]=h/2+current[1];const swap=previous;previous=current;current=swap;}}
function strokeSegments(segments,count,color){ctx.beginPath();for(let i=0;i<count;i++){const index=i*4;ctx.moveTo(segments[index],segments[index+1]);ctx.lineTo(segments[index+2],segments[index+3]);}ctx.strokeStyle=color;ctx.stroke();}
strokeSegments(backSegments,backCount,'rgba(111,95,143,.075)');strokeSegments(frontSegments,frontCount,'rgba(111,95,143,.19)');
for(let i=0;i<sphere.length;i++)project(sphere[i][0],sphere[i][1],sphere[i][2],projectedFolders[i]);
const positions=separateFolders(projectedFolders,w,h,dt);depthOrder.sort((a,b)=>positions[a].z-positions[b].z||a-b);for(let rank=0;rank<depthOrder.length;rank++){const style=orbitCards[depthOrder[rank]].style,value=String(100+rank);if(style.zIndex!==value)style.zIndex=value;}
for(let i=0;i<positions.length;i++){const {x,y,z,scale}=positions[i],style=orbitCards[i].style,labelScale=String(Math.round(Math.max(1,(compact?1:.85)/scale)*100)/100),opacity=String(Math.round((.68+.32*(z+1)/2)*100)/100);if(style.getPropertyValue('--folder-label-scale')!==labelScale)style.setProperty('--folder-label-scale',labelScale);style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) scale(${scale})`;if(style.opacity!==opacity)style.opacity=opacity;}
globeDirty=false;}
// Cursor-responsive grid: a quiet base grid and a moving local highlight.
const root=document.documentElement;let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy,gridOn=0,gridTarget=0,lastGridX='',lastGridY='',lastGridOn='';
window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX;ty=e.clientY;gridTarget=1;});document.documentElement.addEventListener('pointerleave',()=>gridTarget=0);window.addEventListener('blur',()=>gridTarget=0);
function gridFrame(dt){const ease=reduced.matches?1:1-Math.pow(.87,Math.min(3,dt/16.67));gx+=(tx-gx)*ease;gy+=(ty-gy)*ease;gridOn+=(gridTarget-gridOn)*ease;const x=`${gx.toFixed(1)}px`,y=`${gy.toFixed(1)}px`,on=gridOn.toFixed(3);if(x!==lastGridX){root.style.setProperty('--gx',x);lastGridX=x;}if(y!==lastGridY){root.style.setProperty('--gy',y);lastGridY=y;}if(on!==lastGridOn){root.style.setProperty('--grid-on',on);lastGridOn=on;}}
// Memory cards share a continuous track. Only cached geometry is read per frame.
const gallery = $('#memoriesStage'), track = $('#memoriesTrack');
const lightbox = $('#memoryLightbox');
let memoryCards = [], galleryWidth = 0, cardWidth = 0, cardHeight = 0;
let memoryStep = 1, memoryPeriod = 1, memoryScroll = 0, memoryTarget = 0;
let memoryVelocity = 0, galleryDirty = true, galleryPointer = null;
let dragStartX = 0, dragStartY = 0, dragX = 0, dragTime = 0, galleryDragging = false;
let memoryClickUntil = 0, lastMemoryFocus = null;
let closingMemory = false, closeMemoryTimer = null, lightboxAnimation = null;
const modulo = (value, period) => ((value % period) + period) % period;
const imageObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(({target, isIntersecting}) => {
    if (!isIntersecting) return;
    target.src = target.dataset.src;
    imageObserver.unobserve(target);
  });
}, {root: gallery, rootMargin: '180px'}) : null;

function buildMemoryCards(count) {
  imageObserver?.disconnect();
  track.replaceChildren();
  memoryCards = Array.from({length: count}, (_, i) => {
    const memory = memories[i % memories.length];
    const el = document.createElement('article');
    el.className = 'memory-card';
    el.style.setProperty('--entry-delay', `${Math.min(i % 5, 4) * 65}ms`);
    const content = document.createElement('div');
    content.className = 'memory-content';
    const photo = document.createElement('button');
    photo.type = 'button';
    photo.className = 'memory-photo';
    photo.setAttribute('aria-label', `Open ${memory.title}${memory.placeholder ? ', placeholder' : ''}`);
    photo.setAttribute('aria-haspopup', 'dialog');
    const img = document.createElement('img');
    img.width = 960; img.height = 720; img.loading = 'lazy'; img.decoding = 'async';
    img.alt = memory.alt || memory.title;
    img.dataset.src = memory.photo;
    const hint = document.createElement('span');
    hint.className = 'memory-photo-hint'; hint.textContent = 'Open memory';
    hint.setAttribute('aria-hidden', 'true');
    photo.append(img, hint);
    img.addEventListener('error', () => {
      photo.classList.add('image-unavailable');
      hint.textContent = 'Photo unavailable · Open reflection';
    });
    photo.addEventListener('click', e => {
      if (e.detail === 0 || performance.now() > memoryClickUntil) openMemory(memory, photo);
    });
    photo.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType !== 'mouse' || galleryDragging) return;
      const rect = photo.getBoundingClientRect();
      photo.style.setProperty('--photo-x', `${(e.clientY-rect.top)/rect.height* -4+2}deg`);
      photo.style.setProperty('--photo-y', `${(e.clientX-rect.left)/rect.width* 4-2}deg`);
    });
    photo.addEventListener('pointerleave', () => {
      photo.style.setProperty('--photo-x', '0deg');
      photo.style.setProperty('--photo-y', '0deg');
    });
    photo.addEventListener('focus', () => {
      const x = modulo(i*memoryStep-memoryScroll+memoryPeriod/2, memoryPeriod)-memoryPeriod/2;
      if (Math.abs(x) > galleryWidth/2-cardWidth/2-20) {
        memoryVelocity = 0;
        memoryTarget = memoryScroll+x;
      }
    });
    const title = document.createElement('h3'); title.textContent = memory.title;
    const reflection = document.createElement('p'); reflection.textContent = memory.description;
    content.append(photo, title, reflection);
    if (memory.date) {
      const date = document.createElement('time');
      date.textContent = memory.date;
      if (memory.dateTime) date.dateTime = memory.dateTime;
      content.append(date);
    }
    el.append(content); track.append(el);
    if (imageObserver) imageObserver.observe(img); else img.src = memory.photo;
    return {el, photo, side: i % 2 === 0 ? -1 : 1};
  });
}

function measureGallery() {
  const w = gallery.clientWidth;
  if (!w) return;
  galleryWidth = w;
  // One card is measured before allocating enough copies for a seamless loop.
  if (!memoryCards.length && memories.length) buildMemoryCards(memories.length);
  if (!memoryCards.length) return;
  cardWidth = memoryCards[0].el.offsetWidth;
  const nextStep = cardWidth + (w < 680 ? 48 : 88);
  if (memoryStep > 1) {
    memoryScroll = memoryScroll/memoryStep*nextStep;
    memoryTarget = memoryTarget/memoryStep*nextStep;
  }
  memoryStep = nextStep;
  let count = memories.length * Math.ceil((Math.ceil(w/memoryStep)+4)/memories.length);
  if (count % 2) count *= 2;
  if (count !== memoryCards.length) buildMemoryCards(count);
  cardHeight = Math.max(...memoryCards.map(({el}) => el.offsetHeight));
  // Keep the staggered cards comfortably inside the track without a center obstacle.
  gallery.style.height = `${Math.ceil(cardHeight + 140)}px`;
  memoryPeriod = memoryStep*memoryCards.length;
  galleryDirty = false;
}
new ResizeObserver(() => { galleryDirty = true; }).observe(gallery);
document.fonts?.ready.then(() => { galleryDirty = true; });
if (!memories.length) {
  const empty = document.createElement('p');
  empty.className = 'memories-empty'; empty.textContent = 'Add your first memory in data.js.';
  track.append(empty);
  $('#memoriesPrev').disabled = $('#memoriesNext').disabled = true;
}

function moveMemories(amount) {
  memoryVelocity = 0;
  memoryTarget += amount;
}
$('#memoriesPrev').onclick = () => moveMemories(-memoryStep);
$('#memoriesNext').onclick = () => moveMemories(memoryStep);
gallery.addEventListener('wheel', e => {
  if (route !== 'memories' || lightbox.open || e.ctrlKey) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? galleryWidth : 1;
  moveMemories(Math.max(-memoryStep*2, Math.min(memoryStep*2, delta*unit)));
}, {passive: false});
gallery.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  if (e.key === 'Home' || e.key === 'End') {
    memoryVelocity = 0;
    const index = e.key === 'Home' ? 0 : memories.length-1;
    memoryTarget = memoryScroll + modulo(index*memoryStep-memoryScroll+memoryPeriod/2,memoryPeriod)-memoryPeriod/2;
  } else moveMemories(e.key === 'ArrowLeft' ? -memoryStep : memoryStep);
});
gallery.addEventListener('pointerdown', e => {
  if (e.button !== 0 || galleryPointer !== null) return;
  galleryPointer = e.pointerId;
  dragStartX = dragX = e.clientX; dragStartY = e.clientY; dragTime = performance.now();
  memoryTarget = memoryScroll; memoryVelocity = 0;
});
window.addEventListener('pointermove', e => {
  if (e.pointerId !== galleryPointer) return;
  const dx = e.clientX-dragX, now = performance.now();
  if (!galleryDragging && Math.abs(e.clientX-dragStartX) > 7 && Math.abs(e.clientX-dragStartX) > Math.abs(e.clientY-dragStartY)) {
    galleryDragging = true; gallery.classList.add('dragging');
    gallery.setPointerCapture(e.pointerId);
  }
  if (galleryDragging) {
    memoryTarget -= dx;
    memoryVelocity = reduced.matches ? 0 : Math.max(-2.2, Math.min(2.2, -dx/Math.max(8, now-dragTime)));
  }
  dragX = e.clientX; dragTime = now;
});
function finishMemoryDrag(e) {
  if (e.pointerId !== galleryPointer) return;
  if (galleryDragging) memoryClickUntil = performance.now()+350;
  if (e.type === 'pointercancel' || performance.now()-dragTime > 90) memoryVelocity = 0;
  galleryPointer = null; galleryDragging = false; gallery.classList.remove('dragging');
}
window.addEventListener('pointerup', finishMemoryDrag);
window.addEventListener('pointercancel', finishMemoryDrag);
gallery.addEventListener('lostpointercapture', finishMemoryDrag);
gallery.addEventListener('dragstart', e => e.preventDefault());
function memoriesFrame(t, dt) {
  if (galleryDirty) measureGallery();
  if (!memoryCards.length) return;
  const damping = 1-Math.exp(-dt/(galleryDragging ? 28 : 105));
  if (galleryPointer === null && !reduced.matches) {
    memoryTarget += memoryVelocity*dt;
    memoryVelocity *= Math.exp(-dt/190);
    if (Math.abs(memoryVelocity) < .004) memoryVelocity = 0;
  }
  memoryScroll += (memoryTarget-memoryScroll)*(reduced.matches ? 1 : damping);
  if (Math.abs(memoryTarget-memoryScroll) < .01) memoryScroll = memoryTarget;
  // Keep precision stable after many circuits, without a visible wrap.
  if (Math.abs(memoryScroll) > memoryPeriod*100) {
    const circuits = Math.trunc(memoryScroll/memoryPeriod)*memoryPeriod;
    memoryScroll -= circuits; memoryTarget -= circuits;
  }
  memoryCards.forEach(({el, photo, side}, i) => {
    const x = modulo(i*memoryStep-memoryScroll+memoryPeriod/2,memoryPeriod)-memoryPeriod/2;
    const y = side*30;
    el.style.transform = `translate3d(${galleryWidth/2+x-cardWidth/2}px,${y}px,0)`;
    const visible = Math.abs(x) < galleryWidth/2+cardWidth/2;
    el.inert = !visible;
    photo.tabIndex = visible ? 0 : -1;
    // Parallax is confined to the image; the caption's baseline never changes on hover.
    el.style.setProperty('--parallax', reduced.matches ? '0px' : `${Math.max(-5,Math.min(5,-x*.009))}px`);
  });

}

function openMemory(memory, source) {
  if (lightbox.open) return;
  memoryVelocity = 0; memoryTarget = memoryScroll;
  lastMemoryFocus = source; closingMemory = false;
  lightbox.classList.remove('closing');
  const img = $('#memoryOriginal');
  $('#memoryImageError').hidden = true;
  img.hidden = false; img.alt = memory.alt || memory.title;
  img.src = memory.original || memory.photo;
  $('#memoryTitle').textContent = memory.title;
  $('#memoryDescription').textContent = memory.description;
  const date = $('#memoryDate'); date.hidden = !memory.date; date.textContent = memory.date || '';
  date.removeAttribute('datetime');
  if (memory.dateTime) date.dateTime = memory.dateTime;
  lightbox.showModal(); document.body.style.overflow = 'hidden';
  $('#memories').classList.add('memory-paused');
  $('#closeMemory').focus();
  if (!reduced.matches) lightboxAnimation = $('.memory-expanded').animate(
    [{opacity:0,transform:'translateY(18px) scale(.98)'},{opacity:1,transform:'none'}],
    {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
}
$('#memoryOriginal').addEventListener('error', () => {
  $('#memoryOriginal').hidden = true; $('#memoryImageError').hidden = false;
});
function closeMemory(immediate = false) {
  if (!lightbox.open || closingMemory && !immediate) return;
  clearTimeout(closeMemoryTimer);
  lightboxAnimation?.cancel();
  const finish = () => {
    lightbox.close(); lightbox.classList.remove('closing'); closingMemory = false;
  };
  if (immediate || reduced.matches) finish();
  else {
    closingMemory = true; lightbox.classList.add('closing');
    closeMemoryTimer = setTimeout(finish, 180);
  }
}
$('#closeMemory').onclick = () => closeMemory();
lightbox.addEventListener('cancel', e => { e.preventDefault(); closeMemory(); });
let backdropDown = false;
lightbox.addEventListener('pointerdown', e => { backdropDown = e.target === lightbox; });
lightbox.addEventListener('click', e => { if (e.target === lightbox && backdropDown) closeMemory(); });
lightbox.addEventListener('close', () => {
  document.body.style.overflow = '';
  $('#memories').classList.remove('memory-paused');
  if (route === 'memories' && lastMemoryFocus?.isConnected) lastMemoryFocus.focus({preventScroll:true});
});
reduced.addEventListener('change', () => {
  memoryVelocity = 0;
  vx = vy = 0; globeDirty = true;
});
window.addEventListener('blur', () => {
  galleryPointer = null; galleryDragging = false; memoryVelocity = 0;
  gallery.classList.remove('dragging');
});
sync();
let prevFrame = performance.now(), memoriesWasActive = false;
function frame(t) {
  const dt = Math.min(40, t-prevFrame); prevFrame = t;
  const active = !document.hidden && route === 'memories' && !lightbox.open;
  if (memoriesWasActive && !active) {
    memoryVelocity = 0; galleryPointer = null; galleryDragging = false;
    gallery.classList.remove('dragging');
  }
  if (memoriesWasActive !== active) $('#memories').classList.toggle('memory-paused', !active);
  memoriesWasActive = active;
  if (!document.hidden) {
    gridFrame(dt);
    const globeVisible = route === 'home' && !dialog.open && !lightbox.open;
    const momentum = !reduced.matches && !down && (Math.abs(vx) > .00001 || Math.abs(vy) > .00001);
    const autoRotate = !reduced.matches && !down && t-lastInteraction >= 1500 && !hoveredCard && !stage.contains(document.activeElement);
    if (globeVisible && (globeDirty || momentum || autoRotate)) orbitFrame(dt,t);
    if (active) memoriesFrame(t, dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
