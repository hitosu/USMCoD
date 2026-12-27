import {clear,route,walkable} from './paths.js'

// Sample short bursts in screen pixels so slow drags and sensor jitter stay silent.
export function fastPull(p,x,y,t){
 const dt=t-p.time
 if(dt<=0)return false
 const distance=Math.hypot(x-p.x,y-p.y)
 const fast=distance>=20&&distance/Math.min(60,dt)>=.85
 if(fast||dt>=32){p.x=x;p.y=y;p.time=t}
 if(!fast||t<(p.next??0))return false
 p.next=t+720
 return true
}

export const door={x:600,y:120}
export const atDoor=(x,y)=>Math.abs(x-door.x)<=108&&y>=8&&y<=100
const speed=.48
// Time left on the current route, without advancing any animation frames.
export function remainingWalk(run,goal,t,boxes){
 if(run.crossing!=null)return Math.max(0,run.crossing+380-t)
 let from=walkable(run.x,run.y,boxes)
 let ms=Math.max(0,run.landed-t)+(run.exit?380:0)
 for(const to of route(from,walkable(goal.x,goal.y,boxes),boxes)){
  ms+=Math.hypot(to.x-from.x,to.y-from.y)/speed
  from=to
 }
 return ms
}
export function missedDrop(x,y,t,boxes,origin,full=false){
 const viaDoor=origin>=0&&atDoor(x,y)&&!full
 return {...walkable(x,y,boxes),time:t,landed:t+210,exit:origin===-1||viaDoor,viaDoor}
}

export function followDrop(run,x,y,t,boxes){
 if(t<run.landed){
  const remaining=(run.landed-t)/210
  run.time=t
  return {x:run.x,y:run.y-42*(1-(1-remaining)**2),facing:1,arrived:false}
 }
 if(!run.exit)return runBack(run,x,y,t,boxes)
 const step=runBack(run,door.x,door.y,t,boxes)
 if(!step.arrived)return step
 run.crossing??=t
 const progress=Math.min(1,(t-run.crossing)/380)
 return {...step,y:door.y-113*progress,opacity:Math.min(1,(1-progress)*2),arrived:progress===1}
}

// Angle from vertical, positive when feet trail a rightward pull.
// Changes in hand velocity impart angular momentum about the collar.
export function swing(p,x,y,now){
 const dt=Math.max(.001,Math.min(.05,(now-p.lastTime)/1000))
 const vx=(x-p.lastX)/dt,vy=(y-p.lastY)/dt
 const follow=1-Math.exp(-dt*23)
 const dx=(vx-p.vx)*follow,dy=(vy-p.vy)*follow
 p.lastX=x;p.lastY=y;p.lastTime=now
 p.vx+=dx;p.vy+=dy
 const kick=(dx*Math.cos(p.angle)+dy*Math.sin(p.angle))/74
 p.velocity=Math.max(-16,Math.min(16,p.velocity+kick))
 const steps=Math.ceil(dt*120),h=dt/steps
 for(let j=0;j<steps;j++){
  p.velocity-=h*(76*Math.sin(p.angle)+4.4*p.velocity)
  p.angle+=h*p.velocity
  if(Math.abs(p.angle)>1.16){
   p.angle=Math.sign(p.angle)*1.16
   p.velocity*=-.14
  }
 }
 return p.angle
}

export function runBack(run,x,y,t,boxes){
 const goal=boxes?walkable(x,y,boxes):{x,y}
 if(boxes&&run.boxes!==boxes){
  Object.assign(run,walkable(run.x,run.y,boxes))
  run.boxes=boxes
  run.path=null
 }
 // The operator's idle position can move as the crew shifts.
 if(!boxes||clear(run,goal,boxes))run.path=[goal]
 else if(!run.path?.length||!clear(run.path.at(-2)??run,goal,boxes)){
  run.path=route(run,goal,boxes)
 }else run.path[run.path.length-1]=goal
 let step=Math.max(0,t-Math.max(run.time,run.landed??0))*speed
 run.time=t
 while(step>0&&run.path.length){
  const next=run.path[0],dx=next.x-run.x,dy=next.y-run.y
  const distance=Math.hypot(dx,dy)
  if(dx)run.facing=Math.sign(dx)
  if(distance>step){
   run.x+=dx*step/distance
   run.y+=dy*step/distance
   break
  }
  run.x=next.x;run.y=next.y
  run.path.shift()
  step-=distance
 }
 return {x:run.x,y:run.y,facing:run.facing||1,arrived:run.x===goal.x&&run.y===goal.y}
}
