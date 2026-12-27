import {ARTIFACT} from './lab.js?v=63'

export const extra=ARTIFACT+1
const blank=()=>Array(extra+1).fill(0)
const bucket=()=>({energy:blank(),cash:blank()})
const sum=values=>values.reduce((a,b)=>a+b,0)

// Credit actual output, not potential clicks blocked by a full unstaffed store.
// Split a batch first by speed multipliers, then by yield per click.
export function shares(m){
 const weights=blank()
  const total=(m.unit+m.cap)*m.pulse
  weights[ARTIFACT]=1/total
  weights[2]=(m.unit-1)/total
  weights[6]=m.cap/total
  weights[4]=1-1/m.pulse
 return weights
}

function add(target,weights,amount){
 if(!amount)return
 for(let i=0;i<weights.length;i++)target[i]+=weights[i]*amount
}

export function productionLog(initialCharge){
 let current=bucket(),history=[],roomSales=0
 const stored=blank(),pickup=blank()
 stored[extra]=initialCharge
 pickup[extra]=1
 function record(s,m,flow,manual=false){
  if(!flow.stored&&!flow.overflow)return
  const weights=[...(flow.hits?shares(m):pickup)]
  const extracted=flow.extracted||0,discharged=flow.discharged||0
  if(extracted||discharged){
   const output=flow.stored+flow.overflow
   const scale=1/Math.max(output,extracted+discharged)
   for(let i=0;i<weights.length;i++)weights[i]*=Math.max(0,1-(extracted+discharged)*scale)
   weights[0]+=extracted*scale
   weights[6]+=discharged*scale
  }
  add(current.energy,weights,flow.stored+flow.overflow)
  add(stored,weights,flow.stored)
  // The worker already deducted the fee and settled whole coins.
  if(flow.paid)current.cash[5]+=flow.paid
 }
 function sale(amount,charge){
  if(!charge)return
  const inventory=sum(stored)
  if(inventory)add(current.cash,stored,charge/inventory)
  else current.cash[extra]+=charge
  current.cash[1]+=amount-charge
  if(inventory>charge)for(let i=0;i<stored.length;i++)stored[i]*=1-charge/inventory
  else stored.fill(0)
 }
 function next(){
  roomSales+=sum(current.cash)-current.cash[extra]
  history.push(current)
  if(history.length>60){
   const old=history.shift()
   roomSales-=sum(old.cash)-old.cash[extra]
  }
  current=bucket()
 }
 function summary(){
  const seconds=history.length
  return {seconds,income:seconds?Math.floor(roomSales/seconds+1e-9):0}
 }
 function snapshot(){
  const total=bucket(),seconds=history.length
  const energy=[],cash=[]
  for(const b of history){
   add(total.energy,b.energy,1/seconds)
   add(total.cash,b.cash,1/seconds)
   energy.push(sum(b.energy));cash.push(sum(b.cash))
  }
  return {seconds,energy,cash,total,energyRate:sum(total.energy),cashRate:sum(total.cash)}
 }
 return {record,sale,coin:n=>{current.cash[extra]+=n},next,snapshot,summary}
}
