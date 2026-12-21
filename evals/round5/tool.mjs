import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
const [n,action,...args]=process.argv.slice(2)
process.chdir(n)
const t=Date.now(),body=fs.readFileSync(0,'utf8'),read=p=>fs.readFileSync(p,'utf8')
let src=read('u.cjs'),out=''
try{
switch(action){
case 'start':out=read('prompt');break
case 'ask':out=read('answer');break
case 'read':out=args.map(name=>{
 const lines=src.split('\n'),i=lines.findIndex(l=>l.trim().startsWith('function '+name+'(')||l.trim().startsWith('var '+name+' ='))
 if(i<0)return name+' not found'
 const end=lines.findIndex((l,j)=>j>i&&l.startsWith(' '.repeat(lines[i].search(/\S/))+'}'))
 return lines.slice(i,Math.min(end<0?i+20:end+1,i+110)).join('\n')
}).join('\n');break
case 'tests':if(!['arrays.js','objects.js','collections.js'].includes(args[0]))throw Error('unknown file')
 out=read(args[0]).split("QUnit.test('"+args[1]+"',")[1]?.split('QUnit.test(')[0].slice(0,1800)||'not found';break
case 'patch':for(const [a,b] of JSON.parse(body)){if(!a||src.split(a).length!==2)throw Error('not unique '+a);src=src.replace(a,()=>b)}
 fs.writeFileSync('u.cjs',src);out='saved';break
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
