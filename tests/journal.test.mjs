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

test('each pickup cycles through eight incidents without repeating across cycles',()=>{
 const draw=pickupNotes(()=>.5)
 const coins=[],bolts=[]
 for(let i=0;i<16;i++){
  coins.push(draw('coin'))
  bolts.push(draw('bolt'))
 }
 for(const lines of [coins,bolts]){
  assert.equal(new Set(lines.slice(0,8)).size,8)
  assert.equal(new Set(lines.slice(8)).size,8)
  assert.notEqual(lines[7],lines[8])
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
