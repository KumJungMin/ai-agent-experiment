import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {counter} from '../round3/tokens.mjs'
import sources from './sources.json' with {type:'json'}
import build from './build.cjs'
const {runs,outputs}=JSON.parse(fs.readFileSync('traces.json'))
const count=process.argv[2]?counter(process.argv[2]):null
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pr-eval-'))
const rows=[]
try{
for(const [id,events] of Object.entries(runs)){
 const [key,digit]=id,n=+digit,arm='aei'.includes(key)?'base':'bfg'.includes(key)?'v0.2':'v0.3'
 const s=sources[n-1]
 let unrelatedFiles=0,code=s.preCode,tokens=0,asks=0
 assert.equal(events[0].action,'start')
 assert.equal(events.at(-1).action,'done')
 for(const e of events){
 const out=outputs[e.out]
 if(count)assert.equal(e.tokens,count([e.action,...e.args].join(' ')+'\n'+e.body)+count(out))
 tokens+=e.tokens
 if(e.action==='ask')asks++
 if(e.action==='notes')unrelatedFiles++
 if(e.action==='patch'&&out==='saved')for(const [a,b] of JSON.parse(e.body)){
 assert.equal(code.split(a).length,2);code=code.replace(a,()=>b)
 }
 }
 build(dir,code,s.context,s.exports)
 const tests=JSON.parse(execFileSync(process.execPath,['grade.cjs',dir+'/lib.ts',digit],{timeout:5000}))
 fs.writeFileSync(dir+'/before',s.preCode)
 fs.writeFileSync(dir+'/after',code)
 const diff=spawnSync('git',['diff','--no-index','--numstat',dir+'/before',dir+'/after'],{encoding:'utf8'})
 assert.ok([0,1].includes(diff.status))
 const churn=diff.stdout.split('\t').slice(0,2).reduce((a,b)=>a+Number(b),0)
 const passed=Object.values(tests).filter(Boolean).length,total=Object.keys(tests).length
 rows.push({id,n,arm,passed,total,tokens,unrelatedFiles,calls:events.length,seconds:(events.at(-1).end-events[0].t)/1000,extra:0,churn,human:0,asks,tests})
}
console.log(JSON.stringify(rows,null,2))
}finally{fs.rmSync(dir,{recursive:true,force:true})}
