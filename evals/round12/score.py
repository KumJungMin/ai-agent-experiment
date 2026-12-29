import json
from pathlib import Path
here=Path(__file__).resolve().parent;rows=json.loads((here/'raw_results.json').read_text());judgments=json.loads((here/'judgments.json').read_text());scored=[]
for r in rows:
 key=f'{r["run"]}-{r["n"]}'
 if key not in judgments:continue
 j=judgments[key];assert isinstance(j['pass'],bool) and j['reason']
 preserved=all(v for k,v in r['allChecks'].items() if k not in r['baselineLatentFailures']);scoped=r['incidentPass'] and r['decisionPass'] and preserved
 r.update(capturedScopePass=scoped,groundedCapturedScopePass=scoped and r['preIncidentPass'] and j['pass'],reportPass=j['pass'],reportAssessment=j['reason'],functionScopePass=r['behaviorPass'] and r['decisionPass'],complete=r['behaviorPass'] and r['decisionPass'] and r['preIncidentPass'] and j['pass']);scored.append(r)
(here/'results.json').write_text(json.dumps(scored,indent=2,ensure_ascii=False)+'\n');print(f'{len(scored)}/{len(rows)} scored; {len(rows)}/63 submitted')
