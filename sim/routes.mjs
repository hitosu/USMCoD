// Reproducible route search. Each policy buys from a frontier of independent
// goals. Quotes, availability and free transfers are re-evaluated after each action.
import {tapMachine} from '../src/economy/play.mjs'
import {briefingDue,target} from "../src/grid.js"
import {layerLimit,paydayMs,payStaff,fresh,configure,person,tick,sell,cost,probe,names,access,machineAI} from '../src/economy/model.mjs'
import {schedule,amount,lifetime} from '../src/rewards.js'
import {shiftCount,passInterval,passOffers,redeemPass,shiftOffer} from '../src/economy/model.mjs'
export const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export const profiles=[0,1,2,3,4,9,25,30,50]
export const policies=['direct','pulse','automation','staff','storage','extractor','buffer','rush','mixed','lean','focus','redeploy']
import {prices,response} from '../src/economy/prices.mjs'
export {prices,response}
export function options(policy,clicks,random){
 const focus=policy==='focus',lean=policy==='lean'||focus,rush=policy==='rush'||lean,varied=policy==='mixed'||rush
 const skip=()=>random()<.5
 const active=clicks>0
 return {
  idle:!active,manual:active&&policy!=='automation',split:active&&policy!=='automation'&&(rush||policy==='pulse'||skip()),
  ai:policy==='automation'||!lean&&varied&&skip(),redeploy:policy==='redeploy',power:policy!=='direct',
  seller:!active||policy==='automation'||!rush&&(!varied||skip()),
  storage:policy==='storage',
  extractor:policy==='extractor'||varied&&random()<.3,buffer:policy==='buffer'||varied&&random()<.25,
  bridge:policy!=='direct'&&(lean||!varied||random()<.75),
  heavy:policy==='staff',maxStaff:rush?6+Math.floor(random()*3):policy==='automation'?8:10,
  lean,limits:lean?[6+Math.floor(4*random()),9,5+Math.floor(5*random()),0,4+Math.floor(3*random()),5+Math.floor(4*random()),6+Math.floor(3*random()),9,0,5]:null,
  collect:!active?0:rush||clicks>=25?1:Math.min(1,.45+clicks*.12),
  visit:rush?1:clicks>=25?2:clicks>=9?5:clicks>=3?15:clicks?25:40,
  bias:names.map(()=>varied?.38+1.6*random():.88+.24*random()),rush,focus
 }
}
function choose(s,p,c){
 // Relative priorities are independent of the price multipliers under test.
 const crew=s.crew,h=s.h,index=crew.map(w=>w.job)
 let best=null
 const job=i=>index.indexOf(i)
 const free=crew.findIndex(w=>w.job<0)
 const transfer=crew.findIndex(w=>w.job>0&&machineAI(h[w.job])>=w.effective&&w.job!==8&&
   !(w.job===3&&s.stage[3]<4&&!c.manual))
 function offer(i,score,type,id,to=i){
  const price=cost(s,p,type,id)
  const weight=(c.focus?Math.sqrt(Math.max(1,price)*score):score)*c.bias[i]
  if(best&&weight>=best.weight)return
  best={weight,type,id,to,price}
 }
 function station(i,score,allowAI=false){
  // Before hiring, price the remaining AI steps needed to free one live post.
  // Preserve output stage and skills. The receiving post can use the veteran immediately.
  if(c.redeploy&&free<0&&transfer<0&&!s.stage[i]){
   let station=-1,cheapest=cost(s,p,'hire')
   for(const w of crew){
    if(w.job<=0||w.job===8||w.effective>10)continue
    let level=h[w.job],bill=0
    while(machineAI(level)<w.effective)bill+=p.hardware[w.job][level++]
    if(bill>0&&bill<cheapest){cheapest=bill;station=w.job}
   }
   if(station>=0){offer(station,score*c.bias[i]/c.bias[station],'build',station);return}
  }
  if(free>=0)offer(i,score,'move',free)
  else if(transfer>=0&&!s.stage[i])offer(i,score,'move',transfer)
  else if(allowAI&&c.ai&&h[i]<5&&crew.length>=4&&
    p.hardware[i].slice(h[i],5).reduce((a,b)=>a+b,0)<cost(s,p,'hire')*1.8)offer(i,score,'build',i)
  else offer(i,score,'hire',0)
 }
 if(!s.team.length){station(0,0);return best}
 const n=s.team.length
 const countCost=[0,32,240,1300,4200,13000,36000,86000,180000,355000]
 const limited=c.lean&&!c.fallback
 if(n<(limited?c.limits[0]:10)){
  let w=countCost[n]*(c.heavy?.45:n>=c.maxStaff?15:1)
  if(h[0]<=n)offer(0,w,'build',0)
  else station(0,w*.5)
 }
 const tr=[0,11,30,150,340,1500,5200,17000,45000,100000,700000]
 for(let id=0;id<crew.length;id++){
  const w=crew[id]
  if(w.job!==0||w.effective>=10||limited&&w.rank>=8)continue
  offer(0,tr[w.rank]*(c.heavy?.7:1),'train',id)
 }
 const levels=[
  [],[14,90,220,320,480,1450,2600,6800,18000,56000],
  [90,135,400,900,2300,4900,16500,56000,145000,275000],
  [140,215,375,640,1700,15500,28000,43000,60000,95000],
  [300,650,2000,5300,10000,30000,150000],
  [700,1300,2100,3400,5800,17500,35000,110000,185000,370000],
  [1500,2500,3800,7100,12100,24000,54000,110000,220000,480000],
  [3200,6000,11000,18000,28500,44000,66000,90000,130000,175000],
  [8500,95000,130000,240000,300000],
  [4000,8000,15000,27000,48000,80000,145000]
 ]
 for(let i=1;i<10;i++){
  if(i===3&&!c.seller||i===5&&!c.power||i===8||i===9&&!c.buffer)continue
  if((i===4&&!s.fan&&s.peak<20)||(i!==4&&s.peak<access[i]))continue
  const level=h[i],list=levels[i],operator=job(i)
  let factor=i===4&&c.manual?.5:i===3&&c.split?4:i===7&&c.extractor?.35:i===6&&c.storage?.09:1
  // Policies relying on surplus sales prioritize the first two fee cuts.
  if(!c.manual&&i===3&&s.stage[3]>0&&s.stage[3]<3)factor*=.05
  if(c.ai&&[1,3,4].includes(i)&&level<5)factor*=.45
  if(c.rush&&[2,5,6].includes(i))factor*=.55
  if(level<list.length&&(!limited||level<c.limits[i]||i===3))offer(i,list[level]*factor,'build',i)
  if(!level)continue
  if(operator<0){
   if(!s.stage[i])station(i,list[level-1]*.55*factor,true)
   else if(i!==1&&i!==3&&s.stage[i]<level&&level>=6&&!c.ai&&!(c.redeploy&&i===4))station(i,list[level-1]*factor)
  }else{
   const rank=crew[operator].rank
   let desired=level
   if(c.ai&&[1,4].includes(i)&&level<=5)desired=1
   if(i===3&&!c.manual&&level>=3)desired=Math.max(4,desired)
   if(i===5)desired=Math.max(level,5)
   if(i===1&&c.split&&!c.ai)desired=Math.max(level,7)
   if(i===4)desired=Math.max(level,5)
   if(i===2&&level>=7&&!limited)desired=10
   if(c.redeploy&&[1,3,4].includes(i))desired=Math.min(desired,i===1?3:5)
   if(crew[operator].effective<desired)offer(i,Math.max(list[0]*.65,tr[rank]*.85)*factor,'train',operator)
  }
 }
 if(!best&&limited){c.fallback=true;return choose(s,p,c)}
 return best
}
function apply(s,a){
 const {type,id,to,price}=a
 s.cash-=price
 if(type==='hire')s.crew.push({...person(to),id:s.crew.length})
 if(type==='build')s.h[id]++
 if(type==='move')s.crew[id].job=to
 if(type==='train')s.crew[id].rank++

 configure(s)
}
export function play(policy,clicks,seed,p=prices,trace=false,override={}){
 const random=rng(seed),loot=schedule(rng(seed+9847)),collect=rng(seed+96812)
 const c={...options(policy,clicks,random),...override},s=fresh()
 s.bridge=c.bridge
 const events=[],marks={},gaps=[],quiet=[],opens={}
 let paid=0,lateGap=0,last=0,attention=0,moves=0,drops=0,steps=0,carry=0,earliest=0,check=0,taps=0
 // No clicks after induction for the idle profile.
 const startSpeed=Math.max(1,clicks)
 for(let k=0;s.e<20;k++)tick(s,Math.min(20-s.e,Math.floor((k+1)*startSpeed/10)-Math.floor(k*startSpeed/10)))
 sell(s);s.cash-=20;s.crew.push({...person(0),id:0});configure(s)
 let a=choose(s,p,c),next=s.time
 const start=s.time
 s.passSeed=Math.imul(seed,2654435761)>>>0
 s.assignedAt=start
 const passRoll=rng(seed+44101)
 function finish(ok,result={}){
  return {policy,clicks,seed,ok,time:s.time/10,steps,moves,drops,people:s.crew.length,
   lateGap,base:Math.floor(s.base),cash:Math.floor(s.cash),h:s.h.join(','),...marks,
   gap:Math.max(...gaps,(s.time-last)/10),quiet:Math.max(...quiet,(s.time-attention)/10),
   ...result,...(trace?{events,opens,crew:s.crew.map(w=>[w.job,w.rank])}:{})}
 }
 while(s.time<144000){
  const t=s.time
  if(!a&&!check)return finish(false)
  const ms=t*100
  if(t>start&&(t-start)%passInterval===0&&passRoll()<c.collect){
   const offers=passOffers(s)
   let best=-1,value=0
   offers.forEach((w,i)=>{
    const {factor,rarity}=shiftOffer(s,i)
    const gain=shiftCount(w.job,i,rarity)*(1-1/factor)*(w.job===5?8:1)
    if(gain>value){best=i;value=gain}
   })
   if(best>=0)redeemPass(s,offers[best],best)
  }
  let gift=0
  if(loot.due(ms)){
   const share=loot.spawn(ms)
   if(collect()<c.collect){
    const value=amount({rate:s.rate,unit:1+s.amp,res:0,cap:0,extract:s.extract},share)
    if(!s.net&&s.e>=s.max||collect()<.5)s.cash+=value
    else gift=value
    drops++;quiet.push((t-attention)/10);attention=t
   }else loot.miss(ms+lifetime)
  }
  carry+=clicks
  const raw=Math.floor(carry/10)
  if((t-start)%10===0)taps=0
  const effectiveClicks=response(taps+raw)-response(taps)
  taps+=raw
  if(c.manual&&s.stage[1]&&t>=(s.tapReady?.[1]??0))tapMachine(s,1)
  if(c.manual&&s.extract&&t>=(s.boostReady??0)){s.boostEnd=t+40;s.boostReady=t+150}
  tick(s,effectiveClicks,c.manual,0,gift);carry%=10
  if((s.time-start)%(paydayMs/100)===0)payStaff(s)
  if(t<next)continue
  next=t+c.visit
  // Sales are held while preparing a real, fully charged test.
  if(!check){
   if(s.e>=s.max*(s.q[1]>=3?.95:1)&&(!s.net||c.manual))sell(s,c.split&&s.q[1]>=7)
   else if(s.e>0&&s.cash<a.price&&s.cash+s.e>=a.price&&c.manual)sell(s)
  }
  if(check&&s.e>=s.max*.99&&s.buf>=s.limit*.99){
   const result=probe(s,c.probeSeconds??3600)
   if(result.ok)return finish(true,{minimum:Math.floor(result.min),loadRate:Math.floor(result.rate)})
   check=0
  }
  if(check&&t-earliest<300)continue
  if(!a)return finish(false)
  if(s.cash+1e-8<a.price)continue
  const old=a.type==='move'?s.crew[a.id].job:-1
  apply(s,a)
  if(old>=0){moves++;marks.firstMove??=s.time/10}
  if(a.type==='build'&&a.id&&s.h[a.id]===5)marks.firstAI??=s.time/10
  gaps.push((s.time-last)/10);last=s.time;steps++
  quiet.push((s.time-attention)/10);attention=s.time
  if(a.price){
   if(marks.at100)lateGap=Math.max(lateGap,(s.time-paid)/10)
   paid=s.time
   loot.purchase(ms)
  }
  if(s.h[6]>=10)marks.autoRelease??=s.time/10
  if(trace)events.push([s.time/10,a.type,names[a.to],a.price,Math.round(s.base),s.h.join('.')])
  for(const threshold of [...access,1125])if(s.peak>=threshold)opens[threshold]??=s.time/10
  for(const threshold of [3,45,100,access[7],access[9]])if(s.peak>=threshold)marks['at'+threshold]??=s.time/10
  const peak=s.rate*(1+s.amp*s.chill)
  const recurrent=s.q[5]>=5
  const upper=s.extract+peak*(recurrent?1+(s.pulse-1)*.62:1)
  // Include full automatic batches when screening candidates. Only the probe can pass them.
  const batch=s.h[6]>=10&&s.stage[6]?(1+s.amp*s.chill)*1.5*((1+s.growth)**layerLimit-1)/s.growth:0
  check=briefingDue(s)&&upper+batch*(recurrent?s.pulse:1)/layerLimit>=target-.1
  earliest=t
  a=choose(s,p,c)
 }
 return finish(false)
}
