import {actionKey} from './action-icons.js'
import {t as tr,locale,number,money,compactMoney,compact,language,saveLanguage} from './i18n.js?v=57'
import {liftVoice} from './names.js?v=24'
import {displayName as name} from './personnel-names.js'
import {coins,coinHTML} from './coins.js?v=23'
import {drops,amount,spot,skipReward} from './rewards.js?v=25'
import {swing,fastPull,missedDrop,followDrop,remainingWalk,door,atDoor} from './carry.js?v=53'
import {obstacles,workplace} from './paths.js?v=4'
import {line,change,renderTip} from './tooltip.js?v=24'
import {setupJournal,overflowLog,pickupNotes,logLine} from './journal.js?v=52'
import {createSound} from './audio.js?v=61'
import {frameLoop} from './frames.js'
import {roomSize,roomBackground} from './room-view.js'
import {facility} from './map.js?v=47'
import {statistics} from './performance.js?v=54'
import {upgradePlan,RELAY,nextRelay,unlocked,belowStation,trainingEffect,hasVacancy,workingAt} from './lab.js?v=63'
import {guide} from './guide.js?v=37'
import {badge,aiChip,instrument,bufferGauge,capacitorGlass} from './display.js?v=7'
import {sockets,slotPanel} from './slots.js?v=3'
import {maxSlots,staffing,artifactSpeed,lateGrowth,reserveLimit,reserveCount,reserveFull} from './lab.js?v=63'
import {production,target as supplyTarget} from './grid.js?v=24'
import {modules,price,tuition,hire,ARTIFACT,stage,canSell,quote,stats,trainingPlan,workerRank} from './lab.js?v=63'
import {column,machineArt} from './machines.js?v=4'
import {sheet} from './sheets.js?v=3'
import {salary,payroll,machineAI,passInterval,passLifetime,passAge,eligibleShift,shiftCount,passOffers,shiftOffer,activeShift,rarities} from './economy/model.mjs?v=23'
import {station,tapCooldown,overtimeInfo} from './economy/play.mjs?v=25'
import {courseQuote} from './lab.js?v=63'
import {backup,readBackup} from './backup.js?v=4'
import {clearance,clearanceTip,clearanceCard,effect,mentorTip,abilityTip,upgradeQuote,stationTooltip,operatorEffect,describeStation,stationNumbers,stationControls,refreshStation,loadReport} from './shift.js?v=54'
window.shiftStartup?.('modules ready',{locale})
const $=id=>document.getElementById(id)
const room=$('room'),ctx=room.getContext('2d'),cursor=$('cursor'),hand=cursor.getContext('2d')
const list=$('list'),bottom=$('bottom'),pop=$('popup'),report=$('loadReport')
const meter=document.querySelector('.meter')
const segments=Array.from({length:20},()=>document.createElement('span'))
meter.replaceChildren(...segments)
let lit=-1
// QA runs never read or write the player's slot.
const testing=new URLSearchParams(location.search).has('test')
const key=testing?'usmcod.qa.shift.'+new URLSearchParams(location.search).get('test'):'usmcod.room.shift'
let s,m,activeTab='actions',selected=-1,focus=-1,drag=null,hover=-1,overWorker=false,roomWorker
const controls=[...modules,['artifact',0,600,390]].map(([key,,x,y],i)=>{
 const b=document.createElement('button')
 b.type='button'
 b.hidden=true
 b.className='stationControl'
 b.dataset.station=i
 b.setAttribute('aria-controls','popup')
 b.setAttribute('aria-label',tr('controlsFor',{name:tr(key)}))
 const bottomRow=key==='resonance'||key==='cooler'
 const [dx,dy]=i===ARTIFACT?[81,41]:[x>=600?75:-75,bottomRow?'var(--bottom-gear)':-42]
 if(bottomRow)b.classList.add('bottomGear')
 b.style.left='calc('+x/12+'% + '+dx+' * var(--unit))'
 b.style.top='calc('+y/8+'% + '+dy+' * var(--unit))'
 b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M8 1h4v3l2 1 2-2 2 2-2 2 1 1h2v4h-2l-1 2 2 2-2 2-2-2-2 1v2H8v-2l-2-1-2 2-2-2 2-2-1-2H1V8h2l1-1-2-2 2-2 2 2 2-1zM8 7h4v1h1v4h-1v1H8v-1H7V8h1z"/></svg>'
 b.onclick=()=>{
  focus=focus===i?-1:i
  popup()
 }
 pop.before(b)
 return b
})
const runs=new Map(),landings=new Map()
let boxes
let down=false,pressed=0,pointer={x:-200,y:-200},flash=0,particles=[],people=[]
const journal=setupJournal(key)
const {show,record}=journal
const loot=drops()
const pickup=document.createElement('button')
pickup.className='pickup'
pickup.hidden=true
pop.before(pickup)
const pass=document.createElement('button')
pass.className='pickup'
pass.dataset.kind='clock'
pass.hidden=true
pass.setAttribute('aria-label',tr('passTip'))
pop.before(pass)
const chooser=$('overtime'),choices=$('passChoices'),cursorHome=cursor.parentNode
for(const id of ['passTitle','passChoose','passUnpaid'])$(id).textContent=tr(id)
chooser.oncancel=e=>e.preventDefault()
let lootDelay=0,choiceStarted
const passTip=document.createElement('div')
passTip.id='passDetails'
passTip.role='tooltip'
passTip.popover='manual'
passTip.hidden=true
chooser.append(passTip)
let detailTimer
function hidePassTip(){
 clearTimeout(detailTimer)
 if(!passTip.hidden)passTip.hidePopover?.()
 passTip.hidden=true
}
chooser.onclose=()=>{
 hidePassTip()
 if(cursor.parentNode===chooser)cursorHome.append(cursor)
}
function passDetails(card,w,info){
 const title=tr(w.job===ARTIFACT?'artifact':modules[w.job][0])+' · '+tr('lv',{n:w.job===ARTIFACT?s.artifactLevel:s.levels[w.job]})
 const rows=[line('title',title),line('bonus',shiftDescription(info)),tr('shiftHow'+info.job)]
 rows.push(line('warning',tr('shiftLost')))
 card.setAttribute('aria-description',rows.map(row=>row.text??row).join(' '))
 function showDetails(){
  if(!chooser.open||!card.isConnected)return
  renderTip(passTip,rows)
  passTip.hidden=false
  passTip.showPopover?.()
  const box=card.getBoundingClientRect(),width=passTip.offsetWidth,height=passTip.offsetHeight
  const x=box.left+(box.width-width)/2
  const y=box.bottom+9+height<innerHeight?box.bottom+9:box.top>height+9?box.top-height-9:box.top
  passTip.style.left=Math.max(5,Math.min(innerWidth-width-5,x))+'px'
  passTip.style.top=Math.max(5,Math.min(innerHeight-height-5,y))+'px'
 }
 card.showPassDetails=showDetails
 let inspected=false
 card.onpointerenter=e=>{
  if(e.pointerType==='mouse')detailTimer=setTimeout(showDetails,250)
 }
 card.onpointerleave=card.onpointercancel=card.onblur=hidePassTip
 card.onpointerdown=e=>{
  inspected=false
  if(e.pointerType==='mouse')return
  hidePassTip()
  detailTimer=setTimeout(()=>{inspected=true;showDetails()},420)
 }
 card.onpointerup=e=>{if(e.pointerType!=='mouse')clearTimeout(detailTimer)}
 card.oncontextmenu=e=>e.preventDefault()
 card.onkeydown=()=>{inspected=false}
 card.addEventListener('click',e=>{
  if(inspected){inspected=false;e.stopImmediatePropagation()}
 },true)
}
chooser.addEventListener('keydown',e=>{
 if(e.key==='Tab')requestAnimationFrame(()=>document.activeElement?.showPassDetails?.())
})
const gradeColors=["#dae6ef","#65bfff","#cf90ff","#ffd05c"]
pass.onclick=()=>{
 stopHold()
 send('claimPass')
}
$('skipPass').onclick=()=>send('skipPass')
function syncChoice(){
 if(!s.model.pendingPass){
  if(chooser.open){
   lootDelay+=performance.now()-choiceStarted
   chooser.close()
  }
  return
 }
 if(chooser.open)return
 pass.hidden=pickup.hidden=true
 choiceStarted=performance.now()
 const offers=passOffers(s.model)
 if(!offers.length)return
 $('passChoose').textContent=tr(matchMedia('(pointer: coarse)').matches?'passHold':'passChoose')
 coins($('skipPass'),tr('skipPass',{sum:money(skipReward(m.nominal))}),true)
 choices.replaceChildren()
 for(const [slot,operator] of offers.entries()){
  const w=s.crew.find(w=>w.id===operator.id)
  const card=document.createElement('button')
  const title=document.createElement('strong'),desc=document.createElement('span')
  const icons=document.createElement('div'),station=document.createElement('canvas')
  station.width=station.height=96
  machineIcon(station.getContext('2d'),w.job,w.job===ARTIFACT?s.artifactLevel??1:s.levels[w.job])
  station.setAttribute('aria-label',tr(w.job===ARTIFACT?'artifact':modules[w.job][0]))
  const {rarity}=shiftOffer(s.model,slot)
  const label=document.createElement('small'),level=levelPlate(rank(w))
  label.textContent=tr('rarity'+rarities[rarity].key)
  card.dataset.grade=rarity
  card.style.setProperty('--accent',gradeColors[rarity])
  level.className='passLevel'
  level.style.width=''
  icons.append(level,portrait(w),station)
  title.textContent=name(w)
  const info=overtimeInfo(s,operator.id,slot)
  coins(desc,shiftDescription(info,true),true)
  card.append(label,icons,title,desc)
  passDetails(card,w,info)
  card.onclick=()=>{
   send('overtime',slot,w.id)
  }
  choices.append(card)
 }
 chooser.append(cursor)
 chooser.showModal()
 centerChoice()
}
function centerChoice(){
 if(!chooser.open)return
 const box=room.getBoundingClientRect()
 chooser.style.maxWidth=Math.max(0,Math.min(innerWidth-12,Math.max(310,box.width-12)))+'px'
 const align=(start,span,screen,size)=>Math.max(4,Math.min(screen-size-4,start+(span-size)/2))+'px'
 chooser.style.left=align(box.left,box.width,innerWidth,chooser.offsetWidth)
 chooser.style.top=align(box.top,box.height,innerHeight,chooser.offsetHeight)
}
const choiceLayout=new ResizeObserver(centerChoice)
choiceLayout.observe(chooser)
choiceLayout.observe(room)
window.addEventListener('resize',centerChoice)
function updatePass(ready){
 const r=s.model,age=passAge(r),serial=Math.floor(age/passInterval)
 if(serial<=(r.lastPass??0)||age%passInterval>=passLifetime||!r.crew.some(w=>eligibleShift(r,w))){
  pass.hidden=true
  return
 }
 const left=1-age%passInterval/passLifetime
 if(!ready){pass.hidden=true;return}
 if(pass.hidden||pass.serial!==serial){
  const pos=spot(boxes.concat(pickupObstacles(pickup)),people)
  if(!pos)return
  pass.serial=serial
  pass.style.left=pos.x/12+'%'
  pass.style.top=pos.y/8+'%'
  pass.hidden=false
 }
 pass.classList.toggle('expiring',left<.25)
}
pickup.onclick=()=>{
 const item=loot.collect(performance.now()-lootDelay)
 pickup.hidden=true
 if(!item)return
 collectIcon(pickup)
 engine.postMessage({type:item.kind,share:item.share,x:item.x,y:item.y})
}
function collectIcon(source){
 const rise=document.createElement('span')
 rise.className='pickup collected'
 rise.dataset.kind=source.dataset.kind
 rise.style.left=source.style.left
 rise.style.top=source.style.top
 rise.setAttribute('aria-hidden','true')
 pop.before(rise)
 rise.onanimationend=e=>{if(e.target===rise)rise.remove()}
}
function pickupObstacles(other=pass){
 const r=room.getBoundingClientRect()
 return [...controls,pop,other,$('guide')].filter(el=>!el.hidden).map(el=>{
  const p=el.getBoundingClientRect()
  const pad=Math.max(0,30*1200/r.width-30,34*800/r.height-30)
  return {left:(p.left-r.left)*1200/r.width-pad,right:(p.right-r.left)*1200/r.width+pad,
   top:(p.top-r.top)*800/r.height-pad,bottom:(p.bottom-r.top)*800/r.height+pad}
 })
}
// Recheck existing drops only when a banner moves or the room changes size.
let checkBanner=false
const bannerResize=new ResizeObserver(()=>{checkBanner=true})
bannerResize.observe($('guide'))
bannerResize.observe(room)
new MutationObserver(()=>{checkBanner=true}).observe($('guide'),{attributes:true,attributeFilter:['hidden','data-edge']})
function clearBanner(el,other,item){
 if(el.hidden)return
 const b=$('guide').getBoundingClientRect(),p=el.getBoundingClientRect()
 if(p.bottom+6<b.top||p.top-6>b.bottom||p.right<b.left||p.left>b.right)return
 const pos=spot(boxes.concat(pickupObstacles(other)),people)
 if(!pos)return
 if(item)Object.assign(item,pos)
 el.style.left=pos.x/12+'%'
 el.style.top=pos.y/8+'%'
}
function updateLoot(t){
 if(chooser.open||s.model.pendingPass)return
 t-=lootDelay
 const ready=s.started&&!s.overview&&!drag&&!document.hidden&&!menu.open&&!$('journal').open&&!report.open&&!dashboard.dialog.open
 updatePass(ready)
 const item=loot.update(t,ready,boxes,people,m,s.energy,pickupObstacles)
 if(checkBanner&&!$('guide').hidden){
  clearBanner(pass,pickup)
  if(item)clearBanner(pickup,pass,item)
 }
 checkBanner=false
 if(!item){pickup.hidden=true;return}
 if(pickup.hidden||pickup.expires!==item.expires){
  pickup.expires=item.expires
  pickup.share=item.share
  if(!pickup.hidden)for(const animation of pickup.getAnimations())animation.currentTime=0
  pickup.hidden=false
  pickup.dataset.kind=item.kind
  pickup.setAttribute('aria-label',tr(item.kind))
  pickup.style.left=item.x/12+'%'
  pickup.style.top=item.y/8+'%'
 }
}
const pickupNote=pickupNotes()
const overflow=overflowLog(localStorage,key+'.overflow',sum=>{
 const msg=logLine('autoSold',{sum:money(sum)})
 record(msg)
 show(msg)
})
document.documentElement.lang=locale
const tabs=['actions','staff','upgrades']
for(const key of tabs)$(key).textContent=tr(key)
window.shiftStartup?.('art')
show(tr('loading'))
function startupError(error){
 console.error(error)
 journal.notice(tr('startupFailed',{reason:error?.message||String(error)}))
}

