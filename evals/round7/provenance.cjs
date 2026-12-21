// Optional. Supply a directory with <1..6>/<pre|post>/<original file path>.
const cases=require('./sources.json'),fs=require('node:fs'),assert=require('node:assert/strict')
const root=process.argv[2]
for(const [i,s] of cases.entries())for(const k of ['pre','post']){
 const read=p=>fs.readFileSync(root+'/'+(i+1)+'/'+k+'/'+p,'utf8')
 const code=read(s.path)
 const rule=i===5?read('packages/eslint-plugin/src/rules/type-annotation-spacing.ts'):''
 const functions=s[k+'Code'].trim().split(/\n\n(?=(?:export )?(?:default )?function )/)
 for(const fn of functions)assert.ok((fn.startsWith('function getRules(')?rule:code).includes(fn),s.repo+' '+k+' '+fn.slice(0,50))
 console.log(s.repo,k,s[k],functions.length)
}
