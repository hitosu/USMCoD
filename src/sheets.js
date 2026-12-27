// Frames are packed at the resolution used by the renderer.
// Equipment rows retain extra headroom for coils and sparks above the baseline.
export function rowHeights(height,rows,extended){
 return extended?[192,height-192-209,209]:Array(rows).fill(height/rows)
}
export async function sheet(file,cols,rows,extended=false,version){
 const img=new Image()
 // Canvas can draw a loaded image directly, even when decode() stalls.
 await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>reject(new Error('Image load timeout')),15000)
  img.onload=()=>{clearTimeout(timeout);resolve()}
  img.onerror=()=>{clearTimeout(timeout);reject(new Error('Image load failed'))}
  const url=new URL('../assets/'+file+'.webp',import.meta.url)
  if(version)url.searchParams.set('v',version)
  img.src=url.href
 })
 const width=img.width/cols
 const heights=rowHeights(img.height,rows,extended)
 const frames=[]
 let y=0
 for(const height of heights){
  for(let col=0;col<cols;col++){
   const c=document.createElement('canvas')
   c.width=width;c.height=height
   c.getContext('2d').drawImage(img,col*width,y,width,height,0,0,width,height)
   frames.push(c)
  }
  y+=height
 }
 return frames
}
