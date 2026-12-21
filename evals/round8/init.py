import json,sys,shutil
from pathlib import Path
root=Path(sys.argv[1])
issues=json.load(open('issues.json'))
guides=['',Path('v02.txt').read_text(),Path('v03.txt').read_text()]
for key,arm in zip('abcdefghi',[0,1,2,2,0,1,1,2,0]):
 d=root/key
 d.mkdir()
 for f in ['tool.py','how']:shutil.copy(f,d/f)
 for n,t in enumerate(issues[:6],1):
  p=d/str(n)
  shutil.copytree(root/'base'/str(t['id']),p/'app')
  (p/'prompt').write_text(guides[arm]+'\n'+t['body'])
  if n==5:(p/'feedback').write_text(t['review']['body'])
