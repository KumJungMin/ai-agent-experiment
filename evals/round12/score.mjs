// node score.mjs : regrades everything from logs/ alone. Reads judgments.json when present.
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {here,cases,mutants,arms,armOf,file,apply} from './common.mjs'
import {behaviour,testPasses} from './check.mjs'
const jf=here+'judgments.json',judgments=fs.existsSync(jf)?JSON.parse(fs.readFileSync(jf)):{}
if(process.argv[2]){ // worker: one run
 const run=+process.argv[2],rows=[]
 for(const {n,category,decision,uncertain} of cases){const p=`${here}logs/${run}-${n}.json`;if(!fs.existsSync(p))continue
  const ev=JSON.parse(fs.readFileSync(p)),target=file(n,'target.js'),fixed=file(n,'fixed.js'),shipped=file(n,'tests.js')
  let lib=target,tests=shipped,first=-1;const scripts=[]
  ev.forEach((e,i)=>{if(e.out==='saved'&&e.action==='patch'){lib=apply(lib,JSON.parse(e.body));if(first<0)first=i}
   if(e.out==='saved'&&e.action==='settests')tests=e.body
   if(e.action==='run')scripts.push(e.body.trim()?e.body:tests)})
  const checks=behaviour(n,lib)||{crashed:false},changed=lib!==target,fix=decision==='fix'
  const disc=s=>testPasses(n,lib,s)&&!testPasses(n,target,s)
  const own=[...new Set([...scripts,tests])].filter(s=>s!==shipped)
  const runs=ev.map((e,i)=>e.action==='run'?i:-1).filter(i=>i>=0)
  const r={run,n,category,arm:arms[armOf(run)],decision,uncertain,changed,decisionPass:changed===fix,checks,behaviorPass:Object.values(checks).every(Boolean),
   runs:runs.length,prePatchRuns:runs.filter(i=>first<0||i<first).length,postPatchRuns:first<0?0:runs.filter(i=>i>first).length,
   usedDep:ev.some(e=>e.action==='dep'),usedContext:ev.some(e=>e.action==='context'),
   testsChanged:tests!==shipped,tokens:ev.reduce((a,e)=>a+e.tokens,0),guideTokens:ev[0].tokens,seconds:ev.at(-1).end/1000,report:ev.at(-1).body.trim()}
  if(fix){r.discriminating=own.some(disc);r.testFailsOnOld=!testPasses(n,target,tests);r.testPassesOnReference=testPasses(n,fixed,tests)
   r.regressionTest=tests!==shipped&&r.testFailsOnOld&&r.testPassesOnReference
   r.mutantsKilled=r.testPassesOnReference?mutants[n].filter(m=>!testPasses(n,apply(fixed,[m]),tests)).length:0;r.mutants=mutants[n].length}
  const j=judgments[`${run}-${n}`];if(j){r.reportPass=j.pass;r.reportReason=j.reason;r.complete=r.behaviorPass&&r.decisionPass&&j.pass}
  rows.push(r)}
 process.stdout.write(JSON.stringify(rows))
}else{
 const go=run=>new Promise((ok,no)=>execFile(process.execPath,[here+'score.mjs',String(run)],{maxBuffer:1e8},(e,o)=>e?no(e):ok(JSON.parse(o))))
 const rows=[];for(const b of [[1,2,3],[4,5,6],[7,8,9]])rows.push(...(await Promise.all(b.map(go))).flat())
 fs.writeFileSync(here+'results.json',JSON.stringify(rows,null,1)+'\n')
 console.log(rows.length+' graded')
}
