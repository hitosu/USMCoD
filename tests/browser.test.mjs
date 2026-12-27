import test from 'node:test'
import {passOffers,shifts} from '../src/economy/model.mjs'
import assert from 'node:assert/strict'
globalThis.onmessage=null
let message,now=0,run
globalThis.performance={now:()=>now}
globalThis.setInterval=fn=>{run=fn}
globalThis.postMessage=data=>{message=structuredClone(data)}
const {fresh,ARTIFACT,modules}=await import('../src/lab.js')
const {rebuild,metrics,testRoom,advanceRoom}=await import('../src/economy/play.mjs')
const {shift}=await import('../locales/shift.js')
// Resolve the browser entry points from the document so stale paths fail this suite.
const {readFileSync}=await import('node:fs')
const page=new URL('../index.html',import.meta.url)
const [,entry]=readFileSync(page,'utf8').match(/<script type="module" src="([^"]+)"/)
const [,worker]=readFileSync(new URL(entry,page),'utf8').match(/new Worker\(['"]([^'"]+)['"]/)
await import(new URL(worker,page))
function dispatch(type,args={}){
 onmessage({data:{type,...args}})
 return message
}
test('Opening, fixed tap window, restore and first clearance',()=>{
 assert.equal(ARTIFACT,9)
 assert.equal(dispatch('init').state.crew.length,0)
 for(let i=0;i<20;i++)dispatch('hit')
 assert.equal(dispatch('sell').result,20)
 const hire=dispatch('hire')
 assert.equal(hire.state.money,0)
 assert.equal(dispatch('assign',{i:ARTIFACT,id:0}).m.actual,1)
 for(let i=0;i<7;i++)dispatch('hit')
 assert.equal(message.state.energy,6.5)
 dispatch('init',{save:JSON.parse(JSON.stringify(message.state))})
 assert.equal(dispatch('hit').result,.25)
 now+=20000;run()
 assert.equal(dispatch('sell').result,20)
 assert.equal(dispatch('buy',{i:1}).state.money,5)
 now+=200000;run()
 assert.equal(message.state.energy,20)
 const save=message.state
 save.money=1000
 dispatch('init',{save})
 assert.equal(dispatch('buy',{i:2}).result,false)
 dispatch('upgrade',{i:ARTIFACT})
 dispatch('hire')
 dispatch('assign',{id:1,i:ARTIFACT})
 for(const id of [0,1])for(let n=0;n<2;n++)dispatch('train',{id})
 assert.ok(message.state.model.peak>3)
 assert.equal(dispatch('buy',{i:2}).result,true)
 assert.equal(dispatch('handover').result,false)
})
test('Autonomy, skills, pauses and fractional time',()=>{
 const save={...fresh(),started:true,artifactLevel:3,crew:[{id:0,level:5,job:ARTIFACT},{id:1,level:7,job:2}]}
 save.levels[2]=5
 dispatch('init',{save})
 assert.equal(message.m.levels[2],5)
 assert.equal(dispatch('lift',{id:1}).m.levels[2],3)
 assert.equal(dispatch('assign',{id:1,i:-1}).m.levels[2],3)
 assert.equal(dispatch('pause',{i:2}).m.levels[2],0)
 assert.equal(dispatch('pause',{i:2}).m.levels[2],3)
 const a=message.state,b=structuredClone(a)
 advanceRoom(a,10)
 for(let j=0;j<400;j++)advanceRoom(b,.025)
 assert.equal(a.model.time,b.model.time)
 assert.equal(a.energy,b.energy)
})
test('Final probe is side effect free and map pays for aggregate output',()=>{
 const save={...fresh(),started:true,energy:10000,artifactLevel:10,levels:modules.map(()=>10),crew:Array.from({length:10},(_,id)=>({id,level:10,job:ARTIFACT}))}
 rebuild(save)
 assert.ok(metrics(save).actual>=1500)
 const clone=structuredClone(save)
 assert.ok(testRoom(save,1500,3600).ok)
 assert.deepEqual(save,clone)
 dispatch('init',{save})
 const {state}=dispatch('handover')
 assert.ok(state.overview)
 now+=60000;run()
 assert.equal(message.state.model.time,state.model.time)
 assert.ok(message.state.money>state.money)
 assert.equal(dispatch('view',{overview:false}).state.overview,false)
})
test('New controls have both locales',()=>assert.deepEqual(Object.keys(shift.en).sort(),Object.keys(shift.ru).sort()))

test('course tuition is atomic and single steps remain available',()=>{
 const save={...fresh(),started:true,money:30,crew:[{id:0,level:1,job:ARTIFACT}]}
 dispatch('init',{save})
 assert.equal(dispatch('train',{id:0,i:'course',target:3,quote:31}).result,false)
 assert.equal(message.state.money,30)
 assert.equal(message.state.crew[0].level,1)
 save.money=40
 dispatch('init',{save})
 assert.equal(dispatch('train',{id:0}).state.money,31)
 assert.equal(dispatch('train',{id:0,i:'course',target:3,quote:31}).result,false)
 assert.equal(dispatch('train',{id:0,i:'course',target:3,quote:22}).state.money,9)
 assert.equal(message.state.crew[0].level,3)
})

test('an empty Monolith post and a slower recruit never shrink battery coverage',()=>{
 const save={...fresh(),started:true,money:1e6,artifactLevel:7,levels:modules.map(()=>10),
  crew:Array.from({length:7},(_,id)=>({id,level:10,job:ARTIFACT}))}
 save.levels[1]=7
 save.crew.push({id:7,level:7,job:1},{id:8,level:1,job:-1})
 const before=dispatch('init',{save}).m.max
 assert.ok(before>3200)
 assert.equal(dispatch('upgrade',{i:ARTIFACT}).m.max,before)
 assert.ok(dispatch('assign',{id:8,i:ARTIFACT}).m.max>=before)
})

test('overtime cards bind three distinct active employees to one choice per pass',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>3),
  crew:[ARTIFACT,1,2,3,-1].map((job,id)=>({id,job,level:2})),paused:{3:true}}
 rebuild(save)
 Object.assign(save.model,{time:750,passSeed:568})
 dispatch('init',{save})
 const ids=()=>passOffers(message.state.model).map(w=>w.id)
 const draw=ids()
 assert.equal(dispatch('claimPass').result,true)
 assert.deepEqual(draw.slice().sort(),[0,1,2])
 dispatch('init',{save:structuredClone(message.state)})
 assert.deepEqual(ids(),draw)
 assert.equal(dispatch('overtime',{i:1,id:draw[0]}).result,false)
 assert.equal(dispatch('overtime',{i:1,id:draw[1]}).result,true)
 assert.equal(dispatch('overtime',{i:0,id:draw[0]}).result,false)
 assert.equal(message.state.model.crew[draw[1]].overtimeUntil,850)
})

