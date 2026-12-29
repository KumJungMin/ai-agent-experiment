"""python3 score.py WORK : grades + run metadata -> results.json and the summary printed below"""
import json,re,sys,random
from pathlib import Path
W=Path(sys.argv[1]);R=Path(__file__).resolve().parent;rows=[]
for l in (R/'schedule.txt').read_text().split('\n'):
    if not l.strip(): continue
    id,arm,rep=l.split();d=W/'runs'/f'{id}.{arm}.{rep}';m=json.loads((d/'meta.json').read_text());g=json.loads((d/'grade.json').read_text());u=m['usage']
    p=(d/'patch.diff').read_text();T=re.compile(r'(__tests?__|/tests?/|\.test\.|\.spec\.|-test\.|\.test-d\.|__snapshots__)')
    src=other=0;cur=False;sf=set()
    for x in p.splitlines():
        h=re.match(r'diff --git a/(\S+) ',x)
        if h: cur=not T.search(h[1]);sf|={h[1]} if cur else set()
        elif cur and re.match(r'[+-](?![+-]{2} )',x): src+=1
    rows.append(dict(task=id,arm=arm,rep=int(rep),issue=g['issue'],full=g['full'],complete=g['suiteComplete'],repeated=g.get('repeated',False),newFailures=g['newFailures'],boundFailures=g['boundFailures'],newTypeErrors=g['newTypeErrors'],ownTests=bool(g['ownTests']),ownDiscriminates=g.get('ownDiscriminates'),srcFiles=len(sf),srcLines=src,newTokens=u['input_tokens']+u['cache_creation_input_tokens']+u['output_tokens'],cacheRead=u['cache_read_input_tokens'],seconds=m['seconds'],turns=m['turns'],cost=m['cost']))
(R/'results.json').write_text(json.dumps(rows,indent=1,ensure_ascii=False)+'\n')
A=['none','v05','v08'];tasks=sorted({r['task'] for r in rows})
mean=lambda v:sum(v)/len(v)
for a in A:
    q=[r for r in rows if r['arm']==a];s=lambda k:mean([r[k] for r in q])
    print(a,'full',sum(r['full'] for r in q),'issue',sum(r['issue'] for r in q),'own',sum(r['ownTests'] for r in q),'discr',sum(bool(r['ownDiscriminates']) for r in q),'types',sum(bool(r['newTypeErrors']) for r in q),'incomplete',sum(not r['complete'] for r in q),*(f'{k} {s(k):.1f}' for k in('srcFiles','srcLines','newTokens','cacheRead','seconds','turns')),f"cost {s('cost'):.3f} total {sum(r['cost'] for r in q):.2f}")
print()
for t in tasks: print(f'{t:22}',*(a+' '+'/'.join(('F' if r['full'] else 'i' if r['issue'] else '-') for r in rows if r['task']==t and r['arm']==a) for a in A))
rnd=random.Random(15)
def cmp(a,b,k,ratio=False):
    m=lambda x,t:mean([float(r[k]) for r in rows if r['task']==t and r['arm']==x])
    D=[(m(a,t)/m(b,t)-1) if ratio else m(a,t)-m(b,t) for t in tasks]
    B=sorted(mean([rnd.choice(D) for _ in D]) for _ in range(10000));return f'{a}-{b} {k} {mean(D):+.3f} [{B[250]:+.3f}, {B[9749]:+.3f}]'
for a,b in(('v08','none'),('v05','none'),('v08','v05')):
    for k in('full','issue'): print(cmp(a,b,k))
    for k in('newTokens','seconds'): print(cmp(a,b,k,True))
