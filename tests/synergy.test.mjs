import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,ARTIFACT,RELAY,trainingPlan,tuition,relayBonus} from '../src/lab.js'
import {rebuild} from '../src/economy/play.mjs'
import {briefingDue} from '../src/grid.js'

test('the signal gains a rank every ten levels and the briefing starts at 75%',()=>{
 assert.deepEqual([0,1,9,10,19,20].map(relayBonus),[0,1,1,2,2,3])
 assert.equal(briefingDue({actual:1124}),false)
 assert.equal(briefingDue({actual:1125}),true)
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
