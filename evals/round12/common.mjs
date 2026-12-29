import fs from 'node:fs'
export const here=new URL('./',import.meta.url).pathname
export const cases=JSON.parse(fs.readFileSync(here+'cases/cases.json'))
export const mutants=JSON.parse(fs.readFileSync(here+'cases/mutants.json'))
export const arms=['v0.3','v0.5','v0.6'],guides=['v03.txt','v05.txt','v06.txt']
export const armOf=run=>(run-1)%3
// Same order for the three runs of a block, different between blocks.
export const orders=[[1,2,3,4,5,6,7,8],[8,7,6,5,4,3,2,1],[5,1,7,3,8,4,2,6]]
export const orderOf=run=>orders[Math.floor((run-1)/3)]
export const file=(n,name)=>{const p=`${here}cases/${n}/${name}`;return fs.existsSync(p)?fs.readFileSync(p,'utf8'):null}
export const promptOf=(run,n)=>fs.readFileSync(here+guides[armOf(run)],'utf8')+'\n'+file(n,'ticket')
export function apply(src,pairs){for(const [a,b] of pairs){if(!a||src.split(a).length!==2)throw Error('not unique: '+a);src=src.replace(a,()=>b)}return src}
