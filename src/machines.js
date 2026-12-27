import {sheet} from './sheets.js?v=4'

export const column=i=>i===3?0:i===0?1:i===8?2:-1
export const sheetLevel=n=>Math.max(1,Math.min(10,n))
export function frameIndex(col,time,working){
 if(!time)return col
 const phase=time+col*433
 const cycle=[430,930,710][col]
 if(working)return col+(phase%cycle<cycle*.44?0:6)
 return col+(phase%2600<2120?0:3)
}

export const loadTier=level=>sheet('machines/tier-'+level,3,3,false,2)

export function machineArt(onReady){
 const empty=document.createElement('canvas')
 const ready=new Map()
 const pending=new Set()
 return (i,n,time,working)=>{
  const level=sheetLevel(n),col=column(i)
  if(!ready.has(level)&&!pending.has(level)){
   pending.add(level)
   loadTier(level).then(frames=>{
    ready.set(level,frames)
    onReady(level)
   }).catch(error=>{console.error(error);setTimeout(()=>pending.delete(level),5000)})
  }
  const index=frameIndex(col,time,working)
  for(let k=level;k>=1;k--)if(ready.has(k))return ready.get(k)[index]
  return empty
 }
}
