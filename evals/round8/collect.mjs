import {counter} from '../round3/tokens.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import issues from './issues.json' with {type:'json'}
const [root,vocab]=process.argv.slice(2),count=counter(vocab)
const read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('logs',{recursive:true})
for(let n=1;n<=7;n++){
 const runs={},outputs=[]
 for(const id of 'abcdefghi'){
  const path=root+'/'+(n===7?'migration':'')+id+'/'+n+'/events'
  const events=read(path).trim().split('\n').map(line=>JSON.parse(line))
  const start=events[0].t
  const guide='aei'.includes(id)?'':read('bfg'.includes(id)?'v02.txt':'v03.txt')
  assert.equal(events[0].out,guide+'\n'+issues[n-1].body.replaceAll('\r\n','\n'))
  assert.equal(events.at(-1).action,'done')
  if(n===5)assert.equal(events.find(e=>e.action==='review').out,issues[n-1].review.body)
  runs[id+n]=events.map(e=>{
   const tokens=count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)
   if(!outputs.includes(e.out))outputs.push(e.out)
   return {...e,t:e.t-start,end:e.end-start,out:outputs.indexOf(e.out),tokens}
  })
 }
 fs.writeFileSync('logs/'+n+'.json',JSON.stringify({runs,outputs},null,1)+'\n')
}
