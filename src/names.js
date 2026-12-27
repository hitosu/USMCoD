// Preserve the name and appearance of hires from before randomized personnel.
const sprites={male:[0,2,4,6],female:[1,3,5,7]}
export const liftVoice=w=>'lift-'+w.gender
const pick=(items,random)=>items[Math.floor(random()*items.length)]
export const bioCount=32
const roster=[
 'Mateo Silva','Aiko Tanaka','Erik Lindström','Ama Mensah',
 'Luka Petrović','Sofia Rossi','Samir Haddad','Elena Popescu',
 'Arjun Mehta','Inés García','Louis Bernard','Zuri Okafor',
 'Finn Becker','Mina Park','André Costa','Nina Kowalska',
 'Omar Mansour','Valentina Rojas','Kenji Sato','Leila Rahimi',
 'Hugo Laurent','Ada Nwosu','Kwame Boateng','Maya Cohen',
 'Daniel Kim','Lucía Torres','Pavel Novák','Zahra Malik',
 'Noah Williams','Anika Sharma','Idris Diallo','Olga Sokolova'
]
export const fullName=id=>roster[id%roster.length]+(id>=roster.length?' #'+(id+1):'')
const surnames=roster.map(name=>name.split(' ')[1])
function namesFor(parity){
 return roster.filter((_,i)=>i%2===parity).flatMap(name=>
  surnames.map(last=>name.split(' ')[0]+' '+last))
}
export const personnelNames={male:namesFor(0),female:namesFor(1)}
function chooseBio(crew,gender,random){
 const counts=Array(bioCount).fill(0)
 for(const w of crew)if(w.gender===gender&&Number.isInteger(w.bio))counts[w.bio]++
 const min=Math.min(...counts)
 return pick(counts.map((_,i)=>i).filter(i=>counts[i]===min),random)
}
export function recruit(crew,random=Math.random){
 const id=crew.length,gender=random()<.5?'male':'female'
 const taken=new Set(crew.map(w=>w.name))
 const available=personnelNames[gender].filter(n=>!taken.has(n))
 const name=available.length?pick(available,random):pick(personnelNames[gender],random)+' #'+(id+1)
 return {id,name,gender,sprite:pick(sprites[gender],random),bio:chooseBio(crew,gender,random),level:1,job:-1}
}
export function restorePersonnel(crew,random=Math.random){
 for(const w of crew){
  w.name??=fullName(w.id)
  w.gender??=w.id%2?'female':'male'
  w.sprite??=w.id%8
  w.bio??=chooseBio(crew,w.gender,random)
 }
}
