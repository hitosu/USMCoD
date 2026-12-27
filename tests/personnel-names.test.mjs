import test from 'node:test'
import assert from 'node:assert/strict'
import {personnelNames} from '../src/names.js'
import {displayName,journalNames} from '../src/personnel-names.js'

test('every generated first and last name round-trips through the Russian journal',()=>{
 for(const [gender,options] of Object.entries(personnelNames)){
  for(const name of options){
   const worker={gender,name}
   const ru=displayName(worker,'ru')
   assert.match(ru,/^\p{Script=Cyrillic}+ \p{Script=Cyrillic}+$/u)
   assert.equal(journalNames('Hired '+name+'.','ru'),'Hired '+ru+'.')
   assert.equal(journalNames(ru+' → резерв','en'),name+' → резерв')
   assert.equal(displayName(worker,'en'),name)
   assert.equal(worker.name,name)
  }
 }
})
test('legacy names, numbered recruits and surname endings',()=>{
 assert.equal(displayName({id:32},'ru'),'Матео Силва #33')
 assert.equal(displayName({name:'Pavel Sokolova',gender:'male'},'ru'),'Павел Соколов')
 assert.equal(displayName({name:'Olga Kowalska #513',gender:'female'},'ru'),'Ольга Ковальская #513')
 assert.equal(displayName({name:'Custom Name'},'ru'),'Custom Name')
})
