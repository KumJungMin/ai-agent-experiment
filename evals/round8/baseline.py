from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess,sys,json,re
def run(d):
 r=subprocess.run([sys.executable,'-B','-m','unittest','discover'],cwd=d,capture_output=True,text=True,timeout=480)
 m=re.search(r'Ran (\d+) tests?',r.stderr)
 return dict(id=d.name,exit=r.returncode,tests=int(m[1]) if m else 0,tail=r.stderr[-450:].replace(str(d),'.'))
with ThreadPoolExecutor(max_workers=3) as pool:
 print(json.dumps(list(pool.map(run,sorted((Path(sys.argv[1]).resolve()/'base').iterdir()))),indent=2))
