import fs from 'node:fs'
import {counter} from './tokens.mjs'
const count=counter(process.argv[3])
const logs={}
for(const id of ['ray','fox','oak','fir','bay','sky','elm','ash','ice']){
 const events=fs.readFileSync(process.argv[2]+'/'+id+'/events.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s))
 const start=events[0].t
 logs[id]=events.map(e=>({...e,t:e.t-start,end:e.end-start,tokens:count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)}))
}
console.log(JSON.stringify(logs,null,2))
