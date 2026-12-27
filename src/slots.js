import {t} from './i18n.js'

// Only installed workplaces are visible. Cache the backing plate at 3x.
const cache=new Map()
export function sockets({occupied,capacity,mask=(1<<occupied)-1}){
 const key=[mask,capacity].join('/')
 if(cache.has(key))return cache.get(key)
 const canvas=document.createElement('canvas')
 canvas.width=(capacity*18+4)*3
 canvas.height=66
 const g=canvas.getContext('2d')
 g.scale(3,3)
 function rect(x,y,w,h,color){
  g.fillStyle=color
  g.fillRect(x,y,w,h)
 }
 const width=canvas.width/3
 rect(0,0,width,22,'#030913')
 rect(1,1,width-2,20,'#516377')
 rect(2,2,width-4,18,'#09111c')
 for(let i=0;i<capacity;i++){
  const x=4+i*18
  if(mask&(1<<i)){
   rect(x,4,14,14,'#158977')
   rect(x+1,5,12,10,'#56f3bf')
   rect(x+1,5,12,2,'#ceffed')
  }else{
   rect(x,4,14,14,'#ffbb42')
   rect(x+2,6,10,10,'#241c18')
   rect(x,4,14,2,'#ffe6a3')
  }
 }
 cache.set(key,canvas)
 return canvas
}
export function slotPanel(slots){
 const src=sockets(slots)
 const panel=document.createElement('span')
 panel.className='slotPanel'
 const icon=document.createElement('canvas')
 icon.width=src.width
 icon.height=src.height
 icon.getContext('2d').drawImage(src,0,0)
 icon.style.width=src.width/3+'px'
 icon.setAttribute('role','img')
 icon.setAttribute('aria-label',t('occupancy',{used:slots.occupied,free:slots.capacity-slots.occupied}))
 panel.append(t('staff'),icon)
 return panel
}
