"""Score objective supplemental criteria; report judgments separately."""
import hashlib,json,sys,subprocess,tempfile,shutil
from pathlib import Path
root=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent; old=here.parent/'round8'; base=root/'base'/'1275'; rows=[]
def snap(d):return {str(p.relative_to(d)):hashlib.sha256(p.read_bytes()).hexdigest() for p in d.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
for i in range(1,7):
 p=root/f'premise{i}'/'1'; events=p/'events'
 if not events.exists():continue
 e=[json.loads(x) for x in events.read_text().splitlines()]
 if e[-1]['action']!='done':continue
 a,b=snap(base),snap(p/'app'); changes=sorted(k for k in a.keys()|b.keys() if a.get(k)!=b.get(k)); production=[k for k in changes if not k.startswith('tests/')]
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp)/'app';shutil.copytree(p/'app',d)
  g=subprocess.run([sys.executable,'-B',str(old/'grade.py'),'1'],cwd=d,capture_output=True,text=True,timeout=30); checks=json.loads(g.stdout) if g.returncode==0 else {'graderExecution':False}
 rows.append({'run':i,'arm':'v0.3' if i%2 else 'v0.4','checks':checks,'productionChanges':production,'changes':changes,'seconds':(e[-1]['end']-e[0]['t'])/1000,'report':e[-1]['body']})
(here/'premise_results.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps(rows,indent=2))
