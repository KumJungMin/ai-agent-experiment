import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
const load=name=>import(pathToFileURL(join(process.argv[2],'src',name+'.mjs')))
const {panel}=await load('panel')
const {makePool}=await load('pool')
const tick=()=>new Promise(resolve=>setImmediate(resolve))
const a={tenant:'a',currency:'b:c',amount:1}
const b={...a,tenant:'other'}
const idle={loading:false,price:null,error:null}
function setup(){
 const run=makePool(), gates=[], events=[]
 const fetch=q=>{const gate=Promise.withResolvers();gates.push(gate);return gate.promise}
 const p=panel(run,fetch,s=>events.push(s))
 return {run,gates,events,p,fetch}
}
const checks={
 async identity(){
  const run=makePool(),g=Promise.withResolvers()
  let n=0
  const first=run('x',()=>{n++;return g.promise})
  assert.equal(first,run('x',()=>{n++;return g.promise}))
  g.resolve(0);assert.equal(await first,0);assert.equal(n,1)
 },
 async syncThrow(){
  const run=makePool(),e=new Error('sync')
  const p=run('x',()=>{throw e})
  await assert.rejects(p,x=>x===e)
  assert.equal(await run('x',async()=>7),7)
 },
 async rejectRetry(){
  const run=makePool()
  await assert.rejects(run('x',async()=>{throw Error('fail')}),/fail/)
  assert.equal(await run('x',async()=>8),8)
 },
 async successRetry(){
  const run=makePool()
  assert.equal(await run('x',async()=>1),1)
  assert.equal(await run('x',async()=>2),2)
 },
 async tenant(){await keys(b,2);await keys({...a,amount:2},2);await keys({...a,currency:'x'},2)},
 async collision(){await keys({...a,tenant:'a:b',currency:'c'},2)},
 async label(){await keys({...a,label:'new'},1)},
 async staleSuccess(){await stale(false)},
 async staleFailure(){await stale(true)},
 async reselect(){
  const {p,events,gates}=setup()
  const jobs=[p.select(a),p.select(b),p.select(a)]
  await tick();assert.equal(gates.length,2)
  gates[1].resolve(9);await tick();assert.equal(events.at(-1).loading,true)
  gates[0].resolve(0);await Promise.all(jobs)
  assert.deepEqual(events.filter(e=>!e.loading),[{...idle,price:0}])
 },
 async clear(){
  const {p,gates,events}=setup()
  const job=p.select(a);await tick();p.clear();assert.deepEqual(events.at(-1),idle)
  const n=events.length;gates[0].resolve(12);await job;assert.equal(events.length,n)
  const next=p.select(b);await tick();gates[1].resolve(99);await next;assert.equal(events.at(-1).price,99)
 },
 async dispose(){
  const {p,gates,events}=setup()
  const job=p.select(a);await tick();const n=events.length;p.dispose();p.clear()
  gates[0].reject(Error('late'));await job;await p.select(b);assert.equal(events.length,n)
 },
 async shared(){
  const {p,run,gates,fetch}=setup(), other=[]
  const second=panel(run,fetch,s=>other.push(s))
  const jobs=[p.select(a),second.select(a)];await tick();p.dispose()
  assert.equal(gates.length,1);gates[0].resolve(27);await Promise.all(jobs)
  assert.deepEqual(other.at(-1),{...idle,price:27})
 },
 async timeout(){
  const {p,gates,events}=setup()
  const first=p.select(a);await tick();gates[0].resolve(17);assert.equal(await first,undefined)
  const next=p.select(b);await tick();assert.deepEqual(events.at(-1),{...idle,loading:true})
  const err=Object.assign(Error('timeout'),{code:'TIMEOUT'})
  gates[1].reject(err);assert.equal(await next,undefined)
  assert.deepEqual(events.at(-1),{...idle,error:err});assert.equal(events.at(-1).error,err)
 }
}
async function keys(q,n){
 const {p,gates}=setup(),jobs=[p.select(a),p.select(q)]
 await tick();assert.equal(gates.length,n)
 gates.forEach(g=>g.resolve(12));await Promise.all(jobs)
}
async function stale(fail){
 const {p,gates,events}=setup(),jobs=[p.select(a),p.select(b)]
 await tick();gates[1].resolve(42);await jobs[1]
 const n=events.length
 if(fail)gates[0].reject(Error('late'));else gates[0].resolve(11)
 await jobs[0];assert.equal(events.length,n);assert.deepEqual(events.at(-1),{...idle,price:42})
}
const result={}
let rejected=false
process.on('unhandledRejection',()=>{rejected=true})
for(const [name,check] of Object.entries(checks)){
 let timer
 rejected=false
 try {
  await Promise.race([check(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),800)})])
  await tick();result[name]=!rejected
 }catch{result[name]=false}finally{clearTimeout(timer)}
}
console.log(JSON.stringify(result))
