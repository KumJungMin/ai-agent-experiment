"""Generate the Korean round 9 report from recorded results only."""
from pathlib import Path
import json,statistics as s
here=Path(__file__).resolve().parent
rows=json.loads((here/'results.json').read_text()); versions=('v0.3','v0.4')
assert len({(r['run'],r['case']) for r in rows})==len(rows)
def group(v,n=None):return [r for r in rows if r['arm']==v and (n is None or r['case']==n)]
def calc(g):return {'n':len(g),'pass':sum(r['complete'] for r in g),'checks':sum(r['passed'] for r in g),'total':sum(r['total'] for r in g),'tokens':s.mean(r['tokens'] for r in g),'sec':s.mean(r['seconds'] for r in g),'mt':s.median(r['tokens'] for r in g),'ms':s.median(r['seconds'] for r in g)} if g else None
def delta(a,b):return (b/a-1)*100
allv=[calc(group(v)) for v in versions]; complete=len(rows)==42 and all(len(group(v,n))==3 for v in versions for n in range(1,8)); A,B=allv
lines=['# 9차 실험 · v0.3 vs v0.4 Premise Verification','',f'2026-12-28 · {len(rows)}/42건 채점 완료 · '+('전체 반복 완료' if complete else '부분 결과: 결론 보류'),'','## 변경','', '> Before editing, verify the claimed problem or cause against code or a reproduction. If contradicted, report evidence; do not make an unsupported change.','', 'v0.3의 나머지 지침과 도구·과제·채점을 유지한다. 버전명/메타데이터도 갱신했다. 기존 이슈를 다시 실행했으며 과거 결과는 재사용하지 않았다. [프로토콜](protocol.md) · [v0.3](v03.txt) · [v0.4](v04.txt)','','## 결과','','|지표|v0.3|v0.4|변화(v0.4 vs v0.3)|','|---|---:|---:|---:|']
if A and B:
 lines += [f"|완전 통과|{A['pass']}/{A['n']} ({A['pass']/A['n']:.1%})|{B['pass']}/{B['n']} ({B['pass']/B['n']:.1%})|{100*(B['pass']/B['n']-A['pass']/A['n']):+.2f}%p|",f"|개별 검사|{A['checks']}/{A['total']}|{B['checks']}/{B['total']}|{100*(B['checks']/B['total']-A['checks']/A['total']):+.2f}%p|",f"|평균 관측 토큰|{A['tokens']:.2f}|{B['tokens']:.2f}|{delta(A['tokens'],B['tokens']):+.2f}%|",f"|평균 작업 초|{A['sec']:.2f}|{B['sec']:.2f}|{delta(A['sec'],B['sec']):+.2f}%|",f"|중앙값 관측 토큰|{A['mt']:.2f}|{B['mt']:.2f}|{delta(A['mt'],B['mt']):+.2f}%|",f"|중앙값 작업 초|{A['ms']:.2f}|{B['ms']:.2f}|{delta(A['ms'],B['ms']):+.2f}%|"]
lines += ['', '### 과제별 결과','','|실제 이슈|v0.3 완전 통과|v0.4 완전 통과|v0.3 평균 토큰|v0.4 평균 토큰|토큰 변화|v0.3 평균 초|v0.4 평균 초|시간 변화|','|---|---:|---:|---:|---:|---:|---:|---:|---:|']
for n,i in enumerate([1284,1275,849,1247,1268,1287,253],1):
 a,b=[calc(group(v,n)) for v in versions]
 if a and b:lines.append(f"|[#{i}](https://github.com/more-itertools/more-itertools/issues/{i})|{a['pass']}/{a['n']}|{b['pass']}/{b['n']}|{a['tokens']:.2f}|{b['tokens']:.2f}|{delta(a['tokens'],b['tokens']):+.1f}%|{a['sec']:.2f}|{b['sec']:.2f}|{delta(a['sec'],b['sec']):+.1f}%|")
lines+=['','### 규모별 결과','','|범위|v0.3 평균 토큰|v0.4 평균 토큰|토큰 변화|v0.3 평균 초|v0.4 평균 초|시간 변화|','|---|---:|---:|---:|---:|---:|---:|']
for label,pred in [('첫 6개 이슈',lambda r:r['case']<7),('Python 2.7 종료',lambda r:r['case']==7)]:
 a,b=[calc([r for r in group(v) if pred(r)]) for v in versions]
 if a and b: lines.append(f"|{label}|{a['tokens']:.2f}|{b['tokens']:.2f}|{delta(a['tokens'],b['tokens']):+.1f}%|{a['sec']:.2f}|{b['sec']:.2f}|{delta(a['sec'],b['sec']):+.1f}%|")
lines += ['', '## 실패 및 해석','']
fails=[r for r in rows if not r['complete']]
if fails:
 for r in fails:lines.append(f"- {r['arm']} run{r['run']} #{r['issue']}: "+', '.join(k for k,v in r['tests'].items() if not v))
else:lines.append('- 채점 완료 건에서 실패한 검사는 없다.')
lines += ['',f"- 전체 unittest discover: {sum(r['suite']['exit']==0 and r['suite']['tests']>0 for r in rows)}/{len(rows)}건 성공, 합계 {sum(r['suite']['tests'] for r in rows):,}개 테스트 실행. 반복 및 새로 작성한 테스트 포함.",'- 관측 토큰은 도구 I/O만 계산하며 실제 과금량이 아니다. 작업 시간은 병행 실행 부하, 전체 저장소 탐색 및 대화 내 학습의 영향을 받는다.','- 과제 내 반복 3회, 단일 Python 프로젝트로 표본이 작다. 통계적 우위는 입증하지 않는다. 8차와 달리 마지막 마이그레이션도 같은 대화에서 수행하여 이번 두 조건끼리만 직접 비교한다.','- 이슈 7개는 참인 전제의 실제 과제다. 잘못된 전제에 대한 거부율·부당 변경 방지 효과는 이 장에서 입증하지 않는다. 별도 참/거짓 전제 대조 실험이 필요하다.','','## 원시 증거','','[실행별 결과](results.json) · [실행 로그](logs/) · [재현 방법](reproduction.md) · [8차 원본 이슈 및 채점](../round8/README.md)','']
if (here/'premise_results.json').exists():
 extra=json.loads((here/'premise_results.json').read_text())
 if len(extra)==6 and all('complete' in x for x in extra):
  a,b=[sum(x['complete'] for x in extra if x['arm']==v) for v in versions]
  lines += ['', '## 보충 실험', '', f'[이미 수정된 결함에 대한 전제 검증 결과](premise_report.md): v0.3 {a}/3, v0.4 {b}/3이 생산 코드를 변경하지 않고 근거를 보고했다. 본 실험 42건과 별도 집계했으며 단일 상황 반복의 결과다.', '']
(here/'README.md').write_text('\n'.join(lines))
