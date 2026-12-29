// Exploratory, added after seeing the results. The frozen reference for ticket 1 throws or formats on invalid
// decimals, which the ticket leaves open; every submission chose to ignore them. This variant ignores them too
// and keeps formatBytes.length at 1, which some submissions assert.
import fs from 'node:fs'
import {file,apply,mutants,arms,armOf} from './common.mjs'
import {testPasses,behaviour} from './check.mjs'
const ref=apply(file(1,'fixed.js'),[['if (arguments.length > 2) decimals = undefined;','if (arguments.length > 2) decimals = undefined;\n  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 3) decimals = undefined;'],['formatBytes(bytes, decimals) {','formatBytes(bytes) {\n  let decimals = arguments[1];']])
if(!Object.values(behaviour(1,ref)).every(Boolean))throw Error('reference')
const out=[];for(let run=1;run<=9;run++){const t=JSON.parse(fs.readFileSync(`logs/${run}-1.json`)).filter(e=>e.action==='settests'&&e.out==='saved').at(-1)?.body
 out.push({run,arm:arms[armOf(run)],failsOnOld:!testPasses(1,file(1,'target.js'),t),passesOnReference:testPasses(1,ref,t),mutantsKilled:mutants[1].filter(m=>!testPasses(1,apply(ref,[m]),t)).length})}
console.log(JSON.stringify(out,null,1))
