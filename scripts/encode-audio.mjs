// Run locally after replacing a master. Commit both the source and the encoded file.
import {execFileSync} from 'node:child_process'
import {mkdirSync,readdirSync,renameSync,rmSync} from 'node:fs'
import {join,dirname} from 'node:path'

for(const file of readdirSync('sources',{recursive:true})){
 if(!file.endsWith('.flac'))continue
 const dest=join('assets',file.replace(/\.flac$/,'.mp3'))
 const temp=dest+'.tmp'
 mkdirSync(dirname(dest),{recursive:true})
 try{
  execFileSync(process.env.FFMPEG||'ffmpeg',[
   '-nostdin','-y','-v','error','-i',join('sources',file),'-map','0:a:0','-map_metadata','-1',
   '-c:a','libmp3lame','-q:a',file.startsWith('music')?'2':'4','-f','mp3',temp
  ],{stdio:'inherit'})
  renameSync(temp,dest)
  console.log(dest)
 }finally{
  rmSync(temp,{force:true})
 }
}
