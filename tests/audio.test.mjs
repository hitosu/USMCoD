import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createSound} from '../src/audio.js'

test('dropping cancels both a pending grunt and an already playing grunt',async()=>{
 const events={},played=[],stopped=[]
 const previous=new Map()
 function stub(key,value){previous.set(key,globalThis[key]);globalThis[key]=value}
 try{
  stub('document',{addEventListener:(key,f)=>events[key]=f})
  stub('localStorage',{getItem:k=>k==='musicOff'?'1':'0'})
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
 }finally{
  for(const [k,v] of previous)if(v===undefined)delete globalThis[k];else globalThis[k]=v
 }
})
