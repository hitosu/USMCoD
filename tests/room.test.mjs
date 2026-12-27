import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,act,stats,ARTIFACT,hire} from '../src/lab.js'
import {overflowLog} from '../src/journal.js'
const room=()=>({...fresh(),started:true,money:10000,crew:[{job:ARTIFACT,id:0,level:1},{job:-1,id:1,level:2}]})

test('hire cost counts staff on duty and in reserve',()=>{
 const s=room()
 assert.equal(hire(s),80)
 assert.ok(act(s,{type:'hire'}))
 assert.equal(hire(s),150)
 s.levels[0]=1
 act(s,{type:'assign',id:1,i:0})
 act(s,{type:'pause',i:0})
 assert.equal(hire(s),150)
 act(s,{type:'assign',id:1,i:-1})
 assert.equal(hire(s),150)
})
test('artifact upgrade adds one slot, automatic rates stack and survive reload',()=>{
 const s=room()
 assert.ok(act(s,{type:'upgrade',i:ARTIFACT}))
 assert.equal(s.money,9955)
 assert.ok(act(s,{type:'assign',id:1,i:ARTIFACT}))
 assert.equal(stats(JSON.parse(JSON.stringify(s))).rate,2.3)
 act(s,{type:'assign',id:1,i:-1})
 assert.equal(stats(s).rate,1)
})
test('full workplaces reject drops without moving either operator, even on pause',()=>{
 const s=room()
 const assign=(id,i)=>act(s,{type:'assign',id,i})
 s.levels[0]=1
 s.crew.push({id:2,level:1,job:-1})
 assert.ok(assign(1,0))
 for(const paused of [false,true]){
  s.paused=[paused]
  const before=structuredClone(s)
  for(const [id,i] of [[2,0],[0,0],[2,ARTIFACT],[1,ARTIFACT]]){
   assert.equal(assign(id,i),false)
   assert.deepEqual(s,before)
  }
 }
 assert.ok(assign(1,-1))
 assert.ok(assign(2,0))
 assert.ok(act(s,{type:'upgrade',i:ARTIFACT}))
 assert.ok(assign(1,ARTIFACT))
 assert.equal(assign(2,ARTIFACT),false)
 assert.equal(s.crew.find(w=>w.id===2).job,0)
})
test('suspended or unstaffed equipment stays inactive at level one',()=>{
 for(let i=0;i<ARTIFACT;i++){
  const s=room()
  s.levels[i]=1
  const off=stats(s)
  act(s,{type:'assign',id:1,i})
  assert.equal(stats(s).levels[i],1)
  act(s,{type:'pause',i})
  assert.deepEqual(stats(s),off)
  assert.equal(s.crew[1].job,i)
  act(s,{type:'pause',i})
  assert.equal(stats(s).levels[i],1)
  act(s,{type:'assign',id:1,i:-1})
  assert.deepEqual(stats(s),off)
 }
})
test('30 second batch restores after reload and does not report empty periods',()=>{
 let data,delay,flush
 const storage={getItem:()=>data,setItem:(_,v)=>data=v,removeItem:()=>data=null}
 const rows=[]
 const start=t=>overflowLog(storage,'slot',sum=>rows.push(sum),()=>t,(fn,d)=>{flush=fn;delay=d})
 const add=start(0)
 for(let i=0;i<100;i++)add(1)
 assert.equal(delay,30000)
 const next=start(18000)
 assert.equal(delay,12000)
 next(12)
 assert.deepEqual(rows,[])
 flush()
 assert.deepEqual(rows,[112])
 assert.equal(data,null)
 next(1)
 assert.equal(delay,30000)
})
