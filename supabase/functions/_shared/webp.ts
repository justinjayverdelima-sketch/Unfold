// Accept only a single opaque, bounded WebP VP8 frame. Reject SVG, metadata,
// animation, trailing payloads, oversized canvases, and mismatched containers.
export function validWebp(bytes:Uint8Array){
 if(bytes.length<30||bytes.length>2097152)return false;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const text=(p:number,n:number)=>String.fromCharCode(...bytes.slice(p,p+n));
 if(text(0,4)!=='RIFF'||text(8,4)!=='WEBP'||v.getUint32(4,true)+8!==bytes.length||text(12,4)!=='VP8 ')return false;
 const size=v.getUint32(16,true);
 if(20+size+(size%2)!==bytes.length||size<10||text(23,3)!=='\x9d\x01\x2a'||(bytes[20]&1)!==0)return false;
 const width=v.getUint16(26,true)&0x3fff,height=v.getUint16(28,true)&0x3fff;
 return width>0&&height>0&&width<=2400&&height<=2400;
}
