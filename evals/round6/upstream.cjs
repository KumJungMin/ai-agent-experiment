// Run the pinned Vue spec with the four matchers it uses. This is not Vitest.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {stripTypeScriptTypes}=require('node:module')
const spec=stripTypeScriptTypes(fs.readFileSync('vue/normalizeProp.spec.ts','utf8').replace(/^import[\s\S]*?from '\.\.\/src'/,''))
const suite=Function('api','describe','test','expect','const {normalizeClass, normalizeProps, normalizeStyle, parseStringStyle, stringifyStyle}=api;\n'+spec)
const expect=value=>({
 toEqual:x=>assert.deepEqual(value,x),
 toBe:x=>assert.equal(value,x),
 toBeNull:()=>assert.equal(value,null),
 toMatchInlineSnapshot:s=>{
  const expected=s.trim().replace(/^ {6}/gm,'')
  const body=Object.keys(value).sort().map(k=>'  '+JSON.stringify(k)+': "'+value[k]+'",').join('\n')
  assert.equal('{\n'+body+'\n}',expected)
 }
})
function run(api){
 const failures=[]
 let group,count=0
 suite(api,(name,f)=>{group=name;f()},(name,f)=>{count++;try{f()}catch(e){failures.push([group,name,e.message])}},expect)
 assert.equal(count,22)
 return failures
}
const {runs,outputs}=require('./traces.json')
const tmp=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'vue-check-'))
try{
 for(const f of ['general.ts','makeMap.ts'])fs.writeFileSync(tmp+'/'+f,fs.readFileSync('vue/'+f,'utf8').replace("from './makeMap'","from './makeMap.ts'").replaceAll('__DEV__','false'))
 const failures={}
 for(const [id,events] of Object.entries({original:[],...runs})){
 let src=fs.readFileSync('vue/normalizeProp.ts','utf8').replace("from './general'","from './general.ts'")
 for(const e of events)if(e.action==='patch'&&outputs[e.out]==='saved')for(const [a,b] of JSON.parse(e.body))src=src.replace(a,()=>b)
 fs.writeFileSync(tmp+'/'+id+'.ts',src)
 const bad=run(require(tmp+'/'+id+'.ts'))
 if(bad.length)failures[id]=bad
 }
 console.log(JSON.stringify({submissions:Object.keys(runs).length,testsPerModule:22,failures},null,2))
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
