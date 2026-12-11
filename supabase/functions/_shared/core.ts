import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function env(name:string){const v=Deno.env.get(name);if(!v)throw Error('Server configuration required');return v;}
export function clients(token?:string){
 const url=env('SUPABASE_URL');
 return {
  caller:createClient(url,env('SUPABASE_ANON_KEY'),{auth:{persistSession:false},global:token?{headers:{Authorization:token}}:undefined}),
  service:createClient(url,env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false}})
 };
}
export function cors(req:Request){
 const origin=req.headers.get('origin')||'';
 const allowed=env('ALLOWED_ORIGINS').split(',').map(s=>s.trim());
 if(!allowed.includes(origin))throw Error('Origin not allowed');
 return {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info, x-supabase-api-version, x-region','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS','Vary':'Origin','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
}
export function json(data:unknown,status=200,headers:Record<string,string>={}){return new Response(JSON.stringify(data),{status,headers:{...headers,'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
export async function boundedBody(req:Request,max:number){
 const reader=req.body?.getReader();if(!reader)return new Uint8Array();
 const chunks:Uint8Array[]=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('Request too large');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}return bytes;
}
export async function admin(req:Request){
 const token=req.headers.get('authorization');if(!token?.startsWith('Bearer '))throw Error('Denied');
 const c=clients(token);const user=await c.caller.auth.getUser(token.slice(7));
 if(user.error||!user.data.user)throw Error('Denied');
 const result=await c.caller.rpc('is_admin');if(result.error||result.data!==true)throw Error('Denied');
 return c;
}
