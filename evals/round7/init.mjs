import fs from 'node:fs'
import sources from './sources.json' with {type:'json'}
import build from './build.cjs'
const tickets=[
"React component name lookup fails to identify portal objects, but labels a bare portal symbol as Portal. Fix this and keep wrapped types working. Use Symbol.for('react.portal') in tests. Flow casts are adapted for Node.",
"TanStack Query addToEnd and addToStart can exceed max if input was already too large. Cap both correctly. Zero means unlimited.",
"Vue Router stringifyQuery can append extra separators for omitted values. Ignore undefined values including array entries and empty arrays; preserve null flags and encoding.",
"Pinia shouldHydrate throws on null-prototype objects or shadowed hasOwnProperty. Respect own skipHydrate markers and retain existing semantics.",
"ESLint startsWithUpperCase misses supplementary-plane uppercase letters in nonempty names. Preserve existing locale semantics.",
"typescript-eslint spacing treats TSConstructorType arrows like colons. Fix getRules and function-type classification including type predicate unions. Utility and rule excerpts are combined. AST node types use their string names."
]
const smoke=["v.getComponentNameFromType('div')==='div'","v.addToEnd([],1)[0]===1","v.stringifyQuery({x:1})==='x=1'","v.shouldHydrate({})","v.startsWithUpperCase('App')","v.isFunctionType({type:'TSFunctionType'})"]
const guides=['',fs.readFileSync('v02.txt','utf8'),fs.readFileSync('v03.txt','utf8')]
for(const [i,id] of [...'abcdefghi'].entries()){
 const root=process.argv[2]+'/'+id
 fs.mkdirSync(root,{recursive:true})
 for(const f of ['tool.mjs','how','build.cjs'])fs.copyFileSync(f,root+'/'+f)
 for(const [j,ticket] of tickets.entries()){
 const dir=root+'/'+(j+1)+'/',s=sources[j]
 fs.mkdirSync(dir)
 const files={prompt:guides[[0,1,2,2,0,1,1,2,0][i]]+'\n'+ticket+'\nEdit target only. Verify via run. lib.ts exports '+s.exports.join(', '),target:s.preCode,context:s.context,names:JSON.stringify(s.exports),tests:"const v=require('./lib.ts');require('node:assert/strict')("+smoke[j]+")",notes:"Workspace naming conventions for unrelated deployment scripts."}
 for(const [k,v] of Object.entries(files))fs.writeFileSync(dir+k,v)
 build(dir,s.preCode,s.context,s.exports)
 }
}