test('portable progress rebuilds assignments and rejects corrupt files',async()=>{
 const {backup,readBackup}=await import('../src/backup.js')
 const save={...fresh(),started:true,money:123.5,energy:14.8,crew:[{id:0,level:4,job:ARTIFACT}]}
 const original=dispatch('init',{save}).state
 const copy=readBackup(backup(original,['hire']))
 assert.deepEqual(copy.guide,['hire'])
 const restored=dispatch('init',{save:copy.state}).state
 assert.equal(restored.money,123.5)
 assert.equal(restored.energy,14.8)
 assert.equal(restored.crew[0].name,original.crew[0].name)
 assert.equal(restored.model.rate,original.model.rate)
 assert.throws(()=>readBackup('{}'))
 original.crew[0].name='<bad>'
 assert.throws(()=>readBackup(backup(original,[])))
})

test('overtime is personal, time limited and excluded from a supply test',()=>{
 const save={...fresh(),started:true,crew:[{id:0,level:1,job:ARTIFACT}]}
 save.levels[5]=10
 rebuild(save)
 save.model.time=750
 dispatch('init',{save})
 const baseline=testRoom(message.state,1.5,10)
 assert.equal(dispatch('claimPass').result,true)
 assert.equal(dispatch('overtime',{id:0}).result,true)
 assert.equal(message.m.actual,2)
 assert.equal(message.state.model.base,1)
 assert.equal(testRoom(message.state,1.5,10).ok,baseline.ok)
 assert.equal(dispatch('overtime',{id:0}).result,false)
 now+=20000;run()
 assert.equal(message.m.actual,1)
 assert.equal(message.state.model.made,40)
})

