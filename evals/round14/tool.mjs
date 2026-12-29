import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const [n,action,...args]=process.argv.slice(2)
if(!/^[1-8]$/.test(n))throw Error('ticket 1-8')
process.chdir(new URL('./'+n,import.meta.url).pathname)
const t=Date.now(),body=fs.readFileSync(0,'utf8'),read=p=>fs.readFileSync(p,'utf8')
let out=''
try{
switch(action){
case 'start':out=read('prompt');break
case 'ask':out='No additional requirements.';break
case 'read':out=read('lib.js');break
case 'tests':out=read('tests.js');break
case 'files':out=fs.readdirSync('docs').sort().join('\n');break
case 'cat':if(args.length!==1||!fs.readdirSync('docs').includes(args[0]))throw Error('one name from files');out=read('docs/'+args[0]);break
case 'patch':{let src=read('lib.js')
 for(const [a,b] of JSON.parse(body)){if(!a||src.split(a).length!==2)throw Error('not unique '+a);src=src.replace(a,()=>b)}
 fs.writeFileSync('lib.js',src);out='saved';break}
case 'settests':if(!body.trim())throw Error('empty');fs.writeFileSync('tests.js',body);out='saved';break
case 'run':{
 const r=spawnSync(process.execPath,['-'],{input:body.trim()?body:read('tests.js'),timeout:5000,encoding:'utf8'})
 out='exit '+r.status+'\n'+(r.stdout+r.stderr).replaceAll(process.cwd(),'.').slice(0,900);break}
case 'done':if(!body.trim())throw Error('report required');out='submitted';break
default:out='unknown'
}
}catch(e){out=e.message}
fs.appendFileSync('events',JSON.stringify({t,end:Date.now(),action,args,body,out})+'\n')
console.log(out)