room.setAttribute('aria-label',tr('room'))
const story=w=>tr('bio_'+w.gender+'_'+w.bio)
const rank=w=>workerRank(w,m.aura,m.mentees)
function compareModule(i,old,next){
 return [change(tr('performance'),effect(i,old.levels[i],s.artifactLevel),effect(i,next.levels[i],s.artifactLevel))]
}
const sound=createSound(e=>{console.warn(e);journal.notice(tr('audioError'))})
const play=sound.play
function audioLabel(){
 for(const [id,enabled] of [['sound',!sound.muted],['music',!sound.musicOff]]){
  $(id).setAttribute('aria-pressed',String(enabled))
 }
}
$('sound').onclick=()=>{sound.toggleEffects();audioLabel()}
$('music').onclick=()=>{sound.toggleMusic();audioLabel()}
$('reset').title=tr('resetTip')
audioLabel()
const menu=$('settings')
$('languageLabel').textContent=tr('language')
$('language').value=language
$('language').onchange=e=>{
 try{
  if(!persist())throw Error('save')
  saveLanguage(e.target.value)
  location.reload()
 }catch{
  e.target.value=language
  menu.close()
  journal.notice(tr('noSave'))
 }
}
$('menuTitle').textContent=tr('menuTitle')
$('closeMenu').title=tr('closeMenu')
$('closeMenu').setAttribute('aria-label',tr('closeMenu'))
$('cancelReset').textContent=tr('cancelReset')
function confirmReset(confirming){
 $('warning').textContent=tr('resetWarning')
 $('warning').hidden=$('cancelReset').hidden=!confirming
 $('toggles').hidden=confirming
 $('reset').textContent=tr(confirming?'confirmReset':'reset')
 if(confirming)$('cancelReset').focus()
}
$('globalMenu').disabled=false
$('globalMenu').onclick=()=>{confirmReset(false);$('saveMessage').textContent='';menu.showModal()}
for(const id of ['sound','music','exportSave','importSave']){
 const b=$(id)
 actionKey(b,id,tr(id),tr(id.endsWith('Save')?id+'Label':id))
 const hint=document.createElement('span')
 hint.className='keyHelp'
 hint.id=id+'Help'
 hint.role='tooltip'
 hint.textContent=tr(id+'Tip')
 b.setAttribute('aria-describedby',hint.id)
 b.parentElement.append(hint)
}
$('exportSave').onclick=()=>{
 try{
  const file=backup(s,JSON.parse(localStorage.getItem(key+'.guide')||'[]'))
  readBackup(file)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([file],{type:'application/json'}))
  link.download='USMCoD-'+new Date().toISOString().slice(0,10)+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }catch{$('saveMessage').textContent=tr('backupFail')}
}
$('importSave').onclick=()=>$('saveFile').click()
$('saveFile').onchange=async e=>{
 const [file]=e.target.files
 e.target.value=''
 if(!file)return
 try{
  if(file.size>500000)throw Error('Oversized file')
  const {state,guide}=readBackup(await file.text())
  if(!confirm(tr('importWarning',{n:state.artifactLevel})))return
  localStorage.setItem(key,JSON.stringify(state))
  pendingSave=false
  engine.terminate()
  for(const suffix of ['journal','facilityJournal','overflow'])localStorage.removeItem(key+'.'+suffix)
  localStorage.setItem(key+'.guide',JSON.stringify(guide))
  location.reload()
 }catch{$('saveMessage').textContent=tr('backupFail')}
}
$('closeMenu').onclick=()=>menu.close()
menu.onclick=e=>{if(e.target===menu)menu.close()}
$('cancelReset').onclick=()=>confirmReset(false)
$('reset').onclick=()=>{
 if($('warning').hidden){confirmReset(true);return}
 try{
  localStorage.removeItem(key)
  localStorage.removeItem(key+'.journal')
  localStorage.removeItem(key+'.facilityJournal')
  localStorage.removeItem(key+'.overflow')
  localStorage.removeItem(key+'.guide')
 }catch{journal.notice(tr('noSave'));menu.close();return}
 pendingSave=false
 engine.terminate()
 location.reload()
}

