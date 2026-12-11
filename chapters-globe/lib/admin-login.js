import {config,getClient,requireAdmin,node} from './client.js';

let turnstileReady;
function loadTurnstile() {
  if(window.turnstile)return Promise.resolve(window.turnstile);
  return turnstileReady??=new Promise((resolve,reject)=>{
    const existing=document.querySelector('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
    const script=existing||node('script');
    script.addEventListener('load',()=>window.turnstile?resolve(window.turnstile):reject(Error()),{once:true});
    script.addEventListener('error',()=>{turnstileReady=undefined;reject(Error());},{once:true});
    if(!existing){script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;document.head.append(script);}
  });
}

// Both entry points require Auth and the trusted administrator RPC. The hidden
// gesture is an entry point, never an authorization boundary.
export function mountAdminLogin(form) {
  const fieldset=form.querySelector('fieldset'),password=form.elements.password;
  const status=form.querySelector('[role="status"]'),toggle=form.querySelector('[data-password-toggle]');
  const captcha=form.querySelector('[data-captcha]');
  let sb,active=false,busy=false,epoch=0,token='',widget;
  function clearPassword(){password.value='';password.type='password';toggle.textContent='Show';toggle.setAttribute('aria-label','Show password');toggle.setAttribute('aria-pressed','false');}
  function removeCaptcha(){token='';if(widget!==undefined){window.turnstile?.remove(widget);widget=undefined;}}
  toggle.addEventListener('click',()=>{const show=password.type==='password';password.type=show?'text':'password';toggle.textContent=show?'Hide':'Show';toggle.setAttribute('aria-label',show?'Hide password':'Show password');toggle.setAttribute('aria-pressed',String(show));});
  async function activate(){
    active=true;const current=++epoch;status.classList.remove('error');fieldset.disabled=true;
    try{sb=getClient(true);}catch{status.textContent='Private access is not configured yet.';return;}
    status.textContent=busy?'Finishing the previous request…':'';
    try{
      if(config.turnstileSiteKey){
        status.textContent='Preparing verification…';const api=await loadTurnstile();
        if(!active||current!==epoch)return;
        removeCaptcha();widget=api.render(captcha,{sitekey:config.turnstileSiteKey,action:'login',callback:t=>{token=t;},'expired-callback':()=>{token='';},'error-callback':()=>{token='';status.textContent='Verification is unavailable. Please try again later.';}});
        status.textContent=busy?'Finishing the previous request…':'';
      }
      if(!active||current!==epoch)return;fieldset.disabled=busy;
      requireAdmin().then(()=>{if(active&&current===epoch&&!busy)location.replace('/admin/');}).catch(()=>{});
    }catch{if(active&&current===epoch)status.textContent='Verification is unavailable. Please try again later.';}
  }
  function deactivate(){active=false;epoch++;clearPassword();removeCaptcha();fieldset.disabled=true;status.textContent='';}
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!active||!sb||busy||!form.reportValidity())return;
    const current=epoch;busy=true;fieldset.disabled=true;status.classList.remove('error');status.textContent='Signing in…';
    try{
      if(config.turnstileSiteKey&&!token)throw Error();
      const result=await sb.auth.signInWithPassword({email:form.elements.email.value.trim(),password:password.value,options:{captchaToken:token||undefined}});
      if(result.error)throw result.error;
      await requireAdmin();
      if(!active||current!==epoch){await sb.auth.signOut({scope:'local'}).catch(()=>{});return;}
      clearPassword();location.replace('/admin/');
    }catch{
      await sb.auth.signOut({scope:'local'}).catch(()=>{});
      if(active&&current===epoch){clearPassword();status.textContent='Unable to sign in. Check your details and try again.';status.classList.add('error');token='';if(widget!==undefined)window.turnstile?.reset(widget);}
    }finally{busy=false;if(active){fieldset.disabled=false;if(current!==epoch)status.textContent='';else if(status.classList.contains('error'))password.focus();}}
  });
  return {activate,deactivate};
}
