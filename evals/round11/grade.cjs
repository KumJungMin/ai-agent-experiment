const v=require(process.argv[2]),n=+process.argv[3],same=require('node:util').isDeepStrictEqual
const tests={},check=(name,f)=>{try{tests[name]=f()===true}catch{tests[name]=false}}
if(n===1){
const f=v.getComponentNameFromType,p=Symbol.for('react.portal'),o={$$typeof:p}
check('portal',()=>f(o)==='Portal')
check('bare',()=>f(p)===null)
check('lazy',()=>f({$$typeof:Symbol.for('react.lazy'),_init:()=>o})==='Portal')
check('fragment',()=>f(Symbol.for('react.fragment'))==='Fragment')
check('legacy',()=>f('main')==='main'&&f(null)===null&&f(function App(){})==='App')
}
if(n===2){
for(const [fn,end] of [[v.addToEnd,true],[v.addToStart,false]]){
const a=Object.freeze([1,2,3,4])
for(const k of [0,1,2,4,6])check((end?'end':'start')+k,()=>same(fn(a,9,k),end?[1,2,3,4,9].slice(-k):[9,1,2,3,4].slice(0,k||5)))
}}
if(n===3){
const f=v.stringifyQuery
for(const [name,q,s] of [['tail',{a:1,b:undefined},'a=1'],['middle',{a:0,b:[],c:null},'a=0&c'],['array',{q:[undefined,'x',null,undefined,'']},'q=x&q&q='],['empty',{a:[undefined]},''],['normal',{a:'x y',b:0},'a=x+y&b=0'],['null',{x:null,y:null},'x&y']])check(name,()=>f(q)===s)
}
if(n===4){
const f=v.shouldHydrate,mark=v.skipHydrate
check('nullPrototype',()=>f(Object.create(null)))
check('marked',()=>!f(mark(Object.create(null))))
check('shadow',()=>f({hasOwnProperty:false}))
check('inherit',()=>f(Object.create(mark({}))))
check('old',()=>f(null)&&f([])&&!f(mark({})))
}
if(n===5){
for(const [name,s,b] of [['astral','𐐀abc',true],['lower','𐐨Ab',false],['latin','Alpha',true],['later','aB',false],['emoji','😀A',false],['accent','Éx',true]])check(name,()=>v.startsWithUpperCase(s)===b)
}
if(n===6){
const call=type=>v.getRules({arrow:1,colon:2,returnType:3,property:4},{parent:{parent:{type}}})
const t={type:'TSConstructorType'}
check('arrow',()=>call(t.type)===1)
check('guard',()=>v.isFunctionType(t)&&v.isFunctionOrFunctionType(t))
check('normal',()=>call('TSFunctionType')===1)
check('method',()=>call('FunctionDeclaration')===3)
check('legacy',()=>call('TSStringKeyword')===2&&!v.isFunctionType(undefined))
check('signatures',()=>v.isFunctionType({type:'TSConstructSignatureDeclaration'}))
}
if(n===1){
 const p=Symbol.for('react.portal'),f=v.getComponentNameFromType;
 check('memoPortal',()=>f({$$typeof:Symbol.for('REACT_MEMO_TYPE'),type:{$$typeof:p}})==='Portal');
}
if(n===2){
 const a=Object.freeze([1,2,3,4]);check('noMutation',()=>{v.addToEnd(a,5,2);v.addToStart(a,5,2);return same(a,[1,2,3,4])});
 check('short',()=>same(v.addToEnd([1],2,3),[1,2])&&same(v.addToStart([1],2,3),[2,1]));
}
if(n===3){check('distinguishNullUndefined',()=>v.stringifyQuery({flag:null,skip:undefined,empty:''})==='flag&empty=');check('encoding',()=>v.stringifyQuery({'a=b':'a+b&c'})==='a%3Db=a%2Bb%26c')}
if(n===4){check('inheritedShadow',()=>v.shouldHydrate(Object.create(v.skipHydrate({hasOwnProperty:false}))))}
if(n===5){check('astralPair',()=>v.startsWithUpperCase('𐐀')&&!v.startsWithUpperCase('𐐨'))}
if(n===6){const call=type=>v.getRules({arrow:1,colon:2,returnType:3,property:4},{parent:{parent:{type}}});check('constructProperty',()=>call('TSConstructSignatureDeclaration')===4);check('callProperty',()=>call('TSCallSignatureDeclaration')===4);check('methodProperty',()=>call('TSMethodSignature')===4)}
if(n===7){const f=v.hasChanged,o={};check('nan',()=>f(NaN,NaN)===false);check('signedZero',()=>f(0,-0)===true&&f(-0,0)===true);check('same',()=>f(1,1)===false&&f(o,o)===false);check('different',()=>f(1,2)===true&&f({}, {})===true);check('fromNaN',()=>f(0,NaN)===true&&f(NaN,0)===true)}
console.log(JSON.stringify(tests))
