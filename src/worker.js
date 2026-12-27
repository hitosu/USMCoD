import {fresh,restore,act,stage,canSell} from './lab.js?v=63'
import {action,advanceRoom,metrics,rebuild,sync,testRoom} from './economy/play.mjs?v=24'
import {amount,skipReward} from './rewards.js?v=25'
import {machineAI,claimPass,skipPass,redeemPass,paydayMs,payroll,payStaff} from './economy/model.mjs?v=23'
import {productionLog} from './production-log.js?v=4'

let endpoint
let s,log,last,next,timer,hidden,arrivals=[],cues={}
const sampleSeconds=3600
function profile(){
 const sample=structuredClone(s)
 for(const w of sample.model.crew)w.remaining=0
 rebuild(sample)
 // Let storage, cooling and contracts settle before projecting recurring sales.
 advanceRoom(sample,600)
 const {made,cash,waste}=sample.model
 advanceRoom(sample,sampleSeconds)
 return {output:(sample.model.made-made-(sample.model.waste-waste))/sampleSeconds,income:(sample.money-cash)/sampleSeconds}
}
function measure(fn,manual=false,gift=false){
 const r=s.model,{made,waste,cash,extracted,discharged}=r
 const result=fn()
 const produced=r.made-made-(r.waste-waste),paid=r.cash-cash
 if(produced||paid){
  const m=metrics(s)
  log.record(s,m,{stored:produced,overflow:0,paid,hits:gift?0:1,extracted:r.extracted-extracted,discharged:r.discharged-discharged},manual)
  if(!manual&&produced)cues.worker=true
  if(paid>0){cues.revenue=(cues.revenue||0)+paid;cues.converter=true}
  if(produced)Object.assign(cues,{amp:!!r.amp&&!r.hot,extractor:r.extracted>extracted,capacitor:r.discharged>discharged,resonance:m.pulse>1,battery:r.e>=r.max})
 }
 return result
}
// Split real play at payday boundaries. Forecasts never touch the payroll clock.
function advance(now){
 const r=s.model
 if(!r.crew.length)return advanceProduction(now)
 while(last<now){
  const end=Math.min(now,last+paydayMs-r.payrollMs)
  r.payrollMs+=end-last
  advanceProduction(end)
  if(r.payrollMs>=paydayMs-1e-6){
   r.payrollMs=0
   const {due,paid}=payStaff(r)
   s.money=r.cash
   if(!cues.payroll)cues.payroll={due:0,paid:0,overview:!!s.overview}
   cues.payroll.due+=due
   cues.payroll.paid+=paid
  }
 }
}
function advanceProduction(now){
 if(s.overview){
  const gain=(now-last)*s.profile.income/1000
  s.money+=gain;s.model.cash=s.money;last=now;next=now+1000
  cues.revenue=(cues.revenue||0)+gain
  return
 }
 while(last<now){
  const end=Math.min(now,next,arrivals[0]?.at??Infinity)
  if(end>last)measure(()=>advanceRoom(s,(end-last)/1000))
  last=end
  if(end===next){log.next();next+=1000}
  if(end===arrivals[0]?.at){act(s,arrivals.shift());rebuild(s)}
 }
}
function publish(event,result){
 const m=metrics(s)
 endpoint.postMessage({state:s,m,event,result,payday:cues.payroll,cues:hidden||s.overview?{}:cues,
  summary:s.overview?{seconds:sampleSeconds,...s.profile,automaticExpense:payroll(s.model)/60}:undefined})
 cues={}
}
function schedule(){
 clearInterval(timer)
 timer=setInterval(()=>{
  const before=s.model.made
  advance(performance.now())
  publish({type:hidden?'checkpoint':'auto'},before!==s.model.made)
 },hidden?5000:s.overview?1000:200)
}
function dispatch(data){
 const {type}=data
 if(s.model.pendingPass&&!['overtime','skipPass','arrive','reserve'].includes(type))return false
 if(type==='view'&&s.handedOver){
  s.overview=!!data.overview
  if(s.overview)s.profile=profile()
  return true
 }
 if(s.overview)return false
 if(type==='claimPass')return s.started&&claimPass(s.model)
 if(type==='skipPass'){
  if(!skipPass(s.model))return false
  const reward=skipReward(metrics(s).nominal)
  s.model.cash+=reward
  sync(s)
  log.coin(reward)
  return reward
 }
 if(type==='overtime'){
  const r=s.model
  return !!r.pendingPass&&redeemPass(r,r.crew.find(w=>w.id===data.id),data.i)
 }
 if(type==='handover'){
  if(!s.started||s.crew.some(w=>w.held||w.running)||!testRoom(s,1500,3600).ok)return false
  s.handedOver=s.overview=true;s.profile=profile()
  return true
 }
 if(['hit','bolt','coin','sell','split','ability','tapMachine'].includes(type)){
  if(!s.started&&type!==({fill:'hit',sell:'sell'})[stage(s)])return false
  if(type==='sell'&&!canSell(s))return false
  const before=s.energy
  const call=()=>action(s,data,amount)
  const result=type==='hit'||type==='bolt'||type==='tapMachine'?measure(call,true,type!=='hit'):call()
  sync(s)
  if(type==='coin')log.coin(result)
  if(type==='sell'||type==='split')log.sale(result,before-s.energy)
  if(type==='ability'&&data.i===7)rebuild(s)
  return result
 }
 const started=s.started
 if(type==='assign'){
  const prior=s.crew.find(w=>w.id===data.id)?.job
  if(data.i>=0&&prior!==data.i&&!s.paused?.[prior]&&machineAI(s.levels[prior]))data.aiPost=prior
 }
 const result=act(s,data)
 if(result){
  if(!started&&s.started)s.model.assignedAt=s.model.time
  rebuild(s)
 }
 return result
}
function receive({data}){
 if(data.type==='init'){
  const debug=step=>console.debug('[USMCoD]',Math.round(performance.now()-start)+'ms since init','simulation',step)
  const start=performance.now()
  debug('initializing')
  s=data.save?restore(data.save):fresh()
  rebuild(s)
  if(!(s.model.payrollMs>=0&&s.model.payrollMs<paydayMs))s.model.payrollMs=0
  s.model.passSeed??=Math.floor(Math.random()*4294967296)
  debug('state rebuilt')
  if(s.overview)s.profile=profile()
  log=productionLog(s.energy)
  last=performance.now();next=last+1000
  hidden=data.hidden;schedule();publish(data,true)
  debug('snapshot sent')
 }else if(data.type==='visibility'){
  const now=performance.now()
  advance(now)
  arrivals=(data.arrivals??[]).map(a=>({...a,at:now+a.delay})).sort((a,b)=>a.at-b.at)
  hidden=data.hidden;schedule();publish({type:hidden?'checkpoint':'resume'},true)
 }else if(data.type==='performance'){
  endpoint.postMessage({performance:log.snapshot()})
 }else{
  advance(performance.now())
  const overview=s.overview
  const result=dispatch(data)
  if(!!s.overview!==!!overview)schedule()
  publish(data,result)
 }
}


// MessageChannel keeps the same asynchronous, structured-clone boundary if a
// browser cannot start a module worker. Only one endpoint runs per realm.
export function attachSimulation(port){
 endpoint=port
 port.onmessage=receive
 return ()=>{clearInterval(timer);port.onmessage=null}
}
if(typeof document==='undefined')attachSimulation(globalThis)
