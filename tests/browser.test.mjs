import test from 'node:test'
import {passOffers,shifts,shiftOffer,shiftCount} from '../src/economy/model.mjs'
import assert from 'node:assert/strict'
globalThis.onmessage=null
let message,now=0,run
globalThis.performance={now:()=>now}
globalThis.setInterval=fn=>{run=fn}
globalThis.postMessage=data=>{message=structuredClone(data)}
const {fresh,ARTIFACT,modules,courseQuote}=await import('../src/lab.js')
const {rebuild,metrics,testRoom,advanceRoom,tapCooldown,overtimeInfo,nextCost}=await import('../src/economy/play.mjs')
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

test('late courses reach even personal levels independently of the Relay',()=>{
 for(const [level,target,cost] of [[10,12,1260000],[11,12,1050000],[12,14,31500000],[13,14,26250000]]){
  const save={...fresh(),started:true,money:cost-1,crew:[{id:0,level,job:ARTIFACT},{id:1,level:10,job:7}]}
  save.levels[7]=10
  const {state,m}=dispatch('init',{save})
  assert.equal(m.aura,2)
  assert.deepEqual(courseQuote(state,state.crew[0]),{target,cost})
  const course={id:0,i:'course',target,quote:cost}
  assert.equal(dispatch('train',course).result,false)
  assert.equal(message.state.crew[0].level,level)
  assert.equal(message.state.money,cost-1)
  dispatch('init',{save:{...save,money:cost}})
  assert.equal(dispatch('train',course).result,true)
  assert.equal(message.state.crew[0].level,target)
  assert.equal(message.state.money,0)
 }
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
  crew:[ARTIFACT,4,0,3,-1].map((job,id)=>({id,job,level:2})),paused:{3:true}}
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
 const chosen=message.state.model.crew[draw[1]]
 assert.equal(chosen.remaining,shiftCount(chosen.job,1,chosen.rarity))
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

test('overtime is personal, click limited and excluded from a supply test',()=>{
 const save={...fresh(),started:true,crew:[{id:0,level:1,job:ARTIFACT}]}
 save.levels[5]=10
 rebuild(save)
 Object.assign(save.model,{time:750,passSeed:1})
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

test('a full store pauses the click budget, including across a reload',()=>{
 for(const [i,{factor}] of shifts.entries()){
  const save={...fresh(),started:true,energy:20,crew:[{id:0,level:1,job:ARTIFACT}]}
  rebuild(save)
  Object.assign(save.model,{time:750,passSeed:1})
  dispatch('init',{save})
  assert.deepEqual(passOffers(message.state.model).map(w=>w.id),[0,0,0])
  assert.equal(dispatch('claimPass').result,true)
  assert.equal(dispatch('overtime',{i,id:0}).m.rate,factor)
  now+=120000;run()
  dispatch('init',{save:structuredClone(message.state)})
  const left=()=>message.state.model.crew[0].remaining
  assert.equal(left(),shiftCount(0,i,0))
  dispatch('sell')
  now+=2000;run()
  assert.equal(left(),shiftCount(0,i,0)-2*factor)
 }
})
test('passive posts cannot draw overtime',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>6),
  crew:[1,2,3,5,6,7,8].map((job,id)=>({id,job,level:6}))}
 rebuild(save)
 Object.assign(save.model,{time:750,passSeed:1})
 dispatch('init',{save})
 assert.deepEqual(passOffers(message.state.model),[])
 assert.equal(dispatch('claimPass').result,false)
})

test('a claimed clock survives missed cycles and reload while only production continues',()=>{
 const save={...fresh(),started:true,crew:[{id:0,level:1,job:ARTIFACT}]}
 rebuild(save)
 Object.assign(save.model,{time:869,passSeed:1})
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
 assert.equal(message.state.model.crew[0].remaining,60)
 assert.equal(dispatch('sell').result,20)
 assert.equal(dispatch('claimPass').result,false)
 now+=63100;run()
 assert.equal(dispatch('claimPass').result,false)
})

