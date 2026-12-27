import {fresh,restore,act,stage,canSell} from './lab.js'
import {action,advanceRoom,metrics,rebuild,sync,testRoom} from './economy/play.mjs'
import {amount} from './rewards.js'
import {claimPass,redeemPass} from './economy/model.mjs'
import {productionLog} from './production-log.js'

let s,log,last,next,timer,hidden,arrivals=[],cues={}
const sampleSeconds=3600
function profile(){
 const sample=structuredClone(s)
 rebuild(sample)
 // Let storage, cooling and contracts settle before projecting recurring sales.
 advanceRoom(sample,600)
 const {made,cash,waste}=sample.model
 advanceRoom(sample,sampleSeconds)
 return {output:(sample.model.made-made-(sample.model.waste-waste))/sampleSeconds,income:(sample.money-cash)/sampleSeconds}
}
function measure(fn,manual=false,gift=false){
 const r=s.model,{made,waste,cash}=r
 const result=fn()
 const produced=r.made-made-(r.waste-waste),paid=r.cash-cash
 if(produced||paid){
  const m=metrics(s)
  log.record(s,m,{stored:produced,overflow:0,paid,hits:gift?0:1,boosted:+r.cap,resonant:+(r.time<r.end)},manual)
  if(!manual&&produced)cues.worker=true
  if(paid>0){cues.revenue=(cues.revenue||0)+paid;cues.converter=true}
  if(produced)Object.assign(cues,{amp:true,wheel:true,capacitor:r.cap,resonance:m.pulse>1,battery:r.e>=r.max})
 }
 return result
}
function advance(now){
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
 postMessage({state:s,m,event,result,cues:hidden||s.overview?{}:cues,
  summary:s.overview?{seconds:sampleSeconds,...s.profile}:undefined})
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
 if(s.model.pendingPass&&!['overtime','arrive','reserve'].includes(type))return false
 if(type==='view'&&s.handedOver){
  s.overview=!!data.overview
  if(s.overview)s.profile=profile()
  return true
 }
 if(s.overview)return false
 if(type==='claimPass')return s.started&&claimPass(s.model)
 if(type==='overtime'){
  const r=s.model
  return !!r.pendingPass&&redeemPass(r,r.crew.find(w=>w.id===data.id),data.i)
 }
 if(type==='handover'){
  if(!s.started||s.crew.some(w=>w.held||w.running)||!testRoom(s,1500,3600).ok)return false
  s.handedOver=s.overview=true;s.profile=profile()
  return true
 }
 if(['hit','bolt','coin','sell','split','ability'].includes(type)){
  if(!s.started&&type!==({fill:'hit',sell:'sell'})[stage(s)])return false
  if(type==='sell'&&!canSell(s))return false
  const before=s.energy
  const call=()=>action(s,data,amount)
  const result=type==='hit'||type==='bolt'?measure(call,true,type==='bolt'):call()
  sync(s)
  if(type==='coin')log.coin(result)
  if(type==='sell'||type==='split')log.sale(result,before-s.energy)
  if(type==='ability'&&data.i===7)rebuild(s)
  return result
 }
 const started=s.started
 if(type==='assign'){
  const prior=s.crew.find(w=>w.id===data.id)?.job
  data.releasedAI=s.levels[prior]>=5&&prior!==data.i
 }
 const result=act(s,data)
 if(result){
  if(!started&&s.started)s.model.assignedAt=s.model.time
  rebuild(s)
 }
 return result
}
onmessage=({data})=>{
 if(data.type==='init'){
  s=data.save?restore(data.save):fresh()
  rebuild(s)
  s.model.passSeed??=Math.floor(Math.random()*4294967296)
  if(s.overview)s.profile=profile()
  log=productionLog(s.energy)
  last=performance.now();next=last+1000
  hidden=data.hidden;schedule();publish(data,true)
 }else if(data.type==='visibility'){
  const now=performance.now()
  advance(now)
  arrivals=(data.arrivals??[]).map(a=>({...a,at:now+a.delay})).sort((a,b)=>a.at-b.at)
  hidden=data.hidden;schedule();publish({type:hidden?'checkpoint':'resume'},true)
 }else if(data.type==='performance'){
  postMessage({performance:log.snapshot()})
 }else{
  advance(performance.now())
  const overview=s.overview
  const result=dispatch(data)
  if(!!s.overview!==!!overview)schedule()
  publish(data,result)
 }
}
