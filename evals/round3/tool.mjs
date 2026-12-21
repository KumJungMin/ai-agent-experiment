import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {answer} from './fixture.mjs'
const [action,...args]=process.argv.slice(2)
const t=Date.now()
const body=fs.readFileSync(0,'utf8')
let out=''
try{
 const names=fs.readdirSync('app',{recursive:true}).filter(x=>fs.statSync('app/'+x).isFile())
 const file='app/'+args[0]
 switch(action){
 case 'start':out=fs.readFileSync('prompt','utf8');break
 case 'list':out=names.join('\n');break
 case 'read':out=args.map(n=>{if(!names.includes(n))throw Error('unknown file '+n);return n+'\n'+fs.readFileSync('app/'+n,'utf8')}).join('\n');break
 case 'write':if(!names.includes(args[0])||!args[0].startsWith('src/'))throw Error('write one existing src file');fs.writeFileSync(file,body);out='saved';break
 case 'ask':out=answer;break
 case 'test':{
 const r=spawnSync(process.execPath,body.trim()?['--input-type=module','-']:['smoke.mjs'],{cwd:'app',input:body,timeout:4000,encoding:'utf8'})
 out='exit '+r.status+'\n'+(r.stdout+r.stderr).replaceAll(process.cwd(),'.').slice(0,1400);break}
 case 'done':out='submitted';break
 default:out='unknown action'
 }
}catch(e){out=e.message}
fs.appendFileSync('events.jsonl',JSON.stringify({t,end:Date.now(),action,args,body,out})+'\n')
console.log(out)
