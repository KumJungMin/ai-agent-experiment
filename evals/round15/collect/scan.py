import subprocess,re,json,sys,concurrent.futures as cf
W=sys.argv[1]
R={'react':'react/react','core':'vuejs/core','material-ui':'mui/material-ui','query':'TanStack/query','ant-design':'ant-design/ant-design','redux-toolkit':'reduxjs/redux-toolkit'}
T=re.compile(r'(__tests?__|/tests?/|\.test\.|\.spec\.|-test\.)');SRC=re.compile(r'\.(jsx?|tsx?|mjs)$')
def scan(n):
    # name-only diff needs trees only, so no blobs are fetched
    out=subprocess.run(['git','-C',f'{W}/repos/{n}','log','--no-merges','--since=2026-11-01','--no-renames','--name-only','--format=%x01%H%x02%P%x02%cs%x02%s%x02%b%x03'],capture_output=True,text=True).stdout
    rows=[]
    for c in out.split('\x01')[1:]:
        head,files=c.split('\x03');h,p,d,s,b=head.split('\x02');files=[f for f in files.split('\n') if f]
        tests=[f for f in files if T.search(f) and SRC.search(f)]
        src=[f for f in files if SRC.search(f) and not T.search(f) and not re.search(r'(^|/)(docs|examples|fixtures|demo|scripts|playground)/',f)]
        m=re.search(r'\(#(\d+)\)\s*$',s);iss=re.findall(r'(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)[:\s]+(?:https://github.com/[\w./-]+/issues/|[\w-]+/[\w-]+#|#)(\d+)',b+' '+s,re.I)
        if tests and src and len(src)<=8 and re.search(r'fix|bug|prevent|preserve|correct|avoid|\bnot\b',s,re.I):
            rows.append(dict(repo=R[n],dir=n,sha=h,parent=p.split()[0],date=d,title=s,pr=m and m[1],issues=sorted(set(iss)),src=src,tests=tests))
    return n,len(out.split('\x01'))-1,rows
allr=[]
with cf.ThreadPoolExecutor(6) as ex:
    for n,t,rows in ex.map(scan,R):
        print(f'{n}: commits={t} candidates={len(rows)} issue-in-message={sum(bool(r["issues"]) for r in rows)}');allr+=rows
json.dump(allr,open(W+'/cand.json','w'),indent=1,ensure_ascii=False)
for r in allr: print(r['dir'][:8],r['pr'],r['date'][5:],'i='+','.join(r['issues']),f"s{len(r['src'])}",r['title'][:85])
