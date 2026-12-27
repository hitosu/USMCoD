import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,restore,ARTIFACT,stats,staffing,hasVacancy} from '../src/lab.js'
import {t,money} from '../src/i18n.js'

import {artifactPrice,price,tuition} from '../src/lab.js'
test('prices switch to fivefold growth only after reaching level ten',()=>{
 for(const cost of [artifactPrice,tuition,n=>price(0,n),n=>price(7,n)]){
  assert.ok(cost(9)<=cost(8)*3)
  assert.equal(cost(10),cost(9)*5)
  assert.equal(cost(11),cost(10)*5)
 }
})
test('artifact upgrades beyond ten speed up staff without adding sockets',()=>{
 const s={...fresh(),started:true,money:1e9}
 assert.deepEqual(staffing(s,ARTIFACT),{occupied:0,capacity:1,total:10,mask:0})
 for(let id=0;id<11;id++){
  if(id>0&&id<10)assert.ok(act(s,{type:'upgrade',i:ARTIFACT}))
  act(s,{type:'hire'})
  assert.equal(act(s,{type:'assign',i:ARTIFACT,id}),id<10)
 }
 const money=s.money
 assert.ok(act(s,{type:'upgrade',i:ARTIFACT}))
 assert.equal(s.money,money-artifactPrice(10))
 assert.equal(s.artifactLevel,11)
 assert.ok(Math.abs(stats(s).rate-10.5)<1e-8)
 assert.equal(hasVacancy(s,ARTIFACT),false)
 assert.ok(act(s,{type:'lift',id:0}))
 assert.ok(hasVacancy(s,ARTIFACT))
 assert.equal(staffing(s,ARTIFACT).occupied,9)
 assert.ok(act(s,{type:'walk',id:0}))
 assert.equal(staffing(s,ARTIFACT).occupied,10)
 assert.ok(Math.abs(stats(s).rate-9*1.05)<1e-8)
})
test('new hires take free seats without displacing previous operators',()=>{
 const s={...fresh(),started:true,artifactLevel:3,money:10000}
 const seat=id=>s.crew.find(w=>w.id===id).slot
 for(let id=0;id<3;id++){
  act(s,{type:'hire'})
  assert.ok(act(s,{type:'assign',i:ARTIFACT,id}))
  assert.equal(seat(id),id)
 }
 assert.ok(act(s,{type:'lift',id:1}))
 assert.equal(staffing(s,ARTIFACT).mask,0b101)
 assert.ok(act(s,{type:'assign',id:1,i:-1}))
 assert.equal(seat(1),undefined)
 restore(s)
 assert.equal(seat(2),2)
 act(s,{type:'hire'})
 assert.ok(act(s,{type:'assign',i:ARTIFACT,id:3}))
 assert.deepEqual([seat(0),seat(3),seat(2)],[0,1,2])
 assert.ok(act(s,{type:'lift',id:0}))
 assert.ok(act(s,{type:'walk',id:0}))
 assert.equal(seat(0),0)
 assert.equal(staffing(s,ARTIFACT).mask,0b111)
})
test('overflow staff in old saves keep training and move to reserve',()=>{
 const crew=Array.from({length:12},(_,id)=>({id,level:3,job:ARTIFACT}))
 const s=restore({...fresh(),started:true,artifactLevel:12,crew})
 assert.equal(s.crew.length,12)
 assert.equal(staffing(s,ARTIFACT).capacity,10)
 assert.equal(s.crew.filter(w=>w.job===-1&&w.level===3).length,2)
 assert.equal(hasVacancy(s,ARTIFACT),false)
})
test('paused posts stay filled until pickup, upgrade captions show the target',()=>{
 const s={...fresh(),started:true,money:1000}
 s.levels[0]=1
 act(s,{type:'hire'})
 act(s,{type:'assign',id:0,i:0})
 act(s,{type:'pause',i:0})
 assert.deepEqual(staffing(s,0),{occupied:1,capacity:1,total:1})
 act(s,{type:'lift',id:0})
 assert.equal(staffing(s,0).occupied,0)
 for(const key of ['upgrade','moreSlots','train']){
  const label=t(key,{next:10,sum:money(45)})
  assert.match(label,/Lv\.\s10/)
  assert.ok(label.includes(money(45)))
 }
})
