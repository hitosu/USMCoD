import {coins} from './coins.js?v=23'
import {target,briefingDue} from './grid.js?v=24'
import {t,number} from './i18n.js?v=54'
import {ARTIFACT,modules,stage,stats,workingAt} from './lab.js?v=63'
import {machineAI} from './economy/model.mjs?v=23'

// Compare real team configurations only at purchase time. A reassignment
// forfeits overtime, so never recommend moving a boosted operator.
export function ampTransfer(s,m){
 if(!s.levels[2]||s.paused?.[2]||s.crew.some(w=>w.job===2||w.job<0))return null
 const floor=n=>Math.floor(n*100+1e-8)/100
 const before=floor(m.actual)
 let best=null
 for(const w of s.crew){
  if(!workingAt(w,ARTIFACT)||s.model.crew.some(a=>a.id===w.id&&a.remaining))continue
  const crew=s.crew.map(person=>person===w?{...person,job:2}:person)
  const after=floor(stats({...s,crew}).actual)
  if(after>(best?.after??before))best={worker:w,before,after}
 }
 return best
}

export function guide(key,frames,poses,record,cue){
 const box=document.getElementById('guide'),face=box.querySelector('canvas')
 const g=face.getContext('2d'),copy=box.querySelector('p'),close=box.querySelector('.close')
 const room=box.parentElement
 const slot=key+'.guide',seen=new Set()
 let topic='',since=0,frame,notice
 try{for(const id of JSON.parse(localStorage.getItem(slot)||'[]'))seen.add(id)}catch{}
 close.setAttribute('aria-label',t('dismissGuide'))
 box.querySelector('b').textContent=t('clerkName')
 function mark(id){
  seen.add(id)
  try{localStorage.setItem(slot,JSON.stringify([...seen]))}catch{}
 }
 function hide(){
  clearTimeout(notice)
  cue(null)
  box.hidden=true
  if(topic)mark(topic)
 }
 close.onclick=hide
 const avatar=box.querySelector('#clerkFace')
 const reactions=[
  [frames[3],poses[2],poses[2],frames[1],frames[2],frames[2]],
  [frames[1],poses[1],poses[1],frames[7],frames[1]],
  [frames[8],frames[10],poses[3],frames[11],frames[11],frames[1]]
 ]
 let response,startedAt=0,sequence=0
 avatar.setAttribute('aria-label',t('pokeClerk'))
 avatar.onclick=()=>{
  clearTimeout(notice)
  const index=sequence++%reactions.length
  response=reactions[index]
  cue(['startled','scold','stamp'][index])
  startedAt=performance.now()
  animate(startedAt)
 }
 function say(id,params={},station){
  // Leave the relevant station clear. For central targets, keep the door accessible.
  const edge=(modules[station]?.[3]??400)>400?'top':'bottom'
  if(topic===id){
   if(!box.hidden&&box.dataset.edge!==edge)box.dataset.edge=edge
   return
  }
  if(topic)hide()
  response=null
  topic=id
  if(!id||seen.has(id))return
  box.dataset.edge=edge
  const text=t('guide_'+id,{goal:target,...params})
  coins(copy,text)
  copy.parentElement.scrollTop=0
  box.hidden=false
  // The handover banner fades in after the map reveal.
  if(id==='commissioned'&&matchMedia('(prefers-reduced-motion: no-preference)').matches){
   notice=setTimeout(()=>cue('notice'),1050)
  }else cue('notice')
  // The facility journal records the handover in the active locale.
  if(id!=='commissioned')record(t('clerkName')+' — '+text,id)
  since=performance.now()
 }
 function update(s,m,event,result){
  if(!s.started){say(stage(s));return}
  if(result&&event.type==='upgrade'&&s.artifactLevel===2&&event.i===s.levels.length&&!seen.has('hold')){
   say('hold')
   return
  }
  if(topic==='ampTransfer'&&!box.hidden&&result&&['lift','hire','assign','upgrade','train','pause'].includes(event.type))hide()
  if(event.type==='buy'&&event.i===2&&result&&!seen.has('ampTransfer')){
   const move=ampTransfer(s,m)
   if(move){
    say('ampTransfer',{before:number(move.before),after:number(move.after)},2)
    return
   }
  }
  if(s.model&&result&&event.type==='upgrade'&&!seen.has('ai')){
   const level=s.levels[event.i]
   const ai=machineAI(level)
   if(ai&&!machineAI(level-1)){
    say('ai',{machine:t(modules[event.i][0]),rank:ai},event.i)
    return
   }
  }
  if(['ai','commission','capacitor','extractor','stabilizer'].includes(topic)&&!box.hidden&&performance.now()-since<6500&&event.type!=='buy')return
  if(!s.handedOver&&briefingDue(s.model)&&!seen.has('commission')&&topic!=='commission'){
   say('commission')
   return
  }
  if(event.type==='init'){
   if(!s.levels.some(Boolean))say('shop')
   return
  }
  if(!result||['auto','hit','settle'].includes(event.type))return
  if(event.type==='assign'&&event.aiPost!=null){
   say('move',{machine:t(modules[event.aiPost][0]),destination:t(event.i===ARTIFACT?'artifact':modules[event.i][0])},event.i)
   return
  }
  if(event.type==='buy'){
   if([0,6,8].includes(event.i))say(modules[event.i][0],{},event.i)
   else say('operator',{},event.i)
  }else if(event.type==='assign'){
   if(!s.levels.some(Boolean))say('shop')
   else if(m.aura)say('signal')
   else if(event.i>=0)say('controls',{},event.i)
  }else if(event.type==='train'&&m.bonus.some(Boolean))say('skill',{},s.crew.find(w=>w.id===event.id)?.job)
  else if(event.type==='sell'&&!s.levels.some(Boolean))say('training')
  else if(event.type==='hire'&&topic==='operator')hide()
 }
 const talk=[4,5,6,4,7,5,4,6,7,5,8,9,10,9,8,4,5,7,6,4,5,6,4,7]
 function animate(t){
  if(box.hidden)return
  const age=Math.max(0,t-since),i=Math.floor(age/115)
  const phase=(age%6800)
  const reaction=response?.[Math.floor(Math.max(0,t-startedAt)/140)]
  const next=reaction??(i<talk.length?frames[talk[i]]:
   age<3600?poses[['shop','signal','controls'].includes(topic)?3:topic==='sell'?2:1]:
   frames[phase<120?1:phase<1000?2:phase<1150?1:phase>4900&&phase<5530?3:0])
  if(frame===next)return
  frame=next
  g.clearRect(0,0,face.width,face.height)
  g.drawImage(next,0,0,face.width,face.height)
 }
 function handover(plan){
  plan.append(box)
  say('commissioned')
 }
 function enterRoom(){
  if(topic!=='commissioned')return
  hide()
  topic=''
  room.append(box)
 }
 return {update,animate,handover,enterRoom,get loadUnlocked(){return topic==='commission'||seen.has('commission')}}
}
