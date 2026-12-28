import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createSound} from '../src/audio.js'

function withAudio(name,run){
 test(name,async()=>{
 const events={},played=[],stopped=[]
 const previous=new Map()
 function stub(key,value){previous.set(key,globalThis[key]);globalThis[key]=value}
 try{
  stub('document',{addEventListener:(key,f)=>events[key]=f})
  stub('localStorage',{setItem(){},getItem:k=>k==='musicOff'?'1':'0'})
  stub('fetch',async url=>({ok:true,arrayBuffer:()=>url}))
  stub('AudioContext',class{
   state='running'
   currentTime=1
   decodeAudioData(b){return b}
   createBufferSource(){
    return {playbackRate:{},connect:g=>g,start(){played.push(this.buffer)},stop(){stopped.push(this.buffer)}}
   }
   createGain(){return {gain:{setTargetAtTime(){}},connect(){}}}
  })
  const sound=createSound(assert.fail)
  await run({sound,events,played,stopped})
 }finally{
  for(const [k,v] of previous)if(v===undefined)delete globalThis[k];else globalThis[k]=v
 }
 })
}
withAudio('dropping cancels both a pending grunt and an already playing grunt',async({sound,events,played,stopped})=>{
  events.pointerdown()
  sound.lift('lift-female')
  sound.release()
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(played,[])
  sound.lift('lift-male')
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(played,['assets/effects/lift-male.mp3'])
  sound.release()
  assert.deepEqual(stopped,played)
})

withAudio('KL-4RK waits for the first gesture and uses a single interruptible voice',async({sound,events,played,stopped})=>{
 const flush=()=>new Promise(resolve=>setImmediate(resolve))
 sound.clerk('notice')
 assert.deepEqual(played,[])
 events.pointerdown()
 await flush()
 events.keydown()
 for(const key of ['startled','scold','stamp']){
  sound.clerk(key)
  await flush()
 }
 assert.deepEqual(played,['notice','startled','scold','stamp'].map(key=>'assets/effects/clerk-'+key+'.mp3'))
 assert.deepEqual(stopped,played.slice(0,-1))
 sound.toggleEffects()
 sound.clerk('notice')
 await flush()
 assert.deepEqual(stopped,played)
})
withAudio('KL-4RK cancels dismissed and hidden notices',async({sound,events,played})=>{
 sound.clerk('notice')
 sound.clerk(null)
 events.pointerdown()
 await new Promise(resolve=>setImmediate(resolve))
 document.hidden=true
 sound.clerk('notice')
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(played,[])
})
