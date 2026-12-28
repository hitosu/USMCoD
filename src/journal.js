import {coins} from './coins.js?v=23'
import {t,locale,language,formatMessage} from './i18n.js?v=54'
import {entries} from '../locales/journal.js?v=3'
import {journalNames} from './personnel-names.js'
const limit=100
const variants=entries[language]
// Shuffle each event independently and avoid repeats across cycle boundaries.
function shuffleBag(random){
 const pools=new Map()
 return (key,count)=>{
  if(!pools.has(key))pools.set(key,{pool:[]})
  const bag=pools.get(key)
  if(!bag.pool.length)bag.pool=Array.from({length:count},(_,i)=>i)
  const choices=bag.pool.filter(i=>i!==bag.last)
  bag.last=choices[Math.floor(random()*choices.length)]
  bag.pool.splice(bag.pool.indexOf(bag.last),1)
  return bag.last
 }
}
export function pickupNotes(random=Math.random){
 const draw=shuffleBag(random)
 return type=>{
  const i=draw(type,8+variants[type].length)
  return i<8?t(type+'Note'+i):variants[type][i-8]
 }
}
const draw=shuffleBag(Math.random)
function variant(key){
 return draw(key,variants[key].length+1)
}
function eventText(key,args={}){
 if(key==='guide_commissioned')return t('clerkName')+' — '+t(key)
 const index=(args.variant??0)-1
 const pattern=variants[key]?.[index]
 return pattern?formatMessage(pattern,args):t(key,args)
}
export function logLine(key,args){
 return eventText(key,{...args,variant:variant(key)})
}
export function overflowLog(storage,key,report,now=Date.now,timer=setTimeout){
 let batch
 try{batch=JSON.parse(storage.getItem(key))}catch{}
 function flush(){
  report(batch.sum)
  batch=null
  try{storage.removeItem(key)}catch{}
 }
 if(batch?.sum>0&&Number.isFinite(batch.due))timer(flush,Math.max(0,batch.due-now()))
 else batch=null
 return amount=>{
  if(!batch){
   batch={sum:0,due:now()+30000}
   timer(flush,30000)
  }
  batch.sum+=amount
  try{storage.setItem(key,JSON.stringify(batch))}catch{}
 }
}
const clock=new Intl.DateTimeFormat(locale,{hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'})

export function historyFor(storage,key,valid=()=>true){
 let events=[]
 try{
  const saved=JSON.parse(storage.getItem(key))
  if(Array.isArray(saved))events=saved.filter(e=>e&&Number.isFinite(e.at)&&Math.abs(e.at)<=8.64e15&&typeof e.text==='string'&&valid(e.text)).slice(0,limit)
 }catch{}
 return {events,add(text,args){
  events.unshift({at:Date.now(),text,...(args&&{args})})
  if(events.length>limit)events.pop()
  try{storage.setItem(key,JSON.stringify(events))}catch{return false}
  return true
 }}
}

export function journalBooks(storage,key){
 // Keep one copy of a briefing across reloads, including older plain-text entries.
 const seen=new Set()
 const room=historyFor(storage,key+'.journal',text=>{
  if(!/^([CK]L-4RK|КЛ-4РК) · /.test(text))return true
  if(seen.has(text))return false
  seen.add(text)
  return true
 })
 // Store event keys so the facility history follows language changes.
 const eventKeys=['guide_commissioned','handedOver','supplyOnline','supplyOffline','payFull','payShort']
 const facility=historyFor(storage,key+'.facilityJournal',key=>eventKeys.includes(key))
 function supply(online){
  const status=online?'supplyOnline':'supplyOffline'
  if(facility.events.find(e=>e.text.startsWith('supply'))?.text===status)return true
  return facility.add(status,{variant:variant(status)})
 }
 return {room,facility,supply}
}

export function setupJournal(key){
 const {room,facility,supply}=journalBooks(localStorage,key)
 let log=room,roomMessage=''
 const dialog=document.getElementById('journal'),list=document.getElementById('entries')
 const close=document.getElementById('dismiss')
 const message=document.getElementById('message')
 function show(text){
  roomMessage=text
  if(log===room&&!document.hidden)coins(message,text,true)
 }
 function preview(){
  const event=facility.events[0]
  coins(message,log===room?roomMessage:event?eventText(event.text,event.args):t('siteTitle'),true)
 }
 function view(overview){
  log=overview?facility:room
  document.getElementById('object').textContent=t(overview?'facility':'object')
  document.getElementById('shiftLabel').textContent=document.getElementById('journalTitle').textContent=t(overview?'facilityLog':'shiftLog')
  preview()
  if(dialog.open)refresh()
 }
 view(false)
 close.title=t('closeLog')
 close.setAttribute('aria-label',close.title)
 close.onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 function row(event){
  const li=document.createElement('li'),time=document.createElement('time')
  time.textContent=clock.format(event.at)
  time.title=new Date(event.at).toLocaleString(locale)
  const message=document.createElement('span')
  coins(message,log===facility?eventText(event.text,event.args):journalNames(event.text))
  li.append(time,message)
  return li
 }
 function refresh(){
  list.replaceChildren(...log.events.map(row))
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&dialog.open)refresh()
 })
 document.getElementById('shift').onclick=()=>{
  refresh()
  dialog.showModal()
  list.scrollTop=0
 }
 function record(text,args){
  if(args?.topic&&room.events.some(e=>e.args?.topic===args.topic||e.text===text))return true
  if(args?.resume&&room.events[0]?.args?.resume)return true
  const saved=room.add(text,args)
  if(log===room&&dialog.open&&!document.hidden){
   const top=list.scrollTop===0
   list.prepend(row(log.events[0]))
   if(list.childElementCount>limit)list.lastChild.remove()
   if(top)list.scrollTop=0
  }
  return saved
 }
 function updateFacility(online,commissioned){
  const previous=facility.events[0]
  const accepted=!commissioned||facility.add('guide_commissioned')
  const saved=supply(online)
  if(log===facility&&previous!==facility.events[0]){
   preview()
   if(dialog.open&&!document.hidden)refresh()
  }
  return accepted&&saved
 }
 function payday({due,paid,overview}){
  const key=paid<due?'payShort':'payFull',args={paid,due,variant:variant(key)}
  if(!overview){
   const text=eventText(key,args)
   show(text)
   return record(text)
  }
  const saved=facility.add(key,args)
  if(log===facility&&!document.hidden){
   preview()
   if(dialog.open)refresh()
  }
  return saved
 }
 return {record,show,view,updateFacility,payday,notice:text=>coins(message,text,true)}
}
