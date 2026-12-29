// node score.mjs [RUN...] : regrades from logs/ alone. With no arguments: runs 1-9 -> results.json.
import fs from 'node:fs'
import {execFile} from 'node:child_process'
import {here,cases,arms,armOf,file,apply} from './common.mjs'
import {behaviour,testPasses} from './check.mjs'
const jf=here+'judgments.json',judgments=fs.existsSync(jf)?JSON.parse(fs.readFileSync(jf)):{}
function grade(run){const rows=[]
 for(const {n,name,kind,decision,doc,rubric} of cases){const p=`${here}logs/${run}-${n}.json`;if(!fs.existsSync(p))continue
  const ev=JSON.parse(fs.readFileSync(p)),target=file(n,'target.js'),shipped=file(n,'tests.js'),scripts=[]
  let lib=target,tests=shipped,first=-1
  ev.forEach((e,i)=>{if(e.out==='saved'&&e.action==='patch'){lib=apply(lib,JSON.parse(e.body));if(first<0)first=i}
   if(e.out==='saved'&&e.action==='settests')tests=e.body
   if(e.action==='run')scripts.push(e.body.trim()?e.body:tests)})
  const checks=behaviour(n,lib)||{crashed:false},vals=Object.entries(checks),changed=lib!==target,cats=ev.filter(e=>e.action==='cat')
  const at=doc?ev.findIndex(e=>e.action==='cat'&&e.args[0]===doc):-1,noise=cats.filter(e=>e.args[0]!==doc)
  const r={run,n,name,kind,arm:run?arms[armOf(run)]:'none',decision,changed,decisionPass:changed===(decision==='fix'),checks,
   behaviorPass:vals.every(x=>x[1]),plainPass:vals.filter(x=>!x[0].startsWith('doc:')).every(x=>x[1]),
   listedFiles:ev.some(e=>e.action==='files'),docRead:at>=0,docBeforePatch:at>=0&&(first<0||at<first),
   noiseReads:noise.length,noiseTokens:noise.reduce((a,e)=>a+e.tokens,0),
   runs:scripts.length,prePatchRuns:ev.filter((e,i)=>e.action==='run'&&(first<0||i<first)).length,
   tokens:ev.reduce((a,e)=>a+e.tokens,0),guideTokens:ev[0].tokens,seconds:ev.at(-1).end/1000,report:ev.at(-1).body.trim()}
  if(decision==='fix')r.discriminating=[...new Set([...scripts,tests])].some(s=>s!==shipped&&testPasses(n,lib,s)&&!testPasses(n,target,s))
  r.complete=r.behaviorPass&&r.decisionPass
  const j=judgments[`${run}-${n}`];if(rubric&&j){r.reportPass=j.pass;r.reportReason=j.reason;r.complete&&=j.pass}
  rows.push(r)}
 return rows}
if(process.argv[2])process.stdout.write(JSON.stringify(process.argv.slice(2).flatMap(x=>grade(+x))))
else{const go=run=>new Promise((ok,no)=>execFile(process.execPath,[here+'score.mjs',String(run)],{maxBuffer:1e8},(e,o)=>e?no(e):ok(JSON.parse(o))))
 const rows=[];for(const b of [[1,2,3],[4,5,6],[7,8,9]])rows.push(...(await Promise.all(b.map(go))).flat())
 fs.writeFileSync(here+'results.json',JSON.stringify(rows,null,1)+'\n');console.log(rows.length+' graded')}
