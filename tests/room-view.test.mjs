import test from 'node:test'
import assert from 'node:assert/strict'
import {roomSize,roomBackground} from '../src/room-view.js'

test('native room reuses the original floor',()=>{
 const floor={}
 assert.equal(roomBackground(floor,1200,800),floor)
})

test('resized room covers the canvas and preserves the center and outer walls',()=>{
 const previous=globalThis.document
 const draws=[]
 globalThis.document={createElement:()=>({getContext:()=>({drawImage:(...args)=>draws.push(args)})})}
 try{
  for(const [width,height] of [[1233,754],[964,455],[326,228],[380,308],[708,652]]){
   const {w,h,sx,sy}=roomSize(width,height)
   assert.equal(Math.min(sx,sy),1)
   assert.ok(Math.abs(w*height/h-width)<1)
   draws.length=0
   roomBackground({},w,h)
   const wide=w>1200,base=wide?1200:800,end=wide?w:h
   let cursor=0
   for(const [,x,y,sw,sh,dx,dy,dw,dh] of draws){
    assert.ok(x>=0&&y>=0&&x+sw<=1200&&y+sh<=800)
    const [start,size,pos,len]=wide?[x,sw,dx,dw]:[y,sh,dy,dh]
    assert.equal(pos,cursor)
    assert.ok(len>0)
    if(start<=base/2&&start+size>base/2){
     assert.equal(size,len)
     assert.ok(Math.abs(pos+base/2-start-end/2)<=.5)
    }
    cursor+=len
   }
   assert.equal(cursor,end)
  }
 }finally{
  if(previous===undefined)delete globalThis.document
  else globalThis.document=previous
 }
})
