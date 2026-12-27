import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// A simple lossless WebP stores two 14-bit dimensions after the VP8L signature.
export function webpSize(file){
 const bytes=readFileSync(file)
 assert.equal(bytes.toString('ascii',0,4),'RIFF')
 assert.equal(bytes.toString('ascii',8,16),'WEBPVP8L')
 assert.equal(bytes[20],0x2f)
 const bits=bytes.readUInt32LE(21)
 return {w:(bits&0x3fff)+1,h:((bits>>>14)&0x3fff)+1}
}
