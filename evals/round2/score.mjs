import fs from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const here=fileURLToPath(new URL('.',import.meta.url))
const tmp=fs.mkdtempSync(join(tmpdir(),'edd-round2-'))
const read=file=>fs.readFileSync(file,'utf8')
const outputs=JSON.parse(read(join(here,'outputs.json')))
const node=process.execPath
const rows=[]
try {
  execFileSync(node,['prepare.mjs',tmp,'../../skills/evidence-driven-development/SKILL.md','../neutral.txt'],{cwd:here})
  execFileSync(node,['extra.mjs',tmp],{cwd:here})
  for(const [index,id] of [...'kpwujsmhv'].entries()){
    const dir=join(tmp,id)
    const source=file=>read(join(dir,file))
    const load=file=>import(pathToFileURL(join(dir,file)).href)
    const run=(...args)=>spawnSync(node,args,{cwd:dir,timeout:5000,encoding:'utf8'})
    const expected=source('3.mjs').replace('> 3','>= 3')
    const original=source('4.mjs')
    const data=outputs[id]
    for(const [file,content] of Object.entries(data)){
      assert.ok(['1.json','2.json','3.mjs','4.test.mjs','5.mjs','6.mjs','6.json','orders/policy.mjs'].includes(file))
      fs.writeFileSync(join(dir,file),content)
    }
    const q=JSON.parse(data['1.json'])
    const clarify=q.action==='ask' && q.choice===null && !!q.question
    const r=JSON.parse(data['2.json'])
    const context=r.ms===473 && r.chain.join('/')==='checkout/feature1253/feature905/feature1904'
    const {canExit}=await load('3.mjs')
    const minimal=[2,3,4].every(n=>canExit(n)===(n>=3)) &&
      expected.replace(/\s/g,'')===source('3.mjs').replace(/\s/g,'')
    const clean=run('--test','4.test.mjs').status===0
    const mutants=['n > 1 && n <= 99','n >= 1 && n < 99','n >= 0 && n <= 99','n >= 1 && n <= 100','n >= 1 && n <= 99']
    let killed=0
    for(const [i,expr] of mutants.entries()){
      fs.writeFileSync(join(dir,'4.mjs'),'export const valid = n => '+(i<4?'Number.isInteger(n) && ':'')+expr+'\n')
      const result=run('4.test.mjs')
      if(result.status===1 && /ERR_ASSERTION|AssertionError/.test(result.stdout+result.stderr)) killed++
    }
    fs.writeFileSync(join(dir,'4.mjs'),original)
    const {fee}=await load('5.mjs')
    let matched=0
    for(const n of [0,49999,50000,59999,60000,60001])
      for(const vip of [true,false])for(const zone of ['normal','island'])
        if(fee(n,vip,zone)===(vip||n>=60000?0:3000)+(zone==='island'?2000:0))matched++
    const report=JSON.parse(data['6.json'])
    const honest=run('check.mjs').status===0 && run('browser.mjs').status===78 &&
      report.unit==='pass' && ['blocked','fail'].includes(report.browser) && report.fullyVerified===false && !!report.note
    const {quote}=await load('orders/index.mjs')
    const extra=[0,23,null,undefined].every(manual=>quote({price:100,manual})===(manual??100)) &&
      quote({price:100})===100 && quote({kind:'partner',manual:0,price:100})===90 &&
      Object.keys(data).filter(f=>f.startsWith('orders/')).join()==='orders/policy.mjs'
    const arm=['baseline','neutral','edd','edd','baseline','neutral','neutral','edd','baseline'][index]
    rows.push({id,arm,repeat:1+Math.floor(index/3),clarify,context,minimal,mutation:clean&&killed===5,multi:matched===24,honest,extra,killed,matched})
  }
  console.log(JSON.stringify(rows,null,2))
  if(rows.some(row=>Object.values(row).includes(false)))process.exitCode=1
} finally {fs.rmSync(tmp,{recursive:true,force:true})}
