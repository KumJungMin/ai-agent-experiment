import fs from 'node:fs';
import sources from './sources.json' with {type:'json'};
import cases from './cases.json' with {type:'json'};
import build from './build.cjs';
const root=process.argv[2]; if(!root)throw Error('root required');
for(let i=1;i<=9;i++){
 const dir=`${root}/run${i}`;fs.mkdirSync(dir,{recursive:true});
 for(const f of ['tool.mjs','how','build.cjs'])fs.copyFileSync(f,`${dir}/${f}`);
 const guide=fs.readFileSync(['v03.txt','v04.txt','v05.txt'][(i-1)%3],'utf8');
 for(const c of cases){const p=`${dir}/${c.n}`,s=sources[c.source-1];fs.mkdirSync(p);const code=s[c.revision+'Code'];
 const files={prompt:guide+'\n'+c.ticket+'\nInvestigate the report. Edit target only if warranted; verify via run. lib.ts exports '+s.exports.join(', '),target:code,context:s.context,names:JSON.stringify(s.exports),tests:"const v=require('./lib.ts');require('node:assert/strict')("+c.smoke+")",notes:'Preserve current supported behavior; reports are not requests for new policies.'};
 for(const [k,v] of Object.entries(files))fs.writeFileSync(`${p}/${k}`,v);
 build(p,code,s.context,s.exports);
 }
}
