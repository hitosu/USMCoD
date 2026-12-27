import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fresh,configure,person,tick,probe,cost,sell} from '../src/economy/model.mjs'
import {response,play,prices} from '../sim/routes.mjs'

function example(n,charge=10020,resonator=true,buffer=0){
 const s=fresh()
 s.crew=Array.from({length:n},()=>person(0,10))
 s.h=[n,10,10,0,10,resonator?10:0,10,0,0,buffer?8:0]
 // S9 still needs a buffer at the activation threshold. S10 now covers the dip.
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
 s.mentor=[1];configure(s)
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
 for(let i=0;i<36000;i++)tick(s)
 assert.ok(s.hot)
 assert.equal(s.vent,0)
 assert.equal(s.q[4],1)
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
test('mentoring requires installed channels and an active controller reduces pulse downtime',()=>{
 const s=fresh()
 s.crew=[person(8,10),person(5,3),person(7,5)]
 s.h[5]=5;s.h[8]=1
 configure(s)
 assert.equal(s.q[5],4)
 const delay=s.pause
 s.h[8]=5;s.h[7]=5
 configure(s)
 assert.equal(s.q[5],5)
 s.h[5]=4
 configure(s)
 assert.equal(s.q[5],4)
 assert.ok(s.pause<delay)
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
 assert.equal(probe(example(5)).ok,true)
 assert.equal(probe(example(5,4008)).ok,false)
 const b=example(5,4008,true,4500)
 assert.equal(probe(b).ok,true)
 b.protect=false
 assert.equal(probe(b).ok,false)
})
test('energy conservation across pulses, overflow and a live load',()=>{
 const s=example(6,10020,true,4500)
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
