import {fresh,paydayMs} from './economy/model.mjs?v=23'

const format='USMCoD/1'
export function backup(state,guide){
 return JSON.stringify({format,state,guide})
}
function requireValid(ok){
 if(!ok)throw Error('Invalid shift backup')
}
function integer(x,min,max){
 requireValid(Number.isSafeInteger(x)&&x>=min&&x<=max)
 return x
}
function amount(x){
 requireValid(Number.isFinite(x)&&x>=0&&x<=1e300)
 return x
}
// Restore only saved inputs. The worker rebuilds rates, AI and other derived data.
export function readBackup(text){
 const {format:version,state:s,guide}=JSON.parse(text)
 requireValid(version===format&&Array.isArray(s.levels)&&s.levels.length===9)
 requireValid(Array.isArray(s.crew)&&s.crew.length<=28&&typeof s.started==='boolean')
 const levels=s.levels.map(n=>integer(n,0,400))
 const artifactLevel=integer(s.artifactLevel??1,1,400)
 const ids=new Set(),posts=new Set()
 const crew=s.crew.map(w=>{
  const id=integer(w.id,0,s.crew.length-1),job=integer(w.job,-1,9)
  requireValid(!ids.has(id)&&typeof w.name==='string'&&/^[\p{L} .#'’0-9-]{1,80}$/u.test(w.name))
  ids.add(id)
  if(job>=0&&job<9){
   requireValid(levels[job]&&!posts.has(job))
   posts.add(job)
  }
  requireValid(['male','female'].includes(w.gender))
  return {id,job,name:w.name,gender:w.gender,bio:integer(w.bio,0,31),sprite:integer(w.sprite,0,7),
   level:integer(w.level,1,400),slot:job===9?integer(w.slot,0,9):undefined}
 })
 // A fully staffed legacy lab can temporarily have one extra person after Relay retirement.
 const reserve=crew.filter(w=>w.job===-1).length
 const limit=levels[7]===0&&s.retiredSeat===true?10:9
 requireValid(reserve<=limit&&crew.filter(w=>w.job===9).length<=Math.min(10,artifactLevel))
 const r=s.model,model=fresh()
 for(const key of Object.keys(model)){
  if(typeof model[key]==='number'&&key in r)model[key]=amount(r[key])
  if(typeof model[key]==='boolean')model[key]=!!r[key]
 }
 for(const key of ['assignedAt','window','taps','lastPass','lastPipe','passSeed','passDelay'])if(key in r)model[key]=amount(r[key])
 integer(model.layers,0,10)
 integer(model.layerTicks,0,9)
 requireValid(model.payrollMs<paydayMs)
 if(r.tapReady)model.tapReady=Array.from({length:9},(_,i)=>amount(r.tapReady[i]??0))
 model.elapsed=amount(Math.max(0,r.elapsed??0))
 requireValid(model.elapsed==null||model.elapsed<1)
 const selected=r.mentees??r.mentor
 requireValid(Array.isArray(selected)&&selected.length<=2&&new Set(selected).size===selected.length)
 if(r.mentees)model.mentees=selected.map(id=>integer(id,0,crew.length-1))
 else{
  delete model.mentees
  model.mentor=selected.map(i=>integer(i,1,9))
 }
 model.holdFire=!!r.holdFire
 model.bufferFirst=!!r.bufferFirst
 model.crew=r.crew.map(w=>({id:integer(w.id,0,crew.length-1),phase:amount(w.phase),
  fifth:amount(w.fifth),rarity:integer(w.rarity??0,0,3),shift:integer(w.shift??0,0,2),shiftJob:integer(w.shiftJob??0,0,9),remaining:integer(w.remaining??0,0,180)}))
 const state={retiredSeat:reserve>9,started:s.started,artifactLevel,levels,crew,model,money:amount(s.money),energy:amount(s.energy),
  hits:amount(s.hits),paused:levels.map((_,i)=>!!s.paused?.[i]),handedOver:!!s.handedOver,overview:!!(s.handedOver&&s.overview)}
 requireValid(Array.isArray(guide)&&guide.every(x=>typeof x==='string'))
 return {state,guide}
}
