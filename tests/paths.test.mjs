import test from 'node:test'
import assert from 'node:assert/strict'
import {modules,act,stats,fresh,restore,ARTIFACT,hasVacancy} from '../src/lab.js'
import {obstacles,clear,route,walkable,workplace} from '../src/paths.js'
import {runBack,fastPull,door,missedDrop,followDrop} from '../src/carry.js'

test('all stations reachable from around the room, with every machine installed',()=>{
 const boxes=obstacles(modules.map(()=>1))
 const goals=[door,...modules.map((_,i)=>workplace(i)),...Array.from({length:10},(_,i)=>workplace(ARTIFACT,i))]
  .map(({x,y})=>({x,y}))
 for(const x of [0,122,414,595,776,1090,1199])for(const y of [0,152,391,570,799]){
  const start=walkable(x,y,boxes)
  for(const goal of goals){
   let p=start
   const path=route(p,goal,boxes)
   assert.ok(path.length,JSON.stringify({start,goal}))
   for(const next of path){
    assert.ok(clear(p,next,boxes))
    p=next
   }
   assert.deepEqual(p,goal)
  }
 }
})
test('operators stay close to their own station and face it throughout their patrol',()=>{
 for(const [i,[,,x,y]] of modules.entries())for(const step of [0,1]){
  const p=workplace(i,0,step)
  assert.ok(Math.hypot(x-p.x,y-p.y)<90)
  assert.equal(p.facing,Math.sign(x-p.x))
 }
 for(let slot=0;slot<10;slot++)for(const step of [0,1]){
  const p=workplace(ARTIFACT,slot,step)
  assert.ok(Math.hypot(600-p.x,390-p.y)<200)
  assert.equal(p.facing,Math.sign(600-p.x))
 }
})
test('all nineteen operators have room for their idle movement and level display',()=>{
 const boxes=obstacles(modules.map(()=>1))
 const posts=[...modules.map((_,job)=>[job,0]),...Array.from({length:10},(_,i)=>[ARTIFACT,i])]
 for(const [index,post] of posts.entries()){
  const a=workplace(...post,0),b=workplace(...post,1)
  assert.ok(clear(a,b,boxes))
  for(const other of posts.slice(0,index))for(const p of [a,b])for(const d of [0,1]){
   const q=workplace(...other,d)
   assert.ok(Math.abs(q.x-p.x)>=62||Math.abs(q.y-p.y)>=98,JSON.stringify([p,q]))
  }
 }
})
test('worker rounds the cube and replans when a new module blocks the way',()=>{
 let boxes=obstacles([])
 const run={x:1090,y:390,time:0}
 assert.ok(!clear(run,{x:325,y:225},boxes))
 let arrived=false
 for(let t=10;t<=6000&&!arrived;t+=10){
  if(t===100)boxes=obstacles(modules.map(()=>1))
  const step=runBack(run,325,225,t,boxes)
  arrived=step.arrived
  for(const b of boxes)assert.ok(step.x<=b.left||step.x>=b.right||step.y<=b.top||step.y>=b.bottom)
 }
 assert.ok(arrived)
})
test('only quick movements trigger a grunt, with a cooldown between pulls',()=>{
 const p={x:0,y:0,time:0}
 for(let i=1;i<=80;i++)assert.equal(fastPull(p,i*3,0,i*16),false)
 assert.equal(fastPull(p,280,0,1296),true)
 assert.equal(fastPull(p,340,0,1312),false)
 assert.equal(fastPull(p,340,0,3000),false)
 assert.equal(fastPull(p,340,45,3020),true)
})
test('failed drops land near every full station and return to the correct destination',()=>{
 const boxes=obstacles(modules.map(()=>1))
 for(const [,,x,y] of [...modules,[0,0,600,390]])for(const origin of [-1,0,ARTIFACT]){
  const run=missedDrop(x,y,0,boxes,origin)
  assert.ok(clear(run,run,boxes))
  assert.ok(Math.hypot(run.x-x,run.y-y)<160)
  const first=followDrop(run,432,462,0,boxes)
  assert.ok(first.y<run.y)
  let end
  for(let t=16;t<6000;t+=16){
   end=followDrop(run,432,462,t,boxes)
   if(end.arrived)break
  }
  assert.ok(end.arrived)
  if(origin===-1)assert.ok(end.x===door.x&&end.y<24)
  else assert.deepEqual([end.x,end.y],[432,462])
 }
})
test('only a deliberate door drop takes an assigned operator into a free reserve slot',()=>{
 const s={...fresh(),started:true,crew:[{id:0,job:ARTIFACT,slot:0,level:1}]}
 const boxes=obstacles(s.levels)
 const drop=missedDrop(600,55,0,boxes,ARTIFACT)
 assert.equal(drop.exit,true)
 assert.equal(missedDrop(600,120,0,boxes,ARTIFACT).exit,false)
 assert.equal(missedDrop(600,55,0,boxes,0,true).exit,false)
 const exit={type:'exit',id:0,viaDoor:drop.viaDoor}
 assert.equal(act(s,exit),false)
 assert.ok(act(s,{type:'lift',id:0}))
 assert.ok(act(s,exit))
 assert.ok(hasVacancy(s,ARTIFACT))
 assert.equal(s.crew[0].job,-1)
 assert.ok(s.crew[0].exiting)
 assert.ok(act(s,{type:'reserve',id:0}))
 assert.equal(s.crew[0].exiting,undefined)
})
test('recruit returns to reserve only after crossing the door, including onboarding',()=>{
 const s=fresh()
 s.money=20
 act(s,{type:'hire'})
 const send=(type,i)=>act(s,{type,id:0,i})
 assert.ok(send('exit'))
 assert.equal(send('assign',ARTIFACT),false)
 assert.ok(s.crew[0].exiting)
 assert.equal(restore(structuredClone(s)).crew[0].exiting,undefined)
 assert.ok(send('reserve'))
 assert.ok(send('assign',ARTIFACT))
 const slot=s.crew[0].slot
 assert.ok(send('lift'))
 assert.equal(send('exit'),false)
 assert.ok(hasVacancy(s,ARTIFACT))
 assert.ok(send('walk'))
 assert.equal(stats(s).rate,0)
 assert.ok(send('arrive'))
 assert.equal(s.crew[0].job,ARTIFACT)
 assert.equal(s.crew[0].slot,slot)
 assert.equal(stats(s).rate,1)
 assert.equal(send('reserve'),false)
})

