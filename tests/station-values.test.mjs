import test from 'node:test'
import assert from 'node:assert/strict'
import {effect,stationValues,refreshStation} from '../src/shift.js'

test('assignment can close the station before the next worker refresh',()=>{
 const meter={dataset:{readout:'3 / 3'}}
 const previous=globalThis.document
 globalThis.document={getElementById:()=>meter}
 try{
  refreshStation({model:{}},-1)
  refreshStation({model:{}},9)
  assert.equal(meter.dataset.readout,'3 / 3')
 }finally{
  if(previous===undefined)delete globalThis.document
  else globalThis.document=previous
 }
})

test('station readouts distinguish commission, premiums and contract multipliers',()=>{
 const tones=(text,i=5)=>stationValues(text,i).filter(v=>v.tone).map(v=>[v.value,v.tone])
 assert.deepEqual(tones(effect(5,3)),[['56%','warning'],['+1','bonus'],['100','stat']])
 assert.deepEqual(tones('3 / 3 · ×0.49 · ×1.05'),[['3','stat'],['3','stat'],['×0.49','warning'],['×1.05','bonus']])
 assert.deepEqual(tones('+1.25K E · 1 234 / 2 000',1),[['+1.25K','bonus'],['1 234','stat'],['2 000','stat']])
 assert.deepEqual(tones('95%',2),[['95%','warning']])
 for(let i=0;i<9;i++){
  const text=effect(i,10,10)
  assert.equal(stationValues(text,i).map(v=>v.value).join(''),text)
 }
})
