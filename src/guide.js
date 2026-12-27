import {coins} from './coins.js?v=23'
import {briefingDue,target} from './grid.js?v=23'
import {t} from './i18n.js'
import {RELAY,modules,stage,unlocked} from './lab.js'
import {machineAI} from './economy/model.mjs'

export function guide(key,frames,poses){
 const box=document.getElementById('guide'),face=box.querySelector('canvas')
 const g=face.getContext('2d'),copy=box.querySelector('p'),close=box.querySelector('button')
 const slot=key+'.guide',seen=new Set()
 let topic='',since=0,frame
 try{for(const id of JSON.parse(localStorage.getItem(slot)||'[]'))seen.add(id)}catch{}
 close.setAttribute('aria-label',t('dismissGuide'))
 box.querySelector('b').textContent=t('clerkName')
 function mark(id){
  seen.add(id)
  try{localStorage.setItem(slot,JSON.stringify([...seen]))}catch{}
 }
 function hide(){
  box.hidden=true
  if(topic)mark(topic)
 }
 close.onclick=hide
 function say(id,params={}){
  if(topic===id)return
  if(topic)hide()
  topic=id
  if(!id||seen.has(id))return
  box.hidden=false
  coins(copy,t('guide_'+id,{goal:target,...params}))
  since=performance.now()
 }
 function update(s,m,event,result){
  if(!s.started){say(stage(s));return}
  if(result&&event.type==='upgrade'&&s.artifactLevel===2&&event.i===s.levels.length&&!seen.has('hold')){
   say('hold')
   return
  }
  if(s.model&&result&&event.type==='upgrade'&&!seen.has('ai')){
   const level=s.levels[event.i]
   const ai=machineAI(level)
   if(ai&&!machineAI(level-1)){
    say('ai',{machine:t(modules[event.i][0]),rank:ai})
    return
   }
  }
  if(topic==='ai'&&!box.hidden&&performance.now()-since<6500)return
  if(briefingDue(m,s.energy)&&!seen.has('load')){
   say('load')
   return
  }
  if(event.type==='init'){
   if(!s.levels[RELAY]&&unlocked(s,RELAY))say('relay')
   else if(!s.levels.some(Boolean))say('shop')
   return
  }
  if(!result||['auto','hit','settle'].includes(event.type))return
  if(s.model&&event.type==='assign'&&event.i>=0&&event.releasedAI){say('move');return}
  if(event.type==='buy'){
   if(event.i===RELAY)say('broadcast')
   else if(unlocked(s,RELAY))say('relay')
   else say('operator')
  }else if(event.type==='assign'){
   if(!s.levels.some(Boolean))say('shop')
   else if(m.aura)say('signal')
   else if(event.i>=0)say('controls')
  }else if(event.type==='train'&&m.bonus.some(Boolean))say('skill')
  else if(event.type==='upgrade'&&event.i===RELAY)say('steps')
  else if(event.type==='sell'&&!s.levels.some(Boolean))say('training')
  else if(event.type==='hire'&&topic==='operator')hide()
 }
 const talk=[4,5,6,4,7,5,4,6,7,5,8,9,10,9,8,4,5,7,6,4,5,6,4,7]
 function animate(t){
  if(box.hidden)return
  const age=Math.max(0,t-since),i=Math.floor(age/115)
  const phase=(age%6800)
  const next=i<talk.length?frames[talk[i]]:
   age<3600?poses[['shop','signal','controls'].includes(topic)?3:topic==='sell'?2:1]:
   frames[phase<120?1:phase<1000?2:phase<1150?1:phase>4900&&phase<5530?3:0]
  if(frame===next)return
  frame=next
  g.clearRect(0,0,face.width,face.height)
  g.drawImage(next,0,0,face.width,face.height)
 }
 return {update,animate,get loadUnlocked(){return topic==='load'||seen.has('load')}}
}
