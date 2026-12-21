import fs from 'node:fs'
import {createHash} from 'node:crypto'
import cases from './cases.json' with {type:'json'}
const [root,source,test]=process.argv.slice(2)
for(const [p,h] of [[source,'4c04561befdf653aef017a42ac5addf68ea943cdfca6bdee5ce04e04e8139f54'],[test,'11444e3ed9a629f1e1eda35fc4808857e650c266abc6b050bb59b15eeff45633']]){
 if(createHash('sha256').update(fs.readFileSync(p)).digest('hex')!==h)throw Error(p)
}
const full=fs.readFileSync('../../skills/evidence-driven-development/SKILL.md','utf8')
const light='Clarify consequential gaps, inspect relevant code and tests, make the smallest compatible change, verify it and state limitations.'
const gate='If a product decision is unresolved, inspect existing behavior then ask for the missing contract before coding. If multiple execution paths exist, check each and verify compatibility. Otherwise change only the minimum and run a focused check.'
for(const id of ['a','b','c','d','e','f','g','h','i','j','k','l']){
const rootDir=root+'/'+id
fs.mkdirSync(rootDir,{recursive:true})
fs.copyFileSync('tool.mjs',rootDir+'/tool.mjs')
fs.copyFileSync('how.txt',rootDir+'/how')
for(const [i,[name,ticket]] of cases.entries()){
 const dir=rootDir+'/'+(i+1)
 fs.mkdirSync(dir)
 fs.copyFileSync(source,dir+'/lodash.cjs')
 fs.copyFileSync(test,dir+'/test.js')
 const guide='jkl'.includes(id)?(/need confirmation|no spec/i.test(ticket)?gate:''):'ace'.includes(id)?'':i===4&&!'ghi'.includes(id)?light:i===5&&!'ghi'.includes(id)?gate:full
 fs.writeFileSync(dir+'/prompt',guide+'\n'+ticket+'\nVerify with run. Only lodash.cjs may change except task 4 (check.cjs only).')
 fs.writeFileSync(dir+'/answer',({2:"Second argument exactly 'nullish' removes only null and undefined. Keep everything else including NaN. Other arguments use old behavior.",5:"Second argument exactly 'skipEmpty' excludes null, undefined and the empty string only. Keep whitespace, false, zero and NaN. Other arguments use old behavior."})[i]||'No extra requirements.')
}
}
