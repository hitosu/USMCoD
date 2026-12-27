import test from 'node:test'
import assert from 'node:assert/strict'
import baseEn from '../locales/en.js'
import baseRu from '../locales/ru.js'
import {shift} from '../locales/shift.js'
const en={...baseEn,...shift.en},ru={...baseRu,...shift.ru}
import {modules} from '../src/lab.js'

test('every installation has its own localized name and origin story',()=>{
 for(const locale of [en,ru]){
  const keys=['artifact',...modules.map(([key])=>key)]
  for(const key of keys){
   assert.ok(locale[key].includes(' '),key)
   assert.ok(locale[key+'Story']?.length,key)
  }
  assert.equal(new Set(keys.map(key=>locale[key+'Story'])).size,keys.length)
 }
})

test('every message and biography has the same placeholders in both languages',()=>{
 assert.deepEqual(Object.keys(ru).sort(),Object.keys(en).sort())
 const fields=s=>(s.match(/\{\w+\}/g)??[]).sort()
 for(const key of Object.keys(en)){
  assert.ok(ru[key].length,key)
  assert.deepEqual(fields(ru[key]),fields(en[key]),key)
 }
})

test('English is the default, switching to Russian preserves compact prices',async()=>{
 const store=new Map()
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
 try{
  const initial=await import('../src/i18n.js?initial')
  assert.equal(initial.language,'en')
  initial.saveLanguage('ru')
  const {language,money,t}=await import('../src/i18n.js')
  const {coinHTML}=await import('../src/coins.js')
  assert.equal(language,'ru')
  for(const [n,form] of [[1,'клик'],[2,'клика'],[5,'кликов'],[11,'кликов'],[21,'клик'],[1.3,'клика']]){
   assert.ok(t('rate',{n}).endsWith(form+'/с'))
   assert.ok(t('totalRate',{base:n,arm:0,wheel:0,rate:n}).endsWith(form+'/с'))
  }
  assert.ok(coinHTML(money(9940000)).includes('9.94M'))
  assert.ok(coinHTML(money(1557)).includes('1.55K'))
  assert.equal(money(3.125),'🪙3.12')
  assert.ok(coinHTML(money(3125)).includes('3.12K'))
 }finally{delete globalThis.localStorage}
})
