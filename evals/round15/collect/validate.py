import json,subprocess,sys,os,re,time
W=sys.argv[1];only=sys.argv[2];limit=int(sys.argv[3]);keep='--keep' in sys.argv
KIND={'react':'yarn','ant-design':'npm'}
def sh(*a,**k): return subprocess.run(a,capture_output=True,text=True,**k)
def cmd(c,files):
    d=c['dir'];q=' '.join(files)
    if d=='react': return f'node ./scripts/jest/jest-cli.js --ci {q}'
    if d=='ant-design': return f'npm run version >/dev/null 2>&1; npx jest --config .jest.ts --ci {q}'
    if d=='core': return f'npx vitest run --project "unit*" {q}'
    if d=='material-ui': return f'TEST_SCOPE=node npx vitest run {q}'
    pk={}
    for f in files: 
        m=re.match(r'(packages/[^/]+)/(.*)',f);pk.setdefault(m[1],[]).append(m[2])
    return '; '.join(f'(cd {p} && npx vitest run {" ".join(v)}) || rc=1' for p,v in pk.items())+'; exit ${rc:-0}'
T=[c for c in json.load(open(W+'/tasks.json')) if c['dir']==only]
seen=set();done=0
for c in T:
    if done>=limit: break
    key=c['issueText'][0]['n'];ex=None
    run=[t for t in c['tests'] if not re.search(r'test-d\.|\.spec\.tsx$|image\.test|/e2e/',t)]
    if key in seen: ex='same issue as earlier candidate'
    elif not run: ex='type or image tests only'
    tag=f"edd15:{c['dir']}-{c['pr']}";out=f"{W}/val/{c['dir']}-{c['pr']}.json"
    if ex: json.dump(dict(id=tag,excluded=ex),open(out,'w'));print(tag,'EXCLUDED',ex,flush=True);continue
    if os.path.exists(out) and json.load(open(out)).get('valid') is not None: seen.add(key);done+=1;continue
    t0=time.time()
    b=sh('docker','build','-q','-t',tag,'--build-arg','REPO='+c['repo'],'--build-arg','PARENT='+c['parent'],'--build-arg','KIND='+KIND.get(c['dir'],'pnpm'),'--build-arg','DATE='+c['date'],W+'/env')
    if b.returncode: print(tag,'BUILD FAIL',b.stderr[-1200:],flush=True);nf=globals().get('nf',0)+1;
    if b.returncode:
        if nf>=2: print(only,'STOP after 2 build failures',flush=True);break
        continue
    tb=time.time()-t0
    fx=f"{W}/val/fix-{c['dir']}-{c['pr']}";os.makedirs(fx,exist_ok=True)
    G=['git','-C',f"{W}/repos/{c['dir']}"]
    ch=[l.split('\t') for l in sh(*G,'diff','--no-renames','--name-status',c['parent'],c['sha']).stdout.splitlines()]
    istest=lambda f:re.search(r'(__tests?__|/tests?/|\.test\.|\.spec\.|-test\.|__snapshots__)',f)
    for part in('tests','src'):
        for s,f in ch:
            if s=='D' or bool(istest(f))!=(part=='tests'): continue
            p=f'{fx}/{part}/{f}';os.makedirs(os.path.dirname(p),exist_ok=True)
            open(p,'wb').write(subprocess.run([*G,'show',f"{c['sha']}:{f}"],capture_output=True).stdout)
        os.makedirs(f'{fx}/{part}',exist_ok=True)
    r={}
    for mode,pre in(('before','cp -r /fix/tests/. .'),('after','cp -r /fix/tests/. . && cp -r /fix/src/. .')):
        t1=time.time()
        try: p=subprocess.run(['docker','run','--rm','--network','none','--cpus','2','--memory','4g','-v',fx+':/fix:ro',tag,'timeout','-k','5','240','bash','-c',pre+' && '+cmd(c,run)],capture_output=True,text=True,timeout=400);rc,o=p.returncode,p.stdout+p.stderr
        except subprocess.TimeoutExpired: rc,o=124,'timeout'
        o=re.sub(r'\x1b\[[0-9;]*m','',o)
        r[mode]=dict(rc=rc,s=round(time.time()-t1),sum=re.findall(r'^\s*Tests:?\s+.*$',o,re.M)[-3:],tail=o[-2500:])
    hang=r['before']['rc'] in(124,137);ok=r['after']['rc']==0 and (hang or (r['before']['rc']!=0 and bool(re.search(r'\d+ failed',' '.join(r['before']['sum'])))))
    json.dump(dict(id=tag,valid=ok,hang=hang,build_s=round(tb),cmd=cmd(c,run),**r),open(out,'w'),indent=1)
    print(tag,'VALID' if ok else 'INVALID',f'build {tb:.0f}s','before',r['before']['rc'],r['before']['sum'],r['before']['s'],'after',r['after']['rc'],r['after']['sum'],r['after']['s'],flush=True)
    seen.add(key);done+=1
    if not keep and done>1: sh('docker','rmi',tag)
