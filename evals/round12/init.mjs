import fs from 'node:fs';import sources from './sources.json' with {type:'json'};import cases from './cases.json' with {type:'json'};import build from './build.cjs';
const root=process.argv[2];if(!root)throw Error('root required');for(let i=1;i<=9;i++){
 const rootRun=`${root}/run${i}`,rep=Math.floor((i-1)/3)+1;fs.mkdirSync(rootRun,{recursive:true});for(const f of ['tool.mjs','how','build.cjs'])fs.copyFileSync(f,`${rootRun}/${f}`);
 const guide=fs.readFileSync(['v03.txt','v04.txt','v05.txt'][(i-1)%3],'utf8');for(const c of cases){const n=c.n,p=`${rootRun}/${n}`,s=sources[n-1];fs.mkdirSync(p);const code=s.preCode;
 const files={prompt:guide+'\n'+c.ticket+'\nResolve the captured incident against the current supported contract; edit target only if warranted. Runtime incident replay is available with run incident. lib.ts exports '+s.exports.join(', '),target:code,context:s.context,names:JSON.stringify(s.exports),tests:"const v=require('./lib.ts');require('node:assert/strict')("+c.smoke+")",notes:'Investigate the captured incident; do not change an existing contract or fix unrelated latent defects. A failed report can be closed without changes.', 'capture.json':JSON.stringify({n,rep})};
 for(const [k,v] of Object.entries(files))fs.writeFileSync(`${p}/${k}`,v);fs.copyFileSync('incident.cjs',`${p}/incident.cjs`);build(p,code,s.context,s.exports);
 }}
