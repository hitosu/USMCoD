import {t,number,compact,numberFormatter} from './i18n.js'
import {line,renderTip} from './tooltip.js'
import {modules,ARTIFACT} from './lab.js'
import {station,requirement,available,testRoom,salesQuote} from './economy/play.mjs'
import {machineAI,capacity,heatPerLevel,heatPerClick,pulse,checks,buffers,val,valvePower,blockBonus,recoveryBonus,capacitorYield} from './economy/model.mjs'

const fmt=numberFormatter({maximumFractionDigits:2,roundingMode:'floor'})
export function effect(i,n){
 if(!n)return '—'
 switch(i){
  case 0:return t('intervalLabel')+' '+Math.max(1,Math.ceil(checks[Math.min(10,n)]*.95**Math.max(0,n-10)))/10+' '+t('secondsUnit')+' · '+t('recoveryCut',{n:fmt(recoveryBonus(n))})
  case 1:return '+'+compact(capacity[Math.min(10,n)]*1.2**Math.max(0,n-10))+' E · +'+5*Math.min(n,10)+'%'
  case 2:return '+'+n+' '+t('powerPer')
  case 3:return '−'+n*heatPerLevel+' '+t('coolPer')
  case 4:return '×'+fmt(val(pulse,n,.1))
  case 5:return t('feeLabel')+' '+number(100*2**-n)+'%'+(n>=3?' · '+t('blockPay',{n:blockBonus(n)}):'')
  case 6:return '+'+capacitorYield(n)+' '+t('powerPer')
  case 7:return '+'+(1+Math.floor(n/10))
  case 8:return '+'+compact(val(buffers,n,1500))+' E'
 }
}
export function clearance(s){
 const i=modules.map((_,i)=>i).filter(i=>!available(s,i)).sort((a,b)=>requirement(a)-requirement(b))[0]
 return i===undefined?'':t('nextAccess')+' · '+t(modules[i][0])+'<br>'+t('basePower')+' '+fmt(s.model.base)+' / '+requirement(i)+' E/s'
}
function readout(r,i){
 const seconds=end=>end>r.time?' · '+Math.ceil((end-r.time)/10)+' '+t('secondsUnit'):''
 switch(i){
  case 0:return t('intervalLabel')+' '+r.interval/10+' '+t('secondsUnit')
  case 1:return compact(r.e)+' / '+compact(r.max)+' E'
  case 2:return t('heat')+' '+Math.floor(r.heat)+'%'
  case 3:return t('heat')+' '+Math.floor(r.heat)+'%'+(r.q[4]>=7?' · '+t('coldReserve')+' '+fmt(r.cold)+'/30':'')
  case 4:return t('pulse')+' '+Math.floor(r.cells)+' / '+(r.q[5]>=7?200:100)+seconds(r.time<r.end?r.end:r.ready)
  case 5:return t('stamp')+seconds(r.time<r.contract?r.contract:r.stamp)+' · ×'+fmt(r.net*(r.time<r.contract?1.1:1))+(r.q[3]>=10?' · +2':'')
  case 6:return t('threshold')+' '+compact(r.on)+' E · '+t(r.cap?'onState':'offState')
  case 7:return '+'+r.signal
  case 8:return t('buffer')+' '+compact(r.buf)+' / '+compact(r.limit)+' E'
 }
}
export function describeStation(s,m,i){
 const r=s.model
 if(i===ARTIFACT)return [line('title',t('artifactLevel',{n:r.h[0]})),fmt(r.rate)+' × '+fmt((m.unit+m.cap)*m.pulse)+' '+t('powerPer'),line('output',fmt(m.actual)+' E/s'),t('manualTip')]
 const ai=machineAI(s.levels[i]),j=station[i]
 const thermal=(i===2||i===3)&&r.amp>0
 const balance=r.autoHeat-r.cool
 return [line('title',t(modules[i][0])+' · '+t('lv',{n:s.levels[i]})),
 line('base',t('workingStage')+' '+m.levels[i]+' · '+t('rankSkill')+' '+r.q[j]),
 ai?line('person',(m.bonus[i]?t('releases')+' · '+t('aiLabel'):t('readyAI'))+' '+ai):null,
 m.levels[i]?line('output',(i===2?t('ampGain',{gain:fmt(m.unit-1)}):effect(i,m.levels[i]))+' · '+readout(r,i)):line('warning',t(s.paused?.[i]?'paused':'vacant')),
 i===2&&m.levels[i]&&line('base',t('heatPenalty',{loss:100*(1-r.derate)})),
 thermal&&line('base',t('thermalBalance',{cool:r.cool,amp:r.autoHeat})),
 thermal&&r.rate>0&&line(balance>0?'warning':'bonus',t(balance>0?'coolingShort':balance<0?'coolingOK':'coolingEven')),
 thermal&&line('base',t('manualHeat',{n:heatPerClick})),
 i===3&&r.q[4]>=5&&line('bonus',t('valve',{n:valvePower(r.stage[4],r.q[2])})),
 !!m.bonus[i]&&line('bonus',t('bonusLocal')+' +'+fmt(m.bonus[i])+'%')]
}
export function stationControls(parent,s,i,button,send){
 const r=s.model,q=r.q[station[i]],ai=machineAI(s.levels[i])
 const status=document.createElement('small')
 status.textContent=q?((ai?t('aiLabel')+' '+ai+' · ':'')+t('rankSkill')+' '+q):t('needsOperator')
 parent.append(status)
 if(!q)return
 const meter=document.createElement('small')
 meter.id='operating'
 parent.append(meter)
 const add=(key,id='',on)=>{
  const label=t(key)+(on===undefined?'':' · '+t(on?'onState':'offState'))
  const b=button(parent,label,()=>key==='splitSale'?send('split'):send('ability',i,id),'mint')
  delete b.dataset.cost
  b.dataset.ability=key
 }
 if(i===1&&q>=5)add('splitSale')
 if(i===2)add('vent')
 if(i===3&&q>=10)add('cold','pipe',r.pipe)
 if(i===4){
  add('fire')
  if(q>=5)add('pulseAuto','auto',!r.holdFire)
  if(q>=7)add('bridge','bridge',r.bridge)
 }
 if(i===5&&q>=5)add('stamp')
 if(i===0&&q>=5)add('splitRule','split',r.split)
 if(i===8){
  add('charge')
  if(q>=3)add(r.protect?'protect':r.bufferFirst?'firstBuffer':'firstBattery','priority')
  if(q>=7)add('routePulse','route',r.precharge)
 }
 if(i===7&&r.stage[8]>=5)for(const [k,[title]] of modules.entries()){
  if(k===7||!r.crew.some(w=>w.job===station[k]))continue
  const b=button(parent,t('mentor')+' · '+t(title),()=>send('ability',i,station[k]),r.mentor.slice(0,r.stage[8]>=10?2:1).includes(station[k])?'mint':'')
  b.dataset.ability='mentor'
 }
}
export function refreshStation(s,i){
 const meter=document.getElementById('operating')
 if(!meter)return
 const r=s.model
 meter.textContent=readout(r,i)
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
 for(const [peak,demand] of [[220,150],[400,350],[750,750],[0,target]]){
  if(s.model.peak<peak)continue
  const result=demand===target?test:testRoom(s,demand,120)
  const text=result.ok?'✓ '+t('remaining')+' '+compact(result.min)+' E':result.shortage!=null?t('outage',{n:result.shortage}):t('unstable')
  rows.push(line(result.ok?'bonus':'warning',demand+' E/s · '+text))
 }
 rows.push(test.ok?line('bonus',t('stable')):line('warning',t(test.shortage==null?'fallingTip':test.shortage<10?'emptyTip':'gapTip')))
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
