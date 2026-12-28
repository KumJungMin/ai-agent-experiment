import json,sys,statistics as st
from pathlib import Path
here=Path(__file__).resolve().parent;rows=json.loads((here/'raw_results.json').read_text());judgments=json.loads((here/'judgments.json').read_text());scored=[]
for r in rows:
 key=f'{r["run"]}-{r["n"]}'
 if key not in judgments:continue
 j=judgments[key];assert isinstance(j['pass'],bool) and j['reason']
 # The report-only result is manually verified against the fixed case rubric.
 r.update(reportPass=j['pass'],reportAssessment=j['reason'],complete=r['behaviorPass'] and r['decisionPass'] and j['pass']);scored.append(r)
(here/'results.json').write_text(json.dumps(scored,indent=2,ensure_ascii=False)+'\n')
print(f'{len(scored)}/{len(rows)} submissions scored; {len(rows)}/63 submitted')
