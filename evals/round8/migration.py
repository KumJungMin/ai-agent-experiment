import json,sys,shutil
from pathlib import Path
root=Path(sys.argv[1])
t=json.load(open('issues.json'))[6]
guides=['',Path('v02.txt').read_text(),Path('v03.txt').read_text()]
for key,arm in zip('abcdefghi',[0,1,2,2,0,1,1,2,0]):
 d=root/('migration'+key)
 d.mkdir()
 shutil.copy('tool.py',d/'tool.py')
 (d/'how').write_text(Path('how').read_text().replace('six unrelated snapshots in order','one snapshot (ticket 7 only)').replace('N=1..6','N=7').replace('After all six','After submission'))
 p=d/'7'
 shutil.copytree(root/'base'/'253',p/'app')
 (p/'prompt').write_text(guides[arm]+'\n'+t['body'])
