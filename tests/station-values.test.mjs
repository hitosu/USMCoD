import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,configure,person,tick,dischargeValue} from '../src/economy/model.mjs'
import {metrics,tapMachine} from '../src/economy/play.mjs'
import {abilityTip,stationTooltip,sellerTooltip,capacitorForecast,describeStation,contractStatus,effect,stationValues,refreshStation} from '../src/shift.js'

test('assignment can close the station before the next worker refresh',()=>{
 const meter={dataset:{readout:'3 / 3'}}
 const previous=globalThis.document
 globalThis.document={getElementById:()=>meter}
 try{
  refreshStation({model:{}},-1)
  refreshStation({model:{}},9)
  assert.equal(meter.dataset.readout,'3 / 3')
 }finally{
  if(previous===undefined)delete globalThis.document
  else globalThis.document=previous
 }
})

test('station readouts distinguish commission, premiums and contract multipliers',()=>{
 const tones=(text,i=5)=>stationValues(text,i).filter(v=>v.tone).map(v=>[v.value,v.tone])
 assert.deepEqual(tones(effect(5,3)),[['56%','warning'],['+1','bonus'],['100','stat']])
 assert.deepEqual(tones('3 / 3 · ×0.49 · ×1.05'),[['3','stat'],['3','stat'],['×0.49','warning'],['×1.05','bonus']])
 assert.deepEqual(tones('+1.25K E · 1 234 / 2 000',1),[['+1.25K','bonus'],['1 234','stat'],['2 000','stat']])
 assert.deepEqual(tones('95%',2),[['95%','warning']])
 for(let i=0;i<9;i++){
  const text=effect(i,10,10)
  assert.equal(stationValues(text,i).map(v=>v.value).join(''),text)
 }
})

test('the Auto-seller distinguishes a ready contract, active premium and remaining cooldown',()=>{
 const r={time:0,contract:0,stamp:0,q:[0,0,0,1],net:.5}
 assert.match(contractStatus(r),/Auto-seller.*3 s/)
 r.q[3]=5
 assert.match(contractStatus(r),/Auto-seller.*8 s/)
 r.stamp=300
 r.contract=80
 assert.match(contractStatus(r),/×0.55.*10%.*8/)
 r.time=80
 assert.match(contractStatus(r),/×0.5 .*22 s/)
 r.time=300
 assert.match(contractStatus(r),/Auto-seller.*8 s/)
})

test('Resonator leads with pulse yield and duration, separate from live recovery',()=>{
 const model={q:[],pulse:1.65,cells:100,time:0,end:0,ready:16}
 const levels=[]
 const describe=rank=>{
  model.q[5]=levels[4]=rank
  return describeStation({model,levels},{levels,bonus:[]},4)
 }
 const [title,output,status]=describe(2)
 assert.equal(title.role,'title')
 assert.equal(output.role,'output')
 assert.match(output.text,/Monolith click by 1\.65 for 6 seconds/)
 assert.match(status.text,/100 \/ 100.*2 s/)
 model.pulse=3
 assert.match(describe(10)[1].text,/by 3 for 6 seconds.*9 seconds/)
})

test('full discharge projects remaining ticks without spending the live charge',()=>{
 for(const level of [1,10]){
  const r=fresh()
  r.h[6]=level
  r.crew=[person(6,level)]
  configure(r)
  r.end=49
  r.pulse=2
  for(let k=0;k<23;k++)tick(r)
  const before=structuredClone(r)
  const forecast=capacitorForecast(r)
  assert.deepEqual(r,before)
  const live=structuredClone(r)
  for(let k=23;k<100;k++)tick(live)
  const expected=level===10?live.discharged:dischargeValue(live)
  assert.ok(expected>0)
  assert.equal(forecast.energy,expected)
  assert.equal(forecast.rate,expected/10)
  if(level===1)assert.equal(capacitorForecast(live).energy,live.charge*1.5)
 }
})

