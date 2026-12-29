import json,re,sys
W=sys.argv[1];P=json.load(open(W+'/linked.json'))
def walk(o,n):
    if isinstance(o,dict):
        if o.get('number')==n and isinstance(o.get('body'),str) and o.get('title'): return o
        for v in o.values():
            r=walk(v,n)
            if r: return r
    elif isinstance(o,list):
        for v in o:
            r=walk(v,n)
            if r: return r
ok=[]
for c in P:
    good=[]
    for x in c['issueText']:
        t=open(f"{W}/pages/{c['dir']}-i{x['n']}.html",encoding='utf8').read();o=None
        for s in re.findall(r'<script type="application/json"[^>]*>(.*?)</script>',t,re.S):
            try:o=walk(json.loads(s),int(x['n']))
            except ValueError:continue
            if o:break
        if o and o['body'].strip(): good.append(dict(n=x['n'],title=o['title'],body=o['body'],created=o.get('createdAt'),author=(o.get('author')or{}).get('login')))
    c['issueText']=good
    if good: ok.append(c)
json.dump(ok,open(W+'/tasks.json','w'),indent=1,ensure_ascii=False)
for c in ok: print(c['dir'][:7],c['pr'],c['parent'][:8],f"s{len(c['src'])}t{len(c['tests'])}",[(x['n'],(x['created'] or '')[:10],len(x['body'])) for x in c['issueText']],[t.split('/')[-1] for t in c['tests']][:2])
from collections import Counter;print(Counter(c['dir'] for c in ok))
