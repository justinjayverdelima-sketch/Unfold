import {configured,config,getClient,node,publicImage,safeLink} from './lib/client.js';
let published=null;
try{
 if(configured()){
  const sb=getClient(),signal=AbortSignal.timeout(6000);
  const results=await Promise.all([
   sb.from('chapters').select('*').order('sort_order').abortSignal(signal),
   sb.from('projects').select('*').order('sort_order').order('id').limit(500).abortSignal(signal),
   sb.from('memories').select('*').order('sort_order').order('id').limit(500).abortSignal(signal),
   sb.from('profile').select('*').maybeSingle().abortSignal(signal),
   sb.from('media').select('id,project_id,memory_id,profile_id,alt').order('created_at').limit(1000).abortSignal(signal)
  ]);
  if(results.some(r=>r.error))throw Error('Archive unavailable');
  const [sections,projects,gallery,profile,media]=results.map(r=>r.data);
  published={sections,projects,profile,media};
  // The globe keeps its eight stable route identifiers and existing motion.
  for(const c of chapters){const row=sections.find(s=>s.slug===c.id);c.description=row?.description||'';c.subtitle=row?.subtitle||'';if(row)c.title=row.title;}
  memories.splice(0,memories.length,...gallery.flatMap(m=>{
   const image=media.find(x=>x.memory_id===m.id);if(!image)return [];
   return [{id:m.id,title:m.title,description:[m.description,m.reflection].filter(Boolean).join('\n\n'),photo:publicImage(image.id),original:publicImage(image.id),alt:image.alt||m.title,date:m.occurred_on||m.academic_year,dateTime:m.occurred_on||undefined,placeholder:false}];
  }));
 }
}catch{console.warn('Published archive unavailable. Local preview remains available.');}

function image(media){const img=node('img');img.src=publicImage(media.id);img.alt=media.alt||'';img.loading='lazy';img.decoding='async';img.className='published-image';return img;}
window.addEventListener('unfold:chapter',e=>{
 document.querySelector('#publishedProjects')?.remove();if(!published)return;
 const placeholder=document.querySelector('.detail-copy .placeholder');if(placeholder)placeholder.hidden=true;
 const entries=published.projects.filter(p=>p.chapter_slug===e.detail.id);
 const list=node('div',undefined,'published-projects');list.id='publishedProjects';
 for(const p of entries){const item=node('article',undefined,'published-project');item.append(node('h3',p.title));if(p.occurred_on||p.academic_year)item.append(node('p',p.occurred_on||p.academic_year,'support-date'));for(const m of published.media.filter(m=>m.project_id===p.id))item.append(image(m));for(const text of [p.description,p.reflection])if(text)item.append(node('p',text));list.append(item);}
 document.querySelector('.detail-copy').append(list);
});

// About Me uses the same published-only profile and scoped media delivery.
const about=published?.profile||aboutProfile;
for(const [key,id] of [['display_name','aboutName'],['bio','aboutIntroduction'],['background','aboutBackground'],['interests','aboutInterests'],['skills','aboutSkills'],['ambitions','aboutAmbitions'],['closing_message','aboutClosing']]){
 const target=document.getElementById(id);target.textContent=about[key]||'';
 if(target.parentElement.matches('.about-note,.about-closing'))target.parentElement.hidden=!about[key];
}
const portrait=published?.profile&&published.media.filter(m=>m.profile_id===published.profile.id).at(-1);
if(portrait){
 const img=document.getElementById('aboutPortrait');img.src=publicImage(portrait.id);img.alt=portrait.alt||'Portrait';
 document.getElementById('aboutPortraitCaption').hidden=true;
 img.addEventListener('error',()=>{img.src='assets/about/portrait-placeholder.svg';img.alt='Portrait unavailable';document.getElementById('aboutPortraitCaption').hidden=false;},{once:true});
}

if(published?.profile){
 const p=published.profile,panel=document.querySelector('.contact-panel'),intro=panel.querySelector('p');
 intro.textContent=p.contact_description||'';const holder=panel.querySelector('.contact-placeholder');holder.replaceChildren();holder.className='published-contact';
 if(p.display_name)holder.append(node('p',p.display_name));
 if(p.bio){const bio=node('div',undefined,'published-bio');bio.append(node('h3','About Me'),node('p',p.bio));holder.append(bio);}
 if(p.public_email){const a=node('a',p.public_email);a.href='mailto:'+encodeURIComponent(p.public_email);holder.append(a);}
 const website=safeLink(p.website);if(website){const a=node('a','Website');a.href=website;a.rel='noopener noreferrer';holder.append(a);}
 for(const m of published.media.filter(m=>m.profile_id===p.id))holder.append(image(m));
}
if(published?.sections.some(s=>s.slug==='contact')&&config.turnstileSiteKey){
 const panel=document.querySelector('.contact-panel'),form=node('form',undefined,'public-contact-form');form.id='contactForm';
 for(const [name,label,type,max]of [['name','Name','text',100],['email','Email address','email',254],['message','Message','textarea',4000]]){
  const labelEl=node('label',label),input=node(type==='textarea'?'textarea':'input');input.name=name;input.required=true;input.maxLength=max;if(type!=='textarea')input.type=type;else input.minLength=10;labelEl.append(input);form.append(labelEl);
 }
 const trap=node('input');trap.name='website';trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');trap.className='contact-honeypot';form.append(trap);
 const captcha=node('div'),button=node('button','Send message'),status=node('p',undefined,'contact-form-status');button.type='submit';button.disabled=true;status.setAttribute('role','status');form.append(captcha,button,status);panel.append(form);
 let token='',widget,started=false;
 function init(){if(started||location.hash!=='#contact')return;started=true;const script=node('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>{widget=window.turnstile.render(captcha,{sitekey:config.turnstileSiteKey,action:'contact',callback:t=>{token=t;button.disabled=false;},'expired-callback':()=>{token='';button.disabled=true;}});};script.onerror=()=>{status.textContent='Message verification is unavailable. Please try again later.';};document.head.append(script);}
 window.addEventListener('hashchange',init);init();
 form.onsubmit=async e=>{
  e.preventDefault();if(!token||!form.reportValidity())return;button.disabled=true;status.textContent='Sending…';
  try{const values=Object.fromEntries(new FormData(form));const r=await fetch(config.supabaseUrl+'/functions/v1/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,token})});if(!r.ok)throw Error();form.reset();status.textContent='Your message has been sent.';}
  catch{status.textContent='Unable to send your message. Please try again later.';}
  finally{token='';window.turnstile.reset(widget);}
 };
}
// Bootstrap the unchanged animation/navigation script after published data is ready.
const script=document.createElement('script');script.src=new URL('./script.js',import.meta.url).href;document.body.append(script);
