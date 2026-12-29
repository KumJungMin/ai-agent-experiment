"""python3 build.py WORK ID : image edd15:ID with the parent commit and its dependencies."""
import json,subprocess,sys
from pathlib import Path
W,id=sys.argv[1:];t=next(c for c in json.loads((Path(W)/'tasks.json').read_text()) if f"{c['dir']}-{c['pr']}"==id)
K={'react':'yarn','ant-design':'npm'}.get(t['dir'],'pnpm')
a=['docker','build','-q','-t','edd15:'+id]
for k,v in dict(REPO=t['repo'],PARENT=t['parent'],KIND=K,DATE=t['date']).items(): a+=['--build-arg',f'{k}={v}']
r=subprocess.run([*a,str(Path(__file__).resolve().parent)],capture_output=True,text=True);print(id,'built' if r.returncode==0 else 'FAILED '+r.stderr[-800:],flush=True);sys.exit(r.returncode)
