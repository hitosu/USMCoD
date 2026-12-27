import {coins} from './coins.js?v=23'
import {t,locale} from './i18n.js'
import {journalNames} from './personnel-names.js'
const limit=100
// Draw each incident once per cycle, even if the other pickup type intervenes.
export function pickupNotes(random=Math.random){
 const pools={coin:[],bolt:[]}
 const last={}
 return type=>{
  const pool=pools[type]
  if(!pool.length)for(let i=0;i<8;i++)pool.push(i)
  const choices=pool.filter(i=>i!==last[type])
  last[type]=choices[Math.floor(random()*choices.length)]
  pool.splice(pool.indexOf(last[type]),1)
  return t(type+'Note'+last[type])
 }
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
 return {events,add(text){
  events.unshift({at:Date.now(),text})
  if(events.length>limit)events.pop()
  try{storage.setItem(key,JSON.stringify(events))}catch{return false}
  return true
 }}
}

export function journalBooks(storage,key){
 const room=historyFor(storage,key+'.journal')
 // Store event keys so the facility history follows language changes.
 const eventKeys=['handedOver','supplyOnline','supplyOffline']
 const facility=historyFor(storage,key+'.facilityJournal',key=>eventKeys.includes(key))
 function supply(online){
  const status=online?'supplyOnline':'supplyOffline'
  if(facility.events[0]?.text===status)return true
  return facility.add(status)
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
  coins(message,log===room?roomMessage:event?t(event.text):t('siteTitle'),true)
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
  coins(message,log===facility?t(event.text):journalNames(event.text))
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
 function record(text){
  const saved=room.add(text)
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
  const accepted=!commissioned||facility.add('handedOver')
  const saved=supply(online)
  if(log===facility&&previous!==facility.events[0]){
   preview()
   if(dialog.open&&!document.hidden)refresh()
  }
  return accepted&&saved
 }
 return {record,show,view,updateFacility,notice:text=>coins(message,text,true)}
}
