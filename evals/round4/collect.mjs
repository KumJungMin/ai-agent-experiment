import fs from 'node:fs'
import {counter} from '../round3/tokens.mjs'
const [root,vocab]=process.argv.slice(2),count=counter(vocab)
const runs={},outputs=[]
for(const id of 'abcdefghijkl')for(let n='ghijkl'.includes(id)?5:1;n<=6;n++){
 const path=root+'/'+id+'/'+n+'/events'
 if(!fs.existsSync(path))continue
 const events=fs.readFileSync(path,'utf8').trim().split('\n').map(JSON.parse)
 const start=events[0].t
 runs[id+n]=events.map(e=>{
 const tokens=count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)
 if(!outputs.includes(e.out))outputs.push(e.out)
 return {...e,t:e.t-start,end:e.end-start,out:outputs.indexOf(e.out),tokens}
 })
}
console.log(JSON.stringify({runs,outputs},null,1))