test('floor taps trigger all nine working machines and preserve automatic modes',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>6),crew:[{id:0,job:ARTIFACT,level:1}]}
 rebuild(save)
 Object.assign(save.model,{heat:36,control:100,holdFire:true})
 dispatch('init',{save})
 const tap=i=>dispatch('tapMachine',{i}).result
 const model=()=>message.state.model
 const keys=['tapCheck','tapEnergy','tapHeat','tapFreeze','tapCells','tapContract','tapEnergy','tapTeam','tapStored']
 for(const [i,key] of keys.entries()){
  const result=tap(i)
  assert.equal(result.key,key)
  assert.ok(result.ok)
  for(const loc of [shift.en,shift.ru])assert.ok(loc[key]&&loc['tap'+i])
 }
 assert.equal(model().control,0)
 assert.equal(model().heat,26)
 assert.equal(model().immune,20)
 assert.equal(model().cells,5)
 assert.equal(model().contract,30)
 assert.equal(model().team[0].phase,2500000)
 assert.equal(model().buf,4+Math.floor(model().extra))
 assert.equal(model().e,0)
 assert.equal(model().holdFire,true)
 assert.equal(dispatch('ability',{i:0,id:'split'}).result,false)
 for(const i of [0,1,3,4,5,6,7])assert.equal(tap(i).key,'tapWait')
 now+=3100;run()
 assert.equal(tap(1).key,'tapEnergy')
})
test('paused and unstaffed machines cannot receive manual production',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>1)}
 save.levels[6]=10
 save.paused={6:true}
 dispatch('init',{save})
 for(const i of [1,6,9,-1])assert.equal(dispatch('tapMachine',{i}).result,false)
 assert.equal(message.state.energy,0)
})

test('the next installation preview follows unlocks, including the early cooler',async()=>{
 const {clearance,clearanceTip}=await import('../src/shift.js')
 const s={...fresh(),started:true}
 rebuild(s)
 for(const [peak,i] of [[0,2],[3,5],[8,3],[20,4],[45,6],[100,0],[220,7],[400,8],[750,undefined]]){
  s.model.peak=peak
  assert.equal(clearance(s),i)
  if(i!==undefined)assert.ok(clearanceTip(s,i)[1].text)
 }
 s.model.peak=8
 s.model.fan=true
 assert.equal(clearance(s),4)
})

test('the click indicator matches rejection, counts tenths and does not reset on a retry',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>6)}
 dispatch('init',{save})
 const timer=i=>tapCooldown(message.state.model,i)
 const tap=i=>dispatch('tapMachine',{i}).result
 assert.equal(timer(3),null)
 assert.ok(tap(3).ok)
 assert.deepEqual(timer(3),{left:100,total:100})
 now+=1300
 assert.deepEqual(tap(3),{key:'tapWait'})
 assert.deepEqual(timer(3),{left:87,total:100})
 assert.equal(timer(2),null)
 now+=8700
 assert.ok(tap(3).ok)
 assert.ok(tap(5).ok)
 assert.deepEqual(timer(5),{left:300,total:300})
})
test('pulse recovery blocks a tap only with no room for another charge',()=>{
 const save={...fresh(),started:true,levels:modules.map(()=>6)}
 rebuild(save)
 const r=save.model
 Object.assign(r,{time:41,pulseStarted:10,ready:170,cells:99})
 assert.equal(tapCooldown(r,4),null)
 r.cells=100
 assert.deepEqual(tapCooldown(r,4),{left:129,total:160})
 r.ready-=20
 assert.deepEqual(tapCooldown(r,4),{left:109,total:140})
 r.q[5]=7
 assert.equal(tapCooldown(r,4),null)
 r.cells=200
 assert.equal(tapCooldown(r,4).left,109)
 r.time=r.ready
 assert.equal(tapCooldown(r,4),null)
})

