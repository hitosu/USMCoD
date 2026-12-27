// Keep simulation, paths, drops and pointer coordinates in the 1200 x 800 plan.
// Only the distance between anchors changes. Art at each anchor stays square.
export function roomSize(width,height){
 const ratio=width/height
 const w=Math.max(1200,Math.round(800*ratio))
 const h=Math.max(800,Math.round(1200/ratio))
 return {w,h,sx:w/1200,sy:h/800}
}

// Extend the two stretches of uninterrupted pipe and floor on either side
// of the door. Repeat pairs of tiles and share the rounding across repeats.
export function roomBackground(source,w,h){
 if(w===1200&&h===800)return source
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const g=canvas.getContext('2d')
 const wide=w>1200
 const extra=(wide?w-1200:h-800)
 const cuts=wide?[162,230,970,1038]:[274,342,458,526]
 let cursor=0,offset=0
 function copy(start,end,length){
  if(wide)g.drawImage(source,start,0,end-start,800,cursor,0,length,800)
  else g.drawImage(source,0,start,1200,end-start,0,cursor,1200,length)
  cursor+=length
 }
 for(const [a,b,pad] of [[cuts[0],cuts[1],Math.floor(extra/2)],[cuts[2],cuts[3],Math.ceil(extra/2)]]){
  copy(offset,a,a-offset)
  const span=b-a+pad,count=Math.round(span/(b-a))
  for(let i=0;i<count;i++)copy(a,b,Math.round(span*(i+1)/count)-Math.round(span*i/count))
  offset=b
 }
 const end=wide?1200:800
 copy(offset,end,end-offset)
 return canvas
}
