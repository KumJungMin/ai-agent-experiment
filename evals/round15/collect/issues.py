import json,re,sys,subprocess,os,concurrent.futures as cf,html
W=sys.argv[1];P=[c for c in json.load(open(W+'/pick.json')) if c['issues'] and not re.search(r'\btypes?\b|typing|assignable|infer',c['title'],re.I)]
def one(c):
    c['issueText']=[]
    for i in c['issues'][:2]:
        p=f"{W}/pages/{c['dir']}-i{i}.html"
        if not os.path.exists(p) or os.path.getsize(p)<5000: subprocess.run(['curl','-sSL','-m','25','-o',p,f"https://github.com/{c['repo']}/issues/{i}"],capture_output=True)
        t=open(p,encoding='utf8',errors='replace').read()
        m=re.search(r'"body":("(?:[^"\\]|\\.)*")',t);ti=re.search(r'<title>(.*?) · Issue',t,re.S)
        c['issueText'].append(dict(n=i,title=html.unescape(ti[1]) if ti else None,body=json.loads(m[1]) if m else None))
    return c
with cf.ThreadPoolExecutor(8) as ex:P=list(ex.map(one,P))
json.dump(P,open(W+'/linked.json','w'),indent=1,ensure_ascii=False)
from collections import Counter
print(Counter(c['dir'] for c in P));print('with body',Counter(c['dir'] for c in P if any(x['body'] for x in c['issueText'])))
for c in P:
    for x in c['issueText']: print(c['dir'][:7],c['pr'],x['n'],len(x['body'] or ''),(x['title'] or 'NO TITLE')[:80])