test('lifting consumes the bonus even when returned to the same post',()=>{
 for(const action of ['lift','assign']){
  const save={...fresh(),started:true,crew:[{id:0,job:ARTIFACT,level:1}]}
  rebuild(save)
  Object.assign(save.model,{time:750,passSeed:1})
  dispatch('init',{save})
  dispatch('claimPass')
  assert.equal(dispatch('overtime',{id:0,i:0}).result,true)
  assert.equal(dispatch(action,{id:0,i:-1}).result,true)
  assert.equal(overtimeInfo(message.state,0),null)
  if(action==='lift'){
   assert.equal(dispatch('return',{id:0}).result,true)
   assert.equal(message.m.rate,1)
   assert.equal(overtimeInfo(message.state,0),null)
  }
 }
})
test('all overtime cards use the same result as the chosen operator receives',()=>{
 for(const i of [0,4,ARTIFACT]){
  const save={...fresh(),started:true,levels:modules.map(()=>6),crew:[{id:0,job:i,level:6}]}
  rebuild(save)
  Object.assign(save.model,{time:750,passSeed:383})
  dispatch('init',{save})
  const preview=overtimeInfo(message.state,0,1)
  assert.ok(Number.isFinite(preview.before)&&Number.isFinite(preview.after))
  dispatch('claimPass')
  dispatch('overtime',{id:0,i:1})
  assert.deepEqual(overtimeInfo(message.state,0),preview)
  for(const locale of [shift.ru,shift.en])assert.ok(locale['shiftEffect'+preview.job]&&locale['passEffect'+preview.job])
 }
})

test('mentoring requires a free slot and allows explicit removal at both thresholds',async()=>{
 const {mentorTip}=await import('../src/shift.js')
 for(const relay of [5,10]){
  const save={...fresh(),started:true,levels:modules.map(()=>5),
   crew:[7,1,4,6].map((job,id)=>({job,id,level:id===0?relay:relay===5?3:2}))}
  save.levels[7]=relay
  rebuild(save)
  save.model.mentees=relay===5?[2]:[2,3]
  const {state,m}=dispatch('init',{save})
  const before=structuredClone(state)
  const off=relay===5?2:3,lost=relay===5?5:6
  assert.ok(mentorTip(state,m,1).some(l=>l.text===shift.en.mentorFull))
  assert.ok(mentorTip(state,m,off).some(l=>l.text?.includes(shift.en['mentorLoss'+lost+'_5'])))
  assert.deepEqual(state,before)
  assert.equal(dispatch('ability',{i:7,id:1}).result,false)
  const free=dispatch('ability',{i:7,id:off})
  const lines=mentorTip(free.state,free.m,1)
  assert.equal(lines.find(l=>l.before===4).after,5)
  assert.ok(lines.some(l=>l.text===shift.en.mentorSkill1_5))
  const {state:updated,m:after}=dispatch('ability',{i:7,id:1})
  assert.equal(updated.model.q[1],5)
  assert.equal(updated.model.stage[1],5)
  assert.equal(updated.model.q[lost],4)
  assert.ok(mentorTip(updated,after,1).some(l=>l.text===shift.en.mentorRemove))
 }
})
test('mentoring always adds one personal level at every staffed post',async()=>{
 const {mentorTip}=await import('../src/shift.js')
 for(const level of [1,2,3,4,5,6,7,8,9,10]){
  for(const [job] of modules.entries()){
   if(job===7)continue
   const s={...fresh(),started:true,levels:modules.map(()=>level),
    crew:[{job:7,id:0,level:5},{job,id:1,level:Math.max(1,level-2)}]}
   s.levels[7]=5
   rebuild(s)
   const rows=mentorTip(s,metrics(s),1)
   assert.ok(rows[0].text)
   assert.ok(rows.some(row=>row.after===row.before+1))
  }
 }
})

test('the extra level follows one Monolith operator across transfers and requires an active Relay',()=>{
 const save={...fresh(),started:true,artifactLevel:5,levels:modules.map(()=>5),
  crew:[ARTIFACT,ARTIFACT,7].map((job,id)=>({job,id,level:id===2?5:3}))}
 const initial=dispatch('init',{save})
 const {state,m}=dispatch('ability',{i:7,id:0})
 assert.deepEqual(m.mentees,[0])
 assert.ok(m.speeds[0]>initial.m.speeds[0])
 assert.equal(m.speeds[1],initial.m.speeds[1])
 assert.equal(state.crew[0].level,3)
 assert.deepEqual(dispatch('ability',{i:7,id:2}).m.mentees,[0])
 state.crew[0].job=1
 rebuild(state)
 assert.equal(state.model.stage[1],5)
 state.paused??=[]
 state.paused[7]=true
 rebuild(state)
 assert.equal(state.model.stage[1],3)
 state.paused[7]=false
 state.crew[0].job=-1
 rebuild(state)
 assert.equal(state.model.crew[0].effective,3)
 assert.equal(state.model.crew[1].effective,4)
})

