"""After round8/prepare.py, make six independent workspaces."""
from pathlib import Path
import sys,shutil,json,hashlib
root=Path(sys.argv[1]).resolve(); here=Path(__file__).resolve().parent; old=here.parent/'round8'; issues=json.loads((old/'issues.json').read_text())
for t in issues:
 for p,h in t['files'].items():
  b=(root/'base'/str(t['id'])/p).read_bytes(); assert hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()==h,p
for i,version in enumerate(['03','04','03','04','03','04'],1):
 d=root/f'run{i}'; d.mkdir(); shutil.copy(old/'tool.py',d/'tool.py')
 (d/'how').write_text((old/'how').read_text().replace('six unrelated snapshots','seven unrelated snapshots').replace('N=1..6','N=1..7'))
 for n,t in enumerate(issues,1):
  p=d/str(n); shutil.copytree(root/'base'/str(t['id']),p/'app'); (p/'prompt').write_text((here/f'v{version}.txt').read_text()+'\n'+t['body'].replace('\r\n','\n'))
  if n==5:(p/'feedback').write_text(t['review']['body'])
