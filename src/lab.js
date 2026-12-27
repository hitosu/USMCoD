import {machineAI,mentoredIds} from './economy/model.mjs?v=23'
import {recruit,restorePersonnel} from './names.js'
import {buildCost,available,training,hireCost,nextCost,salesQuote,preview} from './economy/play.mjs?v=24'
export const RELAY=7,ARTIFACT=9
export const maxSlots=10
export const reserveLimit=9
// An operator walking to the exit already owns a place in reserve.
export const reserveCount=s=>s.crew.reduce((n,w)=>n+Number(w.job===-1),0)
export const reserveFull=s=>reserveCount(s)>=reserveLimit
export const slotLimit=s=>Math.min(maxSlots,s.artifactLevel??1)
export const startCapacity=20
export const modules = [
 // Key, price, position and sprite column. Save indices are stable.
 ['extractor',0,165,205,3],
 ['battery',0,1035,205,2],
 ['amp',0,165,605,4],
 ['cooler',0,390,631,5],
 ['resonance',0,810,631,6],
 ['converter',0,390,169,7],
 ['capacitor',0,1035,405,8],
 ['relay',0,165,405,9],
 ['stabilizer',0,810,169,0]
]
modules.forEach((row,i)=>{row[1]=buildCost(i,0)})
export const fresh=()=>({started:false,money:0,energy:0,levels:modules.map(()=>0),crew:[],hits:0})
export const lateGrowth=5
export const price=buildCost
export const unlocked=available
export const relayBonus=n=>n?1+Math.floor(n/10):0
export const nextRelay=n=>n?10*relayBonus(n):1
export const trainingEffect={cube:.3}
export function restore(s){
 if(s.model)delete s.model.split
 // Retire the Relay without removing its operator or their training.
 if(s.levels.length>RELAY&&s.levels[RELAY]){
  for(let n=0;n<s.levels[RELAY];n++)s.money+=buildCost(RELAY,n)
  s.levels[RELAY]=0
  for(const w of s.crew)if(w.job===RELAY){
   w.job=-1
   if(reserveCount(s)>reserveLimit){
    const post=[ARTIFACT,...modules.keys()].find(i=>i!==RELAY&&hasVacancy(s,i,w.id))
    if(post!==undefined)w.job=post
    else s.retiredSeat=true
   }
  }
  if(s.model)s.model.mentees=[]
 }
 if(s.levels.length===RELAY){
  s.levels.push(0)
  for(const w of s.crew)if(w.job===RELAY)w.job=ARTIFACT
 }
 // A reload ends pointer gestures and finishes walks to assigned posts.
 restorePersonnel(s.crew)
 for(const w of s.crew){
  delete w.held;delete w.running;delete w.exiting
  if(w.job!==ARTIFACT)delete w.slot
 }
 seatOperators(s)
 return s
}
export const upgradePrice=nextCost
export const artifactPrice=n=>buildCost(ARTIFACT,n)
export const artifactSpeed=(n=1)=>5*Math.max(0,n-maxSlots)
export const tuition=training
export const hire=hireCost
export const stage=s=>s.started?'active':s.crew.length?'place':s.money>=startCapacity?'hire':s.energy>=startCapacity?'sell':'fill'
export const canSell=s=>(s.energy>0||s.model?.excess>0)&&(s.started||stage(s)==='sell')
export const workerRank=(w,aura,mentees=[])=>w.level+(w.job>=0&&w.job!==RELAY?aura+Number(mentees.includes(w.id)):0)
export function courseQuote(s,w){
 const target=[3,5,7,10].find(n=>n>w.level)??(Math.floor(w.level/2)+1)*2
 let cost=0
 for(let n=w.level;n<target;n++)cost+=tuition(n,s,w)
 return {target,cost}
}
export function belowStation(s,w,aura){
 const target=w.job===ARTIFACT?s.artifactLevel??1:s.levels[w.job]
 return w.job>=0&&!w.held&&workerRank(w,aura,s.model?.stage?mentoredIds(s.model):[])<target
}
export const workingAt=(w,i)=>w.job===i&&!w.held&&!w.running
const installedLevel=(s,i)=>i===ARTIFACT?s.artifactLevel??1:s.levels[i]
export function teamTraining(s,i,aura=stats(s).aura,target=installedLevel(s,i),mentees=s.model?.stage?mentoredIds(s.model):[]){
 const workers=s.crew.filter(w=>w.job===i&&!w.held&&workerRank(w,aura,mentees)<target)
 let cost=0
 for(const w of workers){
  const missing=target-workerRank(w,aura,mentees)
  for(let step=0;step<missing;step++)cost+=tuition(w.level+step,s,w)
 }
 return {workers,cost,target,aura,mentees}
}
function applyTraining({workers,target,aura,mentees}){
 for(const member of workers)member.level+=target-workerRank(member,aura,mentees)
}
export function upgradePlan(s,i,train=false){
 const level=installedLevel(s,i)
 const hardware=i===ARTIFACT?artifactPrice(level):upgradePrice(s,i)
 const target=level+1
 const training=train?teamTraining(s,i,s.model?.signal??stats(s).aura,target):null
 return {target,hardware,training,cost:hardware+(training?.cost??0)}
}
export function trainingPlan(s,i){
 const wholeRoom=i===null
 // After group training, a staffed and active relay works at its installed level.
 const aura=wholeRoom
  ?(!s.paused?.[RELAY]&&s.crew.some(w=>workingAt(w,RELAY))?relayBonus(s.levels[RELAY]):s.model?.signal??0)
  :s.model?.signal??stats(s).aura
 const jobs=wholeRoom?[...s.levels.keys(),ARTIFACT]:[i]
 const relay=wholeRoom&&!s.paused?.[RELAY]&&s.crew.some(w=>workingAt(w,RELAY))?s.levels[RELAY]:s.model?.stage?.[8]??0
 const mentees=s.model?.mentees?mentoredIds(s.model,relay):[]
 const plans=jobs.map(job=>teamTraining(s,job,aura,installedLevel(s,job),mentees))
 return {plans,cost:plans.reduce((sum,p)=>sum+p.cost,0),count:plans.reduce((sum,p)=>sum+p.workers.length,0)}
}
export const stats=preview
export const quote=salesQuote