test('payroll starts one minute after hiring, even if the recruit stays in Reserve',()=>{
 dispatch('init',{save:{...fresh(),money:120}})
 now+=95000;run()
 assert.equal(dispatch('hire').state.money,100)
 now+=59999;run()
 assert.equal(message.state.money,100)
 assert.equal(message.payday,undefined)
 dispatch('init',{save:structuredClone(message.state)})
 now+=1;run()
 assert.equal(message.state.money,97)
 assert.deepEqual(message.payday,{due:3,paid:3,overview:false})
 now+=120000;run()
 assert.equal(message.state.money,91)
})
test('payday spans map changes, pays Reserve, and ignores Relay and mentoring',()=>{
 const save={...fresh(),started:true,handedOver:true,money:100,levels:modules.map(()=>0),
  crew:[{id:0,job:7,level:5},{id:1,job:ARTIFACT,level:2},{id:2,job:-1,level:3}]}
 save.levels[7]=5
 dispatch('init',{save})
 dispatch('ability',{i:7,id:1})
 now+=40000
 const view=dispatch('view',{overview:true})
 assert.equal(view.summary.automaticExpense,.5)
 assert.equal(view.summary.income,0)
 now+=19999;run()
 assert.equal(message.state.money,100)
 now++;run()
 assert.equal(message.state.money,70)
 assert.deepEqual(message.payday,{due:30,paid:30,overview:true})
 dispatch('view',{overview:false})
 now+=60000;run()
 assert.equal(message.state.money,40)
})
test('payroll never creates debt or consumes fractional coins',()=>{
 dispatch('init',{save:{...fresh(),started:true,money:2.25,crew:[{id:0,job:-1,level:3}]}})
 now+=60000;run()
 assert.equal(message.state.money,.25)
 assert.deepEqual(message.payday,{due:9,paid:2,overview:false})
 now+=60000;run()
 assert.equal(message.state.money,.25)
})


test('skip takes half a coin pickup exactly once, with no overtime or payroll change',async()=>{
 const {amount}=await import('../src/rewards.js')
 const save={...fresh(),started:true,money:100,crew:[{id:0,level:1,job:ARTIFACT}]}
 rebuild(save)
 save.model.time=750
 dispatch('init',{save})
 assert.equal(dispatch('skipPass').result,false)
 const offer=dispatch('claimPass')
 const bonus=amount(offer.m.nominal)/2
 now+=15000
 const skipped=dispatch('skipPass')
 assert.equal(skipped.result,bonus)
 assert.equal(skipped.state.money,100+bonus)
 assert.equal(skipped.state.model.crew[0].remaining,0)
 assert.equal(dispatch('skipPass').result,false)
 assert.equal(dispatch('claimPass').result,false)
 now+=45000;run()
 assert.equal(message.state.money,97+bonus)
 assert.equal(message.payday.due,3)
})
test('room wages keep paused assignments but exclude Reserve',async()=>{
 const {payrollBreakdown}=await import('../src/performance.js')
 const save={...fresh(),started:true,crew:[{id:0,job:ARTIFACT,level:2},{id:1,job:1,level:4},{id:2,job:-1,level:3}]}
 save.levels[1]=4
 save.paused=save.levels.map((_,i)=>i===1)
 rebuild(save)
 assert.deepEqual(payrollBreakdown(save),{total:27,room:18,reserve:9})
})


test('everyone on the roster at payday earns the full rate, even a last-second hire',()=>{
 dispatch('init',{save:{...fresh(),started:true,money:10000,crew:[{id:0,level:2,job:ARTIFACT}]}})
 now+=59999
 const hired=dispatch('hire')
 assert.ok(hired.result)
 assert.equal(hired.state.crew.length,2)
 assert.equal(hired.payday,undefined)
 now++;run()
 assert.equal(message.payday.paid,9)
 assert.equal(message.state.money,hired.state.money-9)
})
