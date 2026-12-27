import {modules,ARTIFACT} from './lab.js'

// Canvas coordinates for the worker's centre. Leave clearance for shoulders.
const floor={left:65,right:1135,top:114,bottom:710}
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function box(x,y,w,h){
 return {left:x-w,right:x+w,top:y-h,bottom:y+h}
}
export function obstacles(levels){
 const boxes=[box(600,390,128,140)]
 modules.forEach(([,,x,y],i)=>{if(levels[i])boxes.push(box(x,y,76,91))})
 return boxes
}
// Three pairs at the sides and one pair each behind and in front of the base.
const banks=[[130,389],[130,286],[130,492],[52,235],[52,579]]
export function workplace(job,slot=0,step=0){
 if(job===ARTIFACT){
  const [offset,y]=banks[Math.floor(slot/2)]
  const sign=slot%2?1:-1
  return {x:600+sign*(offset+step*5),y:y-step*4,facing:-sign}
 }
 const [,,x,y]=modules[job]
 const side=x<600?1:-1
 const dy=job===5||job===8?6:16
 return {x:x+side*(78+step*5),y:y+dy+step*6,facing:-side}
}
function inside(p,b){
 return p.x>b.left&&p.x<b.right&&p.y>b.top&&p.y<b.bottom
}
function onFloor(p){
 return p.x>=floor.left&&p.x<=floor.right&&p.y>=floor.top&&p.y<=floor.bottom
}
function nearest(from,points){
 return points.reduce((a,b)=>distance(from,b)<distance(from,a)?b:a)
}
export function walkable(x,y,boxes){
 const p={x:clamp(x,floor.left,floor.right),y:clamp(y,floor.top,floor.bottom)}
 const b=boxes.find(b=>inside(p,b))
 if(!b)return p
 // A drop on the clearance margin starts on the closest free edge.
 return nearest(p,[{x:b.left,y:p.y},{x:b.right,y:p.y},{x:p.x,y:b.top},{x:p.x,y:b.bottom}]
  .filter(q=>onFloor(q)&&!boxes.some(o=>inside(q,o))))
}

// The segment crosses a box only if the two open axis intervals overlap.
// Touching a corner or following an edge is allowed.
export function clear(a,b,boxes){
 return !boxes.some(o=>{
  let enter=0,exit=1
  for(const [start,end,min,max] of [[a.x,b.x,o.left,o.right],[a.y,b.y,o.top,o.bottom]]){
   if(start===end){
    if(start<=min||start>=max)return false
    continue
   }
   const u=(min-start)/(end-start),v=(max-start)/(end-start)
   enter=Math.max(enter,Math.min(u,v))
   exit=Math.min(exit,Math.max(u,v))
  }
  return enter<exit-1e-9
 })
}

// Dijkstra over visible corners, at most 38 nodes in the fully built lab.
export function route(start,finish,boxes){
 if(clear(start,finish,boxes))return [finish]
 const points=[start,finish]
 for(const b of boxes)for(const x of [b.left,b.right])for(const y of [b.top,b.bottom]){
  if(onFloor({x,y})&&!boxes.some(o=>inside({x,y},o)))points.push({x,y})
 }
 const cost=points.map(()=>Infinity),prev=[],done=new Set()
 cost[0]=0
 while(true){
  let i=-1
  for(let j=0;j<points.length;j++)if(!done.has(j)&&cost[j]<(cost[i]??Infinity))i=j
  if(i===-1)return []
  if(i===1)break
  done.add(i)
  for(let j=0;j<points.length;j++){
   if(done.has(j))continue
   const alt=cost[i]+distance(points[i],points[j])
   if(alt<cost[j]&&clear(points[i],points[j],boxes)){
    cost[j]=alt
    prev[j]=i
   }
  }
 }
 const path=[]
 for(let k=1;k!==0;k=prev[k])path.unshift(points[k])
 return path
}
