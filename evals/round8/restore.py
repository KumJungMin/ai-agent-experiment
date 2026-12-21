"""Rebuild the submitted trees and pre-review checkpoints in a fresh root."""
import sys,json,shutil
from pathlib import Path
root=Path(sys.argv[1]).resolve()
for n,t in enumerate(json.load(open('issues.json')),1):
 data=json.load(open(f'logs/{n}.json'))
 for k,events in data['runs'].items():
  d=root/(('migration' if n==7 else '')+k[0])/str(n)
  app=d/'app'
  shutil.copytree(root/'base'/str(t['id']),app)
  with (d/'events').open('x') as log:
   for e in events:
    e['out']=data['outputs'][e['out']]
    if e['action']=='review' and not (d/'initial').exists():shutil.copytree(app,d/'initial')
    if e['action']=='patch' and e['out']=='saved':
     path=app/e['args'][0]
     assert path.resolve().is_relative_to(app)
     s=path.read_text() if path.exists() else ''
     for a,b in json.loads(e['body']):
      assert s.count(a)==1
      s=s.replace(a,b,1)
     path.write_text(s)
    print(json.dumps(e),file=log)