const pendingSheets=new Set()
async function initialSheet(file,...args){
 pendingSheets.add(file)
 try{
  const frames=await sheet(file,...args)
  window.shiftStartup?.('sprite ready',file)
  return frames
 }catch(error){
  startupError(new Error(file+'.webp — '+error.message))
  throw error
 }finally{pendingSheets.delete(file)}
}
const loadingTimer=setTimeout(()=>journal.notice(tr('loadingArt',{files:[...pendingSheets].join(', ')})),2500)
const [[floor],sprites,hands,[coinSprite],hats,clerk,poses]=await Promise.all([
 initialSheet('floor',1,1),initialSheet('atlas',3,3,true),initialSheet('hand',3,2),
 initialSheet('rewards',2,1),initialSheet('hats',3,3),initialSheet('clerk-anim',4,3),initialSheet('clerk',2,2)
]).finally(()=>clearTimeout(loadingTimer))
window.shiftStartup?.('init')
show(tr('loadingShift'))
const workers=[],loadingCrew=[]
const tiers=[null,sprites]
const animationSheets=new Map()
const emptyFrame=document.createElement('canvas')
let relaySprites,loadingRelay
function refreshIcons(match){
 for(const canvas of document.querySelectorAll('canvas[data-machine]')){
  const i=+canvas.dataset.machine,n=+canvas.dataset.machineLevel
  if(!match(i,n))continue
  const g=canvas.getContext('2d')
  g.clearRect(0,0,canvas.width,canvas.height)
  machineIcon(g,i,n)
 }
 if(s?.overview&&!document.hidden)drawPreview($('labPreview'),s)
}
const machineSprite=machineArt(level=>refreshIcons((i,n)=>column(i)>=0&&n===level))
function machineIcon(g,i,n){
 const c=g.canvas
 c.dataset.machine=i
 c.dataset.machineLevel=tier(n)
 g.drawImage(i===ARTIFACT?art(n)[0]:machineFrame(i,n,0,false),0,0,c.width,c.height)
}
const activity=modules.map(()=>0),rejectedUntil=modules.map(()=>0)
function machineFrame(i,n,t,working){
 if(column(i)>=0)return machineSprite(i,n,t,working)

 const relay=i===RELAY
 const file=relay?'relay-clear':tier(n)===1?'atlas':'tier'+tier(n)
 const index=relay?tier(n)-1:modules[i][4]
 if(relay&&!relaySprites){
  loadingRelay??=sheet('relay-clear',5,2).then(frames=>{
   relaySprites=frames
   refreshIcons(job=>job===RELAY)
  }).catch(error=>{console.error(error);setTimeout(()=>{loadingRelay=null},5000)})
  return emptyFrame
 }
 const base=(relay?relaySprites:art(n))[index]
 if(!t)return base
 const key=file+(working?'-working':'-idle')
 if(!animationSheets.has(key)){
  animationSheets.set(key,null)
  sheet(key,relay?5:3,relay?2:3,!relay).then(frames=>animationSheets.set(key,frames)).catch(error=>{
   console.error(error)
   setTimeout(()=>animationSheets.delete(key),5000)
  })
 }
 const variant=animationSheets.get(key)?.[index]
 if(!variant)return base
 const phase=t+i*367
 if(working)return phase%610<315?base:variant
 if(phase%2600<2280)return variant
 if(!variant.blink){
  const blink=document.createElement('canvas')
  blink.width=variant.width
  blink.height=variant.height
  const g=blink.getContext('2d')
  g.drawImage(variant,0,0)
  g.globalCompositeOperation='source-atop'
  g.drawImage(base,38,base.height-70,116,40,38,variant.height-70,116,40)
  variant.blink=blink
 }
 return variant.blink
}
const tier=n=>Math.min(n||1,10)
function art(n){
 const i=tier(n)
 if(!tiers[i]){
  tiers[i]=sprites
  sheet('tier'+i,3,3,true).then(frames=>{
   tiers[i]=frames
   refreshIcons((job,n)=>column(job)<0&&job!==RELAY&&n===i)
  }).catch(error=>{console.error(error);setTimeout(()=>{tiers[i]=null},5000)})
 }
 return tiers[i]
}
const assistant=guide(key,clerk,poses,(text,topic)=>{
 if(!record(text,{topic}))journal.notice(tr('noSave'))
},sound.clerk)
const backdrop=document.createElement('canvas')
backdrop.width=1200;backdrop.height=800
const background=backdrop.getContext('2d')
background.drawImage(floor,0,0,1200,800)
background.fillStyle='#04142d52';background.fillRect(55,98,1090,626)
let indicators=[],badgeScale=1,scene=backdrop,sx=1,sy=1
new ResizeObserver(([{contentRect:{width,height}}])=>{
 if(!width||!height)return
 const size=roomSize(width,height)
 const unit=width/size.w
 badgeScale=Math.max(1,Math.min(1.65,680/(1200*unit)))
 room.parentElement.style.setProperty('--unit',unit+'px')
 room.parentElement.style.setProperty('--bottom-gear',height>=500&&!matchMedia('(orientation:portrait)').matches?'-62':'72')
 if(room.width!==size.w||room.height!==size.h){
  room.width=size.w;room.height=size.h
  sx=size.sx;sy=size.sy
  scene=roomBackground(backdrop,size.w,size.h)
 }
 if(s&&focus>=0)popup()
}).observe(room)
function anchor(x,y){
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(1/sx,1/sy)
 ctx.translate(-x,-y)
}
function drawCooldown(i,x,y,scale){
 const timer=tapCooldown(s.model,i)
 if(!timer)return
 const denied=performance.now()<rejectedUntil[i]
 const width=Math.round(56*scale),height=Math.round(9*scale)
 const left=Math.round(x-width/2),top=Math.round(y+16*scale)
 ctx.fillStyle='#050c17'
 ctx.fillRect(left,top,width,height)
 ctx.fillStyle=denied?'#ff5941':'#415263'
 ctx.fillRect(left+1,top+1,width-2,height-2)
 ctx.fillStyle=denied?'#ffb29a':'#ffcd58'
 ctx.fillRect(left+1,top+1,Math.ceil((width-2)*timer.left/timer.total),height-2)
}
function drawLevel(n,x,y,warningSide=0,station,ai=0){
 anchor(x,y)
 const scale=badgeScale
 if(station!==undefined){
  const plate=indicators[station]
  if(station!==ARTIFACT)drawCooldown(station,x,y,scale)
  if(station===ARTIFACT){
   const h=Math.round(22*Math.min(1.25,scale))
   const width=plate.width/3
   ctx.drawImage(plate,Math.round(x-width/2),Math.round(y+15*scale+2),width,h)
  }else if(ai){
   const chip=aiChip(ai),width=chip.width/3
   x-=(width+3)*scale/2
   ctx.drawImage(chip,Math.round(x+(badge(n).width/6+3)*scale),Math.round(y-15*scale),width*scale,30*scale)
  }else{
   const side=Math.round(20*scale)
   ctx.drawImage(plate,Math.round(x+badge(n).width*scale/6-10*scale),Math.round(y-side/2),side,side)
   x-=13*scale
  }
 }
 const img=badge(n),w=img.width/3
 x=Math.round(x-w/2);y=Math.round(y-15)
 x-=Math.round(w*(scale-1)/2);y-=Math.round(15*(scale-1))
 ctx.drawImage(img,x,y,w*scale,30*scale)
 if(warningSide){
  ctx.save()
  ctx.translate(Math.round(x+(warningSide<0?-15:w+15)*scale),Math.round(y+15*scale))
  ctx.scale(scale,scale)
  ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#08121c';ctx.fillStyle='#ffc34d'
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(12,10);ctx.lineTo(-12,10);ctx.closePath()
  ctx.stroke();ctx.fill()
  ctx.fillStyle='#151826';ctx.fillRect(-2,-5,4,8);ctx.fillRect(-2,5,4,3)
  ctx.restore()
 }
 ctx.restore()
}
// Head center and hat size in hundredths of a crew frame, indexed by sprite.
const headFits=[
 [54,20,66],[55,20,65],[54,24,54],[54,20,70],
 [53,21,62],[53,23,57],[54,24,55],[55,21,62]
]
// The brim sits higher inside the helmet and crown frames than in the caps.
const brimOffsets=[0,1,0,4,4,4,5,4,5]
const helmetFit7=[
 [1,-26,-.07],[1,-26,-.07],[1,-26,-.07],[1,-26,-.07],
 [1,-26,-.07],[2,-25,-.16],[2,-25,-.16],[1,-26,-.07],
 [7,-26,-.07],[7,-26,-.07],[7,-26,-.07],[7,-26,-.07]
]
function drawHat(g,id,frame,index,x,y,size){
 const [cx,cy,width]=headFits[id]
 const held=frame>=8
 const unit=size/100
 // Keep the bun visible and the visor above the glasses as the head turns.
 if(id===7&&index>=3&&index<=5){
  const [dx,dy,angle]=helmetFit7[frame]
  g.save()
  g.translate(x+dx*unit,y+dy*unit)
  g.rotate(angle)
  g.drawImage(hats[index],-33*unit,-33*unit,66*unit,66*unit)
  g.restore()
  return
 }
 // The ear guards track the hairline and clear the goggles during a stride.
 if((id===5||id===1)&&index>=3&&index<=5){
  const shift=id===1?(held?5:0):held?6:frame<4?3:0
  const span=(id===1?69:66)*unit
  g.save()
  g.translate(x+shift*unit,y-(id===1?24:22)*unit)
  g.rotate(id===1?-.14:-.23)
  g.drawImage(hats[index],-span/2,-span/2,span,span)
  g.restore()
  return
 }
 const left=cx+(held?3:0)-50-width/2
 const top=cy+brimOffsets[index]-(held?1:0)-50-width/2
 g.drawImage(hats[index],x+unit*left,y+unit*top,unit*width,unit*width)
}
function person(g,w,frame,x,y,size){
 const id=w.sprite
 if(!workers[id]){
  loadingCrew[id]??=sheet('crew'+id,4,3).then(frames=>workers[id]=frames).catch(error=>{
   console.error(error)
   setTimeout(()=>{loadingCrew[id]=null},5000)
  })
  // The floor and cursor repaint continuously. A portrait is drawn just once.
  if(g!==ctx&&g!==hand)loadingCrew[id].then(frames=>{
   if(frames)person(g,w,frame,x,y,size)
  })
  return
 }
 g.drawImage(workers[id][frame],x-size/2,y-size/2,size,size)
 if(w.level>1)drawHat(g,id,frame,tier(w.level)-2,x,y,size)
}
// Keep one stable reference for the map, statistics and room controls.
let waitingForResume=document.hidden
let transport,bootTimer,stopped=false,localMode=false
const engine={
 postMessage(data){transport?.postMessage(data)},
 terminate(){stopped=true;clearTimeout(bootTimer);transport?.terminate()}
}
function startEngine(save){
 const initialize=port=>{
  transport=port
  waitingForResume=false
  port.onmessage=event=>{
   if(stopped||port!==transport)return
   if(!s){
    clearTimeout(bootTimer)
    window.shiftStartup?.('first response',{type:event.data.event?.type,localMode})
   }
   engine.onmessage(event)
  }
  window.shiftStartup?.('request shift',{localMode,hasSave:!!save,hidden:document.hidden})
  port.postMessage({type:'init',save,hidden:document.hidden})
 }
 async function fallback(reason){
  if(stopped||s||localMode)return
  localMode=true
  clearTimeout(bootTimer)
  transport?.terminate()
  transport=null
  window.shiftStartup?.('worker fallback',String(reason))
  console.warn('Starting local simulation',reason)
  show(tr('loadingLocal'))
  try{
   const {attachSimulation}=await import('./worker.js?v=29')
   if(stopped)return
   const {port1,port2}=new MessageChannel()
   const detach=attachSimulation(port2)
   port1.terminate=()=>{detach();port1.close();port2.close()}
   bootTimer=setTimeout(()=>startupError(new Error(tr('shiftTimeout'))),6000)
   initialize(port1)
  }catch(error){startupError(error)}
 }
 try{
  const worker=new Worker('src/worker.js?v=29',{type:'module'})
  worker.onerror=e=>{if(!s)fallback(e.message||'Worker failed to load')}
  bootTimer=setTimeout(()=>fallback('Worker startup timeout'),4500)
  initialize(worker)
 }catch(error){fallback(error)}
}
const facilityView=facility(engine,drawPreview,levelPlate)
function drawPreview(canvas,state){
 const g=canvas.getContext('2d')
 g.drawImage(backdrop,0,0,1200,900)
 const cube=art(state.artifactLevel)
 g.drawImage(cube[1],465,340,270,270)
 g.drawImage(cube[0],485,272,230,230)
 modules.forEach(([, ,x,y,index],i)=>{
  const n=state.levels[i]
  if(!n)return
  const frame=machineFrame(i,n,0,false)
  const h=176*frame.height/frame.width
  g.drawImage(frame,x-88,y*1.08+88-h,176,h)
 })
}
function portrait(w){
 const c=document.createElement('canvas')
 c.width=c.height=64
 person(c.getContext('2d'),w,4,32,34,60)
 return c
}
const dashboard=statistics(engine,{
 name,story,overtimeTip,plate:levelPlate,
 explain,stationInfo,
 actions(up,train,i,n){
  const title=tr(i===ARTIFACT?'artifact':modules[i][0])
  const b=stationUpgrade(up,i)
  const plan=trainingPlan(s,i)
  const group=upgradeButton(train,title,n-1,plan.cost,()=>send('trainAll',i),true)
  group.classList.add('mint')
  group.dataset.count=plan.count
  if(!s.crew.some(w=>w.job===i&&!w.held))group.dataset.vacant=''
  group.dataset.team=i
  group.disabled=!plan.count||s.money<plan.cost
  group.setAttribute('aria-label',title+' · '+tr('trainAll',{n,sum:money(plan.cost)}))
  return [b,group]
 },
 icon(i,n){
  const c=document.createElement('canvas')
  c.width=c.height=80
  machineIcon(c.getContext('2d'),i,n)
  return c
 },
 portrait
})
const send=(type,i,id)=>{
 if(type==='hit')play('tap')
 engine.postMessage({type,i,id})
}
const sellEnergy=()=>send('sell')
const headerSell=$('sellEnergy')
headerSell.onclick=sellEnergy
headerSell.setAttribute('aria-label',tr('sell',{sum:''}).trim())
let save,forecast,pendingSave=false,lastSave=-Infinity
function persist(){
 if(!pendingSave)return true
 try{
  localStorage.setItem(key,JSON.stringify(s))
  pendingSave=false
  lastSave=performance.now()
  return true
 }catch{return false}
}
window.addEventListener('pagehide',persist)
try{
 save=JSON.parse(localStorage.getItem(key))
 window.shiftStartup?.('save checked',{found:!!save,overview:!!save?.overview})
}catch{window.shiftStartup?.('save read failed')}
engine.onmessage=({data})=>{
 if(data.performance){dashboard.render(data.performance,s,m);return}
 if(data.balance){
  Object.assign(s,data.roomSave,data.balance)
  if(data.revenue)overflow(data.revenue)
  pendingSave=true
  if(document.hidden||waitingForResume){persist();return}
  if(performance.now()-lastSave>=2000&&!persist())journal.notice(tr('noSave'))
  facilityView.report(data.summary)
  updateResources(data.summary)
  if(dashboard.dialog.open)refresh()
  return
 }
 const {event:{type,i,id},result}=data
 const trained=type==='upgrade'&&result&&data.event.train
  ?data.state.crew.filter(w=>w.job===i&&s.crew.some(old=>old.id===w.id&&old.level<w.level)).length:0
 const previous=stage(s||data.state)
 const hadFan=s?.model.fan,wasHot=s?.model.hot
 const wasFull=s&&s.energy>=m.max
 const earned=data.cues.revenue||0
 if(earned)overflow(earned)
 s=data.state;m=data.m
 if(data.payday&&!journal.payday(data.payday))journal.notice(tr('noSave'))
 pendingSave=true
 if(document.hidden||type==='checkpoint'||waitingForResume&&type!=='resume'){
  persist()
  return
 }
 if(type==='resume'){
  waitingForResume=false
  $('handover').disabled=false
  for(const [id] of runs)if(!s.crew.some(w=>w.id===id&&(w.running||w.exiting)))runs.delete(id)
  boxes=obstacles(s.levels)
  indicators=[]
 }
 syncChoice()
 if(type==='init'||type==='resume'){
  window.shiftStartup?.('running')
  frames.start()
 }
 if(['init','resume','upgrade','view','handover'].includes(type)){
  $('statistics').hidden=!s.overview&&(s.artifactLevel??1)<5
  dashboard.setOverview(!!s.overview)
 }
 if(type==='upgrade'||type==='trainAll'||type==='resume')dashboard.request()
 if(type==='init'||type==='resume'||type==='view'||type==='handover')updateView()
 if(data.summary)facilityView.report(data.summary)
 if(s.overview&&type==='auto'){
  updateResources(data.summary)
  window.shiftStartup?.('tick')
  if(performance.now()-lastSave>=2000)persist()
  return
 }
 if(result&&['hire','buy','train','trainAll','upgrade'].includes(type))loot.purchase(performance.now()-lootDelay)
 if(!indicators.length||['lift','assign','upgrade','return','walk','exit','buy'].includes(type)){
  indicators=controls.map((_,index)=>sockets(staffing(s,index)))
 }
 if(!boxes||type==='buy')boxes=obstacles(s.levels)
 if(!s.overview)sound.update(data.cues,m,s.crew.some(w=>workingAt(w,ARTIFACT)),s.energy>=m.max)
 const current=stage(s)
 if(!s.overview)assistant.update(s,m,data.event,result)
 modules.forEach(([name],i)=>{if(data.cues[name])activity[i]=performance.now()+850})
 if(current==='hire'||current==='place')activeTab='staff'
 if(previous==='place'&&current==='active')activeTab='actions'
 const saved=(type==='auto'||type==='settle')&&performance.now()-lastSave<2000||persist()
 if(type==='settle')return
 if(type==='reserve'&&result){
  expanded.roster=true
  selected=-1
  if(activeTab==='staff')list.scrollTop=0
  show(tr('idle'))
 }
 let entry
 if(type==='exit'&&data.event.viaDoor){
  if(result)entry=logLine('logReserve',{name:name(s.crew.find(w=>w.id===id))})
  else{
   runs.delete(id)
   send('return',undefined,id)
   show(tr('reserveFull'))
  }
 }
 if(type==='handover'){
  $('handover').disabled=false
  if(result){
   show(entry=logLine('handedOver'))
   assistant.handover($('sitePlan'))
  }
  else renderReport()
 }
 if(type==='init'){
  const greeting=logLine(save?'resume':'welcome')
  show(greeting)
  if(save)entry=greeting
 }
 if(type==='claimPass'){
  if(result){
   play('device')
   collectIcon(pass)
  }
 }else if(type==='skipPass'&&result){
  play('sell')
  show(entry=logLine('passSkipped',{sum:money(result)}))
 }else if(type==='overtime'){
  if(result){
   show(entry=logLine('overtimeLog',{name:name(s.crew.find(w=>w.id===id)),effect:shiftDescription(overtimeInfo(s,id),true)}))
  }else show(tr('passExpired'))
 }else if(type==='coin'||type==='bolt'){
  if(result){
   play(type==='coin'?'sell':'device')
   const coin=type==='coin'
   show(entry=tr(type+'Found',{sum:money(result),n:result,note:pickupNote(type)}))
   particles.push({x:data.event.x,y:data.event.y+42,t:performance.now(),label:'+'+compact(result),color:coin?'#ffdb68':'#8df5ff'})
  }else show(tr('full'))
 }else if(type==='tapMachine'){
  if(result){
   const [, ,x,y]=modules[i],t=performance.now()
   if(result.ok){activity[i]=t+650;play('device')}
   else{
    play('denied')
    rejectedUntil[i]=t+180
   }
   particles=particles.filter(p=>p.machine!==i)
   if(result.key!=='tapWait')particles.push({machine:i,x,y:y-34,t,label:tr(result.key,{n:result.n}),color:result.ok?'#94ffcf':'#ffce85'})
  }
 }else if(type==='hit'||type==='auto'){
  if(result){
   flash=performance.now()
   particles.push({t:flash,x:560+Math.random()*80,label:type==='hit'?'+'+result:'⚡'})
  }
  if(earned>0){
   const recent=particles.find(p=>p.cash&&performance.now()-p.t<370)
   if(recent){
    recent.cash+=earned
    recent.label='+🪙'+compact(recent.cash)
   }else particles.push({t:performance.now(),x:600,y:s.crew.some(w=>w.job===ARTIFACT&&w.slot>=6&&w.slot<8)?350:294,cash:earned,label:'+🪙'+compact(earned)})
  }else if(s.energy>=m.max&&!wasFull)show(entry=logLine(!s.started?'firstSale':m.auto?'overflowReady':'full'))
 }else if(!['init','resume','handover','view','lift','walk','return','arrive','exit','reserve'].includes(type)){
  if(result){
   play(type==='sell'?'sell':'device')
   if(type==='sell'||type==='split'){
    const firstTraining=s.crew.length===1&&s.crew[0].job===ARTIFACT&&s.crew[0].level===1&&s.money>=tuition(1,s,s.crew[0])
    entry=logLine('sold',{sum:money(result)})
    show(firstTraining?tr('trainingChoice',{sum:money(tuition(1,s,s.crew[0])),rate:trainingEffect.cube}):entry)
   }
   if(type==='buy'){entry=logLine('logBuy',{module:tr(modules[i][0])});show(tr('need'));focus=-1}
   if(type==='hire'){expanded.roster=true;entry=logLine('logHire',{name:name(s.crew[0])});selected=-1;list.scrollTop=0;show(tr('hired'))}
   if(type==='assign'){
    if(i===ARTIFACT)landings.set(id,performance.now())
    else landings.delete(id)
    runs.delete(id)
    if(i===-1)expanded.roster=true
    const worker=name(s.crew.find(w=>w.id===id))
    entry=i===-1?logLine('logReserve',{name:worker}):logLine('logAssign',{name:worker,module:tr(i===ARTIFACT?'artifact':modules[i][0])})
    selected=-1;focus=-1;list.scrollTop=0;show(i===-1?tr('idle'):tr('assigned'))
   }
   if(type==='trainAll')show(entry=logLine(i===null?'trainedRoom':'trainedTeam',{...result,sum:money(result.cost)}))
   if(type==='pause')show(entry=logLine(s.paused[i]?'pauseLog':'resumeLog',{module:tr(modules[i][0])}))
   if(type==='train'){
    const w=s.crew.find(w=>w.id===id)
    show(entry=logLine('logTraining',{name:name(w),n:w.level}))
   }else if(type==='upgrade'){
    const artifact=i===ARTIFACT
    const title=tr(artifact?'artifact':modules[i][0])
    entry=logLine(trained?'trainedUpgrade':'logLevel',{name:title,n:artifact?s.artifactLevel:s.levels[i],count:trained})
    show(artifact||trained?entry:tr('upgraded'))
   }
  }else if(type!=='ability')show(entry=logLine('denied'))
 }
 if(!s.started)show(tr({fill:'welcome',sell:'firstSale',hire:'firstHire',place:'firstPlace'}[current]))
 if(previous==='place'&&s.started)show(tr('firstDone'))
 const output=updateResources(data.summary)
 const facilitySaved=!s.handedOver||journal.updateFacility(output>0,type==='handover'&&result)
 if(entry&&!record(entry,type==='init'?{resume:true}:undefined)||!saved||!facilitySaved)journal.notice(tr('noSave'))
 if(s.overview){
  if(dashboard.dialog.open)refresh()
  return
 }
 if(!s.handedOver&&s.started&&assistant.loadUnlocked&&(!forecast||forecast.output!==output)){
  forecast={output}
  updateGoal()
 }
 if(wasHot!==s.model.hot||hadFan!==s.model.fan||previous!==current||!['hit','auto','lift'].includes(type))panel()
 refresh()
 if(type==='auto')window.shiftStartup?.('tick')
}
function updateBattery(){
 const charge=compact(s.energy)+' / '+compact(m.max)
 if($('energy').textContent!==charge)$('energy').textContent=charge
 const count=Math.min(segments.length,Math.floor(s.energy*segments.length/m.max))
 if(lit!==count){
  segments.forEach((cell,i)=>cell.classList.toggle('lit',i<count))
  lit=count
 }
}
let displayedOutput=0
function updateResources(summary){
 dashboard.updatePay(s)
 const output=s.overview?summary.output:production(m)
 displayedOutput=output
 if(s.overview){
  facilityView.update(s,output)
  dashboard.facilityRates(summary)
 }
 else updateBattery()
 const rateLabel=tr('energyRate',{n:output<1000?number(Math.floor(output*100)/100):compact(output)})
 if($('rate').textContent!==rateLabel)$('rate').textContent=rateLabel
 coins($('cash'),money(s.money),true)
 return output
}
startEngine(save)
function button(parent,text,fn,cls='',cost=0){
 const el=document.createElement('button')
 el.className=cls;el.innerHTML=coinHTML(text);el.onclick=fn;el.dataset.cost=cost
 parent.append(el)
 return el
}
function refresh(){
 refreshStation(s,focus)
 if(focus===6&&activePage===1){
  const detail=pop.querySelector('.breakdown small')
  if(detail)renderTip(detail,[...describe(6),tr('capacitorDetails'),inventionStory(6)])
 }
 for(const b of document.querySelectorAll('[data-cost]')){
  const disabled=+b.dataset.cost>s.money||b.dataset.count==='0'
  if(b.disabled!==disabled)b.disabled=disabled
 }
 const saleDisabled=!canSell(s)
 if(headerSell.disabled!==saleDisabled)headerSell.disabled=saleDisabled
 const sell=$('sell')
 if(sell){
  coins(sell,tr('sell',{sum:money(quote(s))}),true)
  sell.disabled=saleDisabled
 }
}
function loadSummary(test){
 return tr('loadGoal',{out:number(test.output),target:number(supplyTarget)})
}
function goalRow(label,current,target){
 const status=current>=target?'load-met':'load-needed'
 return '<span>'+tr(label)+'</span><strong class="'+status+'">'+compact(current)+'</strong><b>'+compact(target)+'</b>'
}
function updateGoal(){
 $('loadControl').hidden=false
 $('supply').innerHTML=tr('runLoad')+'<span class="loadNumbers"><span></span><span>'+tr('loadCurrent')+'</span><span>'+tr('loadTarget')+'</span>'+goalRow('powerUnit',forecast.output,supplyTarget)+'</span>'
}
$('loadTitle').textContent=tr('loadReport')
$('handover').textContent=tr('handover')
$('facilityMap').onclick=()=>engine.postMessage({type:'view',overview:!s.overview})
const labDoor=$('labDoor')
labDoor.setAttribute('aria-label',tr('mapButton'))
labDoor.onclick=()=>engine.postMessage({type:'view',overview:true})
$('handover').onclick=()=>{
 $('handover').disabled=true
 send('handover')
}
function updateView(){
 if(!s.overview)assistant.enterRoom()
 sound.setRoom(s.overview?'map':'artifact')
 headerSell.hidden=!!s.overview
 if(!s.handedOver)return
 report.close()
 focus=-1
 room.parentElement.parentElement.classList.toggle('overview',!!s.overview)
 room.tabIndex=s.overview?-1:0
 labDoor.hidden=!!s.overview
 facilityView.open(!!s.overview)
 $('powerBlock').classList.toggle('facilityPower',!!s.overview)
 if(s.overview){
  pass.hidden=true
  particles=[]
  pickup.hidden=true
 }
 journal.view(!!s.overview)
 $('loadControl').hidden=true
 $('facilityMap').hidden=false
}
$('closeReport').setAttribute('aria-label',tr('closeReport'))
$('closeReport').onclick=()=>report.close()
report.onclick=e=>{if(e.target===report)report.close()}
$('supply').onclick=()=>{
 renderReport()
 report.showModal()
}
function renderReport(){
 loadReport(s,supplyTarget,renderReport)
}
const expanded={roster:true,duty:false,machines:true,training:true}
function category(id,title){
 const group=document.createElement('details')
 group.open=expanded[id]
 group.className='category'
 const heading=document.createElement('summary')
 heading.textContent=title
 group.append(heading)
 group.ontoggle=()=>{if(group.isConnected)expanded[id]=group.open}
 const grid=document.createElement('div')
 grid.id=id
 group.append(grid)
 list.append(group)
 return grid
}
// Measure the rendered price and level together, including the two icons.
function fitDigits(b){
 if(document.hidden)return
 const {firstElementChild:level,lastElementChild:cost}=b
 const style=getComputedStyle(b)
 const space=b.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-parseFloat(style.columnGap)
 if(space<=0)return
 b.style.removeProperty('--digits')
 const width=()=>level.getBoundingClientRect().width+cost.getBoundingClientRect().width
 if(width()<=space)return
 let size=Math.min(16,Math.ceil(17*space/width()))
 do{b.style.setProperty('--digits',size+'px')}while(--size>=8&&width()>space)
}
const digitObserver=new ResizeObserver(entries=>{
 for(const entry of entries)if(entry.contentRect.width)fitDigits(entry.target)
})
document.fonts.addEventListener('loadingdone',()=>document.querySelectorAll('button.raise').forEach(fitDigits))
function upgradeButton(parent,title,n,cost,action,worker=false){
 const caption=tr(worker?'quickTrain':'quickUpgrade',{next:n+1})
 const icon='<span class="nextLevel"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0 16 8H11V16H5V8H0Z"/></svg>'+number(n+1)+'</span>'
 const b=button(parent,icon+money(cost),action,worker?'raise':'raise gold',cost)
 digitObserver.observe(b)
 b.setAttribute('aria-label',title+' · '+caption+' · '+money(cost))
 return b
}
let upgradeWithStaff=false
function priceStationButton(b){
 const i=Number(b.dataset.upgrade)
 const {target,cost,training}=upgradePlan(s,i,upgradeWithStaff)
 const title=tr(i===ARTIFACT?'artifact':modules[i][0])
 b.dataset.cost=cost
 b.dataset.target=target
 b.classList.toggle('withStaff',upgradeWithStaff)
 b.disabled=!Number.isFinite(cost)||s.money<cost
 b.querySelector('.nextLevel').lastChild.textContent=number(target)
 b.querySelector('.coinAmount').lastChild.textContent=compact(cost)
 b.setAttribute('aria-label',title+' · '+tr(training?'upgradeTeam':'quickUpgrade',{next:target})+' · '+money(cost))
}
function stationUpgrade(parent,i){
 const b=upgradeButton(parent,'',0,0,()=>{
  engine.postMessage({type:'upgrade',i,train:upgradeWithStaff,target:+b.dataset.target,quote:+b.dataset.cost})
 })
 b.dataset.upgrade=i
 priceStationButton(b)
 return b
}
function setUpgradeMode(on){
 if(upgradeWithStaff===on)return
 upgradeWithStaff=on
 const buttons=document.querySelectorAll('button[data-upgrade]')
 buttons.forEach(priceStationButton)
 buttons.forEach(fitDigits)
 dashboard.refreshUpgradeTip()
}
window.addEventListener('keydown',e=>{if(e.key==='Shift')setUpgradeMode(true)})
window.addEventListener('keyup',e=>{if(e.key==='Shift')setUpgradeMode(e.shiftKey)})
window.addEventListener('blur',()=>setUpgradeMode(false))
document.addEventListener('visibilitychange',()=>{if(document.hidden)setUpgradeMode(false)})
function levelPlate(n){
 const plate=document.createElement('canvas'),img=badge(n)
 plate.width=img.width;plate.height=img.height
 plate.style.width=img.width/3+'px'
 plate.setAttribute('role','img')
 plate.setAttribute('aria-label',tr('lv',{n}))
 plate.getContext('2d').drawImage(img,0,0)
 return plate
}
function upgradeRow(parent,title,n){
 const row=document.createElement('div')
 row.className='upgradeRow'
 const icon=document.createElement('canvas'),label=document.createElement('span')
 icon.width=icon.height=72
 label.textContent=title
 row.append(levelPlate(n),icon,label)
 parent.append(row)
 return [icon.getContext('2d'),row]
}
function trainingButton(parent,i){
 const {cost,count,plans}=trainingPlan(s,i)
 const caption=tr(i===null?'trainRoom':'trainAll',{n:plans[0].target,sum:money(cost)})
 const b=button(parent,caption,()=>send('trainAll',i),'mint',cost)
 b.id=i===null?'trainRoom':'trainAll'
 b.dataset.count=count
}
let courses=true
function upgrades(){
 const machines=category('machines',tr('equipment'))
 for(const i of [ARTIFACT,...modules.keys()]){
  const artifact=i===ARTIFACT,n=artifact?s.artifactLevel??1:s.levels[i]
  if(!n)continue
  const [g,row]=upgradeRow(machines,tr(artifact?'artifact':modules[i][0]),n)
  stationUpgrade(row,i)
  machineIcon(g,i,n)
 }
 const crew=category('training',tr('staff'))
 const tools=document.createElement('div')
 tools.className='trainingTools'
 crew.append(tools)
 trainingButton(tools,null)
 const icon=courses
  ?'<path d="M2 5Q7 3 12 6Q17 3 22 5V19Q17 17 12 20Q7 17 2 19ZM12 6V20"/>'
  :'<path d="M3 12H13M8 7V17M16 9L19 6V18M16 18H22"/>'
 const mode=button(tools,'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">'+icon+'</svg>',()=>{
  courses=!courses
  panel()
  $('courseMode').focus({preventScroll:true})
 })
 mode.id='courseMode'
 mode.setAttribute('aria-label',tr(courses?'courseMode':'singleMode'))
 mode.setAttribute('aria-pressed',String(courses))
 for(const w of s.crew){
  if(w.exiting)continue
  const plan=courses&&courseQuote(s,w)
  const [g,row]=upgradeRow(crew,name(w),rank(w))
  const b=upgradeButton(row,name(w),rank(w),plan?plan.cost:tuition(w.level,s,w),()=>{
   if(plan)engine.postMessage({type:'train',i:'course',id:w.id,target:plan.target,quote:plan.cost})
   else send('train',null,w.id)
  },true)
  if(plan){
   const next=rank(w)+plan.target-w.level
   b.dataset.course=plan.target
   b.querySelector('.nextLevel').lastChild.textContent=number(next)
   b.setAttribute('aria-label',name(w)+' · '+tr('courseTarget',{n:plan.target})+' · '+money(plan.cost))
  }
  b.dataset.train=w.id
  person(g,w,4,36,39,69)
 }
}
function panel(){
 if(!s)return
 const scroll=list.scrollTop
 const expandedPreview=$('clearance')?.open?Number($('clearance').dataset.next):null
 $('staff').disabled=!s.started&&s.money===0&&!s.crew.length
 $('actions').disabled=!s.started&&activeTab==='staff'
 $('upgrades').disabled=!s.started
 for(const id of tabs){
  const active=id===activeTab
  $(id).setAttribute('aria-selected',String(active))
  $(id).tabIndex=active?0:-1
  $(id).classList.toggle('active',active)
 }
 list.setAttribute('aria-labelledby',activeTab)
 list.replaceChildren();bottom.replaceChildren()
 if(activeTab==='upgrades')upgrades()
 else if(activeTab==='actions'){
  button(list,'',sellEnergy,'mint').id='sell'
  if(!s.started){
   list.insertAdjacentHTML('beforeend','<h4>'+tr('firstTask')+'</h4><p>'+tr('goal')+'</p>')
   bottom.innerHTML='<small>'+tr('intro')+'</small>'
   popup();refresh();return
  }
  const available=modules.map((_,i)=>i).filter(i=>!s.levels[i]&&unlocked(s,i))
  if(available.length)list.insertAdjacentHTML('beforeend','<h4>'+tr('buy')+'</h4>')
  available.sort((a,b)=>price(a,0)-price(b,0)).forEach(i=>{
   const [title,cost]=modules[i]
   const b=button(list,'<canvas width="46" height="46"></canvas><span>'+tr(title)+'<small>'+effect(i,1,s.artifactLevel)+'</small></span><b>'+money(cost)+'</b>',()=>send('buy',i),'row',cost)
   b.dataset.buy=i
   machineIcon(b.firstChild.getContext('2d'),i,1)
  })
  const next=clearance(s)
  if(next!==undefined)list.append(clearanceCard(s,next,machineIcon,next===expandedPreview))
 }else{
  const full=reserveFull(s)
  if(!s.started)expanded.roster=true
  const roster=category('roster',tr('reserve',{n:reserveCount(s),max:reserveLimit}))
  reserveLounge(roster,s.crew.filter(w=>w.job<0&&!w.exiting))
  const assigned=s.crew.filter(w=>w.job>=0)
  if(s.started)category('duty',tr('onDuty')+' · '+assigned.length)
  for(const w of assigned)if(!w.exiting)workerCard($('duty'),w)
  list.insertAdjacentHTML('beforeend','<small>'+tr(full?'reserveFull':s.started?'hint':s.crew.length?'firstPlace':'firstHire')+'</small>')
  if(s.started||!s.crew.length){
   const recruit=button(list,full?tr('reserveFullLabel'):tr('hire',{sum:money(hire(s))}),()=>send('hire'),'gold',hire(s))
   if(full)recruit.dataset.count='0'
   recruit.id='hire'
   $('roster').before(recruit)
  }
 }
 list.scrollTop=scroll
 popup();refresh()
}
function reserveLounge(parent,people){
 for(let start=0;start<Math.max(1,people.length);start+=3){
  const bench=document.createElement('div')
  bench.className='bench'
  parent.append(bench)
  for(const w of people.slice(start,start+3)){
   const seat=button(bench,'',()=>{
    selected=selected===w.id?-1:w.id
    panel()
   })
   seat.dataset.worker=w.id
   seat.setAttribute('aria-label',tr('workerHeading',{name:name(w),n:w.level}))
   seat.setAttribute('aria-pressed',String(selected===w.id))
   const figure=document.createElement('canvas')
   figure.width=figure.height=100
   const g=figure.getContext('2d')
   // Keep the original face and headgear. Bend the lower legs over the seat edge.
   const paint=()=>{
    const frame=workers[w.sprite][4]
    g.drawImage(frame,0,0,frame.width,frame.height*.76,0,4,100,76)
    g.drawImage(frame,0,frame.height*.75,frame.width,frame.height*.25,9,78,100,22)
    if(w.level>1)drawHat(g,w.sprite,4,tier(w.level)-2,50,54,100)
   }
   if(workers[w.sprite])paint()
   else{
    person(g,w,4,50,54,100)
    loadingCrew[w.sprite].then(frames=>{if(frames){g.clearRect(0,0,100,100);paint()}})
   }
   seat.append(levelPlate(w.level),figure)
  }
 }
 const trainee=people.find(w=>w.id===selected)
 if(s.started&&trainee){
  const row=document.createElement('div')
  row.className='benchTraining'
  row.textContent=name(trainee)
  training(row,trainee)
  parent.after(row)
 }
}
function returnViaDoor({id,job:i},handoff=false){
 const w=s.crew.find(person=>person.id===id)
 if(!w||!workingAt(w,i)||reserveFull(s))return
 const {x,y}=people.find(p=>p.id===id)??workplace(i,w.slot)
 const time=performance.now()
 runs.set(id,{x,y,time,landed:time,exit:true,viaDoor:true})
 engine.postMessage({type:'exit',id,i,viaDoor:true,release:true,handoff})
 focus=-1
 panel()
}
function workerCard(parent,w,local=false){
 const card=document.createElement('div')
 card.className='workerCard'
 parent.append(card)
 const b=button(card,'<canvas width="66" height="66"></canvas>',e=>{
  // Pointer activation is handled on release. Keep keyboard activation too.
  if(e.detail===0)openPersonnel(w.job,w.id)
 })
 const displayLevel=workerRank(w,m.aura,m.mentees)
 const rank=levelPlate(displayLevel)
 b.dataset.worker=w.id
 person(b.firstChild.getContext('2d'),w,4,33,36,60)
 const label=document.createElement('span')
 label.textContent=name(w)
 const parts=[]
 if(!local)parts.push(tr(w.job===ARTIFACT?'artifact':modules[w.job][0]))
 else{
  if(displayLevel>w.level)parts.push(tr('rankSplit',{base:w.level,aura:displayLevel-w.level}))
  if(w.job===ARTIFACT)parts.push(tr('rate',{n:m.speeds[w.id]??0}))
 }
 if(parts.length){
  const detail=document.createElement('small')
  detail.textContent=parts.join(' · ')
  label.append(detail)
 }
 b.prepend(rank)
 b.append(label)
 if(s.started)training(card,w)
 if(local){
  const back=button(card,'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M10 3 2 10l8 7v-5h5a4 4 0 0 1 4 4v4h3v-4a7 7 0 0 0-7-7h-5Z"/></svg>',()=>returnViaDoor(w))
  back.dataset.release=w.id
  if(reserveFull(s)||w.running||w.held)back.dataset.count='0'
  back.setAttribute('aria-label',tr('release')+' · '+name(w))
 }
}
function training(parent,w){
 const cost=tuition(w.level,s,w)
 upgradeButton(parent,name(w),rank(w),cost,()=>send('train',null,w.id),true).dataset.train=w.id
}
// Keep the tab strip anchored to the gear, regardless of the active page's height.
function positionPopup(gear,nav){
 const anchor=gear.getBoundingClientRect(),bounds=room.getBoundingClientRect()
 const mobile=getComputedStyle(pop).position==='fixed'
 const width=mobile?document.documentElement.clientWidth:bounds.width,height=mobile?document.documentElement.clientHeight:bounds.height
 const x=anchor.left+anchor.width/2-(mobile?0:bounds.left)
 const y=anchor.top+anchor.height/2-(mobile?0:bounds.top)
 const gap=6,offset=anchor.width/2+gap
 const panelWidth=pop.offsetWidth
 const right=x+offset,left=x-offset-panelWidth
 const head=nav.offsetTop+nav.offsetHeight/2
 const lower=!mobile&&gear.classList.contains('bottomGear')
 const openUp=lower&&height>=500
 const above=y-anchor.height/2-gap
 const below=y+anchor.height/2+gap
 const capacity=Math.min(460,height-8)
 const beside=!mobile&&(right+panelWidth<=width||left>=0)
 // Fit the rendered panel above the bottom-row gear when space permits.
 let start=(width-panelWidth)/2,preferred=below,limit=height-4
 if(openUp){
  start=x>width/2?x-panelWidth*.33:x-panelWidth*.67
  pop.style.maxHeight=Math.min(capacity,above-4)+'px'
  preferred=above-pop.offsetHeight
  limit=above
 }else if(beside){
  const fitsRight=right+panelWidth<=width
  const preferRight=lower?x>width/2:x<width/2
  start=left<0||(fitsRight&&preferRight)?right:left
  preferred=y-head
 }else if(!mobile){
  start=x-panelWidth/2
  if(above>height-below&&above>=300)limit=above
 }
 const top=openUp?preferred:Math.max(4,Math.min(preferred,limit-capacity))
 pop.style.left=Math.max(0,Math.min(start,width-panelWidth))+'px'
 pop.style.top=top+'px'
 if(!openUp)pop.style.maxHeight=Math.min(capacity,limit-top)+'px'
}
let tabStation=-1,activePage=0
function openPersonnel(job,id){
 focus=job
 popup(id)
}
function popup(operatorId){
 controls.forEach((b,i)=>{
  b.hidden=!s.started||(i!==ARTIFACT&&!s.levels[i])
  b.setAttribute('aria-expanded',String(focus===i))
 })
 pop.hidden=focus<0
 if(pop.hidden){tabStation=-1;pop.replaceChildren();return}
 const scroll=tabStation===focus?pop.querySelector('[role=tabpanel]:not([hidden])')?.scrollTop||0:0
 if(tabStation!==focus){activePage=0;tabStation=focus}
 if(operatorId!==undefined)activePage=2
 const i=focus,artifact=i===ARTIFACT
 const title=artifact?'artifact':modules[i][0]
 const n=artifact?s.artifactLevel??1:s.levels[i]
 const team=s.crew.filter(a=>a.job===i)
 pop.innerHTML='<div class="popupHead"><h4>'+tr(title)+' <span>· '+tr('lv',{n})+'</span></h4><button class="close">×</button></div>'
 const close=pop.querySelector('.close')
 close.setAttribute('aria-label',tr('closeTip'))
 close.onclick=()=>{focus=-1;popup()}
 const nav=document.createElement('nav')
 nav.role='tablist'
 nav.setAttribute('aria-label',tr(title))
 pop.append(slotPanel(staffing(s,i)),nav)
 const pages=['equipment','performance','staff'].map((key,j)=>{
  const tab=document.createElement('button'),page=document.createElement('div')
  tab.role='tab';tab.id='stationTab'+j
  tab.textContent=tr(key)
  tab.setAttribute('aria-controls','stationPage'+j)
  page.role='tabpanel';page.id='stationPage'+j
  page.setAttribute('aria-labelledby',tab.id)
  page.tabIndex=0
  nav.append(tab);pop.append(page)
  tab.onclick=()=>selectPage(j)
  tab.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   selectPage(e.key==='Home'?0:e.key==='End'?2:(j+(e.key==='ArrowRight'?1:2))%3)
   nav.children[activePage].focus()
  }
  return page
 })
 const [machine,breakdown,crew]=pages
 if(!artifact){
  const working=m.levels[i]
  const summary=document.createElement('small')
  machine.append(summary)
  stationNumbers(summary,tr('effective',{n:working,max:n})+' · '+(s.paused?.[i]?tr('paused'):team[0]?.running?tr('returning'):working&&i===2&&s.model.hot?tr('thermalOff'):working?effect(i,working,s.artifactLevel):tr('stopped')),i)
  if(i===RELAY){
   const next=nextRelay(working)
   machine.insertAdjacentHTML('beforeend','<small class="perk">'+tr('relayNext',{next,left:next-working})+'</small><progress max="'+next+'" value="'+working+'"></progress>')
  }
  const actions=document.createElement('div')
  actions.className='machineActions'
  machine.append(actions)
  const paused=s.paused?.[i]
  const icon=paused?'M6 3L20 12 6 21Z':'M5 4H10V20H5ZM14 4H19V20H14Z'
  const toggle=button(actions,'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="'+icon+'"/></svg>',()=>send('pause',i),paused?'mint':'')
  toggle.id='pause'
  toggle.setAttribute('aria-label',tr(paused?'unpause':'pause'))
  stationUpgrade(actions,i).id='upgrade'
  stationControls(machine,s,i,button,send)
 }else{
  const legend=document.createElement('small')
  machine.append(legend)
  stationNumbers(legend,tr('slotLegend'),i)
  if(n>=maxSlots){
   const perk=document.createElement('small')
   perk.className='perk'
   stationNumbers(perk,tr('slotMax',{bonus:m.artifactBonus}),i)
   machine.append(perk)
  }
  stationUpgrade(machine,i).id='slot'
 }
 breakdown.className='breakdown'
 const detail=document.createElement('small')
 renderTip(detail,[...describe(i),tr(i===6?'capacitorDetails':title+'Tip'),inventionStory(i)])
 breakdown.append(detail)
 crew.className='personActions'
 if(team.length)trainingButton(crew,i)
 if(artifact)team.sort((a,b)=>a.slot-b.slot)
 for(const w of team)workerCard(crew,w,true)
 if(hasVacancy(s,i)){
  const vacancy=document.createElement('div')
  vacancy.className='vacantPost'
  vacancy.textContent=tr('vacantPost')
  crew.append(vacancy)
 }
 if(!artifact&&machineAI(n)&&team.length&&!s.paused?.[i]){
  const ai=machineAI(n)
  const hint=document.createElement('small')
  const skill=s.model.q[station[i]]
  const comparison=tr('handoffInfo',{from:m.levels[i],to:ai,skill,bonus:Math.floor(m.bonus[i]*100)/100})
  for(const text of comparison.split(' · ')){
   const item=document.createElement('span')
   item.textContent=text
   hint.append(item)
  }
  hint.className=ai>=skill?'tip-bonus':'tip-warning'
  const group=document.createElement('div')
  group.className='handoffGroup'
  group.append(hint)
  crew.append(group)
  const release=button(group,tr('handoff'),()=>returnViaDoor(team[0],true))
  release.id='handoff'
  actionKey(release,'handoff',tr('handoff'),tr('handoffLabel'))
  release.dataset.count=reserveFull(s)||team[0].running||team[0].held?'0':'1'
 }
 function selectPage(j){
  activePage=j
  pages.forEach((page,k)=>{
   page.hidden=k!==j
   const tab=nav.children[k]
   tab.classList.toggle('active',j===k)
   tab.tabIndex=j===k?0:-1
   tab.setAttribute('aria-selected',String(j===k))
  })
 }
 selectPage(activePage)
 refresh()
 positionPopup(controls[i],nav)
 pages[activePage].scrollTop=scroll
 if(operatorId!==undefined){
  const row=crew.querySelector('[data-worker="'+operatorId+'"]')?.closest('.workerCard')
  if(row){
   const bounds=crew.getBoundingClientRect(),item=row.getBoundingClientRect()
   if(item.top<bounds.top)crew.scrollTop+=item.top-bounds.top
   else if(item.bottom>bounds.bottom)crew.scrollTop+=item.bottom-bounds.bottom
  }
 }
}
window.addEventListener('resize',()=>{if(s&&!document.hidden)popup()})
const showingVacancy=()=>focus>=0&&activePage===2&&pop.querySelector('.vacantPost')
for(const tab of tabs){
 $(tab).onclick=()=>{
  activeTab=tab
  if(tab!=='staff'||!showingVacancy())focus=-1
  list.scrollTop=0
  panel()
 }
 $(tab).onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const enabled=tabs.filter(id=>!$(id).disabled)
  const index=(enabled.indexOf(tab)+(e.key==='ArrowRight'?1:-1)+enabled.length)%enabled.length
  const other=$(e.key==='Home'?enabled[0]:e.key==='End'?enabled.at(-1):enabled[index])
  if(!other.disabled){other.click();other.focus()}
 }
}
function point(e){
 const r=room.getBoundingClientRect()
 return [(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*800/r.height]
}
function target(e){
 const [x,y]=point(e)
 if((drag||s.started)&&Math.abs(x-600)<125&&y>265&&y<531)return ARTIFACT
 return modules.findIndex(([,,a,b],i)=>s.levels[i]&&Math.abs(x-a)<99&&Math.abs(y-b)<99)
}
function workerAt(e){
 const [x,y]=point(e)
 const r=e.pointerType==='touch'?54:32
 const timer=people.find(p=>p.badgeX!=null&&Math.hypot((x-p.badgeX)*sx,(y-p.y)*sy)<=20*Math.min(badgeScale,1.46))
 if(timer)return timer
 return people.filter(p=>Math.abs(x-p.x)<r&&Math.abs(y-p.y)<r+8)
  .sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
}
const tip=document.createElement('div')
tip.id='tooltip'
tip.role='tooltip'
tip.hidden=true
document.body.append(tip)
let tipStart=0,tipTarget='',lastTip=0
function inventionStory(i){
 const key=i===ARTIFACT?'artifact':modules[i][0]
 return line('story',tr(key+'Story'))
}
function describe(i){
 return describeStation(s,m,i)
}
function shiftDescription(info,short=false){
 const {job,remaining,before,after,factor}=info
 const fmt=n=>number(Math.floor(n*100+1e-8)/100)
 return tr((short?'passEffect':'shiftEffect')+job,{before:fmt(before),after:fmt(after),factor:fmt(factor),n:remaining})
}
function overtimeTip(w){
 const info=overtimeInfo(s,w.id)
 if(!info)return []
 const title=tr('passTitle')+' · '+tr('rarity'+rarities[info.rarity].key)
 return [line('bonus',title),line('person',shiftDescription(info)),tr('shiftHow'+info.job),line('warning',tr('shiftLost'))]
}
function stationShifts(i){
 if(!s.model.crew.some(w=>w.remaining))return []
 return s.crew.filter(w=>w.job===i&&workingAt(w,i)).flatMap(w=>{
  const rows=overtimeTip(w)
  return rows.length?[line('person',name(w)),...rows]:[]
 })
}
function stationInfo(i){
 const rows=stationTooltip(s,m,i,stationShifts(i))
 if(s.started)rows.splice(-1,0,upgradeQuote(s,i))
 return rows
}
function explain(el){
 if(el.closest('#courseMode'))return [line('title',tr(courses?'courseMode':'singleMode')),tr('courseTip')]
 if(el===pass)return tr('passTip')
 if(focus>=0&&el.closest('#handoff')){
  const ai=machineAI(s.levels[focus]),from=m.levels[focus]
  const after=stats({...s,crew:s.crew.filter(w=>w.job!==focus)})
  return [line('title',tr(modules[focus][0])),tr('handoffTip'),
   line(ai<from?'warning':'base',tr('workingStage')+' '+from+' → '+ai),
   focus===1?change(tr('storageLabel'),number(Math.floor(m.max))+' E',number(Math.floor(after.max))+' E'):change(tr('performance'),effect(focus,from,s.artifactLevel),effect(focus,ai,s.artifactLevel)),
   {...change(operatorEffect(focus),number(Math.floor(m.bonus[focus]*100)/100)+'%','0%'),loss:true},
   tr('handoffReturn'),reserveFull(s)?line('warning',tr('reserveFull')):null]
 }
 const mentor=el.closest('[data-mentor]')
 if(mentor)return mentorTip(s,m,Number(mentor.dataset.mentor))
 const ability=el.closest('[data-ability]')
 if(focus>=0&&ability)return abilityTip(s,ability.dataset.ability)
 const preview=el.closest('#clearance')
 if(preview)return preview.open?'':clearanceTip(s,Number(preview.dataset.next))
 if(el.closest('#statistics'))return tr(s.overview?'facilityStatsTip':'statsTip')
 if(el.closest('#clerkFace'))return tr('pokeClerk')
 if(el.closest('#guide'))return tr(el.closest('.close')?'dismissGuide':'guideTip')
 if(el.closest('#sitePlan'))return facilityView.explain(el)
 if(el.closest('#facilityMap,#labDoor'))return [line('title',tr('mapButton')),tr(s.overview?'enterTip':'mapTip')]
 if(el===pickup)return tr(pickup.dataset.kind+'Tip',{n:amount(m.nominal,pickup.share),sum:money(amount(m.nominal,pickup.share))})
 if(el.closest('#popup [role=tab]'))return tr(el.closest('button').id+'Tip')
 if(el.closest('.slotPanel'))return tr('slotLegend')
 if(el.closest('#supply'))return [line('title',loadSummary(forecast)),tr('supplyTip',{n:supplyTarget})]
 const p=workerAt({clientX:pointer.x,clientY:pointer.y})
 const b=el.closest('button')??el.closest('.upgradeRow')?.querySelector('button')
 if(b?.dataset.station!==undefined)return [line('title',b.getAttribute('aria-label')),{slots:staffing(s,+b.dataset.station)},tr('controlTip'),upgradeQuote(s,+b.dataset.station)]
 const stationId=b?.dataset.upgrade===undefined?null:Number(b.dataset.upgrade)
 const combined=stationId===null?null:upgradePlan(s,stationId,true)
 const upgradeTip=line('title',combined?tr(stationId===ARTIFACT?'artifact':modules[stationId][0]):b?.getAttribute('aria-label'))
 const quoteTip=combined&&upgradeQuote(s,stationId,combined)
 const late=n=>n>=10&&tr('latePrice',{factor:lateGrowth})
 const artifactLevel=s.artifactLevel??1
 const plan=upgradeWithStaff?combined:null
 const trainingTip=combined?.training.workers.length&&(plan?
  line('person',tr('upgradeTeamCost',{count:plan.training.workers.length,sum:compactMoney(plan.training.cost)})):tr('shiftUpgradeTip'))
 const artifactUpgrade=()=>[upgradeTip,tr('artifactTip'),artifactLevel<maxSlots?
  change(tr('slotCount'),artifactLevel,artifactLevel+1):
  change(tr('staffSpeed'),'+'+m.artifactBonus+'%','+'+artifactSpeed(artifactLevel+1)+'%'),late(artifactLevel),trainingTip,priceTip,quoteTip]
 const priceTip=Number(b?.dataset.cost)>s.money?line('warning',tr('shortTip',{sum:combined?compactMoney(b.dataset.cost-s.money):money(b.dataset.cost-s.money)})):null
 const workerTip=w=>[line('person',tr('workerHeading',{name:name(w),n:rank(w)})),...(w.job>=0&&w.job!==RELAY&&m.mentees.includes(w.id)?[line('bonus',tr('mentorPersonal'))]:[]),line('price',tr('wagePersonal',{n:salary(w.level)})),...overtimeTip(w),line('story',story(w)),tr(w.job<0?'freeTip':reserveFull(s)?'fullWorkerTip':b?.dataset.worker!==undefined?'panelWorkerTip':'workerTip'),
  canTrainNow(w)&&line('bonus',tr('readyTraining',{sum:money(tuition(w.level,s,w))}))]
 if(el===room){
  if(p)return workerTip(s.crew.find(w=>w.id===p.id))
  if(hover===focus&&hover>=0)return ''
  if(hover>=0)return stationInfo(hover)
  const [x,y]=point({clientX:pointer.x,clientY:pointer.y})
  if(Math.abs(x-600)<115&&Math.abs(y-390)<118)return stationInfo(ARTIFACT)
  return ''
 }
 if(b?.dataset.buy!==undefined){
  const i=+b.dataset.buy
  return [line('title',tr(modules[i][0])+' · '+money(+b.dataset.cost)),tr(modules[i][0]+'Tip'),line('base',tr('buyTip')),priceTip,inventionStory(i)]
 }
 if(b?.dataset.worker!==undefined)return workerTip(s.crew.find(w=>w.id===+b.dataset.worker))
 if(b?.id==='trainAll'||b?.id==='trainRoom'||b?.dataset.team!==undefined)return +b.dataset.count?[tr(b.id==='trainRoom'?'trainRoomTip':'trainAllTip',{count:b.dataset.count,sum:money(+b.dataset.cost)}),priceTip]:tr('teamReady')
 if(b?.dataset.train!==undefined){
  const w=s.crew.find(w=>w.id===+b.dataset.train)
  const n=Number(b.dataset.course)||w.level+1
  const next=rank(w)+n-w.level
  const rows=[upgradeTip,...overtimeTip(w),change(tr('baseRank'),w.level,n),change(tr('wageRate'),salary(w.level),salary(n))]
  if(rank(w)!==w.level)rows.push(change(tr('rankNow'),rank(w),next))
  if(w.job<0)rows.push(tr('spareTip'))
  else{
   const i=w.job,mono=i===ARTIFACT
   const level=mono?s.artifactLevel:s.levels[i]
   rows.push(line('title',tr(mono?'artifact':modules[i][0])+' · '+tr('lv',{n:level})))
   const after=stats({...s,crew:s.crew.map(a=>a===w?{...w,level:n}:a)})
   if(mono){
    rows.push(change(tr('workRate'),number(m.speeds[w.id]??0),number(after.speeds[w.id]??0)))
   }else if(m.levels[i]){
    const from=m.levels[i],to=after.levels[i]
    if(from!==to)rows.push(...compareModule(i,m,after))
    const bonus=n=>number(Math.floor(n*100+1e-8)/100)+'%'
    if(m.bonus[i]!==after.bonus[i])rows.push(change(operatorEffect(i),bonus(m.bonus[i]),bonus(after.bonus[i])))
    if(![RELAY,6,0].includes(i))for(const threshold of [3,5,7,10]){
     if(from<threshold&&threshold<=to&&!(i===8&&threshold===5)&&!(i===1&&threshold===10))
      rows.push(line('bonus',tr('mentorSkill'+station[i]+'_'+threshold)))
    }
   }else rows.push(line('warning',tr(stationStatus(i))))
  }
  return [...rows,priceTip]
 }
 if(b?.dataset.release!==undefined)return tr(reserveFull(s)?'reserveFull':'releaseTip')
 if(b?.classList.contains('close'))return tr('closeTip')
 switch(b?.dataset.upgrade!==undefined?'upgrade':b?.id){
  case 'upgrades':return tr(b.disabled?'lockedActions':'upgradesTip')
  case 'shift':return [$('message').coinValue,tr(s.overview?'facilityLogTip':'messageTip')]
  case 'globalMenu':return tr('globalMenuTip')
  case 'sound':return tr('soundTip')
  case 'actions':return b.disabled?line('warning',tr('lockedActions')):tr('actionsTip')
  case 'staff':return b.disabled?line('warning',tr('lockedStaff')):tr('staffTip')
  case 'hire':return reserveFull(s)?tr('reserveFull'):[tr('hireTip',{sum:money(hire(s))}),priceTip]
  case 'slot':return artifactUpgrade()
  case 'pause':return tr(s.paused?.[focus]?'unpauseTip':'pauseTip')
  case 'sellEnergy':
  case 'sell':return !s.started?tr(s.energy===m.max?'firstSale':'goal'):!canSell(s)?line('warning',tr('emptyTip')):tr('sellTip',{sum:money(quote(s))})
  case 'upgrade':{
   const i=Number(b.dataset.upgrade??focus)
   if(i===ARTIFACT)return artifactUpgrade()
   const n=s.levels[i],levels=s.levels.slice()
   levels[i]++
   const crew=plan?.training?s.crew.map(w=>plan.training.workers.includes(w)?
    {...w,level:w.level+plan.target-workerRank(w,plan.training.aura,plan.training.mentees)}:w):s.crew
   const after=stats({...s,levels,crew})
   const ai=machineAI(n)
   const working=compareModule(i,m,after)
   const potential=after.levels[i]<n+1?[line('base',tr('atRated')),...compareModule(i,{levels:s.levels},{levels})]:[]
   return [upgradeTip,i===6&&n===9&&line('bonus',tr('dischargeUnlock')),...stationShifts(i),tr(i===6&&n>=9?'capacitorDetails':modules[i][0]+'Tip'),ai&&change(tr('aiLabel'),ai,machineAI(n+1)),...working,...potential,late(n),trainingTip,priceTip,quoteTip]
  }
 }
 if(el.closest('strong,.meter'))return [line('title',number(s.energy)+' / '+number(m.max)),m.auto?tr(m.sellerAdjustment>0?'surplusPremiumTip':m.sellerAdjustment===0?'noFeeTip':'overflowTip',{n:Math.abs(m.sellerAdjustment)}):tr('energyTip')]
 if(el.closest('#cash'))return [line('title',money(Math.floor(s.money))),line('price',tr('wageTotal',{n:payroll(s.model)})),tr('cashTip')]
 if(el.closest('#rate'))return [line('title',tr('energyRate',{n:displayedOutput})),tr(s.overview?'facilityRateTip':'rateTip')]
 if(el.closest('#object'))return tr(s.overview?'siteTitle':'objectTip')
 if(el.closest('#message'))return tr(s.overview?'facilityLogTip':'messageTip')
 if(el.closest('#popup')&&focus>=0)return ''
 if(el.closest('summary'))return tr('categoryTip')
 if(el.closest('#list'))return activeTab==='upgrades'?tr('upgradesTip'):activeTab==='staff'?tr(el.closest('#duty')?'dutyTip':reserveFull(s)?'reserveFull':'reserveTip',{max:reserveLimit}):tr(s.started?'shopTip':'goal')
 return ''
}
// On touch, holding an action shows its effect without committing it.
let helpTimer,helpKey,heldKey
function clearActionHelp(){
 clearTimeout(helpTimer)
 if(helpKey){tip.hidden=true;tip.classList.remove('heldHelp')}
 helpKey=null
}
pop.addEventListener('pointerdown',e=>{
 clearActionHelp()
 heldKey=null
 const b=e.target.closest('.actionKey')?.querySelector('button')
 if(!b||e.pointerType!=='touch')return
 const {clientX:x,clientY:y}=e
 helpTimer=setTimeout(()=>{
  if(!b.isConnected||pop.hidden)return
  heldKey=helpKey=b
  renderTip(tip,explain(b))
  tip.classList.add('heldHelp')
  tip.hidden=false
  tip.style.left=Math.max(4,Math.min(innerWidth-tip.offsetWidth-4,x-tip.offsetWidth/2))+'px'
  tip.style.top=Math.max(4,y-tip.offsetHeight-42)+'px'
 },420)
})
for(const name of ['pointercancel','pointerup'])document.addEventListener(name,clearActionHelp,true)
pop.addEventListener('click',e=>{
 if(heldKey&&heldKey.contains(e.target)&&e.detail){
  e.preventDefault()
  e.stopPropagation()
 }
 heldKey=null
},true)
function updateTip(t){
 if(helpKey)return
 if(chooser.open||down||drag||dashboard.dialog.open||report.open||menu.open||$('journal').open||!document.body.classList.contains('ready')){tip.hidden=true;tipTarget='';return}
 if(t-lastTip<75)return
 lastTip=t
 const keyboard=pop.querySelector('.actionKey button:focus-visible')
 const el=keyboard??document.elementFromPoint(pointer.x,pointer.y)
 if(!el){tip.hidden=true;return}
 roomWorker=el===room?workerAt({clientX:pointer.x,clientY:pointer.y})?.id:undefined
 // Currency updates replace inline icons. The owning control remains hovered.
 const target=el===room?'room'+hover+'/'+roomWorker:el.closest('#cash,button')??el
 if(target!==tipTarget){tipTarget=target;tipStart=t;tip.hidden=true}
 if(t-tipStart<350)return
 const text=explain(el.closest('.actionKey')?.querySelector('button')??el)
 tip.hidden=!text
 if(!text)return
 renderTip(tip,text)
 if(keyboard){
  const rect=keyboard.getBoundingClientRect()
  tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,rect.left))+'px'
  tip.style.top=Math.max(6,rect.top-tip.offsetHeight-6)+'px'
  return
 }
 const card=el.closest('#clearance')?.getBoundingClientRect()
 const left=card&&card.left>tip.offsetWidth+18?card.left-tip.offsetWidth-12:pointer.x+24
 tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-8,left))+'px'
 tip.style.top=Math.max(5,pointer.y+tip.offsetHeight+62>innerHeight?pointer.y-tip.offsetHeight-14:pointer.y+49)+'px'
}
function stationStatus(i){
 return s.paused?.[i]?'paused':s.crew.some(w=>w.job===i&&w.running)?'returning':'vacant'
}
function liftWorker(){
 if(!drag||drag.lifted)return
 drag.lifted=true
 try{document.documentElement.setPointerCapture(drag.pointerId)}catch{}
 if(activeTab!=='staff')$('staff').click()
 else if(focus>=0&&!showingVacancy()){focus=-1;popup()}
 room.parentElement.classList.add('dragging')
 runs.delete(drag.id)
 landings.delete(drag.id)
 if(drag.origin>=0)send('lift',undefined,drag.id)
 else $('roster')?.querySelector('[data-worker="'+drag.id+'"]')?.classList.add('lifted')
 cursor.classList.add('carrying')
 document.documentElement.classList.add('carryingWorker')
}
function releaseWorker(){
 $('roster')?.querySelector('.lifted')?.classList.remove('lifted')
 sound.release()
 if(drag&&document.documentElement.hasPointerCapture(drag.pointerId))document.documentElement.releasePointerCapture(drag.pointerId)
 room.parentElement.classList.remove('dragging')
 cursor.classList.remove('carrying')
 document.documentElement.classList.remove('carryingWorker')
 drag=null
}
function move(e){
 if(drag&&drag.pointerId!==e.pointerId)return
 if(drag&&e.type==='pointermove'&&!(e.buttons&1)){cancel();return}
 pointer={x:e.clientX,y:e.clientY}
 if(!s)return
 if(e.pointerType!=='touch'&&cursor.dataset.painted)document.body.classList.add('ready')
 const el=document.elementFromPoint(pointer.x,pointer.y)
 hover=el===room?target(e):drag&&el?.closest('.vacantPost')?focus:-1
 roomWorker=el===room?workerAt(e)?.id:undefined
 overWorker=!!el?.closest('[data-worker]')||roomWorker!==undefined
 if(drag&&!drag.lifted&&Math.hypot(pointer.x-drag.x,pointer.y-drag.y)>=(drag.touch?10:6))liftWorker()
 if(drag?.lifted&&e.type==='pointermove'&&fastPull(drag.pull,pointer.x,pointer.y,e.timeStamp)){
  sound.lift(drag.voice)
 }
 if(drag?.lifted)drag.atDoor=el===labDoor||el===room&&atDoor(...point(e))
}
// Keep pointer events on the page while dragging the sidebar thumb.
const rail=$('rail'),thumb=rail.firstElementChild
let scrolling=null
function syncRail(){
 if(document.hidden)return
 const height=list.clientHeight,range=list.scrollHeight-height
 rail.hidden=range<=0
 if(rail.hidden)return
 const size=Math.min(height,Math.max(36,height*height/list.scrollHeight))
 thumb.style.height=size+'px'
 thumb.style.transform='translateY('+list.scrollTop*(height-size)/range+'px)'
}
list.addEventListener('scroll',syncRail)
new ResizeObserver(syncRail).observe(list)
new MutationObserver(syncRail).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
rail.onpointerdown=e=>{
 if(e.button!==0||drag||scrolling)return
 rail.setPointerCapture(e.pointerId)
 const box=thumb.getBoundingClientRect()
 scrolling={id:e.pointerId,offset:e.target===thumb?e.clientY-box.top:box.height/2}
 rail.onpointermove(e)
}
rail.onpointermove=e=>{
 if(scrolling?.id!==e.pointerId)return
 const travel=rail.clientHeight-thumb.offsetHeight
 if(travel>0)list.scrollTop=(e.clientY-rail.getBoundingClientRect().top-scrolling.offset)*(list.scrollHeight-list.clientHeight)/travel
}
rail.onlostpointercapture=()=>{scrolling=null;down=false}
rail.onwheel=e=>{list.scrollTop+=e.deltaY;e.preventDefault()}
document.onpointermove=move
document.addEventListener('dragstart',e=>{if(drag)e.preventDefault()})
let holdTimer,holdSource
function stopHold(){
 clearInterval(holdTimer)
 holdSource=undefined
}
function beginHold(source){
 stopHold()
 send('hit')
 if((s.artifactLevel??1)<2)return
 holdSource=source
 holdTimer=setInterval(()=>{
  if(document.hidden||s.overview||drag||document.querySelector('dialog[open]')||
     (source==='space'?document.activeElement!==room:document.elementFromPoint(pointer.x,pointer.y)!==room)){
   stopHold()
   return
  }
  if(source!=='space'){
   const [x,y]=point({clientX:pointer.x,clientY:pointer.y})
   if(Math.abs(x-600)>=115||Math.abs(y-390)>=118){stopHold();return}
  }
  if(s.energy<m.max||m.auto||s.model.buf<s.model.limit)send('hit')
 },250)
}
document.onpointerdown=e=>{
 if(!s||e.button!==0||drag)return
 move(e);down=true;pressed=performance.now()
 const item=e.target.closest('[data-worker]')
 const p=e.target===room?workerAt(e):null
 if(item||p){
  if(e.pointerType!=='touch')e.preventDefault()
  const id=p?.id??Number(item.dataset.worker)
  drag={...pointer,id,pointerId:e.pointerId,origin:s.crew.find(w=>w.id===id).job,lifted:false,
   touch:e.pointerType==='touch',lastX:pointer.x,lastY:pointer.y,lastTime:pressed,
   pull:{...pointer,time:e.timeStamp},voice:liftVoice(s.crew.find(w=>w.id===id)),
   vx:0,vy:0,angle:0,velocity:0}
  return
 }
 if(e.target!==room)return
 const [x,y]=point(e)
 if(focus>=0){focus=-1;popup()}
 if(Math.abs(x-600)<115&&Math.abs(y-390)<118)beginHold(e.pointerId)
 else{
  const i=target(e)
  if(i>=0&&m.levels[i])send('tapMachine',i)
 }
}
document.onpointerup=e=>{
 if(holdSource===e.pointerId)stopHold()
 if(!s||drag&&drag.pointerId!==e.pointerId)return
 move(e);down=false
 if(drag){
  const {id,origin,lifted}=drag
  const el=document.elementFromPoint(pointer.x,pointer.y)
  if(!lifted){
   if(origin>=0)openPersonnel(origin,id)
  }else if(hover===origin&&origin>=0){
   send('return',undefined,id)
  }else if(hover>=0&&hasVacancy(s,hover,id)){
   send('assign',hover,id)
  }else if(el===room||el===labDoor){
   const [x,y]=point(e)
   const run=missedDrop(x,y,performance.now(),boxes,origin,reserveFull(s))
   runs.set(id,run)
   engine.postMessage({type:run.exit?'exit':'walk',id,viaDoor:run.viaDoor})
   if(drag.atDoor&&!run.exit)show(tr('reserveFull'))
   else if(hover>=0)show(tr(reserveFull(s)?'noSlot':'freeSlotFirst'))
  }else if(origin>=0){
   const toReserve=el?.closest('aside')&&activeTab==='staff'
   if(toReserve&&!reserveFull(s))send('assign',-1,id)
   else{
    send('return',undefined,id)
    if(toReserve)show(tr('reserveFull'))
   }
  }
 }
 releaseWorker()
}
function cancel(){
 stopHold()
 roomWorker=undefined
 if(drag?.lifted&&drag.origin>=0)send('return',undefined,drag.id)
 if(scrolling&&rail.hasPointerCapture(scrolling.id))rail.releasePointerCapture(scrolling.id)
 scrolling=null
 releaseWorker();down=false;document.body.classList.remove('ready')
}
document.onlostpointercapture=e=>{
 if(e.target===document.documentElement&&drag?.pointerId===e.pointerId)cancel()
}
document.onpointercancel=window.onblur=cancel

