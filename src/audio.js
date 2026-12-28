// The room owns its score. The audio graph is shared across room changes.
import {createScore} from './score.js?v=7'
const effects={
 'lift-male':['lift-male',.85,1,.3],'lift-female':['lift-female',.85,1,.3],
 tap:['tap',1.32,1,0],clickLayer:['servo',.39,1.32,0],worker:['tap',.21,.84,.19],arm:['servo',.12,1,.24],
 amp:['pulse',.065,1.5,.44],wheel:['servo',.08,.55,.55],resonance:['pulse',.11,.92,.39],
 extractor:['device',.04,.75,.6],capacitor:['pulse',.055,.66,.54],battery:['device',.4,1.42,.25],
 device:['device',.85,1,0],sell:['sell',1.2,1,0],stream:['stream',.085,1,0]
}
const clerkGain={notice:.42,startled:.55,scold:.64,stamp:.55}
const stations=['extractor','battery','amp','wheel','resonance','stream','capacitor']
export function createSound(error){
 let ctx,room='artifact',music,streamTimer,pendingClerk
 let muted=localStorage.getItem('quiet')==='1'
 let musicOff=localStorage.getItem('musicOff')==='1'
 const buffers=new Map(),voices=new Map(),last=new Map()
 function load(url){
  if(!buffers.has(url))buffers.set(url,fetch(url).then(r=>{
   if(!r.ok)throw Error(url)
   return r.arrayBuffer()
  }).then(bytes=>ctx.decodeAudioData(bytes)).catch(e=>{buffers.delete(url);error(e)}))
  return buffers.get(url)
 }
 function stop(key){
  const voice=voices.get(key)
  if(!voice)return
  voices.delete(key)
  if(voice.source){
   voice.gain.gain.setTargetAtTime(0,ctx.currentTime,.008)
   voice.source.stop(ctx.currentTime+.04)
  }
 }
 async function start(key,url,volume,rate,loop=false){
  const voice={}
  voices.set(key,voice)
  const buffer=await load(url)
  if(voices.get(key)!==voice)return
  if(!buffer){voices.delete(key);return}
  const source=voice.source=ctx.createBufferSource(),gain=voice.gain=ctx.createGain()
  source.buffer=buffer
  source.loop=loop
  source.playbackRate.value=rate
  gain.gain.value=volume
  source.connect(gain).connect(ctx.destination)
  source.onended=()=>{if(voices.get(key)===voice)voices.delete(key)}
  source.start()
 }
 function score(){
  if(!ctx)return
  music??=createScore(ctx,error)
  music(room,!musicOff&&!document.hidden)
 }
 function clerk(cue){
  pendingClerk=null
  stop('clerk')
  if(!cue||muted||document.hidden)return
  if(!ctx){pendingClerk=cue;return}
  start('clerk','assets/effects/clerk-'+cue+'.mp3',clerkGain[cue],1)
 }
 function unlock(event){
  if(!ctx){
   try{ctx=new AudioContext({latencyHint:'interactive'})}catch(e){error(e);return}
   for(const [file] of Object.values(effects))load('assets/effects/'+file+'.mp3')
   for(const cue of Object.keys(clerkGain))load('assets/effects/clerk-'+cue+'.mp3')
  }
  if(ctx.state!=='running')ctx.resume().catch(error)
  if(pendingClerk)clerk(event?.target?.closest?.('#guide button')?null:pendingClerk)
  score()
 }
 for(const event of ['pointerdown','keydown','touchend'])document.addEventListener(event,unlock,true)
 function release(){
  stop('lift-male')
  stop('lift-female')
 }
 function lift(key){
  stop(key==='lift-male'?'lift-female':'lift-male')
  play(key)
 }
 function denied(){
  const t=ctx.currentTime
  if(t-(last.get('denied')??-Infinity)<.22)return
  last.set('denied',t)
  const source=ctx.createOscillator(),gain=ctx.createGain()
  source.type='triangle'
  source.frequency.setValueAtTime(245,t)
  source.frequency.exponentialRampToValueAtTime(132,t+.115)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.12,t+.008)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.155)
  source.connect(gain).connect(ctx.destination)
  voices.set('denied',{source,gain})
  source.onended=()=>voices.delete('denied')
  source.start(t)
  source.stop(t+.16)
 }
 function silence(){
  clerk(null)
  stop('denied')
  for(const key of Object.keys(effects))stop(key)
  clearTimeout(streamTimer)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();score()})
 function play(key){
  if(!ctx||muted||document.hidden)return
  if(key==='denied')return denied()
  const [file,volume,rate,interval]=effects[key]
  if(ctx.currentTime-(last.get(key)??-Infinity)<interval)return
  last.set(key,ctx.currentTime)
  if(key==='stream'&&voices.has(key))return
  stop(key)
  if(key==='tap')play('clickLayer')
  const click=['tap','clickLayer','worker','arm','lift-male','lift-female'].includes(key)
  const pitch=click?rate*(.92+Math.random()*.16):rate
  const automatic=key==='worker'||stations.includes(key)
  const gain=volume*(automatic ? .8 : 1)*(click ? .86+Math.random()*.14 : 1)
  start(key,'assets/effects/'+file+'.mp3',gain,pitch,key==='stream')
 }
 return {
  play,lift,release,silence,clerk,get muted(){return muted},get musicOff(){return musicOff},
  setRoom(id){if(room===id)return;silence();room=id;score()},
  toggleEffects(){muted=!muted;localStorage.setItem('quiet',+muted);silence();play('tap')},
  toggleMusic(){musicOff=!musicOff;localStorage.setItem('musicOff',+musicOff);score()},
  update(cues,m,staffed,full){
   if(!staffed)stop('worker')
   else if(cues.worker)play('worker')
   stations.forEach((key,i)=>{
    if(!m.levels[i])stop(key)
    else if(cues[key])play(key)
   })
   if(!m.auto||!full)stop('stream')
   else if(cues.converter){
    play('stream')
    clearTimeout(streamTimer)
    streamTimer=setTimeout(()=>stop('stream'),m.rate?1250/m.rate+180:420)
   }
  }
 }
}
