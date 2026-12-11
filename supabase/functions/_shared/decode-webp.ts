import {ImageMagick,initializeImageMagick,MagickFormat,ResourceLimits} from '@imagemagick/magick-wasm';
import {validWebp} from './webp.ts';

export async function initializeMediaDecoder(wasm:Uint8Array){
 await initializeImageMagick(wasm);
 ResourceLimits.width=2400n;ResourceLimits.height=2400n;
 ResourceLimits.memory=128n*1024n*1024n;ResourceLimits.maxMemoryRequest=96n*1024n*1024n;
 ResourceLimits.disk=0n;ResourceLimits.listLength=4n;
}

// The container check bounds input before the codec sees it. Only freshly encoded
// pixels are stored; the original upload never reaches Storage.
export function canonicalWebp(input:Uint8Array):Uint8Array{
 if(!validWebp(input))throw Error('Invalid image');
 const result=ImageMagick.read(input,MagickFormat.WebP,image=>{
  if(image.width<1||image.height<1||image.width>2400||image.height>2400)throw Error('Invalid dimensions');
  image.strip();image.quality=82;
  return image.write(MagickFormat.WebP,data=>new Uint8Array(data));
 });
 if(!validWebp(result))throw Error('Invalid encoded image');
 return result;
}
