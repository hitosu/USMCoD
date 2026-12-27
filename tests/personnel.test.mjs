import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,restore,stats,hasVacancy,ARTIFACT} from '../src/lab.js'
import {recruit,liftVoice,bioCount} from '../src/names.js'
import {bios} from '../locales/en-bios.js'
import {t} from '../src/i18n.js'
import {swing,runBack} from '../src/carry.js'

test('both hiring pools cycle without repeating biographies early',()=>{
 const crew=[]
 for(const gender of ['female','male']){
  const seen=new Set()
  assert.equal(bios[gender].length,bioCount)
  for(let i=0;i<bioCount+1;i++){
   const w=recruit(crew,()=>gender==='female'?.76:.24)
   crew.push(w)
   assert.equal(w.gender,gender)
   assert.equal(w.sprite%2,gender==='female'?1:0)
   assert.equal(liftVoice(w),'lift-'+gender)
   const story=t('bio_'+gender+'_'+w.bio)
   assert.equal(story.split('. ').length,2)
   assert.equal(seen.has(story),i===bioCount)
   seen.add(story)
  }
 }
 assert.equal(new Set(crew.map(w=>w.name)).size,66)
 assert.deepEqual(restore(JSON.parse(JSON.stringify({...fresh(),crew}))).crew,crew)
})
test('older employees keep their names, sprites and voices',()=>{
 const s=fresh()
 s.crew=[{id:0,name:'Mateo Silva',job:ARTIFACT},{id:33,name:'Aiko Tanaka #34',job:-1}]
 restore(s)
 assert.deepEqual(s.crew.map(w=>[w.name,w.sprite,liftVoice(w)]),[['Mateo Silva',0,'lift-male'],['Aiko Tanaka #34',1,'lift-female']])
})
test('pickup frees a post, return walk reserves it but generates no energy',()=>{
 for(const i of [ARTIFACT,0]){
  const s={...fresh(),started:true,crew:[{id:0,job:i,level:1}]}
  s.levels[0]=1
  const send=type=>assert.ok(act(s,{type,id:0,i}))
  const output=state=>i===ARTIFACT?stats(state).rate:stats(state).levels[i]
  const rate=output(s)
  assert.ok(rate>0)
  send('lift')
  assert.ok(hasVacancy(s,i))
  assert.equal(output(s),0)
  assert.equal(output(restore(structuredClone(s))),rate)
  send('return')
  assert.equal(output(s),rate)
  send('lift')
  send('walk')
  assert.equal(hasVacancy(s,i),false)
  assert.equal(output(s),0)
  send('arrive')
  assert.equal(output(s),rate)
  send('lift')
  send('assign')
  assert.equal(output(s),rate)
 }
})
test('moving hand leaves feet behind, braking swings them forward, then settles',()=>{
 for(const sign of [-1,1]){
  const p={lastX:0,lastY:0,lastTime:0,angle:0,velocity:0,vx:0,vy:0}
  for(let i=1;i<=8;i++)swing(p,sign*18*i,0,i*16)
  assert.ok(sign*p.angle>.45)
  let rebound=0
  for(let i=9;i<=250;i++){
   swing(p,sign*144,0,i*16)
   rebound=Math.min(rebound,sign*p.angle)
  }
  assert.ok(rebound<-.2)
  assert.ok(Math.abs(p.angle)<.01)
 }
 const run={x:0,y:0,time:0}
 assert.equal(runBack(run,300,400,25).arrived,false)
 assert.ok(run.x>0&&run.y>0)
 for(let i=2;i<50;i++)runBack(run,300,400,i*25)
 assert.deepEqual([run.x,run.y],[300,400])
})
