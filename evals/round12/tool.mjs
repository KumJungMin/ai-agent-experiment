import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import build from './build.cjs'
const [n,action,...args]=process.argv.slice(2)
process.chdir(n)
const t=Date.now(),body=fs.readFileSync(0,'utf8'),read=p=>fs.readFileSync(p,'utf8')
let src=read('target'),out=''
try{
switch(action){
case 'start':out=read('prompt');break
case 'ask':out='No additional requirements.';break
case 'read':out=src;break
case 'tests':case 'context':case 'notes':out=read(action);break
case 'patch':for(const [a,b] of JSON.parse(body)){if(!a||src.split(a).length!==2)throw Error('not unique '+a);src=src.replace(a,()=>b)}
 build('.',src,read('context'),JSON.parse(read('names')))
 fs.writeFileSync('target',src);out='saved';break
case 'run':{
 const r=args[0]==='incident'?spawnSync(process.execPath,['incident.cjs'],{timeout:4000,encoding:'utf8'}):spawnSync(process.execPath,['-'],{input:body.trim()?body:read('tests'),timeout:4000,encoding:'utf8'})
 out='exit '+r.status+'\n'+(r.stdout+r.stderr).replaceAll(process.cwd(),'.').slice(0,900);break}
case 'done':out='submitted';break
default:out='unknown'
}
}catch(e){out=e.message}
fs.appendFileSync('events',JSON.stringify({t,end:Date.now(),action,args,body,out})+'\n')
console.log(out)
