// Independent of the module graph so even a failed import can be reported.
;(()=>{
 const debug=(event,details='')=>console.debug('[USMCoD]',Math.round(performance.now())+'ms',event,details)
 debug('startup',{visibility:document.visibilityState})
 const dialog=document.getElementById('startupError')
 const button=dialog.querySelector('button')
 button.onclick=()=>location.reload()
 let ru=false
 try{ru=localStorage.getItem('usmcod.language')==='ru'}catch{}
 const labels=ru?{
  title:'Игра не запустилась',retry:'Перезагрузить',
  modules:'Не загрузились модули игры.',art:'Не загрузилась графика.',
  init:'Нет начального состояния смены.',frame:'Нет первого кадра.',tick:'Нет обновлений экономики.'
 }:{
  title:'Game failed to start',retry:'Reload',
  modules:'Game modules did not load.',art:'Graphics did not load.',
  init:'No initial shift state.',frame:'No first frame.',tick:'No economy updates.'
 }
 let timer,stage='modules',frame=false,tick=false,loaded=false
 function check(){
  clearTimeout(timer)
  if(!loaded||document.hidden)return
  timer=setTimeout(()=>{
   if(document.hidden)return
   const missing=stage==='running'?[]:[stage]
   if(stage==='running'&&!frame)missing.push('frame')
   if(stage==='running'&&!tick)missing.push('tick')
   debug('startup timeout',{stage,frame,tick,visibility:document.visibilityState})
   dialog.querySelector('h2').textContent=labels.title
   dialog.querySelector('p').textContent=missing.map(key=>labels[key]).join(' ')
   button.textContent=labels.retry
   if(!dialog.open)dialog.showModal()
   throw new Error('USMCoD startup timeout: '+missing.join(', '))
  },stage==='running'?5000:12000)
 }
 function mark(event,details){
  if(event==='frame'&&frame||event==='tick'&&tick)return
  debug(event,details)
  if(event==='frame')frame=true
  else if(event==='tick')tick=true
  else if(['art','init','running'].includes(event)&&stage!==event){stage=event;check()}
  if(!frame||!tick||stage!=='running')return
  clearTimeout(timer)
  debug('ready')
  document.removeEventListener('visibilitychange',visibility)
  if(dialog.open)dialog.close()
  delete window.shiftStartup
 }
 function visibility(){debug('visibility',document.visibilityState);check()}
 window.shiftStartup=mark
 document.addEventListener('visibilitychange',visibility)
 window.addEventListener('load',()=>{loaded=true;debug('window loaded');if(window.shiftStartup)check()},{once:true})
})()
