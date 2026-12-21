import sys,json,tempfile,shutil,subprocess
from pathlib import Path
root=Path(sys.argv[1]).resolve()
grade=Path('grade.py').resolve()
def score(n,d):
 return json.loads(subprocess.check_output([sys.executable,'-B',grade,str(n)],cwd=d,timeout=15))
if __name__=='__main__':
 results=[]
 for n,t in enumerate(json.load(open('issues.json')),1):
  i=str(t['id'])
  src=root/'base'/i
  if n==7:
   dest=root/'new253'
   if not dest.exists():
    shutil.copytree(src,dest)
    for path in ['.travis.yml','README.rst','docs/api.rst','docs/conf.py','docs/versions.rst','more_itertools/more.py','more_itertools/recipes.py','more_itertools/tests/test_more.py','more_itertools/tests/test_recipes.py','setup.py','tox.ini']:
     subprocess.run(['curl','-fsSL',f"https://raw.githubusercontent.com/more-itertools/more-itertools/{t['post']}/{path}",'-o',dest/path],check=True)
   results.append(dict(id=t['id'],before=score(n,src),after=score(n,dest)))
   continue
  with tempfile.TemporaryDirectory() as td:
   app=Path(td)/'app'
   shutil.copytree(src,app)
   new=root/'blobs'/('post'+i+'more.py')
   if not new.exists():
    subprocess.run(['curl','-fsSL',f"https://raw.githubusercontent.com/more-itertools/more-itertools/{t['post']}/more_itertools/more.py",'-o',new],check=True)
   shutil.copyfile(new,app/'more_itertools/more.py')
   results.append(dict(id=t['id'],before=score(n,src),after=score(n,app)))
 print(json.dumps(results,indent=2))
 assert all(not all(r['before'].values()) and all(r['after'].values()) for r in results)
