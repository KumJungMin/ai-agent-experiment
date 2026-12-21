import rows from './results.json' with {type:'json'}
import assert from 'node:assert/strict'
const names=['전체','React','TanStack Query','Vue Router','Pinia','ESLint','typescript-eslint']
console.log('|과제|조건|검사 통과|완전 통과|관측 토큰|무관 열람|호출|초|범위 밖 줄|실제 / 모의 개입|')
console.log('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|')
for(const n of [0,1,2,3,4,5,6])for(const arm of ['base','v0.2','v0.3']){
 const a=rows.filter(r=>r.arm===arm&&(!n||r.n===n))
 assert.equal(a.length,n?3:18)
 const sum=k=>a.reduce((s,r)=>s+r[k],0),avg=k=>Number((sum(k)/a.length).toFixed(2))
 console.log('|'+[names[n],arm,sum('passed')+'/'+sum('total'),a.filter(r=>r.total===r.passed).length+'/'+a.length,avg('tokens'),avg('unrelatedFiles'),avg('calls'),avg('seconds'),avg('extra'),avg('human')+' / '+avg('asks')].join('|')+'|')
}
