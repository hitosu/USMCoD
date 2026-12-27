// Overlap in seconds, measured against the incoming track's first accents.
const artifact=[
 ['overtime-approved',1.58,1],
 ['night-shift-clean',1.43,1],
 ['coffee-relay',2.84,.8]
]
const scores={artifact,map:[['grid-dispatch',1.5,.8]]}

export function createScore(ctx,error){
 const players=new Map()
 let active
 return (room,audible)=>{
  if(!audible||!scores[room]){
   active?.(false)
   active=null
   return
  }
  if(!players.has(room))players.set(room,playlist(ctx,error,scores[room],room==='artifact'?'room-01/':''))
  const player=players.get(room)
  if(active!==player)active?.(false)
  active=player
  active(true)
 }
}
function playlist(ctx,error,list,folder){
 let current,next,spare,timer,enabled=false
 function deck(){
  const audio=new Audio(),gain=ctx.createGain()
  ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination)
  const d={audio,volume:gain.gain}
  audio.preload='auto'
  audio.ontimeupdate=()=>{if(d===current)sync()}
  audio.onended=()=>{
   if(current!==d||!audio.ended)return
   clearTimeout(timer)
   current=next??prepare((d.index+1)%list.length)
   next=null
   spare=d
   current.volume.value=current.level
   if(enabled)play(current)
  }
  audio.onerror=()=>error(new Error('Cannot load room music'))
  return d
 }
 function prepare(index){
  const d=spare??deck()
  spare=null
  const [name,overlap,level]=list[index]
  d.index=index
  d.overlap=overlap
  d.level=.16*level
  d.volume.cancelScheduledValues(ctx.currentTime)
  d.volume.value=0
  d.audio.src='assets/music/'+folder+name+'.mp3'
  return d
 }
 function play(d){
  if(d.audio.paused&&!d.audio.error&&!d.audio.ended)d.audio.play().catch(e=>{
   if(e.name!=='AbortError'&&e.name!=='NotAllowedError')error(e)
  })
 }
 function sync(){
  clearTimeout(timer)
  if(!enabled||current.audio.ended)return
  const left=current.audio.duration-current.audio.currentTime
  if(!Number.isFinite(left)||left>8)return
  next??=prepare((current.index+1)%list.length)
  if(left>current.overlap){
   timer=setTimeout(sync,Math.max(10,(left-current.overlap)*1000))
   return
  }
  // Use actual playback positions so a suspended tab freezes both fades.
  play(next)
  const fade=Math.min(1,next.audio.currentTime/.26)
  const tail=Math.min(1,Math.max(0,left/(current.overlap*.55)))
  next.volume.setTargetAtTime(next.level*fade,ctx.currentTime,.012)
  current.volume.setTargetAtTime(current.level*tail,ctx.currentTime,.012)
  timer=setTimeout(sync,20)
 }
 return audible=>{
  enabled=audible
  if(!enabled){
   clearTimeout(timer)
   current?.audio.pause()
   next?.audio.pause()
   return
  }
  if(!current){
   current=prepare(0)
   current.volume.value=current.level
  }
  if(current.audio.paused){
   play(current)
   sync()
  }
 }
}
