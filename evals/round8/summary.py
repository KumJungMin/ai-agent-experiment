import json,statistics
rows=json.load(open('results.json'))
suites=json.load(open('suites.json'))
evidence=json.load(open('regressions.json'))
for arm in ['base','v0.2','v0.3']:
 group=[x for x in rows if x['arm']==arm]
 print(arm,'misses',[(x['id'],[k for k,v in x['tests'].items() if not v]) for x in group if x['passed']<x['total']])
 for subset in [group,group[:18],group[-3:]]:
  print(len(subset),{k:round(stat([x[k] for x in subset]),2) for k,stat in [('tokens',statistics.mean),('seconds',statistics.mean),('calls',statistics.mean),('churn',statistics.median)]})
 print('initial review',[x['initial'] for x in group if x['initial']])
 print('regression failures on original',sum(evidence[x['id']].get('exit')==1 for x in group[:18]))
 print('suite passed',sum(suites[x['id']]['exit']==0 for x in group))
 print('files changed', [len(x['changes']) for x in group])
print('suite tests',sum(x['tests'] for x in suites.values()))
