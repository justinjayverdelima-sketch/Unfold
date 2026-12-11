import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ImageMagick,MagickColors,MagickFormat} from '@imagemagick/magick-wasm';
import {initializeMediaDecoder,canonicalWebp} from '../supabase/functions/_shared/decode-webp.ts';
import {validWebp} from '../supabase/functions/_shared/webp.ts';

await initializeMediaDecoder(fs.readFileSync(new URL(import.meta.resolve('@imagemagick/magick-wasm/magick.wasm'))));
const fixture=ImageMagick.read(MagickColors.Red,320,240,image=>image.write(MagickFormat.WebP,b=>new Uint8Array(b)));
test('server decodes pixels and emits a bounded independently decodable WebP',()=>{
 const output=canonicalWebp(fixture);assert.ok(validWebp(output));
 ImageMagick.read(output,image=>{assert.equal(image.width,320);assert.equal(image.height,240);});
 assert.notEqual(output.buffer,fixture.buffer);
});
test('valid-looking corrupt frame passes old structure check but fails full decode',()=>{
 const bytes=new Uint8Array(30),v=new DataView(bytes.buffer);
 bytes.set(new TextEncoder().encode('RIFF'));v.setUint32(4,22,true);
 bytes.set(new TextEncoder().encode('WEBPVP8 '),8);v.setUint32(16,10,true);
 bytes.set([0x9d,1,0x2a],23);v.setUint16(26,1,true);v.setUint16(28,1,true);
 assert.ok(validWebp(bytes));assert.throws(()=>canonicalWebp(bytes));
});
test('largest supported canvas still decodes and re-encodes within resource limits',()=>{
 const input=ImageMagick.read(MagickColors.Blue,2400,2400,image=>image.write(MagickFormat.WebP,b=>new Uint8Array(b)));
 const result=canonicalWebp(input);
 ImageMagick.read(result,image=>{assert.equal(image.width,2400);assert.equal(image.height,2400);});
});
test('reject scripts, oversized, metadata, animation, truncation and trailing payload',()=>{
 for(const bytes of [new TextEncoder().encode('<svg onload="alert(1)"/>'),new Uint8Array(2097153),fixture.slice(0,-4),new Uint8Array([...fixture,1])])assert.throws(()=>canonicalWebp(bytes));
 for(const tag of ['VP8X','ANIM','EXIF']){
  const bytes=fixture.slice();bytes.set(new TextEncoder().encode(tag),12);assert.throws(()=>canonicalWebp(bytes));
 }
 const huge=fixture.slice();new DataView(huge.buffer).setUint16(26,2401,true);assert.throws(()=>canonicalWebp(huge));
});
