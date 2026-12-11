import {clients,json,uuid} from '../_shared/core.ts';
Deno.serve(async req=>{
 if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);
 try {
  const id=new URL(req.url).searchParams.get('id')||'';if(!uuid.test(id))return json({error:'Not found'},404);
  const {caller,service}=clients();
  // The anonymous client is subject to published-media RLS, including parent status.
  const row=await caller.from('media').select('object_path').eq('id',id).single();
  if(row.error)return json({error:'Not found'},404);
  const file=await service.storage.from('unfold-media').download(row.data.object_path);if(file.error)return json({error:'Not found'},404);
  // Recheck after download to narrow an unpublish race. No signed URLs or CDN cache.
  const visible=await caller.from('media').select('id').eq('id',id).single();if(visible.error)return json({error:'Not found'},404);
  return new Response(req.method==='HEAD'?null:file.data,{headers:{'Content-Type':'image/webp','Content-Disposition':'inline; filename="unfold.webp"','Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
 }catch{return json({error:'Not found'},404);}
});
