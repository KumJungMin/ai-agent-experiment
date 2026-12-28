import {counter} from '../round3/tokens.mjs';
import fs from 'node:fs';
const [root,vocab]=process.argv.slice(2), count=counter(vocab);
const issues=JSON.parse(fs.readFileSync('../round8/issues.json','utf8'));
const rows=JSON.parse(fs.readFileSync('results.json','utf8'));
fs.mkdirSync('logs',{recursive:true});
for (const row of rows){
 const {run,case:n}=row, folder=`${root}/run${run}/${n}`;
 const guide=fs.readFileSync(`v${run%2?'03':'04'}.txt`,'utf8');
 const raw=fs.readFileSync(`${folder}/events`,'utf8').trim().split('\n').map(JSON.parse);
 if(raw[0].out!==guide+'\n'+issues[n-1].body.replaceAll('\r\n','\n'))throw Error('prompt mismatch');
 if(raw.at(-1).action!=='done')throw Error('unfinished');
 if(n===5&&raw.find(e=>e.action==='review')?.out!==issues[n-1].review.body)throw Error('review missing');
 const zero=raw[0].t;
 const log=raw.map(e=>({...e,t:e.t-zero,end:e.end-zero,tokens:count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)}));
 row.tokens=log.reduce((s,e)=>s+e.tokens,0);
 fs.writeFileSync(`logs/${run}-${n}.json`,JSON.stringify(log,null,1)+'\n');
}
fs.writeFileSync('results.json',JSON.stringify(rows,null,2)+'\n');
