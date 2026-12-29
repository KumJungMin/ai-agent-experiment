// node --js-regexp-modifiers collect.mjs ROOT VOCAB : raw events -> logs/, with token counts and byte checks.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {here,cases,promptOf,orderOf,file,apply} from './common.mjs'
import {counter} from '../round3/tokens.mjs'
const [root,vocab]=process.argv.slice(2),count=counter(vocab)
fs.mkdirSync(here+'logs',{recursive:true});let done=0
for(let run=1;run<=9;run++){const starts=[]
 for(const {n} of cases){const dir=`${root}/run${run}/${n}`
  if(!fs.existsSync(dir+'/events'))continue
  const raw=fs.readFileSync(dir+'/events','utf8').trim().split('\n').map(JSON.parse)
  if(raw.at(-1).action!=='done'||raw.at(-1).out!=='submitted'){console.log('incomplete',run,n);continue}
  assert.equal(raw[0].action,'start');assert.equal(raw[0].out,promptOf(run,n))
  let lib=file(n,'target.js'),tests=file(n,'tests.js')
  for(const e of raw)if(e.out==='saved'){if(e.action==='patch')lib=apply(lib,JSON.parse(e.body));if(e.action==='settests')tests=e.body}
  assert.equal(lib,fs.readFileSync(dir+'/lib.js','utf8'));assert.equal(tests,fs.readFileSync(dir+'/tests.js','utf8'))
  const zero=raw[0].t;starts.push([zero,n])
  fs.writeFileSync(`${here}logs/${run}-${n}.json`,JSON.stringify(raw.map(e=>({...e,t:e.t-zero,end:e.end-zero,tokens:count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)})),null,1)+'\n');done++}
 const seen=starts.sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(seen.join()!==orderOf(run).join())console.log('order differs',run,seen.join())}
console.log(`${done}/72 collected; replayed patches match the submitted files`)
