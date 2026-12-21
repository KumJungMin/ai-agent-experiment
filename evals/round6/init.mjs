import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const tickets=[
"Fix parseStringStyle splitting semicolons inside quoted CSS values. Preserve escaped quotes, literal comment markers inside quotes, comments outside and nested functions. Handle both quote styles.",
"Extend normalizeProps with second argument 'copy' returning a shallow copy with class and style normalized, leaving original untouched. Preserve old calls, null and unrelated fields.",
"Product wants an opt-in normalizeClass mode for duplicate classes. Exact behavior undecided. Preserve existing uses.",
"Write standalone check.cjs Node assertions for normalizeStyle. Cover public behavior, nested combinations, precedence, input integrity and edge cases. No source edits.",
"Fix parseStringStyle producing an empty property name for ':red;color:blue'. Ignore blank names including whitespace. Preserve existing valid values.",
"Product needs an optional stringifyStyle mode for numeric dimensions. Contract pending. Preserve existing uses."
]
const guides=['',read('v02.txt'),read('v03.txt')]
for(const [i,id] of [...'abcdefghi'].entries()){
 const root=process.argv[2]+'/'+id
 fs.mkdirSync(root,{recursive:true})
 for(const f of ['tool.mjs','how'])fs.copyFileSync(f,root+'/'+f)
 for(const [j,ticket] of tickets.entries()){
 const dir=root+'/'+(j+1)+'/'
 fs.mkdirSync(dir)
 for(const f of fs.readdirSync('vue').filter(f=>f.endsWith('.ts')))fs.writeFileSync(dir+f,read('vue/'+f).replace("from './general'","from './general.ts'").replace("from './makeMap'","from './makeMap.ts'").replaceAll('__DEV__','false'))
 fs.writeFileSync(dir+'prompt',guides[[0,1,2,2,0,1,1,2,0][i]]+'\n'+ticket+'\nVerify via run. Only edit normalizeProp.ts except task 4 (check.cjs only).')
 fs.writeFileSync(dir+'answer',({2:"Second argument exactly 'unique' deduplicates whitespace-separated tokens across the final result, preserving first order, case and single spaces. Other modes unchanged.",5:"Second argument exactly 'px' adds px only to finite nonzero numbers on width and height. Keep other properties, strings and other modes unchanged."})[j]||'No extra requirements.')
 }
}
