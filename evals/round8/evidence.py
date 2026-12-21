"""Run new or modified unittest methods against the unchanged implementation."""
import sys,ast,json,tempfile,shutil,subprocess
from pathlib import Path
def methods(path):
 t=ast.parse(path.read_text())
 return {c.name+'.'+m.name:ast.dump(m) for c in t.body if isinstance(c,ast.ClassDef) for m in c.body if isinstance(m,ast.FunctionDef) and m.name.startswith('test')}
def probe(d,base):
 test='tests/test_more.py'
 orig=methods(base/test)
 changed=[k for k,v in methods(d/test).items() if orig.get(k)!=v]
 if not changed:return {'changed':[]}
 with tempfile.TemporaryDirectory() as td:
  app=Path(td)/'app'
  shutil.copytree(base,app)
  shutil.copyfile(d/test,app/test)
  try:
   r=subprocess.run([sys.executable,'-B','-m','unittest',*('tests.test_more.'+m for m in changed)],cwd=app,timeout=15,capture_output=True,text=True)
   return dict(changed=changed,exit=r.returncode,tail=r.stderr[-380:].replace(str(app),'.'))
  except subprocess.TimeoutExpired:return dict(changed=changed,timeout=True)
if __name__=='__main__':
 root=Path(sys.argv[1])
 out={}
 for n,t in enumerate(json.load(open('issues.json'))[:6],1):
  for k in 'abcdefghi':
   d=root/k/str(n)
   if (d/'events').exists() and '"action": "done"' in (d/'events').read_text():out[k+str(n)]=probe(d/'app',root/'base'/str(t['id']))
 print(json.dumps(out,indent=2))
