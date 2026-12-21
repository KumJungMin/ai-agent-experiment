import hashlib,json,subprocess,sys
from pathlib import Path
root=Path(sys.argv[1]).resolve()
repo='more-itertools/more-itertools'
for t in json.load(open('issues.json')):
 d=root/'base'/str(t['id'])
 for p,h in t['files'].items():
  blob=root/'blobs'/h
  if not blob.exists():
   blob.parent.mkdir(parents=True,exist_ok=True)
   subprocess.run(['curl','-fsSL',f"https://raw.githubusercontent.com/{repo}/{t['pre']}/{p}",'-o',blob],check=True)
  data=blob.read_bytes()
  assert hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()==h,p
  (d/p).parent.mkdir(parents=True,exist_ok=True)
  (d/p).write_bytes(data)
