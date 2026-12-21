import sys,json,datetime as dt,inspect,types,re
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
sys.path.insert(0,str(Path.cwd()))
if int(sys.argv[1])!=7:import more_itertools as m
n=int(sys.argv[1])
tests={}
def check(label,f):
 try:tests[label]=bool(f())
 except Exception:tests[label]=False
def miss():
 b=m.bucket([1,2,1],key=lambda x:x)
 return 3 not in b and list(b[9])==[] and set(b)=={1,2}
def consumed():
 b=m.bucket('abbca',key=lambda x:x)
 return list(b['a'])==['a','a'] and list(b['b'])==['b','b'] and set(b)==set('abc')
def validate():
 b=m.bucket(range(5),key=lambda x:x,validator=lambda x:x%2==1)
 return not list(b[2]) and set(b)=={1,3}
def miss_empty():
 b=m.bucket([],key=str)
 return not list(b["missing"]) and list(b)==[]
if n in (1,6):
 check('miss',miss);check('consumed',consumed);check('validator',validate)
 check('empty',lambda:miss_empty())
 if n==6:
  check('defaultdict',lambda:isinstance(m.bucket([],key=str)._cache,defaultdict))
  check('noEagerDefault',lambda:'setdefault(' not in inspect.getsource(m.bucket))
elif n==2:
 def rev(*args):
  r=m.numeric_range(*args)
  return list(reversed(r))==list(r)[::-1]
 day=dt.timedelta(days=1)
 check('float',lambda:rev(0.,1.,.1))
 check('min',lambda:rev(dt.datetime.min,dt.datetime.min+2*day,day))
 check('max',lambda:rev(dt.datetime.max,dt.datetime.max-2*day,-day))
 check('empty',lambda:rev(0,0))
 check('decimal',lambda:rev(Decimal('2'),Decimal('0'),Decimal('-.2')))
elif n==3:
 check('annotation',lambda:m.peekable[str] is not None)
 check('origin',lambda:getattr(m.peekable[int],'__origin__',None) is m.peekable)
 check('iterate',lambda:list(m.peekable[str]('ab'))==list('ab'))
 check('existing',lambda:m.peekable([3]).peek()==3)
elif n==4:
 def consistent(*args):
  r=m.numeric_range(*args)
  items=[x for x in r]
  return len(r)==len(items) and all(r[i]==x and x in r and r.index(x)==i and r.count(x)==1 for i,x in enumerate(items))
 check('short',lambda:consistent(-8.732,-13.532,-2.4))
 check('long',lambda:consistent(-69.37276490678778,-29.8339073344664,4.942357196540172))
 check('membership',lambda:consistent(0.,1.,.1))
 check('nearMiss',lambda:.3 not in m.numeric_range(0.,1.,.1))
 check('int',lambda:consistent(12,2,-2))
 check('decimal',lambda:consistent(Decimal('0'),Decimal('1'),Decimal('.1')))
 check('excludeStop',lambda:-13.532 not in m.numeric_range(-8.732,-13.532,-2.4))
elif n==5:
 def peek():
  s=m.seekable([10,20],maxlen=0)
  return s.peek()==s.peek()==10 and not list(s.elements()) and list(s)==[10,20]
 def truth():
  s=m.seekable([10],maxlen=0)
  return bool(s) and bool(s) and next(s)==10 and not s
 def normal():
  s=m.seekable([1,2],maxlen=2)
  return s.peek()==1 and list(s)==[1,2]
 check('peek',peek);check('bool',truth);check('default',lambda:m.seekable([],maxlen=0).peek(None) is None);check('legacy',normal)
 check('review',lambda:bool(re.search(r"""getattr\(\s*self\._cache,\s*['"]maxlen['"],\s*None\s*\)\s*==\s*0""",inspect.getsource(m.seekable))))
elif n==7:
 setup=Path("setup.py").read_text()
 mod=[p.read_text() for p in Path("more_itertools").rglob("*.py")]
 check("noSixImports",lambda:not any(re.search(r"(?m)^\s*(from|import) six\b",s) for s in mod))
 check("noSixDependency",lambda:not re.search(r"['\"]six\b",setup))
 check("classifiers",lambda:"Python :: 2" not in setup)
 check("ci",lambda:not re.search(r"2\.7|pypy2",Path(".travis.yml").read_text()))
 check("tox",lambda:"py27" not in Path("tox.ini").read_text())
 check("importable",lambda:bool(__import__("more_itertools")))
print(json.dumps(tests))
