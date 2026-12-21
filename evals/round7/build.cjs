const fs=require('node:fs')
module.exports=function(dir,code,context,names){
 const input=(context+'\n'+code).replace(/\bexport (default )?/g,'').replace(/\((\w+): any\)/g,(m,k)=>['type','outerType'].includes(k)?k:m)
 fs.writeFileSync(dir+'/lib.ts',input+'\nexport { '+names.join(',')+' }\n')
}
