import fs from 'node:fs'
export const here=new URL('./',import.meta.url).pathname
export const cases=JSON.parse(fs.readFileSync(here+'cases/cases.json'))
export const arms=['v0.5','v0.6','v0.7'],guides=['v05.txt','v06.txt','v07.txt']
// run 0 is the unscored pilot without a guide. Arms rotate inside each block.
export const armOf=run=>run?(run-1)%3:-1
export const orders=[[1,6,3,8,5,2,7,4],[4,7,2,5,8,3,6,1],[8,2,6,4,1,7,3,5]]
export const orderOf=run=>orders[Math.max(0,Math.floor((run-1)/3))]
export const file=(n,name)=>fs.readFileSync(`${here}cases/${n}/${name}`,'utf8')
export const promptOf=(run,n)=>(run?fs.readFileSync(here+guides[armOf(run)],'utf8')+'\n':'')+file(n,'ticket')
export const docsOf=c=>Object.fromEntries([...(c.doc?[c.doc]:[]),...c.noise].sort().map(f=>[f,fs.readFileSync(f===c.doc?`${here}cases/${c.n}/files/${f}`:`${here}noise/${f}`,'utf8')]))
export function apply(src,pairs){for(const [a,b] of pairs){if(!a||src.split(a).length!==2)throw Error('not unique: '+a);src=src.replace(a,()=>b)}return src}
