import {test} from 'node:test'
import assert from 'node:assert/strict'
import {webpSize} from './webp.mjs'
import {column,frameIndex,sheetLevel} from '../src/machines.js'
import {rowHeights} from '../src/sheets.js'

test('Cooler, controller and stabilizer have ten complete sets of isolated frames',()=>{
 assert.deepEqual([3,0,8].map(column),[0,1,2])
 assert.equal(column(7),-1)
 assert.equal(sheetLevel(11),10)
 for(let level=1;level<=10;level++){
  const file=new URL('../assets/machines/tier-'+level+'.webp',import.meta.url)
  assert.deepEqual(webpSize(file),{w:576,h:576})
 }
})
test('all ten levels keep extra space for amplifier arcs and a common baseline',()=>{
 for(let level=1;level<=10;level++)for(const variant of ['','-idle','-working']){
  const name=(level===1?'atlas':'tier'+level)+variant
  const {w,h}=webpSize(new URL('../assets/'+name+'.webp',import.meta.url))
  assert.equal(w,576)
  const middle=variant==='-working'?({2:215,5:210,6:216,8:209,9:219}[level]??203):203
  assert.deepEqual(rowHeights(h,3,true),[192,middle,209])
 }
})
test('each employee has twelve 72px frames',()=>{
 for(let i=0;i<8;i++)assert.deepEqual(webpSize(new URL('../assets/crew'+i+'.webp',import.meta.url)),{w:288,h:216})
})
test('Idle and active animations never select a neighboring column',()=>{
 for(let col=0;col<3;col++){
  assert.equal(frameIndex(col,0,false),col)
  for(const working of [true,false]){
   const seen=new Set()
   for(let t=1;t<3000;t+=33)seen.add(frameIndex(col,t,working))
   assert.deepEqual(seen,new Set([col,col+(working?6:3)]))
  }
 }
})
