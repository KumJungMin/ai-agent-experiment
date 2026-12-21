const sources=require('./sources.json'),build=require('./build.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
const dir=fs.mkdtempSync('/tmp/pr-control-')
try{
const data=sources.map((s,i)=>{
 const pair={}
 for(const k of ['pre','post']){
 build(dir,s[k+'Code'],s.context,s.exports)
 pair[k]=JSON.parse(require('node:child_process').execFileSync(process.execPath,['grade.cjs',dir+'/lib.ts',i+1]))
 }
 return pair
})
console.log(JSON.stringify(data,null,2))
for(const x of data){assert(Object.values(x.pre).includes(false));assert(Object.values(x.post).every(Boolean))}
}finally{fs.rmSync(dir,{recursive:true,force:true})}
