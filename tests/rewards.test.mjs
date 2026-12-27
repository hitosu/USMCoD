import test from 'node:test'
import assert from 'node:assert/strict'
import {drops,interval,lifetime,spot,schedule,amount} from '../src/rewards.js'
import {action,rebuild,sync} from '../src/economy/play.mjs'
import {fresh,stats,modules} from '../src/lab.js'
import {obstacles} from '../src/paths.js'
import {money} from '../src/i18n.js'
import {coinHTML} from '../src/coins.js'

test('floor drops expire at five seconds and cannot be claimed twice',()=>{
 const d=drops(()=>.5),s=fresh(),m=stats(s)
 const tick=(t,ready=true)=>d.update(t,ready,[],[],m,0)
 assert.ok(!tick(20000,false))
 assert.ok(!tick(20000))
 assert.ok(!tick(25999))
 assert.equal(tick(26000).kind,'bolt')
 assert.equal(tick(30999).expires,26000+lifetime)
 assert.equal(d.collect(31000),null)
 assert.ok(!tick(54999))
 assert.ok(tick(68000))
 assert.ok(d.collect(68001))
 assert.ok(!d.collect(68002))
 assert.equal(interval(()=>0),18000)
 assert.equal(interval(()=>1),30000)
})
test('missed drops skip bonuses until the regular delay ends, even after a purchase',()=>{
 for(const roll of [0,.5,.999]){
  const d=drops(()=>roll),m=stats(fresh())
  const tick=t=>d.update(t,true,[],[],m,0)
  tick(0)
  const first=tick(7000)
  assert.equal(tick(first.expires),null)
  d.purchase(13000)
  const due=first.expires+interval(()=>roll)
  assert.equal(tick(due-1),null)
  assert.ok(tick(due))
  assert.ok(d.collect(due+1))
  assert.ok(tick(due+5000))
 }
})
test('regular drops survive frequent purchases and pauses bring extra drops',()=>{
 const clock=schedule(()=>.5)
 assert.equal(clock.due(0),false)
 for(let t=4000;t<24000;t+=4000){
  clock.purchase(t)
  assert.equal(clock.due(t),false)
 }
 assert.equal(clock.due(24000),true)
 clock.spawn(24000)
 assert.equal(clock.due(31500),true)
 clock.spawn(31500)
 clock.purchase(38000)
 assert.equal(clock.due(39000),false)
 assert.equal(clock.due(44000),true)
})
test('long waits accelerate drops without multiplying the total payout',()=>{
 const clock=schedule(()=>.5)
 assert.equal(clock.due(0),false)
 const spawns=[6000,11000,16000,21000,25000,29000]
 let total=0
 for(const t of spawns){
  assert.equal(clock.due(t-1),false)
  assert.ok(clock.due(t))
  total+=clock.spawn(t)
 }
 assert.ok(Math.abs(total-29/24)<1e-9)
})
test('pickup yield includes modifiers and doubles the rounded value',()=>{
 const m={rate:2,unit:3,res:5,cap:2}
 assert.equal(amount(m),36)
 assert.equal(amount(m,.2),8)
 assert.equal(amount(m,.01),2)
})
test('coins pay cash and bolts fill the store without extra clicks',()=>{
 const s={...fresh(),started:true,energy:18}
 rebuild(s)
 for(const type of ['coin','bolt'])assert.equal(action(s,{type},amount),6)
 sync(s)
 assert.equal(s.money,6)
 assert.equal(s.energy,20)
 assert.equal(s.hits,0)
})
test('full rooms have clear drop sites and money uses the coin icon',()=>{
 const boxes=obstacles(modules.map(()=>1))
 const people=modules.map(([,,x,y])=>({x:x+(x>=600?-105:105),y:y+30}))
 const point=spot(boxes,people)
 assert.ok(point)
 assert.ok(boxes.every(b=>point.x<=b.left||point.x>=b.right||point.y<=b.top||point.y>=b.bottom))
 assert.ok(coinHTML(money(20)).includes('coinIcon'))
 assert.equal(coinHTML('$20'),coinHTML(money(20)))
})
