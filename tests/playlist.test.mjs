import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {createSound} from '../src/audio.js'

test('Two streaming players overlap all three transitions and resume on visibility',async()=>{
 const events={},urls=[],requests=[]
 globalThis.localStorage={getItem:()=>null,setItem(){}}
 globalThis.document={hidden:false,addEventListener:(key,fn)=>events[key]=fn}
 globalThis.fetch=async url=>{requests.push(url);return {ok:true,arrayBuffer:()=>url}}
 const players=[]
 globalThis.Audio=class{
  paused=true
  duration=180
  constructor(){players.push(this)}
  set src(url){this.ended=false;this.currentTime=0;this.paused=true;urls.push(url)}
  async play(){this.paused=false}
  pause(){this.paused=true}
 }
 globalThis.AudioContext=class{
  state='running'
  createGain(){return {gain:{cancelScheduledValues(){},setTargetAtTime(v){this.value=v}},connect(){}}}
  createMediaElementSource(a){return {connect:g=>{a.gain=g.gain;return g}}}
  decodeAudioData(data){return data}
 }
 const sound=createSound(assert.fail)
 let player
 events.pointerdown()
 player=players[0]
 events.pointerdown()
 player=players[0]
 assert.equal(player.paused,false)
 for(const overlap of [1.58,1.43,2.84]){
  player.currentTime=174
  player.ontimeupdate()
  const incoming=players.find(p=>p!==player)
  assert.equal(incoming.paused,true)
  player.currentTime=180-overlap+.01
  player.ontimeupdate()
  assert.equal(incoming.paused,false)
  incoming.currentTime=.13
  player.ontimeupdate()
  assert.ok(incoming.gain.value>0&&incoming.gain.value<.1)
  document.hidden=true
  events.visibilitychange()
  assert.ok(players.every(a=>a.paused))
  document.hidden=false
  events.visibilitychange()
  assert.ok(players.every(a=>!a.paused))
  player.currentTime=179.99
  incoming.currentTime=overlap
  player.ontimeupdate()
  assert.ok(player.gain.value<.01)
  assert.ok(incoming.gain.value>.12)
  player.ended=player.paused=true
  player.onended()
  player=incoming
 }
 assert.equal(players.length,2)
 assert.equal(urls.length,4)
 assert.deepEqual(urls.slice(0,3).map(url=>url.split('/').pop()),[
  'overtime-approved.mp3','night-shift-clean.mp3','coffee-relay.mp3'
 ])
 assert.equal(urls[0],urls[3])
 assert.ok(urls.every(u=>existsSync(new URL('../'+u,import.meta.url))))
 assert.equal(new Set(requests).size,12)
 for(const cue of ['notice','startled','scold','stamp']){
  const file='assets/effects/clerk-'+cue+'.mp3'
  assert.equal(requests.filter(u=>u===file).length,1)
  assert.ok(existsSync(new URL('../sources/effects/clerk-'+cue+'.flac',import.meta.url)))
 }
 assert.ok(requests.every(u=>u.startsWith('assets/effects/')&&u.endsWith('.mp3')&&existsSync(new URL('../'+u,import.meta.url))))
 document.hidden=true
 events.visibilitychange()
 assert.equal(player.paused,true)
 document.hidden=false
 events.visibilitychange()
 assert.equal(player.paused,false)
 sound.toggleMusic()
 assert.equal(player.paused,true)
 sound.toggleMusic()
 assert.equal(player.paused,false)
 assert.equal(urls.length,4)
 const position=player.currentTime
 sound.setRoom('map')
 const map=players.at(-1)
 assert.equal(urls.at(-1),'assets/music/grid-dispatch.mp3')
 assert.equal(player.paused,true)
 assert.equal(map.paused,false)
 map.currentTime=30
 sound.setRoom('artifact')
 assert.equal(player.currentTime,position)
 assert.equal(player.paused,false)
 assert.equal(map.paused,true)
 sound.setRoom('map')
 assert.equal(map.currentTime,30)
 assert.equal(urls.length,5)
 map.currentTime=179
 map.ontimeupdate()
 assert.equal(urls.at(-1),urls[4])
 assert.equal(players.at(-1).paused,false)
 sound.toggleMusic()
 assert.ok(players.every(p=>p.paused))
})

test('every shipped MP3 has a separate FLAC master',async()=>{
 const {readdirSync}=await import('node:fs')
 const list=(dir,ext)=>readdirSync(new URL('../'+dir+'/',import.meta.url),{recursive:true})
  .filter(path=>path.endsWith(ext)).map(path=>path.slice(0,-ext.length)).sort()
 assert.deepEqual(list('assets','.mp3'),list('sources','.flac'))
 assert.deepEqual(list('assets','.flac'),[])
})
