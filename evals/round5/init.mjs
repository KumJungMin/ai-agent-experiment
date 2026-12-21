import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const tickets=[
'Fix _.isEqual returning true for Maps with different primitive entries. Compare primitive keys using native Map membership and values deeply. Support reordered entries and self references; preserve other types.',
"Extend _.sortBy with fourth argument 'descLast' for descending nonmissing values and null/undefined tied last. Keep stable ties, context, object inputs and legacy behavior.",
'Forms need an opt-in _.compact mode to preserve meaningful falsy values. Product has not specified the exact contract. Preserve existing uses.',
"Write check.cjs, a standalone Node assertion suite for _.last covering public behavior including counts, boundaries, callbacks and input integrity. Require ./u.cjs. Do not edit source.",
"Fix _.chunk([1,2,3,4,5,6],'2') producing wrong groups. Treat positive integer strings like the corresponding numbers. Keep numeric and omitted count behavior.",
'Product wants an optional _.size mode to count Unicode text differently. Contract pending. Preserve existing uses.'
]
const guides=['',read('v01.txt'),read('v02.txt')]
for(const [i,id] of [...'abcdefghi'].entries()){
 const root=process.argv[2]+'/'+id
 fs.mkdirSync(root,{recursive:true})
 for(const f of ['tool.mjs','how'])fs.copyFileSync(f,root+'/'+f)
 for(const [j,ticket] of tickets.entries()){
 const dir=root+'/'+(j+1)+'/'
 fs.mkdirSync(dir)
 for(const f of ['arrays','objects','collections'])fs.copyFileSync(f+'.txt',dir+f+'.js')
 fs.copyFileSync('underscore-umd.txt',dir+'u.cjs')
 fs.writeFileSync(dir+'prompt',guides[[0,1,2,2,0,1,1,2,0][i]]+'\n'+ticket+'\nVerify via run. Only edit u.cjs except task 4 (check.cjs only).')
 fs.writeFileSync(dir+'answer',({2:"Second argument exactly 'present' drops only null and undefined. Keep NaN, false, empty strings and zero. Other modes unchanged.",5:"Second argument exactly 'points' counts code points in primitive strings. Preserve everything else."})[j]||'No extra requirements.')
 }
}
