import rows from './results.json' with {type:'json'}
import traces from './traces.json' with {type:'json'}
import assert from 'node:assert/strict'
const sum=(items,fn)=>items.reduce((s,r)=>s+fn(r),0)
const median=xs=>{
 const v=xs.toSorted((a,b)=>a-b)
 return (v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2
}
const summary={}
for(const arm of ['base','v0.2','v0.3']){
 const a=rows.filter(r=>r.arm===arm)
 assert.equal(a.length,18)
 const actions=a.flatMap(r=>traces.runs[r.id])
 const byAction={}
 for(const name of new Set(actions.map(e=>e.action))){
 const events=actions.filter(e=>e.action===name)
 byAction[name]={count:events.length,tokensPerTicket:sum(events,e=>e.tokens)/a.length}
 }
 summary[arm]={
 complete:a.filter(r=>r.passed===r.total).length,
 checks:sum(a,r=>r.passed),
 meanTokens:sum(a,r=>r.tokens)/a.length,
 meanSeconds:sum(a,r=>r.seconds)/a.length,
 medianTokens:median(a.map(r=>r.tokens)),
 medianSeconds:median(a.map(r=>r.seconds)),
 byAction
 }
}
const a=summary['v0.2'],b=summary['v0.3']
summary.targets={accuracy:b.complete>=a.complete&&b.checks>=a.checks,tokens:b.meanTokens<a.meanTokens,time:b.meanSeconds<a.meanSeconds,
tokenReduction:1-b.meanTokens/a.meanTokens,timeReduction:1-b.meanSeconds/a.meanSeconds}
console.log(JSON.stringify(summary,null,2))
