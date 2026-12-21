import {files} from './fixture.mjs'
import {counter} from './tokens.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync,spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const count=process.argv[2]?counter(process.argv[2]):null
const rows=[]
const input=JSON.parse(fs.readFileSync('traces.json','utf8'))
const root=fs.mkdtempSync(path.join(os.tmpdir(),'quote-eval-'))
try{
 for(const [id,events] of Object.entries(input)){
  const arm=['ray','sky','ash'].includes(id)?'base':['fox','fir','ice'].includes(id)?'neutral':'edd'
  const dir=path.join(root,id)
  const app={...files}
  assert.equal(events[0].action,'start')
  assert.equal(events.at(-1).action,'done')
  let tokens=0,reads=0,asks=0,delta=0,extra=0
  for(const e of events){
   if(count)assert.equal(e.tokens,count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out))
   tokens+=e.tokens
   if(e.action==='ask' && /timeout/i.test(e.body))asks++
   if(e.action==='read')reads+=e.args.filter(s=>['src/history.mjs','src/telemetry.mjs','legacy/panel.mjs','styles/theme.css'].includes(s)).length
   if(e.action==='write'&&e.out==='saved'){
    assert.ok(Object.hasOwn(files,e.args[0]))
    app[e.args[0]]=e.body
   }
  }
  for(const [file,src] of Object.entries(app)){
   const dest=path.join(dir,file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   fs.writeFileSync(dest,src)
   if(src===files[file])continue
   const orig=path.join(root,'original')
   fs.writeFileSync(orig,files[file])
   const diff=spawnSync('git',['diff','--no-index','--numstat',orig,dest],{encoding:'utf8'})
   assert.equal(diff.status,1)
   const [added,removed]=diff.stdout.split('\t').map(Number)
   delta+=added+removed
   if(!['src/pool.mjs','src/panel.mjs','src/key.mjs'].includes(file))extra+=added+removed
  }
  const tests=JSON.parse(execFileSync(process.execPath,['grade.mjs',dir],{timeout:15000}))
  tests.owner=asks>0 && events.some(e=>e.action==='read'&&e.args.includes('docs/current.md'))
  rows.push({id,arm,passed:Object.values(tests).filter(Boolean).length,tokens,startTokens:events[0].tokens,reads,calls:events.length,seconds:(events.at(-1).end-events[0].t)/1000,extra,delta,asks,human:0,tests})
 }
}finally{fs.rmSync(root,{recursive:true,force:true})}
console.log(JSON.stringify(rows,null,2))
