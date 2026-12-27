import {coins} from './coins.js?v=23'
import {slotPanel} from './slots.js?v=3'
// Use explicit roles for whole statements. Only format numbers inside plain text.
export const line=(role,text)=>({role,text})
export const change=(label,before,after)=>({label,before,after})

export function tokens(text,role){
 return text.split(/(🪙\d+(?:(?:[,.\u00a0\u202f]\d+| \d{3}(?!\d)))*|\+?\d+(?:(?:[,.\u00a0\u202f]\d+| \d{3}(?!\d)))*(?:%|\/s)?)/u).filter(Boolean).map(value=>{
  let tone=''
  if(role!=='warning'){
   if(value.startsWith('🪙'))tone='price'
   else if(/^\+\d/.test(value))tone='bonus'
   else if(/^\d/.test(value)&&role!=='bonus')tone='stat'
  }
  return {tone,value}
 })
}

export function renderTip(container,content){
 const rows=Array.isArray(content)?content:[content]
 const key=JSON.stringify(rows)
 if(container.tipKey===key)return
 container.tipKey=key
 const fragment=document.createDocumentFragment()
 for(const row of rows){
  if(!row)continue
  if(row.slots){fragment.append(slotPanel(row.slots));continue}
  if(row.columns){
   const block=document.createElement('span')
   block.className='load-row load-'+row.style
   for(const text of row.columns){
    const cell=document.createElement('span')
    cell.textContent=text
    block.append(cell)
   }
   fragment.append(block)
   continue
  }
  if(row.before!==undefined){
   const block=document.createElement('span')
   block.className='tip-line tip-change'
   const old=document.createElement('span'),next=document.createElement('span')
   old.className='tip-stat'
   next.className=row.before===row.after?'tip-note':row.loss?'tip-warning':'tip-bonus'
   old.textContent=row.before
   next.textContent=row.after
   const pair=document.createElement('span')
   pair.className='comparison'
   pair.append(old,'\u00a0→\u00a0',next)
   block.append(row.label+' ',pair)
   fragment.append(block)
   continue
  }
  const {role,text}=typeof row==='string'?line('note',row):row
  const block=document.createElement('span')
  block.className='tip-line tip-'+role
  for(const {tone,value} of tokens(text.replaceAll(' → ','\u00a0→\u00a0'),role)){
   if(!tone&&!value.startsWith('🪙')){block.append(value);continue}
   const part=document.createElement('span')
   part.className='tip-'+tone
   coins(part,value)
   block.append(part)
  }
  fragment.append(block)
 }
 container.replaceChildren(fragment)
}
