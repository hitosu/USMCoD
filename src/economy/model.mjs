// Headless Object 001. Units of time are tenths of a second.
// Hardware order follows the design table, independent of live save indices.
export const names = ['Monolith','Battery','Amplifier','Auto-seller','Cooler','Resonator','Capacitor','Extractor','Reserved','Stabilizer']
export const access = [0,0,3,8,20,45,100,165,Infinity,700]
const ai = [0,0,0,0,0,3,4,5,7,8,10]
export const valvePower=(cooler,skill)=>Math.min(60,cooler*(skill>=3?6:4))
// Signed percentage of the base surplus price, before independent bonuses.
const sellerSteps=[0,-90,-70,-56,-46,-38,-31,-25,-20,-15,-10]
export const sellerAdjustment=stage=>stage<=10?sellerSteps[stage]:stage-20
export const blockBonus=stage=>[0,0,0,1,1,1,1,2,4,7,12][Math.min(10,stage)]
export const layerLimit=10
export const layerGrowth=(stage,monolith)=>.12+.02*Math.min(10,monolith)+.02*Math.min(10,stage)
export const extraction=(stage,monolith)=>16*stage*monolith
export const clickEnergy=(s,t=s.time)=>s.hot?1:1+s.amp*(t<s.lock||s.heat<40?s.chill:1)
export const dischargeValue=s=>s.charge*(s.layers===layerLimit?1.5:1)
export function discharge(s){
 if(!s.stage[6]||!s.layers||(!s.net&&s.e>=s.max&&s.buf>=s.limit))return 0
 const gain=dischargeValue(s)
 s.layers=s.charge=s.layerTicks=0
 s.discharged+=gain
 s.made+=gain
 deposit(s,gain)
 return gain
}
function chargeLayer(s,t){
 if(s.layers===layerLimit||++s.layerTicks<10)return
 s.layerTicks=0
 const click=clickEnergy(s,t)*(t<s.end?s.pulse:1)
 s.charge+=click+s.charge*s.growth
 s.layers++
}
// All timers here use tenths of a second. Overtime never counts toward clearance.
export const passInterval=750,passLifetime=120
export const shifts=[{factor:2},{factor:3},{factor:1.5}]
const budgets={0:[40,30,60],5:[2,1,3],7:[8,6,12]}
export const eligibleShift=(s,w)=>!!budgets[w.job]&&!!s.h[w.job]&&!(w.remaining>0)&&
 (w.job!==7||s.interval>1)
