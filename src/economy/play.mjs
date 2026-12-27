import {fresh,configure,access,deposit,sell,probe,tick,cost,nextHire,ventClick,shiftSpeed} from './model.mjs'
import {prices,response} from './prices.mjs'

// Translate saved floor positions to economy indices.
export const station=[7,1,2,4,5,3,6,8,9,0]
export const machines=station.slice(0,-1)
export const requirement=i=>access[station[i]]
export const available=(s,i)=>s.started&&(s.model.peak>=requirement(i)||i===3&&s.model.fan)
export const hireCost=s=>nextHire(prices,s.crew.length)
export const buildCost=(i,n)=>prices.hardware[station[i]][Math.min(n,9)]*5**Math.max(0,n-9)
export const nextCost=(s,i)=>i===7?cost({...s.model,h:{...s.model.h,8:s.levels[i]}},prices,'build',8):buildCost(i,s.levels[i])
export function training(n,s,w){
 const q=s?.model?.q[8]||0
 const discount=w&&w.job>=0&&w.job!==7&&n<=(q>=7?6:q>=3?2:0)
 return Math.ceil(prices.school[Math.min(n-1,8)]*5**Math.max(0,n-9)*(discount?.9:1))
}
export function salesQuote(s,split=false){
 const r={...s.model}
 sell(r,split)
 return Math.round((r.cash-s.money)*1e6)/1e6
}
export function sync(s){
 const r=s.model
 s.money=r.cash
 s.energy=r.e
}
export function rebuild(s){
 const r=s.model??=fresh()
 r.cash=s.money;r.e=s.energy
 const old=new Map(r.crew.map(w=>[w.id,w]))
 r.crew=s.crew.map(w=>({id:w.id,rank:w.level,job:w.job<0||w.held||w.running||s.paused?.[w.job]?-1:station[w.job],
  phase:old.get(w.id)?.phase??0,fifth:old.get(w.id)?.fifth??0,shift:old.get(w.id)?.shift??0,overtimeUntil:old.get(w.id)?.overtimeUntil??0})).sort((a,b)=>a.id-b.id)
 r.h[0]=s.artifactLevel??1
 machines.forEach((j,i)=>r.h[j]=s.paused?.[i]?0:s.levels[i])
 const peak=r.peak
 configure(r)
 if(s.crew.some(w=>w.held))r.peak=peak
 sync(s)
}
export function metrics(s){
 const r=s.model
 const power=r.amp*(r.time<r.lock?r.chill:r.hot?r.derate:r.heat<40?r.chill:1)
 const pulse=r.time<r.end?r.pulse:1
 const unit=1+power,cap=r.cap?r.extra:0
 const levels=machines.map(j=>r.stage[j])
 const speeds=Object.fromEntries(r.team.map(w=>[w.id,shiftSpeed(w,r.time)/1e6*(w.double?1.2:1)]))
 const rate=Object.values(speeds).reduce((a,b)=>a+b,0)
 return {levels,speeds,nominal:{rate:r.rate,unit:1+r.amp,res:0,cap:r.extra},power:levels,bonus:machines.map(j=>100*r.b[j]),rate,unit,cap,res:0,
  actual:rate*(unit+cap)*pulse,pulse,aura:r.signal,artifactBonus:5*Math.max(0,r.h[0]-10),
  armRate:0,attendant:rate,max:r.max,auto:r.stage[3],fee:r.stage[3]?100*2**(-r.stage[3]):0}
}
export function preview(s){
 const copy={...s,model:structuredClone(s.model)}
 rebuild(copy)
 return metrics(copy)
}
export function action(s,{type,i,id,share},amount){
 const r=s.model,t=r.time
 if(type==='hit'){
  if(r.e>=r.max&&!r.net&&r.buf>=r.limit)return false
  const window=Math.floor((t-(r.assignedAt??0))/10)
  if(r.window!==window){r.window=window;r.taps=0}
  const clicks=s.started?response(++r.taps)-response(r.taps-1):1
  const m=metrics(s),gain=clicks*(m.unit+m.cap)*m.pulse
  r.made+=gain;deposit(r,gain)
  if(r.amp&&t>=r.immune)r.manualLoad+=clicks
  if(r.q[5])r.cells=Math.max(r.cells,Math.min(r.q[5]>=7?200:100,r.cells+clicks))
  if(r.q[6]&&r.e>=r.on)r.cap=true
  s.hits++
  return Number(gain.toFixed(2))
 }
 if(type==='coin'||type==='bolt'){
  const value=amount(metrics(s).nominal,share)
  if(type==='coin')r.cash+=value
  else deposit(r,value)
  return value
 }
 if(type==='sell'||type==='split'){
  const before=r.cash
  sell(r,type==='split')
  return r.cash-before
 }
 if(type!=='ability')return false
 const q=r.q[station[i]]
 if(!q)return false
 if(i===2)return ventClick(r)
 else if(i===4&&id==='auto'&&q>=5)r.holdFire=!r.holdFire
 else if(i===4&&id==='bridge'&&q>=7)r.bridge=!r.bridge
 else if(i===4&&t>=r.ready&&r.cells>=100)r.fireNow=true
 else if(i===5&&q>=5&&t>=r.stamp)r.stampNow=true
 else if(i===0&&q>=5)r.split=!r.split
 else if(i===3&&q>=10)r.pipe=!r.pipe
 else if(i===7&&r.stage[8]>=5&&machines.includes(id)&&id!==8)r.mentor=[id,...r.mentor.filter(j=>j!==id)].slice(0,2)
 else if(i===8){
  if(id==='priority'&&q>=3){
   if(r.protect){r.protect=false;r.bufferFirst=true}
   else if(r.bufferFirst)r.bufferFirst=false
   else r.protect=true
  }else if(id==='route'&&q>=7)r.precharge=!r.precharge
  else{
   const draw=Math.min(r.e,r.limit-r.buf)
   r.e-=draw;r.buf+=draw
  }
 }else return false
 return true
}

export function advanceRoom(s,seconds){
 const r=s.model
 r.elapsed=(r.elapsed??0)+seconds*10
 const count=Math.floor(r.elapsed+1e-8)
 r.elapsed-=count
 for(let j=0;j<count;j++)tick(r)
 sync(s)
}
export function testRoom(s,load=1500,seconds=600,samples){
 const result=probe(s.model,seconds,load,samples)
 const m=metrics(s)
 const output=s.model.rate*(m.unit+m.cap)*m.pulse
 return {...result,status:result.ok?'stable':result.shortage!=null?'lowBuffer':'lowOutput',output,income:0}
}