document.addEventListener('visibilitychange',()=>{
 const hidden=document.hidden,arrivals=[]
 waitingForResume=true
 document.body.classList.toggle('suspended',hidden)
 if(hidden){
  cancel()
  frames.stop()
  lastScene=-Infinity
  persist()
  particles=[]
  tip.hidden=true
  document.querySelectorAll('.pickup.collected').forEach(el=>el.remove())
  const now=performance.now()
  for(const [id,run] of runs){
   const w=s.crew.find(w=>w.id===id)
   if(!w||!run.exit&&w.job<0)continue
   const goal=run.exit?door:workplace(w.job,w.slot)
   arrivals.push({id,type:run.exit?'reserve':'arrive',delay:remainingWalk(run,goal,now,boxes)})
  }
 }
 engine.postMessage({type:'visibility',hidden,arrivals})
})
document.documentElement.onmouseleave=cancel
document.onkeydown=e=>{
 if(dashboard.dialog.open||report.open||menu.open||$('journal').open||chooser.open)return
 if(e.key==='Escape'){focus=-1;popup();cancel()}
 if(e.code==='Space'&&e.target===room&&s&&!s.overview){
  e.preventDefault()
  if(!e.repeat)beginHold('space')
 }
}
document.addEventListener('keyup',e=>{if(e.code==='Space'&&holdSource==='space')stopHold()})

