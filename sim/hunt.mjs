import {rng,options,prices,play} from './routes.mjs'
// Greedy local search with independent restarts. Mutate the spending order,
// build ceilings, and skipped installations. Do not edit the economy clock.
export function hunt(clicks,restarts,rounds,table=prices){
 let winner=null,early=0,failed=0
 for(let start=1;start<=restarts;start++){
  const random=rng(start*13537+clicks)
  let parent=null
  for(let i=0;i<rounds;i++){
   const seed=start*10000+i
   const candidate=parent?structuredClone(parent.plan):options('focus',clicks,random)
   candidate.fallback=false
   candidate.collect=1
   candidate.visit=1
   if(i){
    for(let k=0;k<1+Math.floor(random()*3);k++){
     const j=Math.floor(random()*10)
     candidate.bias[j]=Math.min(10,Math.max(.05,candidate.bias[j]*Math.exp(random()*3-1.5)))
     if(random()<.4)candidate.limits[j]=Math.min(10,Math.max(1,candidate.limits[j]+(random()<.5?1:-1)))
    }
    if(random()<.25){
     const key=['buffer','storage','extractor','bridge','split','ai','power','seller'][Math.floor(random()*8)]
     candidate[key]=!candidate[key]
    }
   }
   const r=play('focus',clicks,seed,table,false,candidate)
   if(!r.ok){failed++;continue}
   if(r.time<600)early++
   if(!parent||r.time<parent.time)parent={...r,plan:candidate}
   if(!winner||r.time<winner.time)winner=parent
  }
 }
 return {runs:restarts*rounds,early,failed,winner}
}
