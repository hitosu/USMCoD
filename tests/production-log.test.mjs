import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,ARTIFACT,RELAY,belowStation} from '../src/lab.js'
import {productionLog,extra} from '../src/production-log.js'

test('the inventory tracks manual sale bonuses and expires history after a minute',()=>{
 const log=productionLog(99)
 log.record(null,{unit:1,cap:0,pulse:1},{hits:1,stored:1,overflow:0})
 log.sale(105,100)
 log.next()
 const r=log.snapshot()
 assert.equal(r.energyRate,1)
 assert.equal(r.cashRate,105)
 assert.equal(r.total.cash[1],5)
 assert.equal(r.total.cash[extra],99)
 for(let i=0;i<60;i++)log.next()
 assert.equal(log.snapshot().cashRate,0)
 assert.equal(log.snapshot().energy.length,60)
})
test('production shares reconcile and net surplus income goes to the seller',()=>{
 const log=productionLog(0)
 log.record(null,{unit:4,cap:2,pulse:2},{hits:1,stored:2,overflow:10,paid:5})
 log.next()
 const r=log.snapshot()
 assert.equal(r.energyRate,12)
 assert.deepEqual([ARTIFACT,2,6,4].map(i=>r.total.energy[i]),[1,3,2,6])
 assert.equal(r.cashRate,5)
 assert.equal(r.total.cash[5],5)
})
test('only staff below the installed level after relay bonuses need a triangle',()=>{
 const s={...fresh(),artifactLevel:6}
 s.levels.fill(6)
 for(const job of [ARTIFACT,1,5]){
  assert.equal(belowStation(s,{job,level:4},1),true)
  assert.equal(belowStation(s,{job,level:5},1),false)
  assert.equal(belowStation(s,{job,level:7},0),false)
 }
 assert.equal(belowStation(s,{job:RELAY,level:5},1),true)
 assert.equal(belowStation(s,{job:-1,level:1},0),false)
})

test('extraction and capacitor releases have separate production rows',()=>{
 const log=productionLog(0)
 log.record(null,{unit:1,cap:0,pulse:1},{hits:1,stored:100,overflow:0,extracted:30,discharged:50})
 log.next()
 const r=log.snapshot()
 assert.equal(r.total.energy[0],30)
 assert.equal(r.total.energy[6],50)
 assert.equal(r.energyRate,100)
})
