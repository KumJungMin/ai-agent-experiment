"""Replay recorded successful patches onto clean snapshots; do not run participant snippets."""
import json,sys,shutil
from pathlib import Path
root=Path(sys.argv[1]).resolve(); here=Path(__file__).resolve().parent
for log in sorted((here/'logs').glob('*.json')):
 i,n=map(int,log.stem.split('-')); folder=root/f'run{i}'/str(n); app=folder/'app'; events=json.loads(log.read_text()); assert events[0]['action']=='start' and events[-1]['action']=='done'
 for e in events:
  if e['action']=='patch' and e['out']=='saved':
   p=app/e['args'][0]; assert p.resolve().is_relative_to(app.resolve()); s=p.read_text() if p.exists() else ''
   for a,b in json.loads(e['body']):
    assert s.count(a)==1; s=s.replace(a,b,1)
   p.write_text(s)
 (folder/'events').write_text(''.join(json.dumps({k:v for k,v in e.items() if k!='tokens'})+'\n' for e in events))
