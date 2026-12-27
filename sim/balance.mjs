import {parseArgs} from 'node:util'
import {readFileSync,writeFileSync} from 'node:fs'
import {play,policies,prices,profiles} from './routes.mjs'
import {hunt} from './hunt.mjs'

const {values:v}=parseArgs({options:{
 seeds:{type:'string',default:'8'},
 seed:{type:'string',default:'1'},route:{type:'string'},clicks:{type:'string'},
 hunt:{type:'string'},rounds:{type:'string',default:'64'},output:{type:'string'},
 trace:{type:'boolean'},guard:{type:'boolean'},replay:{type:'boolean'}
}})
function integer(n,min=1){
 if(!Number.isSafeInteger(+n)||+n<min)throw Error('Invalid integer: '+n)
 return +n
}
const routes=v.route?[v.route]:policies
const speeds=v.clicks?v.clicks.split(',').map(n=>integer(n,0)):profiles
if(routes.some(r=>!policies.includes(r)))throw Error('Unknown policy')
const results=[]
let rejected=false
if(v.replay){
 const w=JSON.parse(readFileSync(new URL('./fastest.json',import.meta.url)))
 const r=play(w.policy,w.clicks,w.seed,prices,v.trace,{...w.plan,probeSeconds:3600})
 results.push(r)
 if(v.trace)console.table(r.events)
 console.log({...r,events:undefined})
 rejected=!r.ok||r.time<600
}
if(!v.replay){
 const table=prices
 const rows=[]
 for(const clicks of speeds){
  if(v.hunt){
   const r=hunt(clicks,integer(v.hunt),integer(v.rounds),table)
   results.push({clicks,...r})
   rows.push({clicks,n:r.runs,early:r.early,failed:r.failed,min:r.winner?.time,seed:r.winner?.seed})
   if(r.early||r.failed||!r.winner)rejected=true
   continue
  }
  const batch=[]
  for(const policy of routes)for(let k=0;k<(v.trace?1:integer(v.seeds));k++){
   const r=play(policy,clicks,integer(v.seed)+k,table,v.trace)
   if(v.trace)console.table(r.events)
   results.push({...r})
   batch.push(r)
  }
  const ok=batch.filter(x=>x.ok)
  const q=(key,f=.5)=>{
   const values=ok.map(x=>x[key]).filter(Number.isFinite).sort((a,b)=>a-b)
   return values[Math.floor((values.length-1)*f)]
  }
  const early=ok.filter(x=>x.time<600).length
  const failed=batch.length-ok.length
  if(early||failed)rejected=true
  rows.push({clicks,n:batch.length,early,failed,min:q('time',0),median:q('time'),p90:q('time',.9),
   firstAI:q('firstAI'),at45:q('at45'),at100:q('at100'),at165:q('at165'),at700:q('at700'),autoRelease:ok.filter(r=>r.autoRelease).length,lateGap:q('lateGap',.9),gap:q('gap'),quiet:q('quiet')})
 }
 console.table(rows)
}
if(v.output)writeFileSync(v.output,JSON.stringify(results)+'\n')
if(v.guard&&rejected)process.exitCode=1
