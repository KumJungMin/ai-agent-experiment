"""python3 posthoc.py WORK : post-hoc check, not part of the frozen grade.
ant-design-60269: the PR tests without the assertion that onFinishFailed keeps errorFields in registration order.
The visible behaviour (which field is scrolled to and focused) is still checked."""
import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
W=Path(sys.argv[1]);R=Path(__file__).resolve().parent
EDIT=r"""node -e '
const f="components/form/__tests__/index.test.tsx",fs=require("fs");let s=fs.readFileSync(f,"utf8"),n=0;
s=s.replace(/expect\(onFinishFailed\.mock\.calls\[0\]\[0\]\.errorFields\)\.toMatchObject\(\[[\s\S]*?\]\);/g,m=>(n++,""));
if(n!==2)throw Error("removed "+n);fs.writeFileSync(f,s)'"""
def go(name):
    m=['-v',f"{W}/val/fix-ant-design-60269:/fix:ro"]
    if name in('old','upstream'): pre='true' if name=='old' else 'cp -r /fix/src/. .'
    else: m+=['-v',f"{W}/runs/{name}:/run1:ro"];pre='git init -q && git apply /run1/patch.diff'
    s=f'{pre} && cp -r /fix/tests/. . && {EDIT} && npm run version >/dev/null 2>&1; npx jest --config .jest.ts --ci --json --outputFile=/tmp/o.json components/form/__tests__/index.test.tsx -t scrollToFirstError >/dev/null 2>&1; cat /tmp/o.json'
    p=subprocess.run(['docker','run','--rm','--network','none','--cpus','2','--memory','4g',*m,'edd15:ant-design-60269','timeout','300','bash','-c',s],capture_output=True,text=True)
    a=json.loads(p.stdout[p.stdout.index('{"num'):])['testResults'][0]['assertionResults']
    return name,dict(passed=sum(x['status']=='passed' for x in a),failed=[x['title'] for x in a if x['status']=='failed'])
names=['old','upstream']+[f'ant-design-60269.{a}.{r}' for a in('none','v05','v08') for r in(1,2)]
with ThreadPoolExecutor(3) as ex: out=dict(ex.map(go,names))
(R/'posthoc.json').write_text(json.dumps(out,indent=1,ensure_ascii=False)+'\n')
for k,v in out.items(): print(k,v)
# Re-count the frozen grades without PR-test demands that go beyond the issue and contradict other valid fixes.
DESIGN={'core-16120':['directives.spec.ts > directives '],          # fixes the order beforeUpdate -> mounted; the issue asks for the opposite order
 'redux-toolkit-5464':['skipTokenInfiniteQuery.test.tsx']}          # a skipped fetchNextPage must be a no-op; throwing like refetch() also sends no request
rows=json.loads((R/'results.json').read_text());T={}
for r in rows:
    n=f"{r['task']}.{r['arm']}.{r['rep']}"
    if r['task']=='ant-design-60269': left=[x for x in out[n]['failed'] if 'checkVisibility' not in x and 'portal field' not in x]
    else: left=[x for x in r['newFailures'] if not any(d in x for d in DESIGN.get(r['task'],[]))]
    T.setdefault(r['task'],{}).setdefault(r['arm'],[]).append(not left)
print('post-hoc full',{a:sum(sum(v[a]) for v in T.values()) for a in('none','v05','v08')})
for t,v in sorted(T.items()): print(t,{a:sum(x) for a,x in v.items()})