function seatOperators(s){
 const free=new Set(Array.from({length:slotLimit(s)},(_,i)=>i))
 const pending=[]
 for(const w of s.crew){
  if(w.job===ARTIFACT&&!w.held&&!free.delete(w.slot))pending.push(w)
 }
 for(const w of pending){
  const slot=free.values().next().value
  if(slot===undefined){w.job=-1;delete w.slot}
  else{w.slot=slot;free.delete(slot)}
 }
}
export function staffing(s,i,carriedId){
 const capacity=i===ARTIFACT?slotLimit(s):Number(!!s.levels[i])
 const team=s.crew.filter(w=>w.job===i&&!w.held&&w.id!==carriedId)
 const result={occupied:team.length,capacity,total:i===ARTIFACT?maxSlots:1}
 if(i===ARTIFACT)result.mask=team.reduce((bits,w,j)=>bits|(1<<(w.slot??j)),0)
 return result
}
export function hasVacancy(s,i,carriedId){
 const {occupied,capacity}=staffing(s,i,carriedId)
 return occupied<capacity
}
export function act(s,{type,i,id,viaDoor,handoff,release,target,quote:quotedCost,train=false}){
 const w=s.crew.find(a=>a.id===id)
 function pay(cost){if(s.money<cost)return false;s.money-=cost;return true}
 // The first hire can also miss the cube during onboarding.
 if(type==='exit'){
  if(!w||w.exiting)return false
  const fromStation=release||handoff
  if(fromStation&&(w.job<0||!workingAt(w,i)))return false
  if(handoff&&(!machineAI(s.levels[i])||s.paused?.[i]))return false
  if(w.job>=0){
   if(!viaDoor||(!fromStation&&!w.held)||reserveFull(s))return false
   w.job=-1
   delete w.slot
   delete w.held
  }
  w.exiting=true
  return true
 }
 if(type==='reserve'){
  if(!w?.exiting)return false
  delete w.exiting
  s.crew.unshift(...s.crew.splice(s.crew.indexOf(w),1))
  return true
 }
 if(w?.exiting)return false
 if(!s.started){
  const next={fill:'hit',sell:'sell',hire:'hire',place:'assign'}[stage(s)]
  if(type!==next||type==='assign'&&i!==ARTIFACT)return false
 }
 switch(type){
 case 'hire':
  if(reserveFull(s)||!pay(hire(s)))return false
  s.crew.unshift(recruit(s.crew))
  return true
 case 'buy':
  if(!modules[i]||!unlocked(s,i)||s.levels[i]!==0||!pay(upgradePrice(s,i)))return false
  s.levels[i]=1
  return true
 case 'upgrade':{
  if(i!==ARTIFACT&&(!modules[i]||!s.levels[i]||!unlocked(s,i)))return false
  const plan=upgradePlan(s,i,train)
  if(train&&(quotedCost!==plan.cost||target!==plan.target))return false
  if(!Number.isFinite(plan.cost)||!pay(plan.cost))return false
  if(i===ARTIFACT)s.artifactLevel=plan.target
  else s.levels[i]=plan.target
  if(plan.training)applyTraining(plan.training)
  return true
 }
 case 'trainAll':{
  const {plans,cost,count}=trainingPlan(s,i)
  if(!count||!Number.isFinite(cost)||!pay(cost))return false
  plans.forEach(applyTraining)
  return {count,cost,target:i===null?null:plans[0].target}
 }
 case 'train':
  if(i==='course'){
   const course=w&&courseQuote(s,w)
   if(!course||target!==course.target||quotedCost!==course.cost||!Number.isFinite(course.cost)||!pay(course.cost))return false
   w.level=course.target
   return true
  }
  if(!w||!pay(tuition(w.level,s,w)))return false
  w.level++
  return true
 case 'pause':
  if(!s.levels[i])return false
  s.paused??=[]
  s.paused[i]=!s.paused[i]
  return true
 case 'lift':
  if(!w||w.job<0||s.crew.some(a=>a.held))return false
  delete w.running
  w.held=true
  return true
 case 'return':
 case 'walk':
  if(!w?.held)return false
  delete w.held
  if(!hasVacancy(s,w.job,w.id)){w.job=-1;delete w.slot}
  else{
   if(w.job===ARTIFACT)seatOperators(s)
   if(type==='walk')w.running=true
  }
  return true
 case 'arrive':
  if(!w?.running)return false
  delete w.running
  return true
 case 'assign':{
  if(!w||(i===w.job&&!w.held)||(i!==-1&&!hasVacancy(s,i,w.id)))return false
  if(i===-1&&reserveFull(s))return false
  // Don't let a second command take the post needed for a cancelled drag.
  if(i>=0&&s.crew.some(a=>a.held&&a.id!==id&&a.job===i))return false
  delete w.held
  delete w.running
  w.job=i
  if(i===ARTIFACT){
   seatOperators(s)
   s.started=true
  }else delete w.slot
  if(i===-1)s.crew.unshift(...s.crew.splice(s.crew.indexOf(w),1))
  return true
 }
 }
}