test('AI handoff reserves a place until the operator reaches the door',()=>{
 const s={...fresh(),started:true,crew:[{job:1,id:0,level:5}]}
 const exit={type:'exit',id:0,i:1,viaDoor:true,handoff:true}
 s.levels[1]=4
 assert.equal(act(s,exit),false)
 s.levels[1]=5
 assert.equal(act(s,{...exit,i:2}),false)
 assert.equal(act(s,exit),true)
 assert.equal(s.crew[0].job,-1)
 assert.equal(s.crew[0].exiting,true)
 assert.equal(act(s,{type:'assign',i:1,id:0}),false)
 assert.equal(act(s,{type:'reserve',id:0}),true)
 assert.equal(s.crew[0].exiting,undefined)
})

test('station returns free the post before the operator reaches the reserve bench',()=>{
 for(const i of [ARTIFACT,1]){
  const w={id:0,job:i,level:1,slot:0}
  const s={...fresh(),started:true,crew:[w]}
  s.levels[1]=1
  const exit={type:'exit',id:0,i,viaDoor:true,release:true}
  assert.equal(act(s,{...exit,i:2}),false)
  assert.equal(act(s,{...exit,viaDoor:false}),false)
  s.crew.push(...Array.from({length:9},(_,n)=>({id:n+1,job:-1,level:1})))
  assert.equal(act(s,exit),false)
  s.crew.pop()
  assert.equal(act(s,exit),true)
  assert.equal(w.job,-1)
  assert.equal(w.slot,undefined)
  assert.equal(w.exiting,true)
  assert.equal(act(s,exit),false)
  assert.equal(act(s,{type:'assign',i,id:0}),false)
  assert.equal(act(s,{type:'reserve',id:0}),true)
  assert.equal(w.exiting,undefined)
 }
})