export const shiftCount=(job,slot,rarity)=>budgets[job]?.[slot]*rarities[rarity].count||0
export const rarities=[
 {key:'Common',chance:65,count:1,power:1},
 {key:'Rare',chance:25,count:2,power:1},
 {key:'Epic',chance:8,count:2,power:1.5},
 {key:'Legendary',chance:2,count:3,power:2}
]
const variants=rarities.map(({power},rarity)=>shifts.map(({factor})=>({
 rarity,factor:1+(factor-1)*power
})))
export const activeShift=w=>variants[w.rarity??0][w.shift??0]
export function shiftOffer(s,slot){
 // One roll per clock, independent of the employee draw. The slot only selects the speed profile.
 const serial=Math.floor(passAge(s)/passInterval)
 let x=(s.passSeed??0)^Math.imul(serial,0x9e3779b9)^0x85ebca6b
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 let roll=((x^(x>>>16))>>>0)*100/4294967296
 for(const [i,grade] of rarities.entries()){
  if(roll<grade.chance)return variants[i][slot]
  roll-=grade.chance
 }
}
export const shiftSpeed=w=>w.speed*(w.remaining>0?activeShift(w).factor:1)
export const shiftInterval=(ticks,factor)=>Math.max(1,Math.floor(ticks/factor))
function spendCycle(worker,ticks){
 if(!worker?.remaining)return ticks
 worker.remaining--
 return shiftInterval(ticks,activeShift(worker).factor)
}
export const passAge=s=>(s.pendingPass?.at??s.time)-(s.assignedAt??0)-(s.passDelay??0)
export function passOffers(s){
 if(s.pendingPass)return s.pendingPass.ids.map(id=>s.crew.find(w=>w.id===id))
 const serial=Math.floor(passAge(s)/passInterval)
 // Draw without replacement. Reopening the same clock keeps the same draw.
 const pool=s.crew.filter(w=>eligibleShift(s,w))
 if(!pool.length)return []
 let seed=(s.passSeed??0)+Math.imul(serial,0x9e3779b9)
 return shifts.map((_,i)=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const at=i%pool.length
  const pick=at+Math.floor(seed/4294967296*(pool.length-at))
  const w=pool[pick]
  pool[pick]=pool[at]
  pool[at]=w
  return w
 })
}
export function claimPass(s){
 const age=passAge(s),serial=Math.floor(age/passInterval)
 if(s.pendingPass||serial<1||serial<=(s.lastPass??0)||age%passInterval>=passLifetime)return false
 const ids=passOffers(s).map(w=>w.id)
 if(!ids.length)return false
 s.pendingPass={at:s.time,ids}
 return true
}
export function redeemPass(s,w,slot=0){
 const age=passAge(s),serial=Math.floor(age/passInterval)
 if(serial<1||serial<=(s.lastPass??0)||age%passInterval>=passLifetime)return false
 if(!w||!eligibleShift(s,w)||!Number.isInteger(slot)||passOffers(s)[slot]!==w)return false
 const offer=shiftOffer(s,slot)
 w.shift=slot
 w.rarity=offer.rarity
 w.shiftJob=w.job
 w.remaining=shiftCount(w.job,slot,offer.rarity)
 finishPass(s,serial)
 configure(s)
 return true
}
export function skipPass(s){
 if(!s.pendingPass)return false
 finishPass(s,Math.floor(passAge(s)/passInterval))
 return true
}
function finishPass(s,serial){
 if(s.pendingPass){
  s.passDelay=(s.passDelay??0)+s.time-s.pendingPass.at
  delete s.pendingPass
 }
 s.lastPass=serial
}
export const capacity = [0,80,160,320,640,1200,2000,3200,5000,7500,10000]
export const heatPerLevel=1
export const manualCooling=10
export const heatPerClick=.25
export const pulse = [1,1.5,1.65,1.8,2,2.15,2.3,2.5,2.65,2.8,3]
export const buffers = [0,750,1500,2250,3000,4500,6000,7500,9000,10500,12000]
export const val = (a,i,step) => i<=10?a[i]:a[10]+step*(i-10)
export const machineAI = h => ai[h]??h
export const nextHire = (prices,n) => {
 let cost=prices.hire.at(-1)
 for(let i=prices.hire.length;i<=n;i++) cost=Math.ceil(cost*1.35)
 return prices.hire[n]??cost
}
const at=(list,i)=>list[i]??list.at(-1)*5**(i-list.length+1)
export function cost(s,prices,kind,id){
 if(kind==='hire')return nextHire(prices,s.crew.length)
 if(kind==='train'){
  const w=s.crew[id],max=s.q[8]>=7?6:s.q[8]>=3?2:0
  return Math.ceil(at(prices.school,w.rank-1)*(w.job>=0&&w.job!==8&&w.rank<=max?.9:1))
 }
 if(kind==='build')return Math.ceil(at(prices.hardware[id],s.h[id])*(id===8?(1-Math.min(9,Math.max(0,s.stage[8]-1))/100)*(1-s.b[8]):1))
 return 0
}
export function fresh(){
 const s={h:[1,0,0,0,0,0,0,0,0,0],crew:[],time:0,cash:0,e:0,buf:0,excess:0,
  heat:0,hot:false,vent:0,immune:0,cold:0,lock:0,fan:false,manualLoad:0,thermalLoad:0,
  end:0,ready:0,pulseStarted:0,fires:0,cells:0,used:false,layers:0,charge:0,layerTicks:0,discharged:0,extracted:0,boostEnd:0,
  contract:0,stamp:0,bulk:0,control:0,peak:0,eligible:true,bridge:true,bufferFirst:false,
  payrollMs:0,precharge:false,pipe:false,mentees:[],made:0,sold:0,waste:0}
 configure(s)
 return s
}
export const paydayMs=60000
export const salary=rank=>3*rank
export const payroll=r=>r.crew.reduce((total,w)=>total+salary(w.rank),0)
export function payStaff(r){
 const due=payroll(r),paid=Math.min(due,Math.max(0,Math.floor(r.cash)))
 r.cash-=paid
 return {due,paid}
}
export function person(job,rank=1){return {job,rank,phase:0,fifth:0}}
export const skillRanks=[3,5,7,10]
export const mentorSlots=level=>level>=10?2:level>=5?1:0
export function mentorTargets(r,id){
 const selected=mentoredIds(r)
 if(selected.includes(id))return r.mentees.filter(other=>other!==id)
 if(selected.length>=mentorSlots(r.stage[8]))return null
 return [...selected,id]
}
export function mentoredIds(r,level=r.stage[8]){
 return r.mentees.slice(0,mentorSlots(level))
}
export const operatorBonus=n=>n?Math.min(.1,.01+.04*(n-1)/9):0
export function configure(s){
 const h=s.h
 const aiRank=h.map(machineAI),p=h.map(()=>0)
 aiRank[0]=0
 for(const w of s.crew)if(w.job>0)p[w.job]=w.rank
 const signal=h[8]&&Math.max(p[8],aiRank[8])?1+Math.floor(Math.min(h[8],Math.max(p[8],aiRank[8]))/10):0
 s.signal=signal
 const relay=Math.min(h[8],Math.max(p[8],aiRank[8]))
 const selected=mentoredIds(s,relay)
 for(const w of s.crew){
  w.effective=w.rank+(w.job>=0&&w.job!==8?signal+Number(selected.includes(w.id)):0)
  if(w.job>0)p[w.job]=w.effective
 }
 const v=s.stage=h.map((n,i)=>Math.min(n,Math.max(p[i],aiRank[i])))
 const q=s.q=v.slice()
 const b=s.b=p.map(operatorBonus)
 s.extractor=s.resonator=null
 for(const w of s.crew)if(w.remaining){
  if(w.job>=0&&w.job!==w.shiftJob)w.remaining=0
  else if(w.job===7)s.extractor=w
  else if(w.job===5)s.resonator=w
 }
 const team=s.team=s.crew.filter(w=>w.job===0)
 const lead=team.reduce((best,w)=>w.effective>=10&&(!best||w.effective>best.effective)?w:best,null)
 let rate=0,insulatedRate=0
 const speeds=[]
 for(const w of team){
  const r=w.effective
  w.speed=Math.round((1+.3*(r-1))*(r>=3&&team.length>1?1.1:1)*(lead&&lead!==w?1.1:1)*(1+.05*Math.max(0,h[0]-10))*1e6)
  w.double=r>=5
  const speed=w.speed/1e6*(w.double?1.2:1)
  rate+=speed
  speeds.push(speed)
  if(r>=7)insulatedRate+=speed
 }
 s.rate=rate
 s.cool=v[4]*heatPerLevel
 s.amp=v[2]
 s.recovery=5+(q[2]>=5?3:0)+s.cool
 if(s.heat>=100)s.hot=true
 if(!s.heat)s.hot=false
 s.chill=q[2]>=10?1.2:q[2]>=7?1.1:1
 s.layers??=0;s.charge??=0;s.layerTicks??=0;s.discharged??=0;s.extracted??=0;s.boostEnd??=0
 s.growth=layerGrowth(v[6],h[0])*(1+b[6])
 s.extract=extraction(v[7],h[0])*(1+b[7])

 s.manualLoad??=0
 s.thermalLoad??=0
 // The automatic heat budget belongs to the machine, not each operator.
 s.autoHeat=rate?s.amp*heatPerLevel:0
 s.resistance=(1-(rate ? .5*insulatedRate/rate : 0))*(1-b[2])*(1-b[4])
 // Estimate unattended uptime for unlocks only. Clearance simulates every outage.
 const excessHeat=Math.max(0,s.autoHeat-s.cool)*s.resistance
 const uptime=s.recovery/(s.recovery+excessHeat)
 s.base=s.extract+rate*(1+s.amp*(excessHeat?uptime:s.chill))
 s.peak=Math.max(s.peak,s.base)
 const normal=capacity[Math.min(v[1],10)]*1.2**Math.max(0,v[1]-10)
 // Each battery stage covers one operator. Buying an empty slot or adding a
 // slower recruit cannot dilute the capacity already earned by the team.
 const covered=v[1]>=team.length?rate:speeds.sort((a,b)=>b-a).slice(0,v[1]).reduce((a,b)=>a+b,0)
 s.max=v[1]?Math.max(20+normal*(1+b[1]),Math.ceil(5*(covered*(1+s.amp*s.chill)+s.extract))):20
 s.limit=val(buffers,v[9],1500)*(1+b[9])
 if(s.e>s.max){s.excess+=s.e-s.max;s.e=s.max;s.eligible=false}
 if(s.buf>s.limit){s.excess+=s.buf-s.limit;s.buf=s.limit}
 const restore=Math.min(s.excess,s.max-s.e)
 s.e+=restore;s.excess-=restore
 s.pulse=val(pulse,v[5],.1)
 s.pause=Math.ceil(100*(1-b[5]))
 s.interval=10
 // Surplus is delivered from a full store, so it earns the same premium.
 s.net=v[3]?((100+sellerAdjustment(v[3]))/100)*(1+b[3])*(1+.05*Math.min(10,v[1])):0
 if(!q[5])s.end=0
}
export function sell(s,split=false){
 if(split&&s.q[1]<5)return
 const value=Math.max(0,s.e-(split?s.max/2:0))
 const premium=s.eligible&&(!split||s.q[1]>=7)&&s.e>=s.max*(s.q[1]>=3?.95:1)
 s.cash+=s.excess+value*(1+(premium?.05*Math.min(s.stage[1],10):0))
 s.sold+=s.excess+value
 s.excess=0;s.e-=value
}
export function deposit(s,value){
 if(s.precharge&&s.q[9]>=7&&s.time<s.end){
  const take=Math.min(value,s.limit-s.buf)
  s.buf+=take;value-=take
 }
 const store=Math.min(s.max-s.e,value)
 s.e+=store;value-=store
 if(store>0&&s.e>=s.max*(s.q[1]>=3?.95:1))s.eligible=true
 const into=Math.min(value,s.limit-s.buf)
 s.buf+=into;value-=into
 if(value<=0)return
 if(!s.net){s.waste+=value;return}
 // Start the contract on actual surplus, never on energy still going into storage.
 if(s.time>=s.stamp&&s.q[3]>=5){
  const sync=s.q[5]&&!s.holdFire
  const imminent=sync&&s.time>=s.end&&s.cells>=100&&s.ready>s.time&&s.ready-s.time<=30
  if(s.time<s.end||s.q[3]>=7&&!imminent){
   s.contract=s.time+80;s.stamp=s.time+300
  }
 }
 s.cash+=value*s.net*(s.time<s.contract?1.1:1)
 s.sold+=value
 if(s.q[3]>=3){
  s.bulk+=value
  const blocks=Math.floor(s.bulk/100)
  s.cash+=blocks*(Math.max(1,blockBonus(s.stage[3]))+(s.q[3]>=10?2:0))
  s.bulk-=blocks*100
 }
}
// Settle both machines together so a matched pair never briefly overheats.
function thermalTick(s){
 const generated=s.thermalLoad/10+s.manualLoad*heatPerClick
 s.manualLoad=s.thermalLoad=0
 if(s.hot){
  s.heat=Math.max(0,s.heat-s.recovery)
  s.hot=s.heat>0
  return
 }
 let delta=generated-s.cool
 if(delta>0){
  delta*=s.resistance
  if(s.heat>80&&s.q[4]>=3)delta*=.75
  if(s.q[4]>=7){
   const used=Math.min(delta,s.cold)
   s.cold-=used
   delta-=used
  }
 }else{
  if(s.q[4]>=7)s.cold=Math.min(30,s.cold+Math.max(0,-delta-s.heat))
  if(!generated)delta-=1
 }
 s.heat=Math.max(0,Math.min(100,s.heat+delta))
 if(s.heat>=100)s.hot=s.fan=true
 if(!s.heat)s.hot=false
}

