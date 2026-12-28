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

// Autonomous operation replaces the empty socket while the post is unstaffed.
const chips=new Map()
export function aiChip(rank){
 if(chips.has(rank))return chips.get(rank)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 const w=30+12*(String(rank).length-1)
 c.width=w*3;c.height=90
 g.scale(3,3)
 g.fillStyle='#04101c'
 g.fillRect(0,0,w,30)
 g.fillStyle='#81dfff'
 for(const d of [6,13,20]){
  g.fillRect(1,d+1,w-2,3)
  g.fillRect((w-30)/2+d+1,1,3,28)
 }
 g.fillRect(3,3,w-6,24)
 g.fillStyle='#092b48'
 g.fillRect(5,5,w-10,20)
 g.fillStyle='#d7fbff'
 g.textAlign='center'
 g.font='bold 18px Plex,monospace'
 g.fillText(String(rank),w/2,21)
 chips.set(rank,c)
 return c
}

// Screen centers in the 192px-wide resonator frames, measured from the top.
// The glass slopes slightly upwards to the right. Keep the original animated trace.
const screens=[
 [99,82,72,'#58ffa7'],[99,83,73,'#78ff88'],[97,80,74,'#cdff52'],
 [100,82,76,'#55fff3'],[101,82,74,'#58fff5'],[100,84,76,'#ffac4d'],
 [99,84,73,'#ed87ff'],[103,82,78,'#61cdff'],[101,81,78,'#75ff7a'],
 [104,81,78,'#ff83da']
]
// Draw live readouts directly in sprite coordinates. No charge-specific images.
export function instrument(g,frame,level,value,limit,small){
 const heat=limit===undefined
 const [x,y,w,ink]=heat
  ?[96,[115,126,111,116,122,126,113,115,127,122][level-1],56,value>=80?'#ff7054':value>=40?'#ffca51':'#79ffcc']
  :screens[level-1]
 const ratio=Math.min(1,value/(limit??100))
 g.save()
 g.translate(x,heat&&small?y-9:y)
 if(heat&&small)g.scale(1.08,1.14)
 if(!heat)g.transform(1,-.045,0,1,0,0)
 g.beginPath()
 g.roundRect(-w/2,heat?-18:-25,w,heat?36:50,heat?4:7)
 g.clip()
 g.fillStyle=heat?'#68808b':'#02090f'
 g.fillRect(-w/2,-25,w,50)
 if(heat){
  g.fillStyle='#050f19'
  g.fillRect(2-w/2,-16,w-4,32)
 }else if(!small){
  g.drawImage(frame,x-w/2,y-24,w,48,-w/2,-25,w,17)
 }
 g.fillStyle=heat?ink:'#e6ffff'
 g.textAlign='center'
 g.font=small&&!heat?'bold 36px Plex,monospace':'bold 24px Plex,monospace'
 const digits=String(Math.floor(value))
 g.fillText(digits+(heat?'%':small?'':'/'+limit),0,heat?5:small?10:13,w-(heat?7:2))
 const barY=heat?9:small?13:17,barH=small&&!heat?8:5
 g.fillStyle='#263c46'
 g.fillRect(4-w/2,barY,w-8,barH)
 g.fillStyle=ink
 g.fillRect(4-w/2,barY,Math.round((w-8)*ratio),barH)
 g.restore()
}

// The glass walls vary slightly across the ten 192 x 209 sprite frames.
const glassBounds=[
 [58,132,78,136],[58,132,81,137],[56,132,77,134],[57,133,78,137],[54,132,78,137],
 [58,134,79,137],[61,130,80,137],[58,134,78,137],[53,133,79,137],[56,133,79,137]
]
export function capacitorGlass(g,level,idle,live,layers,online){
 const [left,right,top,bottom]=glassBounds[level-1]
 const surface=Math.round(bottom-(bottom-top)*layers/10)
 g.save()
 g.beginPath()
 g.rect(left,top,right-left,bottom-top)
 g.clip()
 if(layers<10){
  g.drawImage(idle,0,0)
  if(layers){
   g.beginPath()
   g.rect(left,surface,right-left,bottom-surface)
   g.clip()
   g.drawImage(live,0,0)
   g.fillStyle='#5affec77'
   g.fillRect(left,surface,right-left,bottom-surface)
   g.fillStyle='#daffff'
   g.fillRect(left,surface,right-left,3)
  }
 }else{
  g.drawImage(live,0,0)
  if(online){
   g.translate((left+right)/2,(top+bottom)/2)
   g.fillStyle='#ffdf50'
   g.strokeStyle='#19101b'
   g.lineJoin='round'
   g.lineWidth=6
   g.beginPath()
   g.moveTo(2,-24);g.lineTo(-17,4);g.lineTo(-3,4)
   g.lineTo(-8,24);g.lineTo(17,-6);g.lineTo(4,-6);g.lineTo(12,-24)
   g.closePath()
   g.stroke()
   g.fill()
  }
 }
 g.restore()
}

// Live ten-segment strip below the Stabilizer orb, above the rank display.
export function bufferGauge(g,x,y,size,charge,capacity,badgeScale=1,ready=false){
 const fill=capacity>0?Math.max(0,Math.min(1,charge/capacity)):0
 const lit=fill===1?10:Math.floor(fill*10)
 g.save()
 // Rank and AI plates grow relative to the sprite on small viewports.
 const offset=badgeScale-1
 g.translate(x,Math.round(y+size*(.1-.31*offset)))
 g.scale(size/192*(1+.46*offset),size/192*(1+.9*offset))
 g.fillStyle='#08141f'
 g.strokeStyle='#7694ab'
 g.lineWidth=2
 g.beginPath()
 g.roundRect(-54,-11,108,22,4)
 g.fill()
 g.stroke()
 for(let k=0;k<10;k++){
  g.fillStyle=ready?'#ffdf50':k<lit?'#74ffe3':'#263c50'
  g.fillRect(k*10-49,-6,8,12)
 }
 g.restore()
}
