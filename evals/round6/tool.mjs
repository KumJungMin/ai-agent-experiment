import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const [n,action,...args]=process.argv.slice(2)
process.chdir(n)
const t=Date.now(),body=fs.readFileSync(0,'utf8'),read=p=>fs.readFileSync(p,'utf8')
let src=read('normalizeProp.ts'),out=''
try{
switch(action){
case 'start':out=read('prompt');break
case 'ask':out=read('answer');break
case 'read':out=args.map(name=>{
 const i=src.indexOf('export function '+name+'(')
 if(i<0)return 'not found'
 return src.slice(name==='parseStringStyle'?src.indexOf('const listDelimiterRE')>=0?src.indexOf('const listDelimiterRE'):i:i,src.indexOf('\n}',i)+2)
}).join('\n');break
case 'file':if(!fs.readdirSync('.').includes(args[0])||!args[0].endsWith('.ts'))throw Error('unknown file')
 out=read(args[0]);break
case 'tests':out=read('normalizeProp.spec.ts').split("describe('"+args[0]+"',")[1]?.split('describe(')[0]||'not found';break
case 'patch':for(const [a,b] of JSON.parse(body)){if(!a||src.split(a).length!==2)throw Error('not unique '+a);src=src.replace(a,()=>b)}
 fs.writeFileSync('normalizeProp.ts',src);out='saved';break
case 'write':fs.writeFileSync('check.cjs',body);out='saved';break
case 'run':{
 const r=spawnSync(process.execPath,body.trim()?['-']:['check.cjs'],{input:body,timeout:4000,encoding:'utf8'})
 out='exit '+r.status+'\n'+(r.stdout+r.stderr).replaceAll(process.cwd(),'.').slice(0,900);break}
case 'done':out='submitted';break
default:out='unknown'
}
}catch(e){out=e.message}
fs.appendFileSync('events',JSON.stringify({t,end:Date.now(),action,args,body,out})+'\n')
console.log(out)
