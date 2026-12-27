import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clickEnergy,ventClick,fresh,configure,person,tick,probe,cost,sell,deposit,shiftOffer,shiftCount,rarities,discharge,dischargeValue} from '../src/economy/model.mjs'
import {response,play,prices} from '../sim/routes.mjs'

function example(n,charge=10020,resonator=true,buffer=0){
 const s=fresh()
 s.crew=Array.from({length:n},()=>person(0,10))
 s.h=[n,10,10,0,10,resonator?10:0,10,0,0,buffer?8:0]
 s.h[7]=8
 s.h[6]=9
 s.crew.push(person(6,9))
 s.bridge=false;s.e=charge;s.buf=buffer
 configure(s)
 return s
}
test('active taps and effective clicks remain monotone',()=>{
 for(let i=0;i<=6;i++)assert.equal(response(i),i)
 assert.equal(response(7),6.5)
 assert.equal(response(9),6.875)
 assert.ok(response(30)>response(9)&&response(1000)<=7)
})
test('AI handoff preserves the right skill and never changes headcount pricing',()=>{
 const s=fresh()
 s.h[5]=7;s.h[4]=1;s.crew=[person(5,5)]
 configure(s)
 const quote=cost(s,prices,'hire')
 assert.equal(s.stage[5],5)
 s.crew[0].job=4;configure(s)
 assert.equal(s.stage[5],5)
 assert.equal(s.q[4],1)
 assert.equal(s.stage[4],1)
 s.h[5]=8;s.crew[0].job=-1;configure(s)
 assert.equal(s.q[5],7)
 assert.equal(cost(s,prices,'hire'),quote)
})
test('matched working levels hold their temperature for an unattended hour',()=>{
 for(const level of [1,2,3,4,5,6,7,8,9,10,15])for(const seats of new Set([1,Math.min(10,level)])){
  const s=fresh()
  s.h[0]=s.h[2]=s.h[4]=level
  s.h[3]=10
  s.crew=[person(2,level),person(4,level),...Array.from({length:seats},()=>person(0,level))]
  configure(s)
  s.heat=47
  for(let i=0;i<36000;i++)tick(s)
  assert.equal(s.heat,47)
  assert.equal(s.vent,0)
  assert.ok(s.made>0)
 }
})
test('thermal tick follows effective stages, including reassignment and idle storage',()=>{
 const s=fresh()
 s.h[0]=s.h[2]=s.h[4]=2
 s.h[3]=10
 s.crew=[person(0),person(2,2),person(4,1)]
 configure(s)
 for(let i=0;i<9;i++)tick(s)
 assert.equal(s.heat,0)
 tick(s)
 assert.ok(s.heat>0&&s.heat<=1)
 s.crew[2].rank=2
 configure(s)
 const steady=s.heat
 for(let i=0;i<10;i++)tick(s)
 assert.equal(s.heat,steady)
 for(let i=0;i<10;i++)tick(s,i===0?2:0)
 assert.ok(s.heat>steady)
 s.h[4]=s.crew[2].rank=3
 configure(s)
 const warm=s.heat
 for(let i=0;i<10;i++)tick(s)
 assert.equal(s.heat,warm-1)
 s.h[3]=0
 configure(s)
 s.e=s.max
 for(let i=0;i<10;i++)tick(s)
 assert.equal(s.heat,0)
})
test('relay cannot grant its own rank or train AI',()=>{
 const s=fresh()
 s.h[8]=10;s.h[2]=5;s.h[1]=1
 s.crew=[person(8,1),person(1,2)]
 s.crew[1].id=1;s.mentees=[1];configure(s)
 assert.equal(s.stage[8],10)
 assert.equal(s.stage[2],3)
 assert.equal(s.q[1],1)
 assert.equal(s.stage[1],1)
})
test('transfer cannot mint energy or cash',()=>{
 const s=fresh();s.h[1]=6;s.crew=[person(1,6)]
 configure(s);s.e=s.max
 const total=s.e
 s.crew[0].job=-1;configure(s)
 assert.equal(s.e+s.excess,total)
 sell(s);assert.equal(s.cash,total)
})
test('a trained valve cannot sustain an undersized cooler against a level ten amplifier',()=>{
 const s=fresh()
 s.h=[1,0,10,10,1,0,0,0,0,0]
 s.crew=[person(0),person(4,5)]
 configure(s)
 let downtime=0
 for(let i=0;i<36000;i++){tick(s);if(s.hot)downtime++}
 assert.ok(downtime>0&&downtime<36000)
 assert.equal(s.vent,0)
 assert.equal(s.q[4],1)
})
test('shutdown removes all amplification until zero even with clicks, a cold lock or a rebuild',()=>{
 const s=fresh()
 s.h[2]=1;s.h[3]=10
 s.crew=[person(0),person(2)]
 configure(s)
 s.heat=99.5
 for(let k=0;k<10;k++)tick(s)
 assert.equal(s.heat,100)
 s.lock=500
 assert.equal(clickEnergy(s),1)
 for(let k=0;k<80;k++)tick(s,1)
 assert.equal(s.heat,60)
 configure(s)
 assert.equal(clickEnergy(s),1)
 assert.ok(ventClick(s))
 assert.equal(s.heat,50)
 for(let k=0;k<99;k++)tick(s,1)
 assert.equal(clickEnergy(s),1)
 tick(s,1)
 assert.equal(s.heat,0)
 assert.equal(clickEnergy(s),2)
})
test('battery coverage depends on the working stage and preserves five seconds when matched',()=>{
 const s=example(10)
 s.h[1]=1
 s.crew.push(person(1,10))
 configure(s)
 assert.ok(s.max<5*s.base)
 s.h[1]=10
 configure(s)
 assert.ok(s.max>=5*s.base)
})
test('mentoring requires installed channels and an Extractor does not change pulse downtime',()=>{
 const s=fresh()
 s.crew=[person(8,10),person(5,3),person(7,5)]
 s.h[5]=5;s.h[8]=1
 s.crew[1].id=1;s.mentees=[1]
 configure(s)
 assert.equal(s.q[5],4)
 const delay=s.pause
 s.h[8]=5;s.h[7]=5
 configure(s)
 assert.equal(s.q[5],5)
 s.h[5]=4
 configure(s)
 assert.equal(s.q[5],4)
 assert.equal(s.pause,delay)
})
test('the chart samples reserves on a clone and records the failure point',()=>{
 const s=example(5,4008),samples=[]
 const snapshot=structuredClone(s)
 assert.equal(probe(s,3600,1500,samples).ok,false)
 assert.equal(samples.at(-1),0)
 assert.deepEqual(s,snapshot)
})
test('automatic output alone must hold the line and the probe must not mutate the run',()=>{
 const s=example(9,10020,false)
 const snap=structuredClone(s)
 assert.equal(probe(s).ok,true)
 assert.deepEqual(s,snap)
 assert.equal(probe(example(8,10020,false)).ok,false)
 assert.equal(probe(example(7)).ok,true)
 assert.equal(probe(example(7,100)).ok,false)

})
test('energy conservation across pulses, overflow and a live load',()=>{
 const s=example(7,10020,true,4500)
 s.h[3]=10;configure(s)
 const energy=s.e+s.buf
 for(let i=0;i<6000;i++)assert.ok(tick(s,0,false,1500))
 assert.ok(Math.abs(energy+s.made-s.e-s.buf-s.sold-s.waste-900000)<1e-6)
})
test('fixed seeds reproduce the route and stress examples remain above ten minutes',()=>{
 for(const seed of [161,162]){
  const fast=play('focus',50,seed,prices)
  assert.deepEqual(fast,play('focus',50,seed,prices))
  assert.ok(fast.ok&&fast.time>=600)
 }
})
test('the fastest saved policy holds a one-hour load without player input',()=>{
 const w=JSON.parse(readFileSync(new URL('../sim/fastest.json',import.meta.url)))
 const r=play(w.policy,w.clicks,w.seed,prices,false,{...w.plan,probeSeconds:3600})
 assert.equal(r.ok,true)
 assert.equal(r.time,w.time)
 assert.ok(r.time>=600&&r.minimum>0)
})
test('automatic release policy can keep working after more than one transfer',()=>{
 const r=play('redeploy',3,14)
 assert.ok(r.ok&&r.moves>=2)
})

