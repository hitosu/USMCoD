// Seven-segment glass. The same cached face is used in the room and roster.
const masks=[63,6,91,79,102,109,125,7,127,111]
const colors=['','#cbfaff','#ffaf70','#ffe262','#83bbff','#67fff7','#ff8172','#e0a1ff','#a2ccff','#ffd441','#ff8ad4']
const cache=new Map()
export function badge(n){
 if(cache.has(n))return cache.get(n)
 const text=String(n),ink=colors[Math.min(n,10)]
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const w=16*text.length+12
 c.width=w*3;c.height=30*3
 g.scale(3,3)
 function plate(d,fill){
  g.fillStyle=fill
  g.beginPath();g.roundRect(d,d,w-2*d,30-2*d,3);g.fill()
 }
 plate(0,'#02050b')
 const trim=g.createLinearGradient(0,1,0,29)
 trim.addColorStop(0,'#a5b7bb');trim.addColorStop(.25,'#465660');trim.addColorStop(1,'#273644')
 plate(1.3,trim);plate(3,'#02090d')
 g.lineWidth=2.9
 g.lineCap='butt'
 const paths=[[1,0,11,0],[12,1,12,8],[12,10,12,17],[1,18,11,18],[0,10,0,17],[0,1,0,8],[1,9,11,9]]
 g.translate(8,6)
 for(const digit of text){
  paths.forEach(([x,y,u,v],i)=>{
   const lit=masks[digit]&(1<<i)
   g.shadowColor=ink;g.shadowBlur=lit?6:0
   g.strokeStyle=lit?ink:'#142127'
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  })
  g.translate(16,0)
 }
 cache.set(n,c)
 return c
}
