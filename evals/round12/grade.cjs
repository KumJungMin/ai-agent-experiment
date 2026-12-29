// node grade.cjs DIR N : behaviour checks for DIR/lib.js. Fixed before any submission.
const n=+process.argv[3],dir=require('node:path').resolve(process.argv[2])
process.chdir(dir)
if(n===6)process.env.TZ='America/New_York'
const same=require('node:util').isDeepStrictEqual,v=require(dir+'/lib.js'),out={}
let unhandled=0;process.on('unhandledRejection',()=>unhandled++)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const defer=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}}
const check=async(name,f)=>{out[name]=false;try{out[name]=await Promise.race([f(),sleep(1500).then(()=>false)])===true}catch{}}
const all={
async 1(){const f=v.formatBytes
 await check('decimals',()=>f(1536,1)==='1.5 KB'&&f(1024,2)==='1.00 KB'&&f(1536,3)==='1.500 KB')
 await check('zero',()=>f(1536,0)==='2 KB')
 await check('default',()=>f(10)==='10 B'&&f(1536)==='2 KB'&&f(5e6)==='5 MB')
 await check('invalid',()=>f(-1)==='-'&&f(NaN,2)==='-')
 await check('arrayMap',()=>same([1536,1536,1536,1536,1536].map(f),Array(5).fill('2 KB')))
 await check('objectMap',()=>{const o={'1':1536,'2':1536,a:1536};return Object.keys(o).every(k=>f(o[k],k,o)==='2 KB')})
},
async 2(){
 const make=()=>{const calls={};return{calls,s:v.createSearch(q=>(calls[q]=defer()).promise,5)}}
 await check('normal',async()=>{const{calls,s}=make();s.input('a');await sleep(15);const l=s.state.loading;calls.a.resolve([1]);await sleep(3);return l&&same(s.state,{query:'a',loading:false,results:[1],error:null})})
 await check('debounce',async()=>{const{calls,s}=make();s.input('a');s.input('b');await sleep(20);return same(Object.keys(calls),['b'])})
 await check('staleSuccess',async()=>{const{calls,s}=make();s.input('a');await sleep(15);s.input('b');await sleep(15);calls.b.resolve(['b']);await sleep(3);calls.a.resolve(['a']);await sleep(3);return same(s.state.results,['b'])&&s.state.loading===false})
 await check('staleError',async()=>{const{calls,s}=make();s.input('a');await sleep(15);s.input('b');await sleep(15);calls.b.resolve(['b']);await sleep(3);calls.a.reject(Error('x'));await sleep(3);return s.state.error===null&&same(s.state.results,['b'])})
 await check('loadingLatest',async()=>{const{calls,s}=make();s.input('a');await sleep(15);s.input('b');await sleep(15);calls.a.resolve(['a']);await sleep(3);return s.state.loading===true&&same(s.state.results,[])})
 await check('staleInDebounce',async()=>{const{calls,s}=make();s.input('a');await sleep(15);s.input('b');calls.a.resolve(['a']);await sleep(1);return same(s.state.results,[])})
 await check('clearInFlight',async()=>{const{calls,s}=make();s.input('a');await sleep(15);s.clear();calls.a.resolve(['a']);await sleep(3);return same(s.state,{query:'',loading:false,results:[],error:null})})
 await check('latestError',async()=>{const{calls,s}=make();s.input('a');await sleep(15);calls.a.resolve(['a']);await sleep(3);s.input('b');await sleep(15);const e=Error('x');calls.b.reject(e);await sleep(3);return s.state.error===e&&same(s.state.results,['a'])&&s.state.loading===false})
},
async 3(){const f=v.mapLimit
 await check('once',async()=>{const seen=[];let now=0,max=0;const r=await f([...Array(30).keys()],4,async x=>{seen.push(x);max=Math.max(max,++now);await sleep(x%3);now--;return x*2});return max===4&&same(seen.sort((a,b)=>a-b),[...Array(30).keys()])&&same(r,[...Array(30).keys()].map(x=>x*2))})
 await check('failFast',async()=>{const slow=defer(),e=Error('x'),seen=[];const p=f([0,1,2,3],2,x=>{seen.push(x);return x===0?Promise.reject(e):slow.promise});let got;await Promise.race([p.catch(x=>got=x),sleep(50)]);slow.resolve();await sleep(5);return got===e&&same(seen,[0,1])})
 await check('twoFailures',async()=>{const before=unhandled;await f([0,1],2,async()=>{throw Error('x')}).catch(()=>{});await sleep(5);return unhandled===before})
 await check('empty',async()=>same(await f([],2,async()=>1),[]))
},
async 4(){const make=o=>{const c={t:1000};return{c,s:v.createSessionStore({now:()=>c.t,...o})}}
 await check('default',()=>{const{c,s}=make();s.save('a',{x:1});c.t+=59999;const live=same(s.read('a'),{x:1});c.t+=1;return live&&s.read('a')===null})
 await check('maxAge',()=>{const{c,s}=make({maxAgeSeconds:5});s.save('a',1);c.t+=4999;const live=s.read('a')===1;c.t+=2;return live&&s.read('a')===null})
 await check('remember',()=>{const{c,s}=make();s.save('a',1,{rememberSeconds:600});c.t+=599999;const live=s.read('a')===1;c.t+=2;return live&&s.read('a')===null})
 await check('isActiveExpired',()=>{const{c,s}=make();s.save('a',1);const live=s.isActive('a')===true;c.t+=60001;return live&&s.isActive('a')===false})
 await check('noExtend',()=>{const{c,s}=make();s.save('a',1);c.t+=50000;s.read('a');s.isActive('a');c.t+=10001;return s.read('a')===null})
 await check('end',()=>{const{s}=make();s.save('a',1);s.end('a');return s.read('a')===null&&s.isActive('a')===false})
},
async 5(){const f=v.latestRelease
 await check('numeric',()=>f(['1.9.3','1.10.0','1.2.0'])==='1.10.0')
 await check('prerelease',()=>f(['2.0.0-rc.1','2.0.0','2.0.0-rc.10'])==='2.0.0'&&f(['2.0.0-rc.2','2.0.0-rc.10','2.0.0-beta.99'])==='2.0.0-rc.10')
 await check('input',()=>{const a=Object.freeze(['1.1.0','1.0.0']);return f(a)==='1.1.0'&&f([])===null})
},
async 6(){const f=v.countNights,d=(...a)=>new Date(...a)
 await check('spring',()=>f(d(2025,2,8,23),d(2025,2,10,9))===2&&f(d(2025,2,9),d(2025,2,10))===1)
 await check('autumn',()=>f(d(2025,10,1,15),d(2025,10,3,11))===2&&f(d(2025,10,2),d(2025,10,3))===1)
 await check('normal',()=>f(d(2025,0,1,23),d(2025,0,2,0))===1&&f(d(2025,0,1),d(2026,0,1))===365)
 await check('same',()=>f(d(2025,2,9,1),d(2025,2,9,23))==0)
 await check('negative',()=>f(d(2025,2,10),d(2025,2,8))===-2&&f(d(2025,10,3),d(2025,10,2))===-1)
},
async 7(){const f=v.parseRange,r=(start,end)=>({start,end})
 await check('suffix',()=>same(f('bytes=-500',10000),r(9500,9999))&&same(f('bytes=-1',10),r(9,9)))
 await check('suffixLong',()=>same(f('bytes=-500',100),r(0,99)))
 await check('suffixZero',()=>f('bytes=-0',100)===null)
 await check('empty',()=>f('bytes=-5',0)===null&&f('bytes=0-',0)===null)
 await check('normal',()=>same(f('bytes=0-99',10000),r(0,99))&&same(f('bytes=5-',10),r(5,9))&&same(f('bytes=5-50',10),r(5,9)))
 await check('invalid',()=>['bytes=-','bytes=5-1','bytes=10-','items=0-1','bytes=a-b'].every(h=>f(h,10)===null))
},
async 8(){const f=v.memoizeAsync
 await check('recover',async()=>{let n=0;const g=f(async()=>{if(!n++)throw Error('x');return n});await g('a').catch(()=>{});await sleep(2);return await g('a')===2&&await g('a')===2&&n===2})
 await check('noRetry',async()=>{let n=0;const e=Error('x');const g=f(async()=>{n++;throw e});let got;await g('a').catch(x=>got=x);await sleep(20);return n===1&&got===e})
 await check('share',async()=>{let n=0;const d=defer(),g=f(()=>{n++;return d.promise});const a=g('a'),b=g('a');d.reject(Error('x'));const r=await Promise.allSettled([a,b]);return n===1&&r.every(x=>x.status==='rejected')})
 await check('cached',async()=>{let n=0;const g=f(async x=>{n++;return x});await g('a');await g('a');await g('b');return n===2})
 await check('invalidate',async()=>{let n=0;const g=f(async()=>++n);await g('a');g.invalidate('a');return await g('a')===2})
 await check('oldRejection',async()=>{const ds=[];const g=f(()=>{const d=defer();ds.push(d);return d.promise});const a=g('a').catch(()=>{});g.invalidate('a');const b=g('a');ds[0].reject(Error('x'));await a;await sleep(2);const c=g('a');ds.slice(1).forEach(d=>d.resolve(7));return ds.length===2&&await b===7&&await c===7})
 await check('unhandled',async()=>{const before=unhandled;const g=f(async()=>{throw Error('x')});await g('a').catch(()=>{});await sleep(5);return unhandled===before})
}}
all[n]().then(()=>{process.stdout.write(JSON.stringify(out)+'\n',()=>process.exit(0))})
