import fs from 'node:fs'
import {here,cases,promptOf,orderOf,file} from './common.mjs'
const root=process.argv[2];if(!root)throw Error('root required')
for(let run=1;run<=9;run++){
 const dir=`${root}/run${run}`;fs.mkdirSync(dir,{recursive:true})
 for(const f of ['tool.mjs','how'])fs.copyFileSync(here+f,`${dir}/${f}`)
 for(const {n} of cases){const p=`${dir}/${n}`;fs.mkdirSync(p)
  fs.writeFileSync(p+'/prompt',promptOf(run,n));fs.writeFileSync(p+'/lib.js',file(n,'target.js'))
  for(const f of ['context','tests.js','dep.js']){const x=file(n,f);if(x!==null)fs.writeFileSync(`${p}/${f}`,x)}}
 console.log(run,orderOf(run).join(' '))
}
