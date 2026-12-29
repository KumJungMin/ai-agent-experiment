import json,re,sys,random,subprocess,os,concurrent.futures as cf,html
W=sys.argv[1];C=json.load(open(W+'/cand.json'))
def get(url,name):
    p=f'{W}/pages/{name}'
    if not os.path.exists(p) or os.path.getsize(p)<5000:
        subprocess.run(['curl','-sSL','-m','25','--retry','1','-o',p,url],capture_output=True)
    return open(p,encoding='utf8',errors='replace').read() if os.path.exists(p) else ''
by={}
for c in C: by.setdefault(c['dir'],[]).append(c)
pick=[]
for d,l in sorted(by.items()):
    l=sorted(l,key=lambda c:c['sha']);random.Random(15).shuffle(l)
    pick+=[c for c in l if c['pr']][:20 if d=='redux-toolkit' else 45]
def one(c):
    t=get(f"https://github.com/{c['repo']}/pull/{c['pr']}",f"{c['dir']}-pr{c['pr']}.html")
    ref=set(re.findall(r'(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)[:\s]*(?:<[^>]+>\s*)*(?:<a[^>]*href="https://github.com/%s/issues/)(\d+)'%re.escape(c['repo']),t,re.I))
    dev=set(re.findall(r'data-hovercard-url="/%s/issues/(\d+)/hovercard"[^>]*'%re.escape(c['repo']),t,re.I))
    c['issues']=sorted(set(c['issues'])|ref);c['mentions']=sorted(dev-set(c['issues']));c['page']=len(t);return c
with cf.ThreadPoolExecutor(8) as ex: pick=list(ex.map(one,pick))
json.dump(pick,open(W+'/pick.json','w'),indent=1,ensure_ascii=False)
for d in sorted(by):
    l=[c for c in pick if c['dir']==d];print(d,'sampled',len(l),'pages ok',sum(c['page']>5000 for c in l),'linked',sum(bool(c['issues']) for c in l),'mention only',sum(not c['issues'] and bool(c['mentions']) for c in l))
