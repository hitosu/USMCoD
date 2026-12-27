export const lifetime=5000
export const averageInterval=24
export const rewardSeconds=1.5
export const interval=(random=Math.random,mean=averageInterval)=>1000*(mean-6+12*random())
// Purchases postpone the extra drops, never the regular one.
export function schedule(random=Math.random){
 let regular,extra,previous,lastSpend,missed=false
 const purchase=t=>{lastSpend=t;extra=t+5000+2000*random()}
 return {
  purchase,
  miss(expires){
   missed=true
   regular=expires+interval(random)
  },
  due(t){
   previous??=t
   regular??=t+interval(random)
   if(extra===undefined)purchase(t)
   return t>=(missed?regular:Math.min(regular,extra))
  },
  spawn(t){
   missed=false
   regular=t+interval(random)
   extra=t+(t-lastSpend>=20000?3000:4000)+2000*random()
   const share=Math.min(1,(t-previous)/(averageInterval*1000))
   previous=t
   return share
  }
 }
}
export function amount(m,share=1){
 const value=Math.max(3,rewardSeconds*(m.rate*(m.unit+m.res/5+m.cap)+(m.extract??0)))
 return 2*Math.max(1,Math.round(value*share))
}

export const skipReward=nominal=>amount(nominal)/2

export function spot(boxes,people,random=Math.random){
 const candidates=[]
 for(let y=165;y<=675;y+=55)for(let x=115;x<=1085;x+=55){
  if(boxes.some(b=>x>b.left-30&&x<b.right+30&&y>b.top-30&&y<b.bottom+30))continue
  if(people.some(p=>Math.hypot(p.x-x,p.y-y)<95||Math.hypot(p.x-x,p.y-53-y)<80))continue
  candidates.push({x,y})
 }
 return candidates[Math.floor(random()*candidates.length)]
}

export function drops(random=Math.random){
 const timing=schedule(random)
 let active
 function expire(t){
  if(active&&t>=active.expires){
   timing.miss(active.expires)
   active=null
  }
 }
 return {
  purchase:timing.purchase,
  update(t,ready,boxes,people,m,energy,obstruction){
   expire(t)
   if(ready&&!active){
    if(timing.due(t)){
     const pos=spot(boxes.concat(obstruction?.()??[]),people,random)
     if(pos){
      const kind=(!m.auto&&energy>=m.max)||random()<.5?'coin':'bolt'
      active={...pos,kind,expires:t+lifetime,share:timing.spawn(t)}
     }
    }
   }
   return active
  },
  collect(t){
   expire(t)
   const item=active
   active=null
   return item??null
  }
 }
}
