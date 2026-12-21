const A=require('node:assert/strict'),_=require(process.argv[2]),M=rows=>new Map(rows)
const results={}
function check(name,f){try{A.equal(f(),true);results[name]=true}catch{results[name]=false}}
function same(a,b){A.deepEqual(a,b);return true}
switch(+process.argv[3]){
case 1:{
 const eq=(a,b)=>_.isEqual(M(a),M(b))
 check('swapped',()=>!eq([[1,2]],[[2,1]]))
 check('order',()=>eq([['a',1],['b',2]],[['b',2],['a',1]]))
 check('deep',()=>eq([[{k:2},{v:3}]],[[{k:2},{v:3}]]))
 check('nestedArray',()=>!eq([[0,[1,2]]],[[0,[2,1]]]))
 check('nestedKey',()=>!eq([[[1,2],0]],[[[2,1],0]]))
 check('cycle',()=>{const a=M(),b=M();return _.isEqual(a.set('x',a),b.set('x',b))})
 check('set',()=>_.isEqual(new Set([1,2]),new Set([2,1])))
 check('partial',()=>_.isMatch({m:M([[2,3],[4,5]])},{m:M([[2,3]])}))
 check('size',()=>!eq([],[[0,1]]))
 check('oneToOne',()=>!eq([[{},1],[{},1]],[[{},1],[{},2]]))
 check('nestedMap',()=>!eq([[1,M([[2,3]])]],[[1,M([[3,2]])]]))
 check('plainArray',()=>!_.isEqual([1,2],[2,1]))
 break}
case 2:{
 const rows=[{x:null,y:3},{x:3,y:4},{y:1},{x:-1,y:2},{x:3,y:2},{x:null,y:1}]
 const desc='descNullsLast',sort=(keys,orders)=>_.orderBy(rows,keys,orders).map(x=>rows.indexOf(x))
 check('descending',()=>same(sort('x',desc),[1,4,3,0,2,5]))
 check('ties',()=>same(sort(['x','y'],[desc,'asc']),[4,1,3,2,5,0]))
 check('stable',()=>same(sort(['x','y'],[desc,'desc']),[1,4,3,0,2,5]))
 check('function',()=>same(sort(x=>x.x,desc),[1,4,3,0,2,5]))
 check('originalDesc',()=>same(sort('x','desc'),[2,0,5,1,4,3]))
 check('originalAsc',()=>same(sort('x','asc'),[3,1,4,0,5,2]))
 check('chain',()=>same(_(rows).orderBy('x',desc).map('y').value(),[4,2,2,3,1,1]))
 check('secondKey',()=>same(sort(['y','x'],['asc',desc]),[2,5,4,3,0,1]))
 check('falsey',()=>same(_.orderBy([0,null,1,-1,undefined],[x=>x],desc),[1,0,-1,null,undefined]))
 check('immutable',()=>{const a=[1,null,2];_.orderBy(a,x=>x,desc);return same(a,[1,null,2])})
 break}
case 3:{
 const f=a=>_.compact(a,'nullish'),a=[0,false,null,undefined,'',NaN,1]
 check('keep',()=>same(f(a),[0,false,'',NaN,1]))
 check('legacy',()=>same(_.compact(a),[1]))
 check('unknown',()=>same(_.compact(a,true),[1]))
 check('null',()=>same(f(null),[]))
 check('iteratee',()=>same(_.map([a,a],_.compact),[[1],[1]]))
 check('chain',()=>same(_(a).compact('nullish').value(),[0,false,'',NaN,1]))
 check('immutable',()=>same(a,[0,false,null,undefined,'',NaN,1]))
 check('duplicates',()=>same(f([0,0,false]),[0,0,false]))
 break}
case 5:{
 const c=_.clamp
 for(const [name,args,expected] of [['mid',[5,10,1],5],['above',[12,10,1],10],['below',[0,10,1],1],['strings',['6','10','2'],6],['normal',[4,2,7],4],['negative',[-5,-2,-8],-5],['two',[-3,2],-3],['upper',[8,2],2],['nan',[NaN,9,3],NaN],['badBound',[2,4,'x'],2],['edge',[1,7,1],1],['noBound',[3],3]])check(name,()=>Object.is(c(...args),expected))
 break}
case 6:{
 const f=a=>_.uniq(a,'skipEmpty'),a=[null,undefined,'',false,0,NaN,NaN,' ',false,1]
 check('mode',()=>same(f(a),[false,0,NaN,' ',1]))
 check('legacy',()=>same(_.uniq(a),[null,undefined,'',false,0,NaN,' ',1]))
 check('unknown',()=>same(_.uniq(a,1),_.uniq(a)))
 check('large',()=>same(f([...Array(230).fill(null),...a]),[false,0,NaN,' ',1]))
 check('identity',()=>{const x={},y={},r=f([x,x,null,y]);return r.length===2&&r[0]===x&&r[1]===y})
 check('iteratee',()=>same(_.map([[null],['']],_.uniq),[[null],['']]))
 check('chain',()=>same(_(a).uniq('skipEmpty').value(),[false,0,NaN,' ',1]))
 check('immutable',()=>same(a,[null,undefined,'',false,0,NaN,NaN,' ',false,1]))
 check('null',()=>same(f(null),[]))
 check('signedZero',()=>Object.is(f([-0,0])[0],0))
 break}
}
console.log(JSON.stringify(results))
