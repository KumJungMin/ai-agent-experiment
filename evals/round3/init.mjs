import fs from 'node:fs'
import {files,ticket} from './fixture.mjs'
import {dirname} from 'node:path'
const ids=['ray','fox','oak','fir','bay','sky','elm','ash','ice']
const conditions=['base','neutral','edd','neutral','edd','base','edd','base','neutral']
const read=p=>fs.readFileSync(p,'utf8')
for(const [i,id] of ids.entries()){
 const d=process.argv[2]+'/'+id+'/'
 const cond=conditions[i]
 const instructions=cond==='edd'?read('../../skills/evidence-driven-development/SKILL.md'):cond==='neutral'?read('../neutral.txt'):''
 for(const [p,s] of Object.entries({...Object.fromEntries(Object.entries(files).map(([k,v])=>['app/'+k,v])),prompt:instructions+'\n'+ticket,'tool.mjs':read('tool.mjs'),'fixture.mjs':read('fixture.mjs')})){
 fs.mkdirSync(dirname(d+p),{recursive:true});fs.writeFileSync(d+p,s,{flag:'wx'})
 }
}
