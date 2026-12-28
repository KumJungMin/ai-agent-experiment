"""Evaluate completed submissions from round9, preserving tool event logs."""
import json,sys,subprocess,re,time,tempfile,shutil,statistics
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path(sys.argv[1]).resolve(); out=Path(__file__).resolve().parent; prior=out.parent/'round8'; issues=json.loads((prior/'issues.json').read_text())
def events(i,n):
 p=root/f'run{i}'/str(n)/'events'
 if not p.exists():return []
 return [json.loads(line) for line in p.read_text().splitlines() if line.strip()]
def run(pair):
 i,n=pair; es=events(i,n)
 if not es or es[-1]['action']!='done':return None
 version='v0.3' if i%2 else 'v0.4'; src=root/f'run{i}'/str(n)/'app'; t=issues[n-1]; base=root/'base'/str(t['id']);
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp)/'app'; shutil.copytree(src,d)
  r=subprocess.run([sys.executable,'-B',str(prior/'grade.py'),str(n)],cwd=d,capture_output=True,text=True,timeout=30); tests=json.loads(r.stdout) if r.returncode==0 else {'graderExecution':False}
  start=time.monotonic()
  try:
   s=subprocess.run([sys.executable,'-B','-m','unittest','discover'],cwd=d,capture_output=True,text=True,timeout=480); tail=(s.stdout+s.stderr); m=re.search(r'Ran (\d+) tests?',tail); suite={'exit':s.returncode,'tests':int(m[1]) if m else 0,'seconds':round(time.monotonic()-start,3),'tail':tail[-1000:]}
  except subprocess.TimeoutExpired: suite={'exit':None,'tests':0,'seconds':round(time.monotonic()-start,3),'tail':'timeout'}
 tests['fullSuite']=suite['exit']==0 and suite['tests']>0
 diff=subprocess.run(['git','diff','--no-index','--numstat',str(base),str(src)],capture_output=True,text=True)
 row=dict(run=i,case=n,issue=t['id'],arm=version,passed=sum(tests.values()),total=len(tests),complete=all(tests.values()),seconds=(es[-1]['end']-es[0]['t'])/1000,tests=tests,suite=suite,calls=len(es),changes=diff.stdout.replace(str(src), 'app').replace(str(base),'base'),start=es[0]['t'],end=es[-1]['end'])
 return row
if __name__=='__main__':
 jobs=[(i,n) for i in range(1,7) for n in range(1,8)]; cache=out/'scores'; cache.mkdir(exist_ok=True)
 def saved(pair):
  i,n=pair;p=cache/f'{i}-{n}.json';
  if p.exists():return json.loads(p.read_text())
  r=run(pair)
  if r is not None:p.write_text(json.dumps(r,indent=2));print(i,n,r['complete'],flush=True)
  return r
 with ThreadPoolExecutor(max_workers=3) as pool: rows=[r for r in pool.map(saved,jobs) if r]
 (out/'results.json').write_text(json.dumps(rows,indent=2)+'\n')
 print('graded',len(rows),'of',len(jobs))
