export const MAX_INPUT=10*1024*1024, MAX_UPLOAD=2*1024*1024;
async function opaqueWebp(blob){
  const bytes=new Uint8Array(await blob.arrayBuffer()),v=new DataView(bytes.buffer);
  const text=(p,n)=>String.fromCharCode(...bytes.slice(p,p+n));
  if(bytes.length<20||text(0,4)!=='RIFF'||text(8,4)!=='WEBP'||v.getUint32(4,true)+8!==bytes.length)throw Error('Image conversion failed.');
  let frame=null;
  for(let offset=12;offset+8<=bytes.length;){
    const type=text(offset,4),size=v.getUint32(offset+4,true),end=offset+8+size;
    if(end>bytes.length)throw Error('Image conversion failed.');
    if(type==='VP8 '){if(frame)throw Error('Animated images are not supported.');frame=bytes.slice(offset,end+(size%2));}
    else if(!['VP8X','ICCP'].includes(type))throw Error('Image conversion failed.');
    offset=end+(size%2);
  }
  if(!frame)throw Error('Image conversion failed.');
  // Browsers may add an ICC profile. Deliver only the re-encoded opaque pixels.
  const output=new Uint8Array(12+frame.length),view=new DataView(output.buffer);
  output.set(new TextEncoder().encode('RIFF'));view.setUint32(4,output.length-8,true);output.set(new TextEncoder().encode('WEBP'),8);output.set(frame,12);
  return new Blob([output],{type:'image/webp'});
}
export async function prepareImage(file) {
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>MAX_INPUT||file.size===0)throw Error('Choose a JPEG, PNG, or WebP image under 10 MB.');
  const bitmap=await createImageBitmap(file);
  try{
    if(bitmap.width*bitmap.height>40000000)throw Error('Image dimensions are too large.');
    const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fcf8ef';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for(const quality of [.86,.72,.56]){
      const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',quality));
      if(blob?.type==='image/webp'){const clean=await opaqueWebp(blob);if(clean.size<=MAX_UPLOAD)return clean;}
    }
    throw Error('Image could not be compressed below 2 MB.');
  }finally{bitmap.close();}
}
