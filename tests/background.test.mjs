import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,ARTIFACT,stats} from '../src/lab.js'
import {advanceRoom,rebuild} from '../src/economy/play.mjs'
import {frameLoop} from '../src/frames.js'

test('hidden page cancels painting, repeated resumes start a single loop',()=>{
 const page={hidden:true},pending=new Map()
 let n=0,painted=0
 const clock={
  requestAnimationFrame(fn){pending.set(++n,fn);return n},
  cancelAnimationFrame(id){pending.delete(id)}
 }
 function tick(){
  for(const [id,fn] of [...pending]){pending.delete(id);fn(10)}
 }
 const loop=frameLoop(()=>painted++,page,clock)
 loop.start()
 assert.equal(pending.size,0)
 page.hidden=false
 loop.start();loop.start();tick()
 assert.equal(painted,1)
 assert.equal(pending.size,1)
 page.hidden=true
 loop.stop()
 assert.equal(pending.size,0)
 page.hidden=false
 tick()
 assert.equal(painted,1)
 loop.start();tick()
 assert.equal(painted,2)
 page.hidden=true
 tick()
 assert.equal(pending.size,0)
 assert.equal(painted,2)
})

// Exercise the actual worker with a controllable clock, including missed timers.
test('hidden worker checkpoints, handles a delayed arrival and catches up after a freeze',async t=>{
 let now=0,interval,latest
 t.mock.method(performance,'now',()=>now)
 t.mock.method(globalThis,'setInterval',(tick,ms)=>interval={tick,ms})
 t.mock.method(globalThis,'clearInterval',()=>{interval=null})
 globalThis.onmessage=null
 globalThis.postMessage=data=>{latest=structuredClone(data)}
 t.after(()=>{delete globalThis.onmessage;delete globalThis.postMessage})
 await import('../src/worker.js')
 const send=data=>globalThis.onmessage({data})
 const save=activeLab()
 save.crew.push({id:30,job:ARTIFACT,level:3})
 send({type:'init',save})
 assert.equal(interval.ms,200)
 send({type:'lift',id:30})
 send({type:'walk',id:30})
 const ref=structuredClone(latest.state)
 send({type:'visibility',hidden:true,arrivals:[{id:30,type:'arrive',delay:1250}]})
 assert.equal(interval.ms,5000)
 now=5000
 interval.tick()
 assert.equal(latest.event.type,'checkpoint')
 assert.ok(latest.state.money>ref.money)
 assert.equal(latest.cues.worker,undefined)
 assert.equal(latest.state.crew.at(-1).running,undefined)
 // No timer fires for over two hours.
 now=7200750
 send({type:'visibility',hidden:false})
 assert.equal(interval.ms,200)
 assert.equal(latest.event.type,'resume')
 advanceRoom(ref,1.25)
 delete ref.crew.at(-1).running
 rebuild(ref)
 // This level-one seller cannot always cover the full payroll. Settle the
 // reference wallet on each boundary, including the first partial minute.
 let paid=0
 for(let minute=0;minute<120;minute++){
  advanceRoom(ref,minute===0?58.75:60)
  const payment=Math.min(12,Math.floor(ref.money))
  ref.model.cash-=payment
  ref.money-=payment
  paid+=payment
 }
 advanceRoom(ref,.75)
 for(const key of ['hits','energy'])assert.equal(latest.state[key],ref[key],key)
 const payroll=120*3*(1+3)
 assert.equal(latest.payday.due,payroll)
 assert.equal(latest.payday.paid,paid)
 assert.ok(paid>0&&paid<payroll)
 assert.ok(Math.abs(latest.state.money-ref.money)<1e-6)
})

function activeLab(){
 const s={...fresh(),started:true,artifactLevel:10}
 s.levels[5]=1
 s.crew=[{id:5,level:1,job:5}]
 s.energy=stats(s).max
 return s
}
