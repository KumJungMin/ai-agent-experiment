import json,sys
from pathlib import Path
root=Path(sys.argv[1])
data={k+str(n):json.loads((root/'suite'/(k+str(n))).read_text()) for n in range(1,8) for k in 'abcdefghi'}
print(json.dumps(data,indent=2))
