import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,ARTIFACT,RELAY,upgradePlan,trainingPlan,tuition,relayBonus} from '../src/lab.js'
import {rebuild} from '../src/economy/play.mjs'
import {briefingDue} from '../src/grid.js'

test('the signal gains a rank every ten levels and the briefing accompanies Stabilizer clearance',()=>{
 assert.deepEqual([0,1,9,10,19,20].map(relayBonus),[0,1,1,2,2,3])
 assert.equal(briefingDue({peak:699}),false)
 assert.equal(briefingDue({peak:700}),true)
})
test('group training credits the signal and charges atomically',()=>{
 const s={...fresh(),started:true,artifactLevel:4,crew:[{job:RELAY,id:0,level:1},
  ...[1,2,4].map((level,i)=>({level,job:ARTIFACT,id:i+1}))]}
 s.levels[RELAY]=1
 rebuild(s)
 const {cost,count}=trainingPlan(s,ARTIFACT)
 assert.equal(count,2)
 assert.equal(cost,tuition(1)+2*tuition(2))
 const cmd={type:'trainAll',i:ARTIFACT}
 s.money=cost-1
 assert.equal(act(s,cmd),false)
 assert.deepEqual(s.crew.map(w=>w.level),[1,1,2,4])
 s.money=cost
 assert.ok(act(s,cmd))
 assert.deepEqual(s.crew.map(w=>w.level),[1,3,3,4])
 assert.equal(s.money,0)
 assert.equal(trainingPlan(s,null).count,0)
})

test('combined upgrades require the full quote and train only assigned staff below the new rank',()=>{
 const s={...fresh(),started:true,artifactLevel:4,crew:[{job:RELAY,id:0,level:3},
  ...[1,3,6].map((level,i)=>({level,job:ARTIFACT,id:i+1})),{id:4,job:-1,level:1}]}
 s.levels[RELAY]=3
 rebuild(s)
 const {target,cost,hardware,training}=upgradePlan(s,ARTIFACT,true)
 assert.equal(target,5)
 assert.equal(training.aura,1)
 assert.equal(cost,hardware+tuition(1,s,s.crew[1])+tuition(2,s,s.crew[1])+2*tuition(3,s,s.crew[1]))
 const order={type:'upgrade',i:ARTIFACT,train:true,target,quote:cost}
 s.money=cost-1
 assert.equal(act(s,order),false)
 assert.equal(s.money,cost-1)
 s.money=cost
 assert.equal(act(s,{...order,quote:cost-1}),false)
 assert.equal(s.artifactLevel,4)
 assert.deepEqual(s.crew.map(w=>w.level),[3,1,3,6,1])
 assert.equal(act(s,order),true)
 assert.equal(s.money,0)
 assert.equal(s.artifactLevel,5)
 assert.deepEqual(s.crew.map(w=>w.level),[3,4,4,6,1])
})
test('ordinary equipment upgrades leave training optional',()=>{
 for(const train of [true,false]){
  const s={...fresh(),started:true,crew:[{job:1,id:0,level:1}]}
  s.levels[1]=1
  rebuild(s)
  s.model.peak=100
  const {cost,target}=upgradePlan(s,1,train)
  s.money=cost
  assert.equal(act(s,{type:'upgrade',i:1,train,quote:cost,target}),true)
  assert.equal(s.money,0)
  assert.equal(s.levels[1],2)
  assert.equal(s.crew[0].level,train?2:1)
 }
})