export function ventClick(s){
 if(!s.amp||s.heat<=0)return false
 if(s.heat>=60)s.fan=true
 s.heat=Math.max(0,s.heat-manualCooling)
 if(!s.heat)s.hot=false
 return true
}

// An active player can vent, fire and stamp. The grid probe passes false.
export function tick(s,clicks=0,manual=false,demand=0,gift=0){
 const t=s.time++,q=s.q
 const charged=q[5]&&s.cells>=100&&t>=s.ready
 const fire=charged&&(manual||s.fireNow||!s.holdFire&&q[5]>=5)
 if(manual&&s.heat>=60)ventClick(s)
 if(!s.hot&&q[2]&&s.cool&&t>=s.vent&&(q[4]>=5&&s.heat>=90&&(s.autoHeat>s.cool||s.manualLoad))){
  if(s.heat>=60)s.fan=true
  s.heat=Math.max(0,s.heat-valvePower(s.stage[4],q[2]));s.vent=t+80
 }
 if(!s.heat)s.hot=false
 if(fire){
  s.pulseStarted=t
  s.fires++;s.cells-=q[5]>=3?80:100
  s.end=t+60+(q[5]>=10&&s.fires%3===0?30:0)
  s.ready=s.end+spendCycle(s.resonator,s.pause);s.used=false
  if(q[4]>=10&&s.cold>=30&&s.heat<40&&q[2]>=10){s.cold-=30;s.lock=s.end}
 }
 if(s.bridge&&q[5]>=7&&!s.used&&t>=s.end&&t<s.ready&&s.cells>=200&&
    (manual||demand&&s.e<s.max-200)){
  s.cells-=100;s.used=true;s.ready=Math.max(t+1,s.ready-20)
 }
 if(q[3]>=5&&t>=s.stamp&&(s.stampNow||manual&&s.e>=s.max*.95)){s.stamp=t+300;s.contract=t+80}
 if(s.fireNow||s.stampNow)s.fireNow=s.stampNow=false
 let count=0
 if(demand||s.net||s.e<s.max||s.buf<s.limit){
  count=clicks
  if(!s.hot&&s.amp&&t>=s.immune){
   s.thermalLoad+=s.autoHeat
   s.manualLoad+=clicks
  }
  for(const w of s.team){
   if(w.remaining){
    // Spend only the part of this tick needed for the last accelerated click.
    const speed=shiftSpeed(w),distance=w.remaining*1e7-w.phase
    w.phase+=speed<distance?speed:distance+Math.floor(w.speed*(1-distance/speed))
   }else w.phase+=w.speed
   if(w.phase<1e7)continue
   let c=Math.floor(w.phase/1e7);w.phase-=c*1e7
   if(w.remaining)w.remaining=Math.max(0,w.remaining-c)
   if(w.double){w.fifth+=c;c+=Math.floor(w.fifth/5);w.fifth%=5}
   count+=c
  }
 }
 let extracted=0
 if(q[7]&&t>=s.control){
  extracted=s.extract*(t<s.boostEnd?2:1)
  s.extracted+=extracted
  s.control=t+spendCycle(s.extractor,s.interval)
 }
 if(q[6]){
  chargeLayer(s,t)
  if(s.layers===layerLimit&&(s.h[6]>=10||manual))discharge(s)
 }
 const made=count*clickEnergy(s,t)*(t<s.end?s.pulse:1)+gift+extracted
 s.made+=made
 let net=made-demand/10
 if(net<0){
  let draw=Math.min(s.excess,-net);s.excess-=draw;net+=draw
  const floor=s.bufferFirst&&q[9]>=3?s.max:0
  draw=Math.min(s.buf,Math.max(0,-net-Math.max(0,s.e-floor)))
  s.buf-=draw;net+=draw
  if(s.e+net< -1e-7)return false
  s.e=Math.max(0,s.e+net)
 }else{
  if(net)deposit(s,net)
  if(q[9]>=10){
   const take=Math.max(0,Math.min(s.limit/4-s.buf,s.e-s.max*.5))
   s.buf+=take;s.e-=take
  }
 }
 if(q[5])s.cells=Math.max(s.cells,Math.min(q[5]>=7?200:100,s.cells+count))
 if(s.time%10===0)thermalTick(s)
 return true
}