test('overtime rolls one rarity per clock and keeps three distinct profiles',()=>{
 const s={time:750,passSeed:1}
 const draw=()=>[0,1,2].map(i=>shiftOffer(s,i))
 assert.deepEqual(draw().map((o,i)=>[o.factor,shiftCount(0,i,o.rarity)]),[[2,40],[3,30],[1.5,60]])
 s.passSeed=383
 assert.deepEqual(draw().map((o,i)=>[o.rarity,o.factor,shiftCount(0,i,o.rarity)]),[[1,2,80],[1,3,60],[1,1.5,120]])
 const counts=[0,0,0,0]
 for(s.passSeed=0;s.passSeed<10000;s.passSeed++){
  const [first,second,third]=draw()
  assert.equal(second.rarity,first.rarity)
  assert.equal(third.rarity,first.rarity)
  counts[first.rarity]++
 }
 counts.forEach((n,i)=>assert.ok(Math.abs(n/100-rarities[i].chance)<1))
})
test('extraction cycles and pulses spend one action independently, with no idle drain',()=>{
 const s=fresh()
 s.h[5]=s.h[7]=5
 s.crew=[5,7].map(job=>({...person(job,5),shiftJob:job,shift:0,rarity:0,remaining:2}))
 configure(s)
 s.control=10
 tick(s)
 assert.deepEqual(s.crew.map(w=>w.remaining),[2,2])
 s.cells=100
 tick(s,0,true)
 assert.equal(s.ready-s.end,Math.floor(s.pause/2))
 assert.deepEqual(s.crew.map(w=>w.remaining),[1,2])
 while(s.time<=10)tick(s)
 assert.equal(s.control,10+Math.floor(s.interval/2))
 assert.deepEqual(s.crew.map(w=>w.remaining),[1,1])
})

