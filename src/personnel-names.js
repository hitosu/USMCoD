import {fullName,personnelNames} from './names.js?v=24'
import {language} from './i18n.js'
import {given,family,masculine} from '../locales/ru-names.js'

// Original spellings remain the recruitment and save keys.
export function displayName(w,lang=language){
 const original=w.name??fullName(w.id)
 if(lang!=='ru')return original
 const [first,last,...suffix]=original.split(' ')
 const male=(w.gender??(w.id%2?'female':'male'))==='male'
 const surname=(male&&masculine[last])||family[last]
 return given[first]&&surname?[given[first],surname,...suffix].join(' '):original
}

// Old shift records store rendered text. Only convert recognized name pairs.
const pairs=new Map()
for(const [gender,options] of Object.entries(personnelNames)){
 for(const name of options){
  const ru=displayName({name,gender},'ru')
  pairs.set(name,{ru,en:name})
  pairs.set(ru,{ru,en:name})
 }
}
const initials=new Set([...pairs.keys()].map(name=>name.split(' ')[0]))
const pattern=new RegExp('(?<!\\p{L})(?:'+[...initials].join('|')+') \\p{L}+(?!\\p{L})','gu')
export function journalNames(text,lang=language){
 return text.replace(pattern,name=>pairs.get(name)?.[lang]??name)
}