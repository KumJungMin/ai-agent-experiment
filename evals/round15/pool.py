"""python3 pool.py N CMD... : runs CMD once per stdin line ({} is replaced), N at a time."""
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
n=int(sys.argv[1]);cmd=sys.argv[2:]
def one(l): 
    r=subprocess.run([a.replace('{}',l) for a in cmd],capture_output=True,text=True);print((r.stdout.strip() or l)+('' if r.returncode==0 else f' | exit {r.returncode} '+r.stderr[-600:]),flush=True);return r.returncode
with ThreadPoolExecutor(n) as ex: sys.exit(any(list(ex.map(one,[l.strip() for l in sys.stdin if l.strip()]))))
