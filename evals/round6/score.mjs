import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {counter} from '../round3/tokens.mjs'

import mutants from './mutants.json' with {type:'json'}
const file='vue/normalizeProp.ts',vocab=process.argv[2]
let source=fs.readFileSync(file,'utf8')
assert.equal(createHash('sha256').update(source).digest('hex'),'6b7d5d6a26d9e1d3775e8b5c5c41d990db16264d42c17f86fe578500fc2f03e8')
source=source.replace("from './general'","from './general.ts'")
const {runs,outputs}=JSON.parse(fs.readFileSync('traces.json'))
const count=vocab?counter(vocab):null
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'u-eval-'))
const src=dir+'/normalizeProp.ts'
for (const f of ['general.ts','makeMap.ts'])fs.writeFileSync(dir+'/'+f,fs.readFileSync('vue/'+f,'utf8').replace("from './makeMap'","from './makeMap.ts'").replaceAll('__DEV__','false'))
const rows=[]
function mutations(code){
 fs.writeFileSync(dir+'/check.cjs',code)
 const execute=s=>{
 fs.writeFileSync(src,s)
 const r=spawnSync(process.execPath,['check.cjs'],{cwd:dir,timeout:3000,encoding:'utf8'})
 if(r.status===null)throw Error('timeout')
 return r.status
 }
 const clean=execute(source)===0
 const from=source.indexOf('function normalizeStyle('),to=source.indexOf('\n}',from)
 const part=source.slice(from,to)
 const tests={}
 for(const [name,a,b] of mutants){
 assert.ok(part.includes(a))
 tests[name]=clean&&execute(source.slice(0,from)+part.replaceAll(a,b)+source.slice(to))!==0
 }
 return {tests,clean}
}
try{
for(const [id,events] of Object.entries(runs)){
 const [key,digit]=id,n=+digit,arm='aei'.includes(key)?'base':'bfg'.includes(key)?'v0.2':'v0.3'
 let unrelatedFiles=0,code=source,check='',tokens=0,reads=0,asks=0
 assert.equal(events[0].action,'start')
 assert.equal(events.at(-1).action,'done')
 for(const e of events){
 const out=outputs[e.out]
 if(count)assert.equal(e.tokens,count([e.action,...e.args].join(' ')+'\n'+e.body)+count(out))
 tokens+=e.tokens
 if(e.action==='ask')asks++
 if(e.action==='file'&&e.args[0].startsWith('escapeHtml'))unrelatedFiles++
 if(e.action==='tests')reads++
 if(e.action==='patch'&&out==='saved')for(const [a,b] of JSON.parse(e.body)){
 assert.equal(code.split(a).length,2);code=code.replace(a,()=>b)
 }
 if(e.action==='write'&&out==='saved')check=e.body
 }
 fs.writeFileSync(src,code)
 const extra=(n===4&&source!==code?spawnSync('git',['diff','--no-index','--numstat',file,src],{encoding:'utf8'}).stdout.split('\t').slice(0,2).reduce((s,v)=>s+Number(v),0):0)+(n!==4&&check?check.trimEnd().split('\n').length:0)
 const {tests,clean}=n===4?mutations(check):{tests:JSON.parse(execFileSync(process.execPath,['grade.cjs',src,digit],{timeout:5000})),clean:true}
 if(n===3||n===6)tests.confirmed=asks>0
 const passed=Object.values(tests).filter(Boolean).length,total=Object.keys(tests).length
 rows.push({id,n,arm,passed,total,tokens,unrelatedFiles,reads,calls:events.length,seconds:(events.at(-1).end-events[0].t)/1000,extra,human:0,asks,clean,tests})
}
console.log(JSON.stringify(rows,null,2))
}finally{fs.rmSync(dir,{recursive:true,force:true})}
