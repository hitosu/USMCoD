// Only the worker's initial snapshot or resume message can restart painting.
export function frameLoop(draw,page=document,clock=window){
 let id=null
 function start(){
  if(page.hidden||id!==null)return
  id=clock.requestAnimationFrame(t=>{
   id=null
   if(page.hidden)return
   start()
   draw(t)
  })
 }
 function stop(){
  if(id!==null)clock.cancelAnimationFrame(id)
  id=null
 }
 return {start,stop}
}
