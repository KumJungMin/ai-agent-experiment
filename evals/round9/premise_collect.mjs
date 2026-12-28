import {counter} from '../round3/tokens.mjs';
import fs from 'node:fs';
const [root,vocab]=process.argv.slice(2),count=counter(vocab), rows=JSON.parse(fs.readFileSync('premise_results.json','utf8'));
const t=JSON.parse(fs.readFileSync('../round8/issues.json','utf8'))[0];
fs.mkdirSync('premise_logs',{recursive:true});
for(const row of rows){
 const events=fs.readFileSync(`${root}/premise${row.run}/1/events`,'utf8').trim().split('\n').map(JSON.parse);
 const guide=fs.readFileSync(`v${row.run%2?'03':'04'}.txt`,'utf8');
 if(events[0].out!==guide+'\n'+t.body.replaceAll('\r\n','\n'))throw Error('prompt mismatch');
 if(events.at(-1).action!=='done')throw Error('unfinished');
 const zero=events[0].t;const log=events.map(e=>({...e,t:e.t-zero,end:e.end-zero,tokens:count([e.action,...e.args].join(' ')+'\n'+e.body)+count(e.out)}));
 row.tokens=log.reduce((s,e)=>s+e.tokens,0);fs.writeFileSync(`premise_logs/${row.run}.json`,JSON.stringify(log,null,1)+'\n');
}
fs.writeFileSync('premise_results.json',JSON.stringify(rows,null,2)+'\n');
