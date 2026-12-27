import test from 'node:test'
import assert from 'node:assert/strict'
import {historyFor,pickupNotes,journalBooks} from '../src/journal.js'

test('facility events survive room sales, reloads and repeated power readings',()=>{
 const data=new Map()
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 const books=journalBooks(storage,'test')
 books.facility.add('handedOver')
 books.supply(true)
 for(let i=0;i<105;i++){
  books.room.add('sale')
  books.supply(true)
 }
 const restored=journalBooks(storage,'test')
 restored.supply(true)
 restored.supply(false)
 restored.supply(true)
 assert.deepEqual(restored.facility.events.map(e=>e.text),['supplyOnline','supplyOffline','supplyOnline','handedOver'])
 assert.equal(restored.room.events.length,100)
 assert.ok(restored.room.events.every(e=>e.text==='sale'))
})

test('each pickup cycles through sixteen incidents without repeating across cycles',()=>{
 const draw=pickupNotes(()=>.5)
 const coins=[],bolts=[]
 for(let i=0;i<32;i++){
  coins.push(draw('coin'))
  bolts.push(draw('bolt'))
 }
 for(const lines of [coins,bolts]){
  assert.equal(new Set(lines.slice(0,16)).size,16)
  assert.equal(new Set(lines.slice(16)).size,16)
  assert.notEqual(lines[15],lines[16])
 }
})

test('last 100 events survive reload, newest first, isolated by slot',()=>{
 const data=new Map()
 const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
 const log=historyFor(storage,'test')
 for(let i=0;i<120;i++)assert.ok(log.add(String(i)))
 assert.deepEqual(historyFor(storage,'test').events.map(e=>e.text),Array.from({length:100},(_,i)=>String(119-i)))
 assert.equal(historyFor(storage,'other').events.length,0)
})

test('invalid storage does not prevent in-memory history or repeated events',()=>{
 const log=historyFor({getItem:()=>'{',setItem(){throw Error('full')}},'test')
 assert.equal(log.add('sale'),false)
 log.add('sale')
 assert.equal(log.events.length,2)
})


test('journal variants match across languages and rotate independently',async()=>{
 const {entries}=await import('../locales/journal.js')
 // Start with unused bags, independent of earlier facility supply events.
 const {logLine}=await import('../src/journal.js?rotation')
 const args={name:'Ada',module:'Relay',n:5,paid:4,due:6,sum:'5',target:3,count:2,effect:'speed'}
 assert.deepEqual(Object.keys(entries.en),Object.keys(entries.ru))
 for(const [key,lines] of Object.entries(entries.en)){
  assert.equal(entries.ru[key].length,lines.length)
  const fields=line=>line.match(/[{]\w+[}]/g)?.sort()
  lines.forEach((line,i)=>assert.deepEqual(fields(line),fields(entries.ru[key][i])))
  if(['coin','bolt'].includes(key))continue
  const count=lines.length+1
  const cycle=Array.from({length:count},()=>logLine(key,args))
  assert.equal(new Set(cycle).size,count,key)
  assert.ok(cycle.every(line=>!line.includes('undefined')),key)
  assert.notEqual(logLine(key,args),cycle.at(-1))
 }
})

test('reloading an open briefing does not duplicate old journal entries or hide repeat sales',()=>{
 const events=['CL-4RK · Compliance — Charge','Sold','CL-4RK · Compliance — Charge','Sold']
 const storage={getItem:()=>JSON.stringify(events.map((text,at)=>({at,text})))}
 assert.deepEqual(journalBooks(storage,'test').room.events.map(e=>e.text),events.slice(0,2).concat('Sold'))
})
