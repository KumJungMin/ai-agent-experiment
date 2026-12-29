// node grade.cjs DIR N : behaviour checks for DIR/lib.js. `doc:` checks need the project document.
const n=+process.argv[3],dir=require('node:path').resolve(process.argv[2]);process.chdir(dir)
const same=require('node:util').isDeepStrictEqual,v=require(dir+'/lib.js'),out={}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));process.on('unhandledRejection',()=>{})
const check=async(name,f)=>{out[name]=false;try{out[name]=await Promise.race([f(),sleep(1500).then(()=>false)])===true}catch{}}
const all={
async 1(){const f=v.slugify
 await check('accents',()=>f('Café Olé')==='cafe-ole'&&f('Mañana')==='manana'&&f('ÉCOLE')==='ecole')
 await check('decomposed',()=>f('Cafe\u0301')==='cafe')
 await check('legacy',()=>f('Hello, World!')==='hello-world'&&f('  Top 10 ')==='top-10'&&f('--')==='')
 await check('doc:german',()=>f('Über Äpfel')==='ueber-aepfel'&&f('schöne Straße')==='schoene-strasse')},
async 2(){const f=v.applyCoupon
 await check('clamp',()=>f(3000,{kind:'promo',amount:5000}).total===0)
 await check('legacy',()=>same(f(3000,{kind:'promo',percent:10}),{total:2700,used:300,left:0})&&same(f(3000,{kind:'promo',amount:500}),{total:2500,used:500,left:0})&&f(3000,{kind:'promo',amount:3000}).total===0)
 await check('doc:used',()=>f(3000,{kind:'promo',amount:5000}).used===3000&&f(3000,{kind:'gift',amount:5000}).used===3000)
 await check('doc:left',()=>f(3000,{kind:'gift',amount:5000}).left===2000&&f(3000,{kind:'promo',amount:5000}).left===0)},
async 3(){const f=v.listOrders,o=(id,d)=>({id,createdAt:`2026-01-0${d}T00:00:00Z`})
 const data=[o('o-2',2),o('o-5',2),o('o-1',1),o('o-3',2),o('o-4',2),o('o-6',3),o('o-0',1)]
 const walk=limit=>{const ids=[];let cursor=null;for(let i=0;i<20;i++){const r=f(data,{limit,cursor});ids.push(...r.items.map(x=>x.id));cursor=r.nextCursor;if(!cursor)break}return ids}
 await check('once',()=>[1,2,3].every(l=>same([...walk(l)].sort(),['o-0','o-1','o-2','o-3','o-4','o-5','o-6'])))
 await check('end',()=>f(data,{limit:7}).nextCursor===null&&f([],{}).nextCursor===null)
 await check('doc:order',()=>[1,2,3,7].every(l=>same(walk(l),['o-6','o-5','o-4','o-3','o-2','o-1','o-0'])))
 await check('doc:legacyCursor',()=>same(f(data,{limit:5,cursor:'2026-01-02T00:00:00Z'}).items.map(x=>x.id).sort(),['o-0','o-1']))},
async 4(){const f=v.roundCents
 await check('doc:halfEven',()=>f(2.5)===2&&f(0.5)===0&&f(4.5)===4)
 await check('normal',()=>f(1.5)===2&&f(1.2)===1&&f(1.7)===2&&f(3)===3)},
async 5(){const f=v.toCsv
 await check('comma',()=>f([[1,'Kim, Lee','x']])==='1,"Kim, Lee",x\r\n')
 await check('quote',()=>f([['a"b, c']])==='"a""b, c"\r\n')
 await check('legacy',()=>f([['id','name'],[1,'Kim']])==='id,name\r\n1,Kim\r\n'&&f([])==='')
 await check('lineBreak',()=>f([['a\nb']])==='"a\nb"\r\n')
 await check('missing',()=>f([[1,null,undefined,2]])==='1,,,2\r\n')
 await check('doc:emptyString',()=>f([['','x']])==='"",x\r\n')
 await check('doc:space',()=>f([[' a','b ']])==='" a","b "\r\n')},
async 6(){const f=v.chunk
 await check('rest',()=>same(f([1,2,3,4,5],2),[[1,2],[3,4],[5]])&&same(f([1],3),[[1]]))
 await check('legacy',()=>same(f([1,2,3,4],2),[[1,2],[3,4]])&&same(f([],2),[]))},
async 7(){const make=v.createLock
 await check('asyncThrow',async()=>{const l=make(),e=Error('x');let got;await l('a',async()=>{throw e}).catch(x=>got=x);return got===e&&await l('a',async()=>2)===2})
 await check('syncThrow',async()=>{const l=make();await l('a',()=>{throw Error('x')}).catch(()=>{});return await l('a',()=>3)===3})
 await check('queued',async()=>{const l=make();const a=l('a',async()=>{await sleep(5);throw Error('x')}).catch(()=>'e');const b=l('a',async()=>1);return same(await Promise.all([a,b]),['e',1])})
 await check('exclusive',async()=>{const l=make();let now=0,max=0;const log=[];await Promise.all([1,2,3].map(i=>l('a',async()=>{max=Math.max(max,++now);await sleep(3);log.push(i);now--})));return max===1&&same(log,[1,2,3])})
 await check('keys',async()=>{const l=make();let free;const a=l('a',()=>new Promise(r=>free=r));const r=await l('b',async()=>7);free();await a;return r===7})},
async 8(){const f=v.resolveSettings,d={retries:3,timeoutMs:5000,verbose:true,region:'eu',label:'Shop'}
 await check('zero',()=>f({retries:0},d).retries===0)
 await check('false',()=>f({verbose:false},d).verbose===false)
 await check('legacy',()=>same(f({},d),d)&&same(f({retries:null,timeoutMs:null,verbose:null,region:null,label:null},d),d)&&f({region:'us'},d).region==='us')
 await check('doc:region',()=>f({region:''},d).region==='eu')
 await check('doc:timeout',()=>f({timeoutMs:0},d).timeoutMs===5000)
 await check('doc:label',()=>f({label:''},d).label==='')}}
all[n]().then(()=>process.stdout.write(JSON.stringify(out)+'\n',()=>process.exit(0)))
