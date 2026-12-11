import { createClient } from '../assets/vendor/supabase.js';
import { config } from '../config.js';
export { config };
export function configured() {
  if (!config.projectRef || !config.supabaseUrl || !config.publishableKey) return false;
  const url=new URL(config.supabaseUrl);
  if (config.projectName!=='UNFOLD'||url.origin!==`https://${config.projectRef}.supabase.co`||!/^sb_publishable_/.test(config.publishableKey)) throw Error('Invalid UNFOLD public configuration.');
  return true;
}
export function requireHttps() {
  if(location.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) throw Error('HTTPS is required.');
}
let admin,publicClient;
export function getClient(isAdmin=false) {
  requireHttps();
  if(!configured())throw Error('UNFOLD backend is not configured.');
  if(isAdmin)return admin??=createClient(config.supabaseUrl,config.publishableKey,{auth:{storage:sessionStorage,storageKey:'unfold-admin-session',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  return publicClient??=createClient(config.supabaseUrl,config.publishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
export async function requireAdmin() {
  const sb=getClient(true);
  const {data:{user},error}=await sb.auth.getUser();
  if(error||!user)throw Error('Authentication required.');
  const result=await sb.rpc('is_admin');
  if(result.error||result.data!==true)throw Error('Authentication required.');
  return sb;
}
export function publicImage(id) {
  return `${config.supabaseUrl}/functions/v1/public-media?id=${encodeURIComponent(id)}`;
}
export function node(tag,text,className) {
  const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;
}
export function safeLink(value) {
  try{const u=new URL(value);return u.protocol==='https:'?u.href:'';}catch{return '';}
}