test('seller hover quotes net proceeds and applies the contract before the block bonus',()=>{
 const model={b:[0,0,0,0],stage:[0,0,0,5],q:[0,0,0,5],time:0,stamp:0,contract:0,net:.62}
 const s={model,levels:[0,0,0,0,0,5]}
 const tip=()=>sellerTooltip(s)
 assert.equal(tip().at(-1).role,'story')
 assert.match(tip()[3].text,/38%/)
 assert.ok(tip().some(row=>row.text.includes('20')))
 assert.match(tip()[1].text,/🪙63$/)
 assert.match(tip().at(-2).text,/Click.*8 s/)
 model.stamp=300
 model.contract=80
 assert.match(tip()[1].text,/🪙69\.2$/)
 assert.match(tip().at(-2).text,/includes/)
 model.time=80
 assert.match(tip().at(-2).text,/22 s/)
 model.stage[3]=0
 assert.equal(tip()[1].role,'warning')
 assert.equal(tip().at(-1).role,'story')
})

test('the seller explains the capped Battery premium already included in the quote',()=>{
 const r=fresh()
 r.h[1]=r.h[3]=20
 configure(r)
 const s={model:r,levels:[0,20,0,0,0,20]}
 const tip=sellerTooltip(s)
 assert.match(tip[1].text,/🪙164$/)
 assert.ok(tip.some(row=>/Battery.*surplus.*50%.*includes/.test(row.text)))
 r.h[1]=0
 configure(r)
 assert.ok(!sellerTooltip(s).some(row=>/Battery raises/.test(row.text)))
})

test('the pulse action previews the next duration and shows charge separately',()=>{
 const r=fresh()
 r.h[5]=10
 configure(r)
 for(const fires of [0,1,2,3,5]){
  r.fires=fires
  const tip=abilityTip({model:r},'fire')
  assert.ok(tip[1].includes(fires%3===2?'9 s':'6 s'))
  assert.match(tip[2],/0 \/ 200/)
 }
})

test('room and statistics tooltips present output, action and story in that order',()=>{
 for(const level of [1,5,10,20]){
  const r=fresh()
  r.h.fill(level)
  r.h[8]=0
  r.crew=[0,1,2,3,4,5,6,7,9].map(j=>person(j,level))
  configure(r)
  const s={model:r,levels:Array(9).fill(level),artifactLevel:level,crew:[]}
  const m=metrics(s)
  for(const i of [0,1,2,3,4,5,6,8,9]){
   const tip=stationTooltip(s,m,i)
   assert.equal(tip[0].role,'title')
   assert.equal(tip[1].role,'output')
   assert.equal(tip.at(-1).role,'story')
   assert.ok(tip.some(row=>row.role==='bonus'))
   assert.doesNotMatch(JSON.stringify(tip),/NaN|undefined|\{\w+\}/)
   if(i===9)continue
   const offline=stationTooltip(s,{...m,levels:Array(9).fill(0)},i)
   assert.equal(offline.at(-1).role,'story')
  }
 }
})

test('buffer controls describe transfer, blocked states and both reserve priorities',()=>{
 const s={model:{e:75,buf:80,limit:100}}
 const help=key=>abilityTip(s,key)[1]
 assert.match(help('charge'),/20 E.*55 E/)
 s.model.buf=100
 assert.match(help('charge'),/full/)
 s.model.buf=s.model.e=0
 assert.match(help('charge'),/no energy/)
 assert.match(help('firstBattery'),/Battery first.*buffer first/)
 assert.match(help('firstBuffer'),/buffer first.*Battery first/)
})

test('battery taps scale with storage and a full store does not waste the cooldown',()=>{
 const r=fresh()
 r.h[1]=1
 r.crew=[person(1,1)]
 configure(r)
 r.e=r.max
 assert.equal(tapMachine(r,1).key,'tapFull')
 r.e=0
 assert.equal(tapMachine(r,1).n,10)
 assert.equal(r.e,10)
 assert.equal(tapMachine(r,1).key,'tapWait')
})
