import {payroll,paydayMs,salary} from './economy/model.mjs?v=23'
import {ARTIFACT,modules,workerRank} from './lab.js?v=63'
import {extra} from './production-log.js?v=4'
import {t,compact,locale,numberFormatter} from './i18n.js?v=51'
import {line,renderTip} from './tooltip.js?v=23'

const $=id=>document.getElementById(id)
const small=numberFormatter({maximumFractionDigits:2,roundingMode:'floor'})
const whole=new Intl.NumberFormat(locale,{maximumFractionDigits:0})
function reading(node,n){
 const value=Math.abs(n-Math.round(n))<1e-8?Math.round(n):n
 node.textContent=value>=1000?compact(value):value>0&&value<.01?'<0.01':small(value)
 node.dataset.exact=whole.format(Math.floor(n))
}
function balance(cell,inflow,outflow){
 // Remove subtraction noise before flooring the displayed hundredths.
 const net=Number((inflow-outflow).toPrecision(15))
 const sign=net>0?'+':net<0?'−':''
 reading(cell,Math.abs(net))
 cell.dataset.sign=sign
 cell.textContent=sign+cell.textContent
}
function node(tag,text){
 const el=document.createElement(tag)
 if(text!==undefined)el.textContent=text
 return el
}
function plot(figure,samples,average){
 reading(figure.querySelector('b'),average)
 const canvas=figure.querySelector('canvas'),g=canvas.getContext('2d')
 const {width,height}=canvas,peak=Math.max(1,...samples)
 g.clearRect(0,0,width,height)
 g.fillStyle='#263e51'
 for(let x=0;x<width;x+=width/4)g.fillRect(x,0,1,height)
 for(let y=height-2;y>=0;y-=height/3)g.fillRect(0,y,width,2)
 g.fillStyle=getComputedStyle(figure).color
 samples.forEach((v,i)=>{
  const h=v?Math.max(2,Math.round(v/peak*(height-6))):0
  g.fillRect(width-(samples.length-i)*12,height-h,10,h)
 })
}

export function payrollBreakdown(s){
 const total=payroll(s.model)
 const reserve=s.crew.reduce((sum,w)=>sum+(w.job<0?salary(w.level):0),0)
 return {total,reserve,room:total-reserve}
}

