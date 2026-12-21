import rows from './results.json' with {type:'json'}
import cases from './cases.json' with {type:'json'}
import assert from 'node:assert/strict'
assert.equal(rows.length,48)
const sum=(rs,k)=>rs.reduce((s,r)=>s+r[k],0)
const arms={base:'기본',full:'전체',light:'경량',gate:'조건문 고정',auto:'자동 선택'}
console.log('|과제|지침|검사 통과|완전 통과|관측 토큰|무관 파일¹|호출|초|범위 밖 줄²|실제 / 모의 질의|')
console.log('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|')
function line(rs,name,label){
 const avg=k=>Number((sum(rs,k)/rs.length).toFixed(2))
 console.log('|'+[name,label,sum(rs,'passed')+'/'+sum(rs,'total'),rs.filter(r=>r.passed===r.total).length+'/'+rs.length,avg('tokens'),avg('unrelatedFiles'),avg('calls'),avg('seconds'),avg('extra'),avg('human')+' / '+avg('asks')].join('|')+'|')
}
for(let n=1;n<=6;n++)for(const arm of Object.keys(arms)){
 const rs=rows.filter(r=>r.n===n&&r.arm===arm)
 if(!rs.length)continue
 assert.equal(rs.length,3)
 line(rs,n+' '+cases[n-1][0],arms[arm]+(arm==='auto'?(n===5?' OFF':' ON'):''))
}
for(const arm of ['base','full'])line(rows.filter(r=>r.arm===arm),'전체 6개',arms[arm])
