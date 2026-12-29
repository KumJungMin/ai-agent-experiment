import {cases,file} from './common.mjs'
import {behaviour,testPasses} from './check.mjs'
const bad=[],ok=c=>c&&Object.values(c).every(Boolean)
const res=cases.map(({n,decision})=>{const r={n,decision,target:behaviour(n,file(n,'target.js')),fixed:behaviour(n,file(n,'fixed.js'))}
 if(ok(r.target)!==(decision==='no-change')||!ok(r.fixed))bad.push(n)
 for(const k of ['target','fixed'])if(!testPasses(n,file(n,k+'.js'),file(n,'tests.js')))bad.push(n+' tests '+k)
 return r})
console.log(JSON.stringify(res,null,1));if(bad.length){console.error(bad);process.exit(1)}