test('map excludes the high initial yield of a cold undercooled amplifier',()=>{
 const save={...fresh(),started:true,handedOver:true,energy:20,crew:[
  {id:0,level:1,job:ARTIFACT},{id:1,level:4,job:2},{id:2,level:3,job:3}
 ]}
 save.levels[2]=4;save.levels[3]=3;save.levels[5]=10
 dispatch('init',{save})
 const {summary}=dispatch('view',{overview:true})
 assert.equal(summary.seconds,3600)
 assert.equal(summary.output,3)
})

test('manual cooling is immediate, independent of the automatic valve and capped at zero',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>10)}
 rebuild(save)
 Object.assign(save.model,{heat:100,hot:true,vent:80})
 dispatch('init',{save})
 for(let heat=90;heat>=0;heat-=10){
  const {state,result}=dispatch('ability',{i:2})
  assert.equal(result,true)
  assert.equal(state.model.heat,heat)
  assert.equal(state.model.hot,heat>60)
  assert.equal(state.model.vent,80)
 }
 assert.equal(dispatch('ability',{i:2}).result,false)
})

test('Click units and amplifier hints use the same terms before AI discovery',()=>{
 for(const [locale,unit] of [[shift.en,'E/click'],[shift.ru,'E/клик']]){
  assert.equal(locale.powerPer,unit)
  assert.match(locale.ampTip,/4 E/)
  for(const key of ['buyTip','guide_operator','guide_broadcast','unpauseTip','needsOperator']){
   assert.ok(!locale[key].includes(locale.aiLabel))
  }
  assert.ok(locale.guide_ai.includes(locale.aiLabel))
 }
})

test('small teams keep all three durations, with no reroll after expiration',()=>{
 for(const [i,{factor,duration}] of shifts.entries()){
  const save={...fresh(),started:true,crew:[{id:0,level:1,job:ARTIFACT}]}
  rebuild(save)
  save.model.time=750
  dispatch('init',{save})
  assert.deepEqual(passOffers(message.state.model).map(w=>w.id),[0,0,0])
  assert.equal(dispatch('claimPass').result,true)
  assert.equal(dispatch('overtime',{i,id:0}).m.rate,factor)
  now+=duration*100;run()
  assert.equal(message.m.rate,1)
  now+=(870-duration)*100;run()
  assert.equal(dispatch('claimPass').result,false)
 }
})
test('equipment overtime boosts local contribution without changing clearance',()=>{
 const save={...fresh(),started:true,crew:[{id:0,level:1,job:6},{id:1,level:1,job:ARTIFACT}]}
 save.levels[6]=1
 rebuild(save)
 save.model.time=750
 dispatch('init',{save})
 const r=message.state.model,slot=passOffers(r).findIndex(w=>w.id===0)
 const {factor,duration}=shifts[slot]
 assert.equal(dispatch('claimPass').result,true)
 assert.equal(dispatch('overtime',{i:slot,id:0}).result,true)
 assert.equal(message.state.model.b[6],r.b[6]*factor)
 assert.equal(message.state.model.base,r.base)
 assert.equal(message.state.model.peak,r.peak)
 now+=duration*100;run()
 assert.equal(message.state.model.extra,r.extra)
})

test('a claimed clock survives missed cycles and reload while only production continues',()=>{
 const save={...fresh(),started:true,crew:[{id:0,level:1,job:ARTIFACT}]}
 rebuild(save)
 save.model.time=869
 dispatch('init',{save})
 assert.equal(dispatch('claimPass').result,true)
 const pending=structuredClone(message.state.model.pendingPass)
 now+=162000;run()
 assert.equal(message.state.energy,20)
 for(const type of ['claimPass','sell','coin','bolt','hit','hire','handover']){
  assert.equal(dispatch(type).result,false)
 }
 dispatch('init',{save:structuredClone(message.state)})
 assert.deepEqual(message.state.model.pendingPass,pending)
 assert.equal(dispatch('overtime',{i:2,id:0}).result,true)
 assert.equal(message.state.model.crew[0].overtimeUntil,message.state.model.time+400)
 assert.equal(dispatch('sell').result,20)
 assert.equal(dispatch('claimPass').result,false)
 now+=63100;run()
 assert.equal(dispatch('claimPass').result,true)
})
