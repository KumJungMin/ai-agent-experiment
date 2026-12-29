import {cases,mutants,file,apply} from './common.mjs'
import {behaviour,testPasses} from './check.mjs'
const bad=[],ok=c=>Object.values(c).every(Boolean)
const res=cases.map(({n,decision})=>{const target=file(n,'target.js'),fixed=file(n,'fixed.js'),r={n,decision,target:behaviour(n,target),fixed:behaviour(n,fixed)}
 if(ok(r.target)!==(decision==='no-change'))bad.push(n+' target');if(!ok(r.fixed))bad.push(n+' fixed')
 r.shippedTestsOnTarget=testPasses(n,target,file(n,'tests.js'));r.shippedTestsOnFixed=testPasses(n,fixed,file(n,'tests.js'))
 if(r.shippedTestsOnTarget!==(n!==7)||!r.shippedTestsOnFixed)bad.push(n+' tests')
 r.mutants=(mutants[n]||[]).map(m=>{const c=behaviour(n,apply(fixed,[m]));if(c&&ok(c))bad.push(n+' mutant '+m[0]);return c&&Object.keys(c).filter(k=>!c[k])})
 return r})
console.log(JSON.stringify(res,null,1));if(bad.length){console.error(bad);process.exit(1)}