function coordinatedRoom(rank){
 const r=fresh()
 r.h.fill(rank)
 r.crew=Array.from({length:9},(_,i)=>person(i+1,rank))
 configure(r)
 return r
}
test('a legacy split preference cannot sell from the battery, manual split still works',()=>{
 const r=coordinatedRoom(5)
 r.split=true
 r.e=r.max
 for(let i=0;i<100;i++)tick(r)
 assert.equal(r.cash,0)
 assert.equal(r.e,r.max)
 sell(r,true)
 assert.equal(r.e,r.max/2)
 assert.ok(r.cash>0)
})
test('Resonator auto-fire respects hold without a battery threshold',()=>{
 const r=coordinatedRoom(5)
 r.cells=100
 r.holdFire=true
 tick(r)
 assert.equal(r.fires,0)
 r.holdFire=false
 tick(r)
 assert.equal(r.fires,1)
})
test('a Capacitor compounds one layer per second, sells overflow and self-releases at H10',()=>{
 const r=fresh()
 r.h[0]=5;r.h[6]=9;r.h[3]=10
 r.crew=[person(6,9)]
 configure(r)
 for(let i=0;i<10;i++)tick(r)
 assert.equal(r.charge,1)
 for(let i=0;i<10;i++)tick(r)
 assert.equal(r.charge,2+r.growth)
 for(let i=0;i<90;i++)tick(r)
 assert.equal(r.layers,10)
 const value=dischargeValue(r)
 assert.equal(value,1.5*r.charge)
 r.e=r.max
 assert.equal(discharge(r),value)
 assert.equal(r.sold,value)
 assert.ok(r.cash>0)
 assert.equal(discharge(r),0)
 r.h[6]=10;configure(r)
 for(let i=0;i<100;i++)tick(r)
 assert.equal(r.layers,0)
 assert.ok(r.sold>value)
})
test('contracts begin on actual pulse surplus and require a qualified seller',()=>{
 for(const level of [0,3,5]){
  const r=coordinatedRoom(5)
  r.h[3]=level
  configure(r)
  r.end=60
  deposit(r,r.max+r.limit)
  assert.equal(r.contract,0)
  deposit(r,10)
  assert.equal(r.contract,level===5?80:0)
  if(!level)assert.equal(r.cash,0)
 }
})
test('an imminent pulse can defer automatic export until the first surplus of that pulse',()=>{
 const r=coordinatedRoom(7)
 r.ready=20
 r.cells=100
 r.e=r.max
 r.buf=r.limit
 deposit(r,1)
 assert.equal(r.contract,0)
 for(let i=0;i<=20;i++)tick(r)
 deposit(r,1)
 assert.equal(r.contract,r.time+80)
})
test('buffer routing conserves charge and respects the selected storage priority',()=>{
 for(const bufferFirst of [true,false]){
  const r=coordinatedRoom(7)
  r.control=10;r.bufferFirst=bufferFirst
  r.e=100;r.buf=50
  tick(r,0,false,300)
  assert.equal(r.buf,bufferFirst?20:50)
  assert.equal(r.e+r.buf,120)
 }
})

test('surplus fee becomes a premium after working level 20 without draining storage',async()=>{
 const {sellerAdjustment}=await import('../src/economy/model.mjs')
 const {effect}=await import('../src/shift.js')
 const expected=[-90,-70,-56,-46,-38,-31,-25,-20,-15,-10]
 for(let level=1;level<=30;level++){
  const adjustment=level<=10?expected[level-1]:level-20
  assert.equal(sellerAdjustment(level),adjustment)
  const s=fresh()
  s.h[3]=level
  s.crew=[person(3,level)]
  configure(s)
  s.e=s.max
  deposit(s,1)
  assert.equal(s.e,s.max)
  const contract=level>=7?1.1:1
  assert.ok(Math.abs(s.cash-(100+adjustment)/100*(1+s.b[3])*contract)<1e-10)
 }
 assert.match(effect(5,10),/Fee 10%/)
 assert.match(effect(5,20),/No fee/)
 assert.match(effect(5,21),/Premium [+]1%/)
 const s=fresh()
 s.h[3]=5
 configure(s)
 assert.equal(s.stage[3],3)
 assert.equal(s.net,.44)
})
