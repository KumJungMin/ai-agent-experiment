import sys,json,shutil,tempfile,subprocess,os
from pathlib import Path
from controls import score
root=Path(sys.argv[1]).resolve()
issues=json.load(open('issues.json'))
suites=json.load(open('suites.json'))
def snapshot(d):
 return {str(p.relative_to(d)):p.read_bytes() for p in d.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
def delta(d,base):
 diff=subprocess.run(['git','diff','--no-index','--numstat',str(base),str(d)],capture_output=True,text=True)
 assert diff.returncode in (0,1)
 files={}
 for line in diff.stdout.splitlines():
  a,b,p=line.split('\t',2)
  p=p.split('}/')[-1] if '}/' in p else p.split(' => ')[-1].rstrip('}')
  files[p]=int(a)+int(b)
 return files
rows=[]
for n,t in enumerate(issues,1):
 data=json.load(open('logs/%d.json'%n))
 base=root/'base'/str(t['id'])
 for k,events in data['runs'].items():
  key=k[0]
  arm='base' if key in 'aei' else 'v0.2' if key in 'bfg' else 'v0.3'
  src=root/(('migration' if n==7 else '')+key)/str(n)
  with tempfile.TemporaryDirectory() as tmp:
   d=Path(tmp)/'app'
   shutil.copytree(base,d)
   before=None
   reads=[]
   for e in events:
    action=e['action']
    out=data['outputs'][e['out']]
    if action=='patch' and out=='saved':
     p=d/e['args'][0]
     assert p.resolve().is_relative_to(d)
     s=p.read_text() if p.exists() else ''
     for a,b in json.loads(e['body']):
      assert s.count(a)==1
      s=s.replace(a,b,1)
     p.write_text(s)
    if action=='read':reads.append(e['args'][0])
    if action=='review' and before is None:
     before=score(n,d)
     if src.exists():assert snapshot(d)==snapshot(src/'initial'),k
   if src.exists():assert snapshot(d)==snapshot(src/'app'),k
   tests=score(n,d)
   files=delta(d,base)
   relevant={'more_itertools/more.py','more_itertools/more.pyi','more_itertools/__init__.py','more_itertools/__init__.pyi','tests/test_more.py','README.rst','docs/api.rst','docs/versions.rst','docs/testing.rst','pyproject.toml','tox.ini','Makefile','setup.cfg'}
   if n==7:relevant.update({'setup.py','.travis.yml','docs/conf.py','more_itertools/recipes.py','more_itertools/tests/test_more.py','more_itertools/tests/test_recipes.py','more_itertools/tests/__init__.py','docs/index.rst'})
   churn=sum(files.values())
   extra=sum(v for p,v in files.items() if p not in relevant and not p.startswith('tests/test_'))
   suite=suites[k]
   tests['fullSuite']=suite['exit']==0 and suite['tests']>0
   rows.append(dict(id=k,n=n,arm=arm,issue=t['id'],passed=sum(tests.values()),total=len(tests),tokens=sum(e['tokens'] for e in events),unrelatedFiles=sum(p not in relevant for p in reads),reads=reads,calls=len(events),seconds=(events[-1]['end']-events[0]['t'])/1000,extra=extra,human=0,asks=sum(e['action']=='review' for e in events),changes=files,churn=churn,initial=before,tests=tests))
print(json.dumps(rows,indent=2))
