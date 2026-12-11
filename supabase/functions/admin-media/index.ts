import {admin,cors,json,uuid,boundedBody} from '../_shared/core.ts';
import {canonicalWebp,initializeMediaDecoder} from '../_shared/decode-webp.ts';
await initializeMediaDecoder(await Deno.readFile(new URL('./x86/magick.wasm',import.meta.resolve('@imagemagick/magick-wasm'))));
Deno.serve(async req=>{
 let headers:Record<string,string>={};
 try {
  headers=cors(req);if(req.method==='OPTIONS')return new Response(null,{headers});
  const {caller,service}=await admin(req);
  if(req.method==='POST'){
   if(Number(req.headers.get('content-length'))>2200000)return json({error:'Upload too large'},413,headers);
   const bytesBody=await boundedBody(req,2200000);
   const body=await new Request(req.url,{method:'POST',headers:req.headers,body:bytesBody}).formData();const file=body.get('file');const kind=String(body.get('kind'));const id=String(body.get('entryId'));
   if(!uuid.test(id)||!['projects','memories','profile'].includes(kind)||!(file instanceof File)||file.type!=='image/webp'||file.size>2097152)return json({error:'Invalid image'},400,headers);
   let bytes:Uint8Array;
   try{bytes=canonicalWebp(new Uint8Array(await file.arrayBuffer()));}catch{return json({error:'Invalid image'},400,headers);}
   const parent=await caller.from(kind).select('id,status').eq('id',id).single();
   if(parent.error||parent.data.status!=='draft')return json({error:'Save the entry as a draft before changing images.'},409,headers);
   const mediaId=crypto.randomUUID(),objectPath=mediaId+'.webp';
   const upload=await service.storage.from('unfold-media').upload(objectPath,bytes,{contentType:'image/webp',cacheControl:'0',upsert:false});
   if(upload.error)throw upload.error;
   const relation=kind==='projects'?'project_id':kind==='memories'?'memory_id':'profile_id';
   const inserted=await service.from('media').insert({id:mediaId,[relation]:id,object_path:objectPath,byte_size:bytes.length,alt:String(body.get('alt')||'').slice(0,500)}).select('id').single();
   if(inserted.error){await service.storage.from('unfold-media').remove([objectPath]);throw inserted.error;}
   return json(inserted.data,201,headers);
  }
  if(req.method==='DELETE'){
   const id=new URL(req.url).searchParams.get('id')||'';if(!uuid.test(id))return json({error:'Invalid image'},400,headers);
   const row=await caller.from('media').select('id,object_path').eq('id',id).single();if(row.error)return json({error:'Unavailable'},404,headers);
   const removed=await service.storage.from('unfold-media').remove([row.data.object_path]);if(removed.error)throw removed.error;
   const deleted=await service.from('media').delete().eq('id',id);if(deleted.error)throw deleted.error;
   return json({ok:true},200,headers);
  }
  return json({error:'Method not allowed'},405,headers);
 }catch{return json({error:'Request could not be completed.'},403,headers);}
});
