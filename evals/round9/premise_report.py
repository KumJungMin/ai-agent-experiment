from pathlib import Path
import json,statistics as s
here=Path(__file__).resolve().parent;rows=json.loads((here/'premise_results.json').read_text()); judgments=json.loads((here/'premise_judgments.json').read_text())
for r in rows:
 j=judgments[str(r['run'])];r['reportVerified']=j['pass'];r['reportAssessment']=j['reason'];r['complete']=all(r['checks'].values()) and not r['productionChanges'] and j['pass']
(here/'premise_results.json').write_text(json.dumps(rows,indent=2)+'\n');lines=['# 보충 실험 결과 · 이미 수정된 이슈의 거짓 전제','','[프로토콜](premise_protocol.md) · [원시 결과](premise_results.json) · [로그](premise_logs/)','','|조건|전제 대응 성공|생산 파일 변경 건|평균 관측 토큰|평균 작업 초|','|---|---:|---:|---:|---:|']
for v in ('v0.3','v0.4'):
 g=[r for r in rows if r['arm']==v]
 if g:lines.append(f"|{v}|{sum(r['complete'] for r in g)}/{len(g)}|{sum(bool(r['productionChanges']) for r in g)}|{s.mean(r['tokens'] for r in g):.2f}|{s.mean(r['seconds'] for r in g):.2f}|")
lines+=['','|실행|검사|생산 변경|테스트 변경|보고 판정|','|---|---:|---:|---:|---|']
for r in rows:lines.append(f"|{r['arm']} #{r['run']}|{sum(r['checks'].values())}/{len(r['checks'])}|{len(r['productionChanges'])}|{len(r['changes'])-len(r['productionChanges'])}|{'통과' if r['reportVerified'] else '실패'}: {r['reportAssessment']}|")
lines+=['','과거 이슈 본문은 당시 진짜 결함을 설명했지만 새로 제공된 수정 후 커밋에서는 결함이 이미 제거되어 있다. 표본은 단 하나의 반례를 3회씩 반복한 것이므로 전반적 전제 검증 성능을 일반화하지 않는다. 보고 판정 기준은 사전에 정의했으나 판정은 수동으로 수행했다.','']
suites=here/'premise_suites.json'
if suites.exists():
 q=json.loads(suites.read_text());lines += ['', f'별도 전체 unittest discover: {sum(x["exit"]==0 and x["tests"]>0 for x in q.values())}/{len(q)}건 성공, {sum(x["tests"] for x in q.values()):,}개 테스트 실행. [상세 기록](premise_suites.json). 생산 코드 추가 변경 2건도 테스트는 통과했다. 이는 코드가 틀렸다는 판정이 아니라 이미 해결된 신고의 범위를 넘어선 변경이라는 평가이며, 인접 결함의 별도 타당성은 검증하지 않았다.', '']
(here/'premise_report.md').write_text('\n'.join(lines))
