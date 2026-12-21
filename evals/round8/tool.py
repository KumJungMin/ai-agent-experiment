import json,os,sys,re,time,subprocess,shutil
from pathlib import Path
n,action,*args=sys.argv[1:]
os.chdir(n)
t=time.time_ns()//1000000
body=sys.stdin.read()
app=Path('app')
def path(name):
 p=app/name
 if not p.resolve().is_relative_to(app.resolve()):raise ValueError('path outside project')
 return p
files=sorted(p for p in app.rglob('*') if p.is_file() and '__pycache__' not in p.parts)
def name(p):return str(p.relative_to(app))
try:
 if action=='start':out=Path('prompt').read_text()
 elif action=='list':out='\n'.join(map(name,files))
 elif action=='find':
  rx=re.compile(args[0],re.I)
  allowed=[path(x) for x in args[1:]]
  hits=(f'{name(p)}:{i}:{s[:190]}' for p in files if not allowed or any(p==x or x in p.parents for x in allowed) for i,s in enumerate(p.read_text().splitlines(),1) if rx.search(s))
  out='\n'.join(__import__('itertools').islice(hits,55))
 elif action=='read':
  lines=path(args[0]).read_text().splitlines()
  a=int(args[1]) if len(args)>1 else 1
  b=int(args[2]) if len(args)>2 else len(lines)
  out='\n'.join(f'{i}:{lines[i-1]}' for i in range(max(a,1),min(b,len(lines),a+219)+1))
 elif action=='patch':
  p=path(args[0])
  s=p.read_text() if p.exists() else ''
  for a,b in json.loads(body):
   if s.count(a)!=1:raise ValueError('not unique '+a[:100])
   s=s.replace(a,b,1)
  p.write_text(s)
  out='saved'
 elif action=='run':
  r=subprocess.run([sys.executable,'-B']+(['-m','unittest',*args] if args else ['-']),cwd=app,input=body,capture_output=True,text=True,timeout=90)
  out='exit '+str(r.returncode)+'\n'+(r.stdout+r.stderr).replace(str(app.resolve()),'.')[-1500:]
 elif action=='review' and n=='5':
  if not Path('initial').exists():shutil.copytree(app,'initial')
  out=Path('feedback').read_text()
 elif action=='done':out='submitted'
 else:out='unknown action'
except Exception as e:out=str(e)[:300]
with open('events','a') as f:f.write(json.dumps(dict(t=t,end=time.time_ns()//1000000,action=action,args=args,body=body,out=out))+'\n')
print(out)
