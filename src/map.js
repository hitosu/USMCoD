import {t,compact,money,number} from './i18n.js'
import {coins} from './coins.js?v=23'
import {line} from './tooltip.js?v=23'

const $=id=>document.getElementById(id)
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const minZoom=.25,maxZoom=1

export function facility(engine,drawPreview,plate){
 const plan=$('sitePlan'),world=$('mapWorld'),lab=$('enterLab')
 const points=new Map()
 let x=0,y=0,scale=1,base=0,origin,moved=false
 let signature,level,rate,income,seconds
 for(const id of ['siteTitle','liftLabel','plannedLabel'])$(id).textContent=t(id)
 for(const id of ['zoomIn','zoomOut','zoomFit','enterLab','facilityMap'])$(id).setAttribute('aria-label',t(id==='facilityMap'?'mapButton':id))
 function paint(){
  const w=plan.clientWidth,h=plan.clientHeight,unit=base*scale
  // Always leave a reachable part of the laboratory in the viewport.
  x=clamp(x,48-5*unit,w-unit-48)
  const edge=Math.min(48,unit*1.5)
  y=clamp(y,edge-7*unit,h-4*unit-edge)
  world.style.width=5*unit+'px'
  world.style.transform='translate('+x+'px,'+y+'px)'
  plan.style.backgroundSize=unit+'px '+unit+'px'
  plan.style.backgroundPosition=x+'px '+y+'px'
  $('zoomFit').textContent=Math.round(scale*100)+'%'
  $('zoomIn').disabled=scale>=maxZoom
  $('zoomOut').disabled=scale<=minZoom
 }
 function fit(){
  if(plan.hidden)return
  const w=plan.clientWidth,h=plan.clientHeight
  const narrow=w-5*(h-32)/7<2*($('siteTitle').offsetWidth+18)
  base=Math.min((w-20)/5,(h-(narrow?112:32))/7)
  scale=1
  x=(w-5*base)/2
  y=(h-7*base)/2
  paint()
 }
 function zoom(factor,cx=plan.clientWidth/2,cy=plan.clientHeight/2){
  const next=clamp(scale*factor,minZoom,maxZoom)
  x=cx+(x-cx)*next/scale
  y=cy+(y-cy)*next/scale
  scale=next
  paint()
 }
 new ResizeObserver(fit).observe(plan)
 // Keep the readout at native size until it reaches the room's inner walls.
 // Transforms don't affect the measured layout, so zooming back is lossless.
 const values=$('labValues')
 const fitValues=new ResizeObserver(()=>{
  if(plan.hidden||!values.offsetWidth)return
  const factor=Math.min(1,lab.clientWidth*.90/values.offsetWidth,lab.clientHeight*.88/values.offsetHeight)
  values.style.scale=String(factor)
 })
 fitValues.observe(lab)
 fitValues.observe(values,{box:'border-box'})
 $('zoomFit').onclick=fit
 $('zoomIn').onclick=()=>zoom(1.25)
 $('zoomOut').onclick=()=>zoom(.8)
 plan.onwheel=e=>{
  if(e.target.closest('#guide'))return
  e.preventDefault()
  const r=plan.getBoundingClientRect()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-200,200)*.002),e.clientX-r.left-plan.clientLeft,e.clientY-r.top-plan.clientTop)
 }
 function gesture(){
  const [a,b=a]=points.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
 }
 plan.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('#mapTools,#guide')||points.size>=2)return
  if(!points.size)moved=false
  else moved=true
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  origin=gesture()
  e.target.setPointerCapture(e.pointerId)
 }
 plan.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const p=gesture(),dx=p.x-origin.x,dy=p.y-origin.y
  if(!moved&&Math.hypot(dx,dy)<5)return
  moved=true
  x+=dx;y+=dy
  const r=plan.getBoundingClientRect()
  zoom(origin.d&&p.d?p.d/origin.d:1,p.x-r.left-plan.clientLeft,p.y-r.top-plan.clientTop)
  origin=p
 }
 plan.onpointerup=plan.onpointercancel=plan.onlostpointercapture=e=>{
  if(points.delete(e.pointerId)&&points.size)origin=gesture()
 }
 lab.onclick=e=>{
  if(!e.detail||!moved)engine.postMessage({type:'view',overview:false})
 }
 document.addEventListener('visibilitychange',()=>plan.classList.toggle('mapPaused',document.hidden))
 function open(visible){
  if(visible===!plan.hidden)return
  plan.hidden=!visible
  points.clear()
  if(visible)fit()
  $('facilityMap').setAttribute('aria-pressed',String(visible))
 }
 function update(s,output){
  if(plan.hidden)return
  const key=[s.artifactLevel,...s.levels].join('/')
  if(signature!==key){
   signature=key
   level=s.artifactLevel
   $('mapLevel').replaceChildren(plate(level))
   drawPreview($('labPreview'),s)
  }
  if(rate!==output){
   rate=output
   $('mapRate').textContent=t('energyRate',{n:compact(rate)})
   $('corridor').classList.toggle('powered',rate>0)
  }
 }
 function report(data){
  if(plan.hidden)return
  seconds=data.seconds
  income=data.income
  coins($('mapCash'),t('mapCoins',{sum:money(income)}),true)
 }
 function explain(el){
  if(el.closest('#plannedRoom'))return [line('title',t('plannedLabel')),t('plannedTip')]
  if(el.closest('#mapTools button'))return t(el.closest('button').id)
  if(el.closest('#enterLab'))return [
   line('title',t('object')+' · '+t('lv',{n:level})),
   line('output',t('energyRate',{n:number(Math.floor(rate))})),
   seconds?line('price',t('mapIncome',{n:seconds})+' · '+t('mapCoins',{sum:money(income)})):t('statsWaiting'),
   t('enterTip')]
  if(el.closest('#liftRoom'))return [line('title',t('liftLabel')),t('siteNote')]
  if(el.closest('#corridor'))return [line('title',t('corridor')),t('corridorTip'),line('output',t('energyRate',{n:number(Math.floor(rate))}))]
  if(el.closest('#siteTitle'))return t('mapHelp')
 }
 return {open,update,report,explain,get dragging(){return moved&&points.size>0}}
}
