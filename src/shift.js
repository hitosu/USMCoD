import {displayName} from './personnel-names.js'
import {t,number,compact,numberFormatter} from './i18n.js?v=29'
import {line,change,renderTip} from './tooltip.js'
import {modules,ARTIFACT,price} from './lab.js?v=63'
import {metrics,station,requirement,available,testRoom,salesQuote} from './economy/play.mjs?v=24'
import {sellerAdjustment,mentorSlots,mentorTargets,mentoredIds,configure,skillRanks,machineAI,capacity,heatPerLevel,heatPerClick,pulse,buffers,val,valvePower,blockBonus,extraction,layerGrowth,dischargeValue} from './economy/model.mjs?v=23'

const fmt=numberFormatter({maximumFractionDigits:2,roundingMode:'floor'})
export function effect(i,n,monolith=1){
 if(!n)return '—'
 switch(i){
  case 0:return '+'+compact(extraction(n,monolith))+' E/s'
  case 1:return '+'+compact(capacity[Math.min(10,n)]*1.2**Math.max(0,n-10))+' E · +'+5*Math.min(n,10)+'%'
  case 2:return '+'+n+' '+t('powerPer')
  case 3:return '−'+n*heatPerLevel+' '+t('coolPer')
  case 4:return '×'+fmt(val(pulse,n,.1))
  case 5:{
   const adjustment=sellerAdjustment(n)
   const price=adjustment>0?t('surplusPremium',{n:adjustment}):adjustment===0?t('noFee'):t('feeLabel')+' '+number(-adjustment)+'%'
   return price+(n>=3?' · '+t('blockPay',{n:blockBonus(n)+(n>=10?2:0)}):'')
  }
  case 6:return t('layerGrowth',{n:Math.round(layerGrowth(n,monolith)*100)})
  case 7:return t('relayEffect',{n:1+Math.floor(n/10)})
  case 8:return '+'+compact(val(buffers,n,1500))+' E'
 }
}
export function clearance(s){
 return modules.map((_,i)=>i).filter(i=>i!==7&&!s.levels[i]&&!available(s,i)).sort((a,b)=>requirement(a)-requirement(b))[0]
}
export function clearanceTip(s,i){
 const key=modules[i][0]
 return [line('title',t(key)+' · '+t('lv',{n:1})),line('bonus',t('preview_'+key)),
  line('price',t('previewPrice',{sum:'🪙'+number(price(i,0))})),
  t('previewGoal',{n:requirement(i)})+' '+t('baseTip'),i===3?t('previewValve'):null]
}
export function clearanceCard(s,i,icon,expanded){
 const card=document.createElement('details'),header=document.createElement('summary')
 card.id='clearance'
 card.dataset.next=i
 card.open=expanded
 header.innerHTML='<canvas width="112" height="112"></canvas><small></small><strong></strong><span class="accessMeter"><i></i></span><span class="accessCount"></span>'
 icon(header.querySelector('canvas').getContext('2d'),i,1)
 header.querySelector('small').textContent=t('nextAccess')
 header.querySelector('strong').textContent=t(modules[i][0])
 header.querySelector('i').style.width=Math.min(100,100*s.model.peak/requirement(i))+'%'
 header.querySelector('.accessCount').textContent=fmt(s.model.peak)+' / '+requirement(i)+' E/s'
 const body=document.createElement('div')
 renderTip(body,clearanceTip(s,i).slice(1))
 card.ontoggle=()=>{
  if(card.open&&!expanded&&card.isConnected)card.scrollIntoView({block:'start',inline:'nearest'})
 }
 card.append(header,body)
 return card
}
function readout(r,i){
 const seconds=end=>end>r.time?' · '+Math.ceil((end-r.time)/10)+' '+t('secondsUnit'):''
 switch(i){
  case 0:return t('extractOutput',{n:fmt(r.extract*(r.boostEnd>r.time?2:1))})+seconds(r.boostEnd)
  case 1:return compact(r.e)+' / '+compact(r.max)+' E'
  case 2:return t('heat')+' '+(r.hot?Math.ceil(r.heat):Math.floor(r.heat))+'%'
  case 3:return t('heat')+' '+(r.hot?Math.ceil(r.heat):Math.floor(r.heat))+'%'+(r.q[4]>=7?' · '+t('coldReserve')+' '+fmt(r.cold)+'/30':'')
  case 4:return t('pulse')+' '+Math.floor(r.cells)+' / '+(r.q[5]>=7?200:100)+seconds(r.time<r.end?r.end:r.ready)
  case 5:return t('stamp')+seconds(r.time<r.contract?r.contract:r.stamp)+' · ×'+fmt(r.net*(r.time<r.contract?1.1:1))
  case 6:return t('layerReadout',{layers:r.layers,n:compact(Math.floor(dischargeValue(r)))})
  case 7:return t('relayEffect',{n:r.signal})
  case 8:return t('buffer')+' '+number(Math.floor(r.buf))+' / '+number(Math.floor(r.limit))+' E'
 }
}
export function describeStation(s,m,i){
 const r=s.model
 if(i===ARTIFACT)return [line('title',t('artifactLevel',{n:r.h[0]})),fmt(r.rate)+' × '+fmt((m.unit+m.cap)*m.pulse)+' '+t('powerPer'),line('output',fmt(m.actual)+' E/s'),t('manualTip')]
 const ai=machineAI(s.levels[i])
 const thermal=(i===2||i===3)&&r.amp>0&&!r.hot
 const balance=r.autoHeat-r.cool
 return [line('title',t(modules[i][0])+' · '+t('lv',{n:s.levels[i]})),
 m.levels[i]&&line('base',t('workingStage')+' '+m.levels[i]),
 ai?line('person',t(m.bonus[i]||!m.levels[i]?'aiStandby':'aiFallback',{rank:ai})):null,
 m.levels[i]?line('output',i===0?t('extractOutput',{n:fmt(m.extract)}):(i===2?t('ampGain',{gain:fmt(m.unit-1)}):effect(i,m.levels[i],r.h[0]))+(i===7?'':' · '+readout(r,i))):line('warning',t(s.paused?.[i]?'paused':'vacant')),
 (i===2||i===3)&&r.hot&&line('warning',t('thermalOff')),
 i===2&&m.levels[i]&&line('base',t('heatPenalty',{n:r.recovery})),
 thermal&&line('base',t('thermalBalance',{cool:r.cool,amp:r.autoHeat})),
 thermal&&r.rate>0&&line(balance>0?'warning':'bonus',t(balance>0?'coolingShort':balance<0?'coolingOK':'coolingEven')),
 thermal&&line('base',t('manualHeat',{n:heatPerClick})),
 i===3&&r.q[4]>=5&&line('bonus',t('valve',{n:valvePower(r.stage[4],r.q[2])})),
 !!m.bonus[i]&&line('bonus',t('bonusLocal')+' +'+fmt(m.bonus[i])+'%')]
}
export function mentorTip(s,m,id){
 const r=s.model,worker=r.crew.find(w=>w.id===id),slots=mentorSlots(r.stage[8])
 if(!worker||!slots)return t('noMentor')
 const w=s.crew.find(w=>w.id===id),i=w.job,j=worker.job
 const active=mentoredIds(r).includes(id),mentees=mentorTargets(r,id)
 if(j<0||j===8)return active?[displayName(w),t('mentorRemove')]:t('noMentor')
 const title=line('title',displayName(w)+' · '+t(i===ARTIFACT?'artifact':modules[i][0])+' · '+t('lv',{n:r.h[j]}))
 if(!mentees)return [title,line('warning',t('mentorFull'))]
 const preview={...r,crew:r.crew.map(a=>({...a})),mentees}
 configure(preview)
 const projected=metrics({model:preview})
 const left=m,right=projected
 const rank=worker.effective
 const rows=[title,change(t('mentorRank'),rank,rank+(active?-1:1))]
 const unlock=(job,n)=>job>0&&job!==8&&skillRanks.includes(n)&&n<10&&!(job===9&&n===5)
 if(i===ARTIFACT){
  rows.push(change(t('workRate'),fmt(left.speeds[id]),fmt(right.speeds[id])))
 }else{
  const base=left.levels[i],target=right.levels[i]
  rows.push(change(t('workingStage'),base,target),line('output',effect(i,base)+(base===target?'':' → '+effect(i,target))))
  if(left.bonus[i]!==right.bonus[i])rows.push(change(t('bonusLocal'),fmt(left.bonus[i])+'%',fmt(right.bonus[i])+'%'))
  if(target>base&&unlock(j,target))rows.push(line('bonus',t('mentorSkill'+j+'_'+target)))
 }
 if(active){
  if(unlock(j,r.q[j])&&r.q[j]>preview.q[j])rows.push(line('warning',t('mentorLoss',{effect:t('mentorLoss'+j+'_'+r.q[j])})))
  for(const row of rows)if(row.before!==undefined)row.loss=true
  rows.push(line('person',t('mentorRemove')))
 }
 return rows
}
// Keep signs, multipliers and compact suffixes attached to their values.
export function stationValues(text,i){
 const parts=text.split(/([+−×]?\d+(?:(?:[,.\u00a0\u202f]\d+| \d{3}(?!\d)))*(?:%|[KMGTPEZY](?!\w))?)/u)
 return parts.map((value,k)=>{
  if(k%2===0)return {value}
  let tone='stat'
  if(value.startsWith('+')||value.startsWith('−')&&i===3)tone='bonus'
  else if(i===5&&value.endsWith('%'))tone='warning'
  else if(value.startsWith('×')){
   const factor=Number(value.slice(1))
   if(factor!==1)tone=factor<1?'warning':'bonus'
  }else if((i===2||i===3)&&value.endsWith('%')&&parseInt(value)>=90)tone='warning'
  return {value,tone}
 })
}
export function stationNumbers(node,text,i){
 if(node.dataset.readout===text)return
 node.dataset.readout=text
 node.replaceChildren(...stationValues(text,i).map(({value,tone})=>{
  if(!tone)return value
  const span=document.createElement('span')
  span.className='tip-'+tone
  span.textContent=value
  return span
 }))
}
export function stationControls(parent,s,i,button,send){
 const r=s.model,q=r.q[station[i]],ai=machineAI(s.levels[i])
 if(ai&&q){
  const status=document.createElement('small')
  stationNumbers(status,t('aiRank',{rank:ai}),i)
  parent.append(status)
 }
 if(!q)return
 const meter=document.createElement('small')
 meter.id='operating'
 meter.hidden=i===7
 parent.append(meter)
 const add=(key,id='',on)=>{
  const b=button(parent,t(key),()=>key==='splitSale'?send('split'):send('ability',i,id),'mint')
  if(on!==undefined)b.setAttribute('aria-pressed',String(!!on))
  delete b.dataset.cost
  b.dataset.ability=key
 }
 if(i===1&&q>=5)add('splitSale')
 if(i===2)add('vent')
 if(i===4){
  add('fire')
  if(q>=5)add('pulseAuto','auto',!r.holdFire)
  if(q>=7)add('bridge','bridge',r.bridge)
 }
 if(i===5&&q>=5)add('stamp')
 if(i===8){
  const gauge=document.createElement('meter')
  gauge.id='bufferGauge'
  gauge.setAttribute('aria-labelledby','operating')
  parent.append(gauge)
  add('charge')
  if(q>=3)add(r.bufferFirst?'firstBuffer':'firstBattery','priority')
  if(q>=7)add('routePulse','route',r.precharge)
 }
 if(i===7&&r.stage[8]>=5){
  const selected=mentoredIds(r),label=document.createElement('small')
  label.textContent=t('mentorExplain',{used:selected.length,n:mentorSlots(r.stage[8])})
  parent.append(label)
  for(const w of s.crew){
   const active=selected.includes(w.id)
   if(!active&&!r.crew.some(a=>a.id===w.id&&a.job>=0&&a.job!==8))continue
   const b=button(parent,'',()=>send('ability',i,w.id),active?'mint':'')
   b.textContent=(active?'✓ ':'')+displayName(w)+(w.job<0?'':' · '+t(w.job===ARTIFACT?'artifact':modules[w.job][0]))
   if(!active&&selected.length>=mentorSlots(r.stage[8]))b.dataset.count='0'
   b.dataset.ability='mentor'
   b.dataset.mentor=w.id
   b.setAttribute('aria-pressed',String(active))
  }
 }
}
export function refreshStation(s,i){
 if(!Number.isInteger(i)||i<0||i>=modules.length)return
 const meter=document.getElementById('operating')
 if(!meter)return
 const r=s.model
 stationNumbers(meter,readout(r,i),i)
 if(i===8){
  const gauge=document.getElementById('bufferGauge')
  gauge.max=r.limit||1
  gauge.value=r.buf
 }
 for(const b of meter.parentNode.querySelectorAll('[data-ability]')){
  switch(b.dataset.ability){
   case 'vent':b.disabled=!r.heat;break
   case 'fire':b.disabled=r.time<r.ready||r.cells<100;break
   case 'stamp':b.disabled=r.time<r.stamp;break
   case 'charge':b.disabled=!r.e||r.buf>=r.limit;break
   case 'splitSale':b.disabled=!salesQuote(s,true);break
  }
 }
}
export function loadReport(s,target,rerun){
 const samples=[]
 const test=testRoom(s,target,3600,samples)
 document.getElementById('handoverArea').hidden=!test.ok||!!s.handedOver
 const rows=[line('title',t('loadGoal',{out:fmt(test.output),target})),t('autoOnly')]
 for(const [peak,demand] of [[220,150],[400,350],[700,750],[0,target]]){
  if(s.model.peak<peak)continue
  const result=demand===target?test:testRoom(s,demand,120)
  const text=result.ok?'✓ '+t('remaining')+' '+compact(result.min)+' E':result.shortage!=null?t('outage',{n:result.shortage}):t('unstable')
  rows.push(line(result.ok?'bonus':'warning',demand+' E/s · '+text))
 }
 rows.push(test.ok?line('bonus',t('stable')):line('warning',t(test.shortage==null?'fallingTip':test.shortage<10?'testEmptyTip':'gapTip')))
 if(s.model.stage[9]){
  const without={...s.model,h:s.model.h.slice(),buf:0}
  without.h[9]=0
  const baseline=testRoom({...s,model:without},target,3600)
  rows.push(line('output',t('bufferCompare',{amount:compact(s.model.buf),before:baseline.ok?t('stable'):baseline.shortage!=null?t('outage',{n:baseline.shortage}):t('unstable')})))
 }
 const details=document.getElementById('loadDetails')
 details.replaceChildren()
 details.tipKey=null
 renderTip(details,rows)
 const chart=document.createElement('figure')
 chart.className='reserveTrace '+(test.ok?'passed':'failed')
 const peak=Math.max(1,...samples)
 const points=samples.map((v,i)=>[i*400/(samples.length-1),76-72*v/peak].join(',')).join(' ')
 const end=test.shortage??3600
 const clock=Math.floor(end/60)+':'+String(Math.floor(end%60)).padStart(2,'0')
 chart.innerHTML='<figcaption></figcaption><svg aria-hidden="true" viewBox="0 0 400 80" preserveAspectRatio="none"><polygon points="0,80 '+points+' 400,80" fill="currentColor" opacity=".14"/><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points+'"/></svg>'
 chart.firstChild.textContent=t('reserveTrace',{n:compact(Math.max(...samples)),time:clock})
 details.children[1].after(chart)
 details.scrollTop=0
 const again=document.createElement('button')
 again.textContent=t('testNow')
 again.onclick=rerun
 details.append(again)
}
