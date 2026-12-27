// Frames are packed at the resolution used by the renderer.
// Equipment rows retain extra headroom for coils and sparks above the baseline.
export function rowHeights(height,rows,extended){
 return extended?[192,height-192-209,209]:Array(rows).fill(height/rows)
}
export async function sheet(file,cols,rows,extended=false){
 const img=new Image()
 img.src=new URL('../assets/'+file+'.webp',import.meta.url)
 await img.decode()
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
