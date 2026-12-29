"""python3 grade.py WORK ref ID | python3 grade.py WORK RUN_DIR_NAME
ref: the PR tests on the unmodified code (null) and on the upstream fix (fix), each with the packages' whole suites.
run: issue  = none of the PR tests that restate the issue fails.
     full   = no PR test or existing test fails that passes with the upstream fix, and no new type error appears.
              PR tests bound to one implementation (criteria.json) do not count."""
import json,re,subprocess,sys,os
from pathlib import Path
W=Path(sys.argv[1]);TEST=re.compile(r'(__tests?__|/tests?/|\.test\.|\.spec\.|-test\.|\.test-d\.|__snapshots__)')
def task(id): return next(c for c in json.loads((W/'tasks.json').read_text()) if f"{c['dir']}-{c['pr']}"==id)
def pkgs(t): return sorted({'/'.join(f.split('/')[:2]) for f in t['src']+[x for x in t['tests'] if '.test-d.' not in x]})
CRIT=json.loads((Path(__file__).resolve().parent/'criteria.json').read_text())
def suite(t):
    d=t['dir'];V='--reporter=json --outputFile=/tmp/o/{}.json'
    if d=='core': return [f'npx vitest run --project "unit*" {V.format(0)}']
    if d=='material-ui': return [f'TEST_SCOPE=node npx vitest run {" ".join(p+"/" for p in pkgs(t))} {V.format(0)}']
    if d=='react': return [f'node ./scripts/jest/jest-cli.js --ci {" ".join(p+"/" for p in pkgs(t))} --json --outputFile=/tmp/o/0.json']
    if d=='ant-design': return [f'npx jest --config .jest.ts --ci --json --outputFile=/tmp/o/0.json {" ".join(p+"/" for p in pkgs(t))}']
    return [f'(cd {p} && npx vitest run {V.format(i)})' for i,p in enumerate(pkgs(t))]
def types(t):
    d=t['dir']
    if d=='react': return []   # Flow needs a binary that the offline install skips
    if d in('core','ant-design'): return ['npx tsc --noEmit']
    if d=='query': return [f'npx tsc -b {p}/tsconfig.json' for p in pkgs(t)]   # builds the packages it depends on first
    return [f'npx tsc --noEmit -p {p}/tsconfig.json' for p in pkgs(t)]
def box(id,script,mounts=(),limit=1500):
    a=['docker','run','--rm','--network','none','--cpus','3','--memory','6g'];[a.extend(['-v',m]) for m in mounts]
    p=subprocess.run([*a,'edd15:'+id,'timeout','-k','5',str(limit),'bash','-c',script],capture_output=True,text=True);return p.returncode,re.sub(r'\x1b\[[0-9;]*m','',p.stdout+p.stderr)
def full(id,t,pre,mounts,out):
    out.mkdir(parents=True,exist_ok=True);[f.unlink() for f in out.glob('*')]
    ver='npm run version >/dev/null 2>&1; ' if t['dir']=='ant-design' else ''
    s=f"{pre}; {ver}{'; '.join(c+' >/tmp/s.log 2>&1' for c in suite(t))}; tail -5 /tmp/s.log; ({'; '.join(types(t)) or 'true'}) > /tmp/o/types.txt 2>&1"
    rc,log=box(id,s,[*mounts,f'{out}:/tmp/o'])
    bad,n={},0
    for f in out.glob('[0-9].json'):
        for r in json.loads(f.read_text())['testResults']:
            name=r['name'].replace('/w/repo/','');a=r['assertionResults'];n+=len(a)
            for x in a:
                if x['status']=='failed': bad.setdefault(name,[]).append(x['fullName'])
            if r['status']=='failed' and name not in bad: bad[name]=['<file>']
    ty=(out/'types.txt').read_text()
    return dict(rc=rc,tests=n,failed=sorted(f'{k} > {x}' for k,v in bad.items() for x in v),types=sorted(set(re.sub(r'\(\d+,\d+\)','',l) for l in ty.splitlines() if ': error TS' in l)),complete=len(list(out.glob('[0-9].json')))==len(suite(t)),log=log[-600:])