function sprite(img,x,y,size,display,online=true,time=0){
 const height=size*img.height/img.width
 const left=Math.round(x-size/2),top=Math.round(y-size/2)+size-height
 ctx.drawImage(img,left,top,size,height)
 if(display===6){
  const level=tier(s.levels[6]),layers=s.model.layers
  const idle=machineFrame(6,level,1,false)
  const live=machineFrame(6,level,time,true)
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(size/img.width,size/img.width)
  capacitorGlass(ctx,level,idle,live,layers,online)
  // Anchor the strip to the lid so the first layer stays visible.
  bufferGauge(ctx,96,42,192,layers,10,1,online&&layers===10)
  ctx.restore()
 }
 if(display===8)bufferGauge(ctx,x,y,size,s.model.buf,s.model.limit,badgeScale)
 if(display===2||display===4){
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(size/img.width,size/img.width)
  const r=s.model
  instrument(ctx,img,tier(s.levels[display]),display===2?(r.hot?Math.ceil(r.heat):Math.floor(r.heat)):r.cells,
   display===2?undefined:r.q[5]>=7?200:100,badgeScale>1)
  ctx.restore()
 }
}
function label(str,x,y,color='#fff'){
 anchor(x,y)
 ctx.font='bold 24px Plex,monospace'
 ctx.lineWidth=6;ctx.strokeStyle='#08111f';ctx.fillStyle=color
 const parts=str.split(/[🪙$](?=\d)/u)
 ctx.textAlign='left'
 let left=x-(ctx.measureText(parts.join('')).width+30*(parts.length-1))/2
 for(const [index,part] of parts.entries()){
  if(index){ctx.drawImage(coinSprite,left-2,y-26,32,32);left+=30}
  ctx.strokeText(part,left,y);ctx.fillText(part,left,y)
  left+=ctx.measureText(part).width
 }
 ctx.textAlign='center'
 ctx.restore()
}
function operatorRing(pulse){
 const r=42
 ctx.save()
 ctx.strokeStyle='#ffe991'
 ctx.lineWidth=4
 ctx.setLineDash([r*.52,r*.16])
 ctx.beginPath()
 ctx.arc(0,0,r+3*pulse,0,Math.PI*2)
 ctx.stroke()
 ctx.restore()
}
function highlight(x,y,r){
 glow(x,y,r*1.7,'#ffcc5088')
 ctx.shadowColor='#ffc74b'
 ctx.shadowBlur=14
 ctx.filter='brightness(1.3)'
}
function glow(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,'transparent')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function currentPrompt(){
 if(s.started)return ''
 return stage(s)==='fill'?tr('click')+' · '+s.energy+' / '+m.max:stage(s)==='sell'?tr('firstSale'):''
}
// Only signal training that increases the current working level.
function canTrainNow(w){
 return belowStation(s,w,m.aura)&&!s.paused?.[w.job]&&s.money>=tuition(w.level,s,w)
}
function drawHeldWorker(t){
 swing(drag,pointer.x,pointer.y,t)
 const age=Math.max(0,t-pressed)
 const sway=(.082+.06*Math.exp(-age/580))*Math.sin(age*.0056)
 hand.save()
 hand.translate(88,65)
 hand.rotate(drag.angle+sway)
 person(hand,s.crew.find(w=>w.id===drag.id),8+Math.floor(age/165)%4,0,27,80)
 hand.restore()
}
let doorOpen=0,lastDoorFrame=0
function drawDoor(t){
 const blocked=drag?.atDoor&&drag.origin>=0&&reserveFull(s)
 if(drag?.atDoor)glow(door.x,58,124,blocked?'#ff514ecc':'#4fffd1aa')
 const approaching=(drag?.atDoor&&!blocked)||(!drag&&!labDoor.hidden&&labDoor.matches(':hover,:focus-visible'))||
  [...runs.values()].some(run=>run.exit&&Math.hypot(run.x-door.x,run.y-door.y)<135)
 const dt=Math.min(50,t-lastDoorFrame)
 lastDoorFrame=t
 doorOpen=Math.max(0,Math.min(1,doorOpen+(approaching?dt:-dt)/185))
 if(!doorOpen)return
 const slide=Math.round(doorOpen*76)
 ctx.save()
 ctx.beginPath()
 ctx.rect(516,23,168,71)
 ctx.clip()
 ctx.fillStyle='#020711'
 ctx.fillRect(516,23,168,71)
 glow(600,92,85,'#45dbda66')
 for(const x of [516,600]){
  ctx.drawImage(floor,x*floor.width/1200,23*floor.height/800,84*floor.width/1200,71*floor.height/800,
   x+(x===516?-slide:slide),23,84,71)
 }
 ctx.restore()
}
let lastScene=-Infinity,handFrame=-1,handPosition=''
const frames=frameLoop(draw)
function overtimeBadge(x,y,worker){
 const {factor,rarity}=activeShift(worker)
 const left=worker.remaining/shiftCount(worker.shiftJob,worker.shift,rarity)
 ctx.save()
 ctx.translate(x,y)
 const scale=Math.min(badgeScale,1.46)
 ctx.scale(scale/sx,scale/sy)
 ctx.fillStyle='#081326'
 ctx.beginPath()
 ctx.arc(0,0,20,0,Math.PI*2)
 ctx.fill()
 ctx.strokeStyle='#43516a'
 ctx.lineWidth=4
 ctx.beginPath()
 ctx.arc(0,0,16,0,Math.PI*2)
 ctx.stroke()
 ctx.strokeStyle=gradeColors[rarity]
 ctx.beginPath()
 ctx.arc(0,0,16,Math.PI*(1.5-2*left),Math.PI*1.5)
 ctx.stroke()
 ctx.fillStyle='#fff5d9'
 ctx.font='bold 16px Plex,monospace'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.fillText('×'+factor,0,0,26)
 ctx.restore()
}
function draw(t){
 drawCursor(t)
 if(dashboard.dialog.open&&!runs.size){tip.hidden=true;tipTarget='';return}
 const step=runs.size||drag||down?1000/30:s.overview?125:50
 if(t-lastScene<step-.5)return
 lastScene=t
 updateTip(t)
 assistant.animate(t)
 if(s.overview){
  // Finish only outstanding walks. The hidden room never needs a canvas pass.
  for(const [id,run] of runs){
   const w=s.crew.find(w=>w.id===id)
   if(!w||!w.running&&!w.exiting){runs.delete(id);continue}
   const goal=run.exit?door:workplace(w.job,w.slot)
   if(followDrop(run,goal.x,goal.y,t,boxes).arrived){
    runs.delete(id)
    send(run.exit?'reserve':'arrive',undefined,id)
   }
  }
  window.shiftStartup?.('frame')
  return
 }
 updateLoot(t)
 const f=Math.floor(t/145)%4, pulse=Math.sin(t/430)
 ctx.setTransform(1,0,0,1,0,0)
 ctx.drawImage(scene,0,0)
 ctx.scale(sx,sy)
 anchor(600,0)
 drawDoor(t)
 ctx.restore()
 for(const x of [36,1164])for(const y of [210,570])glow(x,y,90+10*pulse,'#ffaf3855')
 modules.forEach(([,,x,y],i)=>{
  if(!s.levels[i])return
  ctx.beginPath();ctx.moveTo(x,y)
  const trunk=y<300?205:y>500?605:405
  ctx.lineTo(x,trunk);ctx.lineTo(600,trunk);ctx.lineTo(600,390)
  for(const [width,color] of [[8,'#0b1929'],[4,'#2e5061'],[2,m.levels[i]?'#449b95':'#182535']]){
   ctx.lineWidth=width;ctx.strokeStyle=color
   if(width===2){ctx.setLineDash([11,57]);ctx.lineDashOffset=m.levels[i]?-t/20:0}
   ctx.stroke()
  }
  ctx.setLineDash([])
 })
 const canPreview=!drag&&!scrolling&&document.body.classList.contains('ready')
 const preview=canPreview?document.querySelector('.stationControl:hover, .upgradeRow:hover button, .workerCard:hover [data-worker]')?.dataset:null
 const previewWorker=Number(preview?.train??preview?.worker??(canPreview?roomWorker:undefined))
 const previewStation=Number(preview?.station??preview?.upgrade??(Number.isFinite(previewWorker)?s.crew.find(w=>w.id===previewWorker)?.job:undefined))
 glow(600,390,165+pulse*14,'#15ffacaa')
 anchor(600,390)
 if(previewStation===ARTIFACT)highlight(600,390,118)
 const level=s.artifactLevel??1
 const cube=art(level)
 sprite(cube[1],600,418,226)
 const kick=Math.max(0,1-(t-flash)/170)
 sprite(cube[0],600,365+pulse*6-kick*9,192+kick*20)
 ctx.restore()
 // Anchor the display to the stationary front lip of the pedestal.
 const ranks=[[level,600,390+71/sy,false,ARTIFACT]]
 for(let j=0;j<10;j++){
  const a=(t/1600+j*.137)%1
  ctx.fillStyle='rgba(104,255,209,'+(1-a)+')'
  ctx.fillRect(600+Math.sin(49*j+t/1800)*105,450-210*a,4,7)
 }
 const blocked=drag?.lifted&&hover>=0&&!hasVacancy(s,hover,drag.id)
 if(stage(s)==='place'||drag?.lifted&&hover===ARTIFACT){
  ctx.strokeStyle=blocked?'#ff8e76':'#79ffe2';ctx.lineWidth=4
  ctx.setLineDash([14,8]);ctx.strokeRect(477,265,246,265);ctx.setLineDash([])
  label(tr(blocked?'noSlot':'drop'),600,645,blocked?'#ff9988':'#81ffe2')
 }
 const prompt=currentPrompt()
 if(prompt)label(prompt,600,605,'#81ffe2')
 else if(s.model.taps>6&&s.model.window===Math.floor((s.model.time-s.model.assignedAt)/10))label(tr('saturated'),600,534,'#ffbc81')
 modules.forEach(([,,x,y,spriteId],i)=>{
  if(!s.levels[i])return
  const on=m.levels[i]>0
  const level=s.levels[i]
  const cooling=i===2&&s.model.hot
  const working=on&&!cooling&&(column(i)>=0||i===RELAY||i===1&&s.energy>0||t<activity[i])
  anchor(x,y)
  if(hover===i&&Number.isNaN(previewWorker)){
   glow(x,y,130,blocked?'#ff523d99':'#51ffc882')
   ctx.shadowColor=blocked?'#ff8363':'#78ffed';ctx.shadowBlur=14
   ctx.filter='brightness(1.28)'
  }
  if(previewStation===i)highlight(x,y-8,78)
  ctx.globalAlpha=on||previewStation===i?1:.78
  sprite(machineFrame(i,level,t,working),x,y-5,116+tier(level)*1.4,(on||i===6)?i:undefined,on,t)
  ctx.restore()
  const ai=on&&machineAI(level)&&!s.crew.some(w=>workingAt(w,i))?machineAI(level):0
  ranks.push([level,x,y+(30+tier(level)*.5)/sy,false,i,ai])
  if(hover===i&&blocked)label(tr('noSlot'),x,y+88,'#ff9988')
  else if(on&&cooling)label(tr('tapFreeze'),x,y+88,'#8defff')
  else if(!on)label(tr(stationStatus(i)),x,y+88,'#ffbc81')
 })
 people=[]
 for(const w of s.crew){
  const run=runs.get(w.id)
  if(w.exiting&&run){
   const step=followDrop(run,door.x,door.y,t,boxes)
   if(step.arrived){
    runs.delete(w.id)
    send('reserve',undefined,w.id)
    continue
   }
   ctx.save()
   ctx.beginPath();ctx.rect(0,24,1200,776);ctx.clip()
   ctx.globalAlpha=step.opacity??1
   ctx.translate(step.x,step.y);ctx.scale(1/sx,1/sy)
   if(step.facing<0)ctx.scale(-1,1)
   person(ctx,w,Math.floor(t/78)%4,0,0,79)
   ctx.restore()
   if(!run.crossing)ranks.push([w.level,step.x,step.y-53/sy,false])
   continue
  }
  if(w.job<0||w.held||drag?.id===w.id&&drag.lifted)continue
  const loop=(t/1000+w.id*3)%10
  const d=loop<1?loop:loop<2?2-loop:0
  let {x:px,y:py,facing}=workplace(w.job,w.slot,d)
  if(landings.has(w.id)){
   const elapsed=Math.max(0,t-landings.get(w.id))/200
   if(elapsed>=1)landings.delete(w.id)
   else py-=24*(1-elapsed*elapsed)
  }
  let frame=(d?0:4)+f
  if(run&&!run.exit){
   const step=followDrop(run,px,py,t,boxes)
   px=step.x;py=step.y
   facing=step.facing
   frame=Math.floor(t/78)%4
   if(step.arrived&&w.running){
    runs.delete(w.id)
    send('arrive',undefined,w.id)
   }
  }
  const overtime=s.model.crew.find(a=>a.id===w.id&&a.remaining>0)
  const badgeX=overtime?px-facing*51/sx:null
  people.push({x:px,y:py,id:w.id,badgeX})
  if(overtime)overtimeBadge(badgeX,py,overtime)
  ranks.push([rank(w),px,py-49/sy,belowStation(s,w,m.aura)?-facing:0])
  ctx.save();ctx.translate(px,py);ctx.scale(1/sx,1/sy)
  if(previewWorker===w.id){
   operatorRing(pulse)
   highlight(0,0,42)
  }
  if(facing<0)ctx.scale(-1,1)
  person(ctx,w,frame,0,0,65)
  ctx.restore()
 }
 particles=particles.filter(p=>t-p.t<680)
 // Draw overflow income over sparks, close to the top of the cube.
 for(const p of particles.sort((a,b)=>Number(!!a.cash)-Number(!!b.cash))){
  ctx.globalAlpha=Math.min(1,(680-t+p.t)/300)
  label(p.label,p.x,(p.y??375)-(t-p.t)/(p.cash?12:6),p.color||'#94ffcf')
 }
 ctx.globalAlpha=1
 // Foreground pass keeps wires, machine frames and floating income behind the digits.
 for(const rank of ranks)drawLevel(...rank)
 window.shiftStartup?.('frame')
}
function drawCursor(t){
 const grip=drag?.lifted?Math.min(2,Math.floor((t-pressed)/60)):0
 const index=scrolling||facilityView.dragging?5:drag?.lifted?3+grip:down||t-pressed<110?2:overWorker?3:t%3000<190?1:0
 if(drag||index!==handFrame){
  hand.clearRect(0,0,cursor.width,cursor.height)
  if(drag?.lifted)drawHeldWorker(t)
  hand.drawImage(hands[index],68,index>=3?31:41)
  handFrame=index
 }
 const offsetY=drag?.lifted&&drag.touch?113:33
 const position='translate('+(pointer.x-82)+'px,'+(pointer.y-offsetY-22)+'px)'
 if(position!==handPosition)cursor.style.transform=handPosition=position
 if(!cursor.dataset.painted)cursor.dataset.painted='1'
}
window.addEventListener('error',()=>{delete cursor.dataset.painted;document.body.classList.remove('ready');document.documentElement.classList.remove('carryingWorker')})
