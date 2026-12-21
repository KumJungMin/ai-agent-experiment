import time,sys,subprocess,json,os,shutil,tempfile,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path(sys.argv[1]).resolve()
log=root/'suite'
log.mkdir(exist_ok=True)
ids=[a+str(n) for n in [7] for a in 'abcdefghi']
def run(k):
 with tempfile.TemporaryDirectory() as td:
  src=root/('migration'+k[0])/k[1]/'app'
  d=Path(td)/'app'
  shutil.copytree(src,d)
  t=time.monotonic()
  r=subprocess.run([sys.executable,'-B','-m','unittest','discover'],cwd=d,capture_output=True,timeout=480,text=True)
  text=(r.stdout+r.stderr).replace(str(d),'.')
  m=re.search(r'Ran (\d+) tests?',text)
  data=dict(exit=r.returncode,tests=int(m[1]) if m else 0,seconds=round(time.monotonic()-t,3),tail=text[-(220 if r.returncode==0 else 2400):])
  (log/k).write_text(json.dumps(data))
  print(k,data['exit'],data['tests'],data['seconds'],flush=True)
with ThreadPoolExecutor(max_workers=6) as pool:
 jobs={}
 while len(jobs)<len(ids):
  for k in ids:
   if k in jobs:continue
   if (log/k).exists():jobs[k]=None;continue
   events=root/('migration'+k[0])/k[1]/'events'
   if events.exists() and '"action": "done"' in events.read_text():jobs[k]=pool.submit(run,k)
  if len(jobs)<len(ids):time.sleep(2)
 for j in jobs.values():
  if j:j.result()