// A finite probe is an estimate for route search, not a permanent grid certificate.
export function probe(state,seconds=600,demand=1500,samples){
 const s={...state,crew:state.crew.map(w=>({...w,remaining:0}))}
 configure(s)
 let min=s.e,tail=0,low=Infinity,first=Infinity
 s.boostEnd=0
 const start=s.time
 const stride=Math.max(1,Math.floor(seconds*10/180))
 let valley=s.e+s.buf
 samples?.push(valley)
 for(let i=0;i<seconds*10;i++){
  if(!tick(s,0,false,demand)){
   samples?.push(0)
   return {ok:false,shortage:i/10,min}
  }
  if(samples){
   valley=Math.min(valley,s.e+s.buf)
   if((i+1)%stride===0){samples.push(valley);valley=s.e+s.buf}
  }
  min=Math.min(min,s.e)
  if(i===seconds*5)tail=s.made
  if(i>=seconds*2&&i<seconds*5)first=Math.min(first,s.e+s.buf)
  if(i>=seconds*7)low=Math.min(low,s.e+s.buf)
 }
 const rate=(s.made-tail)/(seconds/2)
 // Compare low-water marks in two windows. Permit one click batch of phase noise.
 return {ok:low+Math.max(1,s.rate*3)>=first&&s.time-start===10*seconds,min,rate,drift:low-first}
}
