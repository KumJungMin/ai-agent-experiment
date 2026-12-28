"""Reconstruct supplemental submissions from fixed source and recorded patches."""
import json,sys
from pathlib import Path
root=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent
for log in sorted((here/'premise_logs').glob('*.json')):
 p=root/f'premise{log.stem}'/'1';app=p/'app';events=json.loads(log.read_text());assert events[0]['action']=='start' and events[-1]['action']=='done'
 for e in events:
  if e['action']=='patch' and e['out']=='saved':
   f=app/e['args'][0];assert f.resolve().is_relative_to(app.resolve());s=f.read_text() if f.exists() else ''
   for a,b in json.loads(e['body']):
    assert s.count(a)==1;s=s.replace(a,b,1)
   f.write_text(s)
 (p/'events').write_text(''.join(json.dumps({k:v for k,v in e.items() if k!='tokens'})+'\n' for e in events))
