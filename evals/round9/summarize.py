import json,statistics as s
from pathlib import Path
rows=json.loads((Path(__file__).resolve().parent/'results.json').read_text())
for version in ('v0.3','v0.4'):
 group=[r for r in rows if r['arm']==version]
 for n in [0,*range(1,8)]:
  g=[r for r in group if n==0 or r['case']==n]
  if not g:continue
  print(version,n,'complete',sum(r['complete'] for r in g),'/',len(g),'checks',sum(r['passed'] for r in g),'/',sum(r['total'] for r in g),'tokens',round(s.mean(r['tokens'] for r in g),2),'sec',round(s.mean(r['seconds'] for r in g),2),'median tokens',s.median(r['tokens'] for r in g),'median s',round(s.median(r['seconds'] for r in g),2))
