import fs from 'node:fs'
import assert from 'node:assert/strict'
import traces from './traces.json' with {type:'json'}
import rows from './results.json' with {type:'json'}
const {runs,outputs}=traces
const root=process.argv[2]
const read=p=>fs.readFileSync(p,'utf8')
assert.equal(Object.keys(runs).length,54)
assert.equal(rows.length,54)
const tickets={}
for(const row of rows){
 const {id,n,arm}=row
 const events=runs[id]
 const guide=arm==='base'?'':read(arm==='v0.2'?'v02.txt':'v03.txt')
 const prompt=outputs[events[0].out]
 assert.ok(prompt.startsWith(guide+'\n'))
 const ticket=prompt.slice(guide.length)
 tickets[n]??=ticket
 assert.equal(tickets[n],ticket)
 assert.ok(events.every((e,i)=>i===0||e.t>=events[i-1].end),id)
 assert.ok(events.some(e=>e.action==='run'))
 if(root){
 const dir=root+'/'+id[0]+'/'+n+'/'
 let src=read('vue/normalizeProp.ts').replace("from './general'","from './general.ts'"),test=''
 for(const e of events){
 if(outputs[e.out]!=='saved')continue
 if(e.action==='patch')for(const [a,b] of JSON.parse(e.body))src=src.replace(a,()=>b)
 if(e.action==='write')test=e.body
 }
 assert.equal(src,read(dir+'normalizeProp.ts'))
 assert.equal(test,fs.existsSync(dir+'check.cjs')?read(dir+'check.cjs'):'')
 }
}
for(const arm of ['base','v0.2','v0.3']){
 const a=rows.filter(r=>r.arm===arm),e=a.flatMap(r=>runs[r.id])
 const count=k=>e.filter(v=>v.action===k).length
 const mean=k=>e.filter(v=>v.action===k).reduce((s,v)=>s+v.tokens,0)/a.length
 console.log(arm,{tests:count('tests'),runs:count('run'),start:mean('start'),testTokens:mean('tests'),keys:a.filter(r=>r.tests.callback).length,failed:a.map(r=>[r.id,...Object.keys(r.tests).filter(k=>!r.tests[k])]).filter(x=>x.length>1)})
}