def mode_ref(id):
    t=task(id);fx=f"{W}/val/fix-{id}:/fix:ro";r={}
    for m,pre in(('null','cp -r /fix/tests/. .'),('fix','cp -r /fix/tests/. . && cp -r /fix/src/. .')): r[m]=full(id,t,pre,[fx],W/'ref'/id/m)
    (W/'ref'/f'{id}.json').write_text(json.dumps(r,indent=1,ensure_ascii=False))
    hit=lambda x:[f for f in r['null']['failed'] if x in f]
    c=CRIT[id];miss=[x for x in [*c['issue'],*c['bound']] if not hit(x)]
    print(id,'criteria not failing on old code:',miss,{m:(x['tests'],'failed',len(x['failed']),'types',len(x['types']),x['complete']) for m,x in r.items()},flush=True)
def files(patch): return sorted(set(re.findall(r'^diff --git a/(\S+) b/',patch,re.M)))
def mode_run(name):
    d=W/'runs'/name;id=name.split('.')[0];t=task(id);ref=json.loads((W/'ref'/f'{id}.json').read_text())['fix']
    patch=(d/'patch.diff').read_text();F=files(patch);own=[f for f in F if TEST.search(f) and re.search(r'\.[jt]sx?$',f) and '.test-d.' not in f and '__snapshots__' not in f]
    M=[f"{W}/val/fix-{id}:/fix:ro",f"{d}:/run1:ro"];ap='git init -q; git apply /run1/patch.diff || exit 97'
    g=dict(run=name,files=F,ownTests=own,empty=not patch.strip())
    c=CRIT[id];new=lambda r:[x for x in r['failed'] if x not in ref['failed']]
    r=full(id,t,ap+'; cp -r /fix/tests/. .',M,d/'suite');fails=new(r)
    if fails or not r['complete']:   # one repeat, so that a flaky test does not decide a grade
        r2=full(id,t,ap+'; cp -r /fix/tests/. .',M,d/'suite2');g['repeated']=True
        fails=[x for x in fails if x in new(r2)] if r['complete'] and r2['complete'] else new(r2);r=r2
    bound=lambda x:any(b in x for b in c['bound'])
    g.update(newFailures=[x for x in fails if not bound(x)],boundFailures=[x for x in fails if bound(x)],newTypeErrors=[x for x in r['types'] if x not in ref['types']],suiteComplete=r['complete'],tests=r['tests'],suiteLog=r['log'])
    g['issue']=r['complete'] and not any(i in x for i in c['issue'] for x in fails)
    if own:
        q=runcmd(t,own)
        ex=' '.join(f"--include='{f}'" for f in F if TEST.search(f))
        g['ownOnFix']=box(id,f'{ap}; {q}',M,300)[0]==0
        g['ownOnBase']=box(id,f'git init -q; git apply {ex} /run1/patch.diff || exit 97; {q}',M,300)[0]
        g['ownDiscriminates']=g['ownOnFix'] and g['ownOnBase'] not in(0,97)
    g['full']=g['suiteComplete'] and not g['newFailures'] and not g['newTypeErrors']
    (d/'grade.json').write_text(json.dumps(g,indent=1,ensure_ascii=False));print(name,'issue',g['issue'],'full',g['full'],'newFail',len(g['newFailures']),'bound',len(g['boundFailures']),'types',len(g['newTypeErrors']),'own',g.get('ownDiscriminates'),flush=True)
def runcmd(t,fs):
    d=t['dir'];q=' '.join(fs)
    if d=='react': return f'node ./scripts/jest/jest-cli.js --ci {q}'
    if d=='ant-design': return f'npm run version >/dev/null 2>&1; npx jest --config .jest.ts --ci {q}'
    if d=='core': return f'npx vitest run --project "unit*" {q}'
    if d=='material-ui': return f'TEST_SCOPE=node npx vitest run {q}'
    k={}
    for f in fs: p='/'.join(f.split('/')[:2]);k.setdefault(p,[]).append(f[len(p)+1:])
    return '; '.join(f'(cd {p} && npx vitest run {" ".join(x)}) || rc=1' for p,x in k.items())+'; exit ${rc:-0}'
if __name__=='__main__':
    (W/'ref').mkdir(exist_ok=True)
    mode_ref(sys.argv[3]) if sys.argv[2]=='ref' else mode_run(sys.argv[2])
