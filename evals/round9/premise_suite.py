"""Run full unittest discovery for completed supplemental submissions."""
from pathlib import Path
import sys,json,subprocess,tempfile,shutil,re,time
from concurrent.futures import ThreadPoolExecutor
root=Path(sys.argv[1]).resolve();here=Path(__file__).resolve().parent; rows=json.loads((here/'premise_results.json').read_text())
def run(r):
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp)/'app';shutil.copytree(root/f'premise{r["run"]}'/'1'/'app',d); start=time.monotonic();p=subprocess.run([sys.executable,'-B','-m','unittest','discover'],cwd=d,capture_output=True,text=True,timeout=480); text=p.stdout+p.stderr;m=re.search(r'Ran (\d+) tests?',text);return str(r['run']),{'exit':p.returncode,'tests':int(m[1]) if m else 0,'seconds':round(time.monotonic()-start,3),'tail':text[-600:]}
with ThreadPoolExecutor(max_workers=6) as pool: result=dict(pool.map(run,rows))
(here/'premise_suites.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
