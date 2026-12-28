import {discharge,clickEnergy,sellerAdjustment,fresh,configure,access,deposit,sell,probe,tick,cost,nextHire,ventClick,eligibleShift,shiftCount,shiftInterval,shiftSpeed,activeShift,shiftOffer,mentorTargets,mentoredIds} from './model.mjs?v=23'
import {prices,response} from './prices.mjs?v=3'

// Translate saved floor positions to economy indices.
export const station=[7,1,2,4,5,3,6,8,9,0]
export const machines=station.slice(0,-1)
export const requirement=i=>access[station[i]]
export const available=(s,i)=>i!==7&&s.started&&(s.model.peak>=requirement(i)||i===3&&s.model.fan)
export const hireCost=s=>nextHire(prices,s.crew.length)
export const buildCost=(i,n)=>prices.hardware[station[i]][Math.min(n,9)]*5**Math.max(0,n-9)
export const nextCost=(s,i)=>i===7?cost({...s.model,h:{...s.model.h,8:s.levels[i]}},prices,'build',8):buildCost(i,s.levels[i])
export function overtimeInfo(s,id,slot){
 const r=s.model,w=r.crew.find(worker=>worker.id===id)
 if(!w||(slot===undefined?!w.remaining:!eligibleShift(r,w)))return null
 const offer=slot===undefined?activeShift(w):shiftOffer(r,slot)
 const job=slot===undefined?w.shiftJob:w.job
 const remaining=slot===undefined?w.remaining:shiftCount(job,slot,offer.rarity)
 const ticks=job===5?r.pause:r.interval
 const before=job===0?w.speed/1e6:ticks/10
 const after=job===0?before*offer.factor:shiftInterval(ticks,offer.factor)/10
 return {...offer,job,remaining,before,after}
}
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
 r.crew=s.crew.map(w=>{
  const prev=old.get(w.id),post=w.job<0||w.held||w.running?-1:station[w.job]
  const remaining=post>=0&&prev?.shiftJob===post?prev.remaining:0
  return {id:w.id,rank:w.level,job:s.paused?.[w.job]?-1:post,phase:prev?.phase??0,fifth:prev?.fifth??0,
   rarity:prev?.rarity??0,shift:prev?.shift??0,shiftJob:prev?.shiftJob,remaining:remaining??0}
 }).sort((a,b)=>a.id-b.id)
 // Convert legacy post selections once, before any operator changes jobs.
 if(!r.mentees){
  r.mentees=(r.mentor??[]).map(job=>r.crew.find(w=>w.job===job)?.id).filter(id=>id!=null)
  delete r.mentor
 }
 r.h[0]=s.artifactLevel??1
 machines.forEach((j,i)=>r.h[j]=s.paused?.[i]?0:s.levels[i])
 const peak=r.peak
 configure(r)
 if(r.pendingPass&&!r.pendingPass.ids.every(id=>r.crew.some(w=>w.id===id&&eligibleShift(r,w))))delete r.pendingPass
 if(s.crew.some(w=>w.held))r.peak=peak
 sync(s)
}
export function metrics(s){
 const r=s.model
 const power=clickEnergy(r)-1
 const pulse=r.time<r.end?r.pulse:1
 const unit=1+power,cap=0
 const levels=machines.map(j=>r.stage[j])
 const speeds=Object.fromEntries(r.team.map(w=>[w.id,shiftSpeed(w)/1e6*(w.double?1.2:1)]))
 const rate=Object.values(speeds).reduce((a,b)=>a+b,0)
 const extract=r.extract*(r.time<r.boostEnd?2:1)*10/(r.extractor?.remaining?shiftInterval(10,activeShift(r.extractor).factor):10)
 return {levels,speeds,nominal:{rate:r.rate,unit:1+r.amp,res:0,cap:0,extract:r.extract},power:levels,bonus:machines.map(j=>100*r.b[j]),rate,unit,cap,res:0,
  actual:rate*unit*pulse+extract,extract,pulse,aura:r.signal,mentees:mentoredIds(r),artifactBonus:5*Math.max(0,r.h[0]-10),
  armRate:0,attendant:rate,max:r.max,auto:r.stage[3],sellerAdjustment:sellerAdjustment(r.stage[3])}
}
export function preview(s){
 const copy={...s,model:structuredClone(s.model)}
 rebuild(copy)
 return metrics(copy)
}
// Floor shortcuts never change automatic modes. Times are in simulation ticks.
export const batteryTap=r=>Math.floor(r.max/10)
export const batteryDelay=24
const tapDelays=[150,batteryDelay*10,0,100,30,300,0,100,0]
export function tapCooldown(r,i){
 if(!r.stage[station[i]])return null
 let until=r.tapReady?.[i]??0,total=tapDelays[i]
 if(i===5)until=r.stamp
 if(i===4){
  // A recovering Resonator can still accept charges until its cells are full.
  if(r.fireNow)total=1
  if(r.cells>=(r.q[5]>=7?200:100)&&r.ready>until){
   until=r.ready
   total=until-(r.pulseStarted??Math.max(0,r.end-60))
  }
 }
 const left=until-r.time
 return left>0?{left,total:Math.max(left,total)}:null
}
export function tapMachine(r,i){
 const t=r.time,level=r.stage[station[i]]
 if(!level||!Number.isInteger(i)||i<0||i>=machines.length)return false
 if(tapCooldown(r,i))return {key:'tapWait'}
 function done(key,n,delay=tapDelays[i]){
  if(delay)(r.tapReady??={})[i]=t+delay
  return {key,n,ok:true}
 }
 switch(i){
  case 0:
   r.boostEnd=t+40
   return done('tapBoost',4)
  case 6:{
   if(!r.layers)return {key:'tapEmpty'}
   const gain=discharge(r)
   return gain?done('tapEnergy',Math.floor(gain)):{key:'tapFull'}
  }
  case 1:{
   const gain=batteryTap(r)
   if(r.e>=r.max&&!r.net&&r.buf>=r.limit)return {key:'tapFull'}
   deposit(r,gain)
   r.made+=gain
   return done('tapEnergy',gain)
  }
  case 2:{
   const heat=r.heat
   return ventClick(r)?done('tapHeat',Math.ceil(heat-r.heat)):{key:'tapCool'}
  }
  case 3:
   r.immune=t+20
   return done('tapFreeze',2)
  case 4:{
   if(t>=r.ready&&r.cells>=100){
    r.fireNow=true
    return done('fire',0,1)
   }
   const gain=Math.min(5,(r.q[5]>=7?200:100)-r.cells)
   r.cells+=gain
   return done('tapCells',Math.floor(gain))
  }
  case 5:{
   const seconds=r.q[3]>=5?8:3
   r.stamp=t+tapDelays[i]
   r.contract=t+seconds*10
   return done('tapContract',seconds,0)
  }
  case 7:
   if(!r.team.length)return {key:'tapNoTeam'}
   for(const w of r.team)w.phase+=2500000
   return done('tapTeam',0)
  case 8:{
   const draw=Math.min(r.e,r.limit-r.buf)
   if(draw<=0)return {key:r.e?'tapBufferFull':'tapEmpty'}
   r.e-=draw;r.buf+=draw
   return done('tapStored',Math.floor(draw))
  }
 }
}
export function action(s,{type,i,id,share},amount){
 const r=s.model,t=r.time
 if(type==='tapMachine')return tapMachine(r,i)
 if(type==='hit'){
  if(r.e>=r.max&&!r.net&&r.buf>=r.limit)return false
  const window=Math.floor((t-(r.assignedAt??0))/10)
  if(r.window!==window){r.window=window;r.taps=0}
  const clicks=s.started?response(++r.taps)-response(r.taps-1):1
  const m=metrics(s),gain=clicks*(m.unit+m.cap)*m.pulse
  r.made+=gain;deposit(r,gain)
  if(!r.hot&&r.amp&&t>=r.immune)r.manualLoad+=clicks
  if(r.q[5])r.cells=Math.max(r.cells,Math.min(r.q[5]>=7?200:100,r.cells+clicks))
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
 else if(i===7&&r.stage[8]>=5){
  const ids=mentorTargets(r,id)
  if(!ids||(!r.mentees.includes(id)&&!r.crew.some(w=>w.id===id&&w.job>=0&&w.job!==8)))return false
  r.mentees=ids
 }
 else if(i===8){
  if(id==='priority'&&q>=3){
   r.bufferFirst=!r.bufferFirst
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
 const output=s.model.rate*m.unit*m.pulse+s.model.extract
 return {...result,status:result.ok?'stable':result.shortage!=null?'lowBuffer':'lowOutput',output,income:0}
}
