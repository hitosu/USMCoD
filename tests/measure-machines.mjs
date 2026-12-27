// Optional local check for empty or clipped cells after replacing a machine sheet.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {webpSize} from './webp.mjs'

for(let level=1;level<=10;level++){
 const file='assets/machines/tier-'+level+'.webp'
 const {w,h}=webpSize(file)
 assert.deepEqual({w,h},{w:576,h:576})
 const alpha=execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i',file,'-vf','alphaextract','-f','rawvideo','-pix_fmt','gray','-'],{maxBuffer:w*h+1024})
 assert.equal(alpha.length,w*h)
 const opaque=Array(9).fill(0)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=alpha[y*w+x]
  if(!a)continue
  if(x%192===0||x%192===191||y%192===0||y%192===191)assert.fail(file+' touches a frame edge at '+x+','+y)
  if(a>=165)opaque[Math.floor(y/192)*3+Math.floor(x/192)]++
 }
 assert.ok(opaque.every(count=>count>1000),file+' has an empty frame')
}
