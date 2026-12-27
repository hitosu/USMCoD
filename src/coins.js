import {t,compact,language} from './i18n.js'
const shorten=value=>compact(Number(language==='ru'?value.replace(/[ \u00a0\u202f]/g,'').replace(',','.'):value.replaceAll(',','')))

// The amount stays plain text in the journal. Old saves used dollar signs.
const amountPattern=/[🪙$](\d+(?:(?:[,.\u00a0\u202f]\d+| \d{3}(?!\d)))*)/gu
export const coinHTML=text=>text.replace(amountPattern,(_,value)=>
 '<span class="coinAmount"><span class="coinIcon" role="img" aria-label="'+t('coin')+'"></span>'+shorten(value)+'</span>')
export function coins(el,text,short=false){
 if(el.coinValue===text)return
 el.coinValue=text
 const parts=text.split(amountPattern)
 el.replaceChildren(parts[0])
 for(let i=1;i<parts.length;i+=2){
  const amount=document.createElement('span'),icon=document.createElement('span')
  amount.className='coinAmount'
  icon.className='coinIcon'
  icon.role='img'
  icon.setAttribute('aria-label',t('coin'))
  amount.append(icon,short?shorten(parts[i]):parts[i])
  el.append(amount,parts[i+1])
 }
}
