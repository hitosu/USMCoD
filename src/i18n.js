import en from '../locales/en.js?v=14'
import ru from '../locales/ru.js?v=14'
import {shift} from '../locales/shift.js?v=48'
const supported={en,ru}
const preference='usmcod.language'
let saved
try{saved=globalThis.localStorage?.getItem(preference)}catch{}
export const language=Object.hasOwn(supported,saved)?saved:'en'
export function saveLanguage(value){
 if(!Object.hasOwn(supported,value))throw Error('Unknown language')
 localStorage.setItem(preference,value)
}
const messages={...supported[language],...shift[language]}
export const locale=messages.locale
export function numberFormatter(options){
 const fmt=new Intl.NumberFormat(locale,options)
 return language==='ru'?n=>fmt.format(n).replace(',','.'):fmt.format
}
const numbers=numberFormatter()
const plurals=new Intl.PluralRules(locale)
const currency=numberFormatter({minimumFractionDigits:0,maximumFractionDigits:2,roundingMode:'trunc'})
export const compactMoney=n=>'🪙'+compact(n)
export const money=n=>'🪙'+currency(n)
export const number=n=>numbers(n)
const units=['','K','M','G','T','P','Ex','Z','Y','R','Q']
const fixed=numberFormatter({minimumFractionDigits:2,maximumFractionDigits:2,roundingMode:'floor',useGrouping:false})
const scientific=numberFormatter({notation:'scientific',minimumFractionDigits:2,maximumFractionDigits:2,roundingMode:'floor'})
export function compact(n){
 if(!Number.isFinite(n)||Math.abs(n)<1000)return number(Math.floor(n))
 let k=1
 while(Math.abs(n)>=1000**(k+1))k++
 return k<units.length?fixed(n/1000**k)+units[k]:scientific(n).replace('E','e')
}
export function t(key,args={}){
 const pattern=messages[key]??en[key]
 if(!pattern)throw Error('Missing translation: '+key)
 return formatMessage(pattern,args)
}
export function formatMessage(pattern,args={}){
 const text=pattern.includes('[[')?pattern.replace(/\[\[(\w+):([^\]]+)\]\]/g,(_,key,forms)=>{
  const [one,few,many,other]=forms.split('|')
  return {one,few,many}[plurals.select(args[key])]??other
 }):pattern
 return text.replace(/\{(\w+)\}/g,(_,k)=>typeof args[k]==='number'?number(args[k]):args[k])
}
