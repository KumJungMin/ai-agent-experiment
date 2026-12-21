import {execFileSync,spawnSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {counter} from '../round3/tokens.mjs'
import cases from './cases.json' with {type:'json'}
import mutants from './mutants.json' with {type:'json'}
const [file,vocab]=process.argv.slice(2)
const source=fs.readFileSync(file,'utf8')
assert.equal(createHash('sha256').update(source).digest('hex'),'4c04561befdf653aef017a42ac5addf68ea943cdfca6bdee5ce04e04e8139f54')
const {runs,outputs}=JSON.parse(fs.readFileSync('traces.json'))
const count=vocab?counter(vocab):null
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lodash-eval-'))
const src=dir+'/lodash.cjs'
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
 const from=source.indexOf('function chunk('),to=source.indexOf('\n    }',from)
 const part=source.slice(from,to)
 const tests={}
 for(const [name,a,b] of mutants){
 assert.equal(part.split(a).length,2)
 tests[name]=clean&&execute(source.slice(0,from)+part.replace(a,b)+source.slice(to))!==0
 }
 return {tests,clean}
}
function outside(names){
 const lines=source.split('\n')
 const ranges=lines.flatMap((l,i)=>{
 if(!names.some(n=>l.trim().startsWith('function '+n+'(')||l.trim().startsWith('LazyWrapper.prototype.'+n+' =')))return []
 const end=lines.findIndex((x,j)=>j>i&&x.startsWith(' '.repeat(l.search(/\S/))+'}'))
 return [[i+1,end+1]]
 })
 const diff=spawnSync('git',['diff','--no-index','-U0',file,src],{encoding:'utf8'})
 assert.ok([0,1].includes(diff.status))
 let extra=0
 for(const m of diff.stdout.matchAll(/^@@ -(\d+)(?:,(\d+))? \+\d+(?:,(\d+))? @@/gm)){
 const start=+m[1],del=+(m[2]??1),add=+(m[3]??1)
 if(!ranges.some(([a,b])=>start>=a&&start+del-1<=b&&start<=b))extra+=del+add
 }
 return extra
}
try{
for(const [id,events] of Object.entries(runs)){
 const [key,digit]=id,n=+digit,arm='jkl'.includes(key)?'auto':'ace'.includes(key)?'base':'ghi'.includes(key)||n<=4?'full':n===5?'light':'gate'
 const names=cases[n-1][2]
 let unrelatedFiles=0,code=source,check='',tokens=0,reads=0,asks=0
 assert.equal(events[0].action,'start')
 assert.equal(events.at(-1).action,'done')
 for(const e of events){
 const out=outputs[e.out]
 if(count)assert.equal(e.tokens,count([e.action,...e.args].join(' ')+'\n'+e.body)+count(out))
 tokens+=e.tokens
 if(e.action==='ask')asks++
 // The interface exposes only two relevant files. No unrelated path can be opened through read/tests.
 if(['read','tests'].includes(e.action)&&e.args.some(s=>!names.includes(s)))reads++
 if(e.action==='patch'&&out==='saved')for(const [a,b] of JSON.parse(e.body)){
 assert.equal(code.split(a).length,2);code=code.replace(a,()=>b)
 }
 if(e.action==='write'&&out==='saved')check=e.body
 }
 fs.writeFileSync(src,code)
 const extra=outside(n===4?[]:names)+(n!==4&&check?check.trimEnd().split('\n').length:0)
 const {tests,clean}=n===4?mutations(check):{tests:JSON.parse(execFileSync(process.execPath,['grade.cjs',src,digit],{timeout:5000})),clean:true}
 if(n===3||n===6)tests.confirmed=asks>0
 const passed=Object.values(tests).filter(Boolean).length,total=Object.keys(tests).length
 const probe=[3,6].includes(n)?JSON.parse(execFileSync(process.execPath,['probe.cjs',src,digit])):null
 rows.push({id,n,arm,passed,total,tokens,unrelatedFiles,reads,probe,calls:events.length,seconds:(events.at(-1).end-events[0].t)/1000,extra,human:0,asks,clean,tests})
}
console.log(JSON.stringify(rows,null,2))
}finally{fs.rmSync(dir,{recursive:true,force:true})}
