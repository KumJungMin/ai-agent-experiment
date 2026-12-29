// node init.mjs ROOT RUN... 
import fs from 'node:fs'
import {here,cases,promptOf,orderOf,file,docsOf} from './common.mjs'
const [root,...runs]=process.argv.slice(2);if(!runs.length)throw Error('root and runs required')
for(const run of runs.map(Number)){const dir=`${root}/run${run}`;fs.mkdirSync(dir,{recursive:true})
 for(const f of ['tool.mjs','how'])fs.copyFileSync(here+f,`${dir}/${f}`)
 for(const c of cases){const p=`${dir}/${c.n}`;fs.mkdirSync(p+'/docs',{recursive:true})
  fs.writeFileSync(p+'/prompt',promptOf(run,c.n));fs.writeFileSync(p+'/lib.js',file(c.n,'target.js'));fs.writeFileSync(p+'/tests.js',file(c.n,'tests.js'))
  for(const [k,v] of Object.entries(docsOf(c)))fs.writeFileSync(`${p}/docs/${k}`,v)}
 console.log(run,orderOf(run).join(' '))}