export function statistics(engine,{icon,portrait,plate,name,story,overtimeTip,actions,explain,stationInfo}){
 const dialog=$('production'),button=$('statistics'),body=$('roomReport').querySelector('tbody')
 const cursor=$('cursor'),cursorHome=cursor.parentNode
 for(const key of ['statsTitle','statsStation','statsCrew','statsEnergy','statsCash','statsTotal','statsHelp','statsNote','statsUpgrade','statsTrain'])$(key).textContent=t(key)
 $('energyCol').textContent=t('statsEnergy')
 $('cashCol').textContent=t('statsCash')
 button.setAttribute('aria-label',t('statsTitle'))
 $('closeStats').setAttribute('aria-label',t('closeStats'))
 let timer,rows,signature,overview=false
 let payState
 for(const row of [$('facilityPayroll'),$('roomPayroll')]){
  row.cells[0].textContent=t('wageTitle')
  inspect(row,()=>{
   const {total,reserve,room}=payrollBreakdown(payState)
   const seconds=Math.ceil((paydayMs-payState.model.payrollMs)/1000)
   return [line('title',t('wageTotal',{n:overview?total:room})),
    overview&&line('price',t('wageReserve',{n:reserve})),
    total>0&&line('stat',t('wageNext',{n:seconds})),
    t('wageRule'),overview&&t('facilityWageScope'),
    t('wageLimit'),line('story',t('wageMotto'))]
  })
 }
 function updatePay(s){
  payState=s
  if(!dialog.open||document.hidden)return
  const {total,room}=payrollBreakdown(s)
  const row=$(overview?'facilityPayroll':'roomPayroll')
  if(overview)reading(row.cells[2],total/60)
  balance(row.cells[3],0,(overview?total:room)/60)
  if(active===row)renderTip(tip,row.tipContent())
 }
 const panel=$('facilityReport')
 const energyTrend=dialog.querySelector('.energyTrend'),cashTrend=dialog.querySelector('.cashTrend')
 const history=[]
 let sampledAt=0,rates
 for(const id of ['facilityResource','facilityIncome','facilityExpense','facilityBalance','facilityEnergy','facilityCoins'])$(id).textContent=t(id)
 function setOverview(value){
  if(value===overview)return
  if(dialog.open)dialog.close()
  overview=value
  hide()
  clearInterval(timer)
  dialog.classList.toggle('facilityStats',overview)
  panel.hidden=!overview
  $('roomReport').hidden=overview
  $('statsTitle').textContent=t(overview?'facilityStatsTitle':'statsTitle')
  button.setAttribute('aria-label',t(overview?'facilityStatsTip':'statsTitle'))
  history.length=0
  sampledAt=performance.now()
  rates=null
  $('statsWindow').textContent=t('statsWaiting')
  plot(energyTrend,[],0)
  plot(cashTrend,[],0)
 }
 function facilityRates(summary){
  // The map uses constant rates between worker updates, including hidden tabs.
  const now=performance.now(),seconds=Math.floor((now-sampledAt)/1000)
  if(rates&&seconds>0){
   for(let i=0;i<Math.min(seconds,60);i++)history.push(rates)
   if(history.length>60)history.splice(0,history.length-60)
   sampledAt+=seconds*1000
  }
  rates=summary
  if(dialog.open)renderFacility()
 }
 function renderFacility(){
  if(!rates||document.hidden)return
  const {output:supply,consumption=0,income,automaticExpense=0}=rates
  $('statsWindow').textContent=history.length?t('statsWindow',{n:history.length}):t('statsWaiting')
  plot(energyTrend,history.map(row=>row.output),supply)
  plot(cashTrend,history.map(row=>row.income),income)
  reading($('supplyValue'),supply)
  reading($('demandValue'),consumption)
  reading($('incomeValue'),income)
  reading($('expenseValue'),automaticExpense)
  balance($('energyBalance'),supply,consumption)
  balance($('coinBalance'),income,automaticExpense)
 }
 const tip=node('div')
 tip.id='operatorInfo'
 tip.role='tooltip'
 tip.hidden=true
 dialog.append(tip)
 let active
 function hide(){
  active?.removeAttribute('aria-describedby')
  active=null
  tip.hidden=true
 }
 function showInfo(control,lines){
  hide()
  active=control
  tip.classList.toggle('readingTip',control.classList.contains('statsReading'))
  control.setAttribute('aria-describedby',tip.id)
  renderTip(tip,lines)
  tip.hidden=false
  tip.scrollTop=0
  positionInfo(control)
 }
 function positionInfo(control){
  const box=control.getBoundingClientRect()
  const width=document.documentElement.clientWidth,height=window.innerHeight
  const w=tip.offsetWidth,h=tip.offsetHeight
  const beside=control.classList.contains('stationLabel')&&box.right+w+12<=width
  const left=beside?box.right+6:box.left+(box.width-w)/2
  const top=beside?box.top+(box.height-h)/2:box.top>h+10?box.top-h-6:box.bottom+6
  tip.style.left=Math.max(6,Math.min(width-w-6,left))+'px'
  tip.style.top=Math.max(6,Math.min(height-h-6,top))+'px'
 }
 function inspect(control,content){
  control.tipContent=content
  const show=()=>showInfo(control,content())
  control.onpointerenter=e=>{if(e.pointerType==='mouse')show()}
  control.onpointerleave=e=>{if(e.pointerType==='mouse'&&active===control&&e.relatedTarget!==tip&&!tip.contains(e.relatedTarget))hide()}
  control.onfocus=()=>{if(control.matches(':focus-visible'))show()}
  control.onblur=()=>{if(active===control)hide()}
  control.onclick=e=>{if(e.pointerType==='touch'&&active===control)hide();else show()}
 }
 function readingInfo(control){
  const cash=control.classList.contains('outCash')
  const sign=control.dataset.sign??''
  return [line('title',t(cash?'statsCash':'statsEnergy')),line(sign==='−'?'warning':cash?'price':'stat',sign+(cash?'🪙':'')+control.dataset.exact),
   control.id==='expenseValue'&&t('automaticExpenseTip')]
 }
 function bindReading(control,kind){
  control.classList.add('statsReading',kind)
  control.tabIndex=0
  inspect(control,()=>readingInfo(control))
 }
 for(const id of ['supplyValue','demandValue','energyBalance'])bindReading($(id),'outRate')
 for(const id of ['incomeValue','expenseValue','coinBalance'])bindReading($(id),'outCash')
 const [output,income]=dialog.querySelectorAll('tfoot td')
 bindReading(output,'outRate')
 bindReading(income,'outCash')
 bindReading(dialog.querySelector('.energyTrend b'),'outRate')
 bindReading(dialog.querySelector('.cashTrend b'),'outCash')
 function operator(w,m){
  const person=node('button'),rank=workerRank(w,m.aura,m.mentees)
  person.type='button'
  person.className='statsPerson'
  person.setAttribute('aria-label',t('workerHeading',{name:name(w),n:rank}))
  person.append(plate(rank),portrait(w))
  inspect(person,()=>[
    line('title',t('workerHeading',{name:name(w),n:rank})),
    rank!==w.level&&line('person',t('boosted',{base:w.level,aura:rank-w.level,total:rank})),
    line('price',t('wagePersonal',{n:salary(w.level)})),...overtimeTip(w),w.running&&line('warning',t('returning')),line('story',story(w))
  ])
  return person
 }
 tip.onpointerleave=e=>{if(e.pointerType==='mouse')hide()}
 dialog.addEventListener('pointerdown',e=>{
  if(tip.contains(e.target)){e.preventDefault();return}
  if(!e.target.closest('.statsPerson,button.stationLabel,.statsReading,.payrollRow'))hide()
 })
 dialog.addEventListener('cancel',e=>{if(active){e.preventDefault();hide()}})
 dialog.addEventListener('close',()=>{
  hide()
  if(!dialog.open)cursorHome.append(cursor)
 })
 dialog.querySelector('.statsScroll').addEventListener('scroll',hide)
 window.addEventListener('resize',()=>{if(active)positionInfo(active)})
 function request(){
  if(!overview&&dialog.open&&!document.hidden)engine.postMessage({type:'performance'})
 }
 function watch(){
  clearInterval(timer)
  if(overview||!dialog.open||document.hidden)return
  request()
  timer=setInterval(request,1000)
 }
 document.addEventListener('visibilitychange',watch)
 button.onclick=()=>{
  signature=null
  // The modal top layer sits above even a fixed cursor on the page.
  if(overview)renderFacility()
  dialog.append(cursor)
  dialog.showModal()
  if(payState)updatePay(payState)
  dialog.querySelector('.statsScroll').scrollTop=0
  watch()
 }
 $('closeStats').onclick=()=>dialog.close()
 dialog.addEventListener('close',watch)
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 function build(s,m,includeExtra){
  if(active&&body.contains(active))hide()
  rows=new Map()
  const fragment=document.createDocumentFragment()
  for(const i of [ARTIFACT,...modules.keys(),extra]){
   const level=i===ARTIFACT?s.artifactLevel:s.levels[i]
   if(i===extra?!includeExtra:!level)continue
   const row=node('tr'),label=node('th'),team=node('td')
   label.scope='row'
   const title=node(i===extra?'div':'button')
   title.className='stationLabel'
   if(i===extra)title.textContent=t('statsExtra')
   else{
    title.type='button'
    inspect(title,()=>stationInfo(i))
    const text=node('span',t(i===ARTIFACT?'artifact':modules[i][0]))
    const crew=s.crew.filter(w=>w.job===i&&!w.held)
    if(s.paused?.[i])text.append(node('small',t('paused')))
    title.append(plate(level),icon(i,level),text)
    if(i===ARTIFACT)crew.sort((a,b)=>a.slot-b.slot)
    for(const w of crew)team.append(operator(w,m))
    if(!crew.length)team.append(node('small',t('vacant')))
   }
   label.append(title)
   const energy=node('td'),cash=node('td')
   bindReading(energy,'outRate')
   bindReading(cash,'outCash')
   const up=node('td'),train=node('td')
   up.className=train.className='statsAction'
   row.append(label,team,energy,cash,up,train)
   if(i!==extra){
    up.dataset.label=t('statsUpgrade')
    train.dataset.label=t('statsTrain')
    for(const b of actions(up,train,i,level)){
     b.onpointerenter=e=>{if(e.pointerType==='mouse')showInfo(b,explain(b))}
     b.onfocus=()=>{if(b.matches(':focus-visible'))showInfo(b,explain(b))}
     b.onblur=b.onpointerleave=()=>{if(active===b)hide()}
    }
   }
   rows.set(i,{energy,cash})
   fragment.append(row)
  }
  body.replaceChildren(fragment)
 }
 function render(data,s,m){
  if(overview||!dialog.open||document.hidden)return
  const {seconds,total,energy,cash,energyRate,cashRate}=data
  const hasExtra=!!(total.energy[extra]||total.cash[extra])
  const key=JSON.stringify([s.artifactLevel,s.levels,s.paused,m.aura,m.mentees,hasExtra,s.crew.filter(w=>w.job>=0)])
  if(signature!==key){build(s,m,hasExtra);signature=key}
  $('statsWindow').textContent=seconds?t('statsWindow',{n:seconds}):t('statsWaiting')
  for(const [i,cells] of rows){
   reading(cells.energy,total.energy[i])
   reading(cells.cash,total.cash[i])
  }
  reading(output,energyRate);balance(income,cashRate,payrollBreakdown(s).room/60)
  plot(dialog.querySelector('.energyTrend'),energy,energyRate)
  plot(dialog.querySelector('.cashTrend'),cash,cashRate)
  if(active){
   renderTip(tip,active.tipContent?active.tipContent():explain(active))
   positionInfo(active)
  }
 }
 function refreshUpgradeTip(){
  if(active?.dataset.upgrade!==undefined)showInfo(active,explain(active))
 }
 return {dialog,render,request,updatePay,refreshUpgradeTip,setOverview,facilityRates}
}
