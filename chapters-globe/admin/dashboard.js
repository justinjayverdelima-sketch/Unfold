import {getClient,requireAdmin,node} from '../lib/client.js';
import {prepareImage} from '../lib/images.js';
const $=s=>document.querySelector(s);let sb;
let section='first-year',rows=[],chapters=[],profile=null,current=null,currentMedia=[],busy=false,locked=false;
const profileFields=['display_name','bio','background','interests','skills','ambitions','closing_message','contact_description','public_email','website'];
let profileMedia=[],profileSaving=false;
const urls=new Set();
function objectUrl(blob){const u=URL.createObjectURL(blob);urls.add(u);return u;}
function revokeImages(){urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();}
function message(text,error=false){$('#adminStatus').textContent=text;$('#adminStatus').classList.toggle('error',error);}
function lock(){locked=true;$('#dashboard').hidden=true;$('#gate').hidden=false;$('#gate').textContent='Please sign in again.';revokeImages();location.replace('/admin/login/');}
async function guard(){try{return await requireAdmin();}catch{lock();throw Error('Please sign in again.');}}
function kind(){return section==='memories'?'memories':'projects';}
function relation(type=kind()){return type==='projects'?'project_id':type==='memories'?'memory_id':'profile_id';}
function ensure(result){if(result.error)throw Error('The change could not be saved. Reload and try again.');return result.data;}
async function mediaFor(type,id){return ensure(await sb.from('media').select('*').eq(relation(type),id).order('created_at'));}
// Use fetch for DELETE query parameters; FunctionsClient.invoke has no query option.
async function deleteImage(id){
 await guard();const {data:{session}}=await sb.auth.getSession();
 const {config}=await import('../config.js');
 const r=await fetch(`${config.supabaseUrl}/functions/v1/admin-media?id=${encodeURIComponent(id)}`,{method:'DELETE',headers:{Authorization:`Bearer ${session.access_token}`,apikey:config.publishableKey}});
 if(!r.ok)throw Error('Image removal failed.');
}
async function load(){
 await guard();revokeImages();current=null;
 const active=chapters.find(c=>c.slug===section);$('#sectionTitle').textContent=active?.title||section;
 const f=$('#chapterForm');for(const k of ['title','subtitle','description'])f.elements[k].value=active?.[k]||'';
 $('#messagesArea').hidden=true;$('#contentArea').hidden=false;
 $('#profileArea').hidden=!['about-me','contact'].includes(section);$('#entriesArea').hidden=['about-me','contact'].includes(section);
 if(!$('#profileArea').hidden){
  profile=ensure(await sb.from('profile').select('*').single());
  for(const k of profileFields)$('#profileForm').elements[k].value=profile?.[k]||'';
  $('#aboutProfileFields').hidden=section!=='about-me';$('#contactProfileFields').hidden=section!=='contact';
  $('#profileHeading').textContent=section==='about-me'?'Behind the Pages':'Contact details';
  $('#profileState').textContent='Profile: '+profile.status+'. About Me and Contact share this profile and its publication state.';
  $('#profileUpload').value='';profileMedia=await mediaFor('profile',profile.id);$('#profileImages').replaceChildren();
  for(const m of profileMedia)$('#profileImages').append(await imageFigure(m,false));
  $('#removeProfilePortrait').hidden=!profileMedia.length;
  return;
 }
 $('#entriesHeading').textContent=section==='memories'?'Memories':'Projects';
 let q=sb.from(kind()).select('*').order('sort_order').order('id');if(kind()==='projects')q=q.eq('chapter_slug',section);
 rows=ensure(await q);const list=$('#entries');list.replaceChildren();
 if(!rows.length)list.append(node('p','No entries yet. Create a draft to begin.','support'));
 rows.forEach((row,index)=>{
  const el=node('article',undefined,'entry-row'),copy=node('div'),actions=node('div',undefined,'actions');
  copy.append(node('h3',row.title),node('small',`${row.status} · ${row.occurred_on||row.academic_year||'No date'}`));
  const edit=node('button','Edit');edit.type='button';edit.onclick=()=>editEntry(row).catch(e=>message(e.message,true));
  const up=node('button','Move up');up.disabled=index===0;up.onclick=()=>reorder(index,-1).catch(e=>message(e.message,true));
  const down=node('button','Move down');down.disabled=index===rows.length-1;down.onclick=()=>reorder(index,1).catch(e=>message(e.message,true));
  const remove=node('button','Delete','danger');remove.onclick=async()=>{
   if(!confirm(`Delete “${row.title}” and its images?`))return;
   try{await guard();for(const m of await mediaFor(kind(),row.id))await deleteImage(m.id);ensure(await sb.from(kind()).delete().eq('id',row.id).select('id').single());await load();message('Entry deleted.');}catch(e){message(e.message,true);}
  };
  actions.append(edit,up,down,remove);el.append(copy,actions);list.append(el);
 });
}
async function reorder(index,direction){
 await guard();const ids=rows.map(r=>r.id);[ids[index],ids[index+direction]]=[ids[index+direction],ids[index]];
 ensure(await sb.rpc('reorder_entries',{kind:kind(),ids}));await load();message('Order saved.');
}
async function imageFigure(media,allowDelete){
 const figure=node('figure'),img=node('img');img.alt=media.alt||'Entry image';
 const result=await sb.storage.from('unfold-media').download(media.object_path);
 if(result.error){figure.append(node('p','Image unavailable.'));return figure;}
 img.src=objectUrl(result.data);figure.append(img);
 if(allowDelete){const button=node('button','Remove image');button.type='button';button.onclick=async()=>{if(!confirm('Remove this image?'))return;try{await deleteImage(media.id);currentMedia=currentMedia.filter(m=>m.id!==media.id);figure.remove();}catch(e){$('#editorStatus').textContent=e.message;}};figure.append(button);}
 return figure;
}
async function editEntry(row=null){
 await guard();current=row;currentMedia=row?await mediaFor(kind(),row.id):[];
 const f=$('#entryForm');f.reset();$('#entryImages').replaceChildren();$('#editorStatus').textContent='';
 $('#editorTitle').textContent=row?'Edit entry':'New entry';
 for(const k of ['title','description','reflection','occurred_on','academic_year','sort_order'])f.elements[k].value=row?.[k]??(k==='sort_order'?Math.min(100000,Math.max(0,...rows.map(r=>r.sort_order))+10):'');
 $('#upload').multiple=kind()==='projects';
 $('#editor').showModal();
 for(const media of currentMedia)$('#entryImages').append(await imageFigure(media,true));
}
$('#newEntry').onclick=()=>editEntry().catch(e=>message(e.message,true));
$('#closeEditor').onclick=()=>{if(!busy)$('#editor').close();};
$('#editor').addEventListener('cancel',e=>{if(busy)e.preventDefault();});
$('#closePreview').onclick=()=>$('#preview').close();
function simplePreview(title,description,reflection){
 $('#previewTitle').textContent=title;$('#previewDate').textContent='';$('#previewImages').replaceChildren();$('#previewDescription').textContent=description;$('#previewReflection').textContent=reflection;$('#preview').showModal();
}
$('#previewSection').onclick=()=>{const f=$('#chapterForm');simplePreview(f.elements.title.value,f.elements.subtitle.value,f.elements.description.value);};
$('#previewProfile').onclick=async()=>{
 try{
  const f=$('#profileForm');
  const fields=section==='about-me'?['background','interests','skills','ambitions','closing_message']:['contact_description','public_email','website'];
  simplePreview(f.elements.display_name.value||'Your name',f.elements.bio.value,fields.map(k=>f.elements[k].value).filter(Boolean).join('\n\n'));
  const file=$('#profileUpload').files[0];
  if(file){const img=node('img');img.alt='Unsaved portrait preview';img.src=objectUrl(await prepareImage(file));$('#previewImages').append(img);}
  else for(const m of profileMedia)$('#previewImages').append(await imageFigure(m,false));
 }catch(e){message(e.message,true);}
};
$('#previewEntry').onclick=async()=>{
 try{
  const f=$('#entryForm');$('#previewTitle').textContent=f.elements.title.value||'Untitled draft';
  $('#previewDescription').textContent=f.elements.description.value;$('#previewReflection').textContent=f.elements.reflection.value;
  $('#previewDate').textContent=f.elements.occurred_on.value||f.elements.academic_year.value;$('#previewImages').replaceChildren();
  for(const m of currentMedia)$('#previewImages').append(await imageFigure(m,false));
  for(const file of $('#upload').files){const img=node('img');img.alt='Unsaved image preview';img.src=objectUrl(await prepareImage(file));$('#previewImages').append(img);}
  $('#preview').showModal();
 }catch(e){$('#editorStatus').textContent=e.message;}
};
$('#entryForm').onsubmit=async e=>{
 e.preventDefault();if(busy||!e.target.reportValidity())return;busy=true;
 const f=e.target,buttons=[...f.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);$('#editorStatus').textContent='Saving…';
 try{
  await guard();const type=kind(),status=e.submitter?.value==='published'?'published':'draft';
  const payload=Object.fromEntries(['title','description','reflection','academic_year'].map(k=>[k,f.elements[k].value.trim()]));
  payload.occurred_on=f.elements.occurred_on.value||null;payload.sort_order=Number(f.elements.sort_order.value);payload.status='draft';if(type==='projects')payload.chapter_slug=section;
  let q=current?sb.from(type).update(payload).eq('id',current.id).eq('updated_at',current.updated_at):sb.from(type).insert(payload);
  current=ensure(await q.select('*').single());
  const files=[...$('#upload').files];if(type==='memories'&&files.length>1)throw Error('Choose one photo per memory.');
  // Upload before publishing; no draft image can inherit a published parent's visibility.
  for(const file of files){const body=new FormData();body.set('file',await prepareImage(file),'image.webp');body.set('kind',type);body.set('entryId',current.id);body.set('alt',payload.title);ensure(await sb.functions.invoke('admin-media',{body}));}
  if(files.length&&$('#replaceImages').checked)for(const m of currentMedia)await deleteImage(m.id);
  currentMedia=await mediaFor(type,current.id);$('#upload').value='';
  if(status==='published'&&type==='memories'&&!currentMedia.length)throw Error('Add a photo before publishing this memory.');
  if(status==='published')current=ensure(await sb.from(type).update({status}).eq('id',current.id).eq('updated_at',current.updated_at).select('*').single());
  $('#editor').close();await load();message(status==='published'?'Entry published.':'Draft saved.');
 }catch(e){$('#editorStatus').textContent=e.message;message('The entry remains a draft if publishing did not finish.',true);}
 finally{busy=false;buttons.forEach(b=>b.disabled=false);}
};
$('#chapterForm').onsubmit=async e=>{
 e.preventDefault();try{await guard();const f=e.target;ensure(await sb.from('chapters').update({title:f.elements.title.value.trim(),subtitle:f.elements.subtitle.value.trim(),description:f.elements.description.value.trim(),status:e.submitter.value}).eq('slug',section).select('slug').single());chapters=ensure(await sb.from('chapters').select('*').order('sort_order'));await load();message('Section saved.');}catch(e){message(e.message,true);}
};
$('#profileForm').onsubmit=async e=>{
 e.preventDefault();if(profileSaving||!e.target.reportValidity())return;
 profileSaving=true;const f=e.target,buttons=[...f.querySelectorAll('button')],status=e.submitter?.value==='published'?'published':'draft';
 buttons.forEach(b=>b.disabled=true);$('#section').disabled=true;$('#showMessages').disabled=true;message('Saving profile...');
 try{
  await guard();const payload=Object.fromEntries(profileFields.map(k=>[k,f.elements[k].value.trim()]));
  if(payload.website&&!payload.website.startsWith('https://'))throw Error('Use an HTTPS website URL.');
  // Keep every text change and new portrait private until the full save succeeds.
  payload.status='draft';profile=ensure(await sb.from('profile').update(payload).eq('id',profile.id).eq('updated_at',profile.updated_at).select('*').single());
  const file=$('#profileUpload').files[0];
  if(file){
   const oldMedia=await mediaFor('profile',profile.id),body=new FormData();
   body.set('file',await prepareImage(file),'portrait.webp');body.set('kind','profile');body.set('entryId',profile.id);body.set('alt',payload.display_name?'Portrait of '+payload.display_name:'Portrait');
   ensure(await sb.functions.invoke('admin-media',{body}));
   $('#profileUpload').value='';
   // Existing portraits are removed only after their replacement is stored.
   for(const m of oldMedia)await deleteImage(m.id);
  }
  if(status==='published')profile=ensure(await sb.from('profile').update({status}).eq('id',profile.id).eq('updated_at',profile.updated_at).select('*').single());
  await load();message(status==='published'?'Profile published.':'Profile draft saved.');
 }catch(e){message(e.message+' Profile remains a draft if publishing did not finish.',true);}
 finally{profileSaving=false;buttons.forEach(b=>b.disabled=false);$('#section').disabled=false;$('#showMessages').disabled=false;}
};
$('#removeProfilePortrait').onclick=async()=>{
 if(profileSaving||!confirm('Remove the portrait? The shared profile will become a draft.'))return;
 profileSaving=true;$('#removeProfilePortrait').disabled=true;
 try{
  await guard();profile=ensure(await sb.from('profile').update({status:'draft'}).eq('id',profile.id).eq('updated_at',profile.updated_at).select('*').single());
  for(const m of await mediaFor('profile',profile.id))await deleteImage(m.id);
  await load();message('Portrait removed. Profile is a draft.');
 }catch(e){message(e.message,true);}finally{profileSaving=false;$('#removeProfilePortrait').disabled=false;}
};
$('#section').onchange=async e=>{section=e.target.value;try{await load();message('');}catch(e){message(e.message,true);}};
$('#showMessages').onclick=async()=>{
 try{
  await guard();$('#contentArea').hidden=true;$('#messagesArea').hidden=false;$('#messages').replaceChildren();
  const messages=ensure(await sb.from('contact_messages').select('*').order('created_at',{ascending:false}).limit(200));
  if(!messages.length)$('#messages').append(node('p','No messages.','support'));
  for(const m of messages){
   const box=node('article',undefined,'message');box.append(node('h2',m.name),node('p',m.email),node('p',m.message),node('p',`${m.status} · ${new Date(m.created_at).toLocaleString()}`,'support'));
   const actions=node('div',undefined,'actions');
   for(const state of ['read','unread','archived']){const button=node('button',`Mark ${state}`);button.onclick=async()=>{try{await guard();ensure(await sb.from('contact_messages').update({status:state}).eq('id',m.id));$('#showMessages').click();}catch(e){message(e.message,true);}};actions.append(button);}
   const del=node('button','Delete','danger');del.onclick=async()=>{if(!confirm('Delete this message?'))return;try{await guard();ensure(await sb.from('contact_messages').delete().eq('id',m.id));$('#showMessages').click();}catch(e){message(e.message,true);}};actions.append(del);box.append(actions);$('#messages').append(box);
  }
 }catch(e){message(e.message,true);}
};
$('#logout').onclick=async()=>{
 $('#logout').disabled=true;$('#dashboard').hidden=true;revokeImages();
 try{const r=await sb.auth.signOut({scope:'global'});if(r.error)throw r.error;sessionStorage.removeItem('unfold-admin-session');location.replace('/admin/login/');}
 catch{$('#gate').hidden=false;$('#gate').textContent='Could not revoke the server session. Reconnect and reload to retry logout.';}
};
try{sb=getClient(true);await guard();chapters=ensure(await sb.from('chapters').select('*').order('sort_order'));await load();$('#gate').hidden=true;$('#dashboard').hidden=false;}catch{lock();}
sb?.auth.onAuthStateChange((event,session)=>{if(!session||event==='SIGNED_OUT')setTimeout(lock,0);});
setInterval(()=>{if(!locked)guard().catch(()=>{});},60000);
window.addEventListener('focus',()=>{if(!locked)guard().catch(()=>{});});
window.addEventListener('pagehide',revokeImages);
