const trigger=document.querySelector('#privateAccessTrigger');
const dialog=document.querySelector('#privateAccess');
const form=document.querySelector('#privateAccessForm');
let first=0,count=0,controller,loading,closeTimer,previousOverflow='',backdropDown=false;
function resetGesture(){first=0;count=0;}
async function openLogin(){
  if(dialog.open)return;
  clearTimeout(closeTimer);dialog.classList.remove('closing');
  previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.showModal();
  try{
    const module=await (loading??=import('./lib/admin-login.js'));
    if(!dialog.open||dialog.classList.contains('closing'))return;
    controller??=module.mountAdminLogin(form);await controller.activate();
    if(dialog.open&&!dialog.classList.contains('closing')&&!form.querySelector('fieldset').disabled)form.elements.email.focus({preventScroll:true});
  }catch{loading=undefined;form.querySelector('[role="status"]').textContent='Private access is unavailable. Please try again later.';}
}
function closeLogin(){
  if(!dialog.open||dialog.classList.contains('closing'))return;
  controller?.deactivate();dialog.classList.add('closing');
  const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:180;
  closeTimer=setTimeout(()=>{dialog.close();dialog.classList.remove('closing');},delay);
}
trigger.addEventListener('click',()=>{
  const now=performance.now();
  if(!count||now-first>1500){first=now;count=1;}else count++;
  if(count===3){resetGesture();openLogin();}
});
trigger.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)trigger.click();}
});
// A click elsewhere breaks the consecutive sequence; touch produces a single
// native click, so no pointer/click double counting or double-tap zoom is needed.
document.addEventListener('click',e=>{if(e.target!==trigger)resetGesture();},true);
window.addEventListener('blur',resetGesture);
document.addEventListener('visibilitychange',resetGesture);
dialog.querySelector('.private-access-close').addEventListener('click',closeLogin);
dialog.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const controls=[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex],iframe')]
    .filter(el=>!el.matches(':disabled')&&el.tabIndex>=0&&el.getClientRects().length);
  const first=controls[0],last=controls.at(-1);
  if(!first){e.preventDefault();return;}
  if((e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
  }
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeLogin();});
dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog;});
dialog.addEventListener('click',e=>{if(e.target===dialog&&backdropDown)closeLogin();backdropDown=false;});
dialog.addEventListener('close',()=>{controller?.deactivate();document.body.style.overflow=previousOverflow;resetGesture();trigger.focus({preventScroll:true});});
