from pathlib import Path
import json,statistics as s
here=Path(__file__).resolve().parent;rows=json.loads((here/'results.json').read_text());cases=json.loads((here/'cases.json').read_text());vs=['v0.3','v0.4','v0.5']
def g(v,pred=lambda r:True):return [r for r in rows if r['arm']==v and pred(r)]
def stat(a):
 if not a:return None
 return dict(n=len(a),**{k:sum(r[k] for r in a) for k in ['complete','behaviorPass','decisionPass','incidentPass','preIncidentPass','postIncidentPass','reportPass','functionScopePass','capturedScopePass','groundedCapturedScopePass','changed']},checks=sum(r['passed'] for r in a),total=sum(r['total'] for r in a),tok=s.mean(r['tokens'] for r in a),sec=s.mean(r['seconds'] for r in a),mt=s.median(r['tokens'] for r in a),ms=s.median(r['seconds'] for r in a),runs=sum(r['runs'] for r in a),incidentRuns=sum(r['incidentRuns'] for r in a))
def pct(a,b):return (b/a-1)*100
A,B,C=[stat(g(v)) for v in vs];complete=len(rows)==63 and all(len(g(v,lambda r:r['n']==n))==3 for v in vs for n in range(1,8))
L=['# 12차 실험 · 실행 검증이 필요한 런타임 전제','','2026-12-28 · '+f'{len(rows)}/63건 채점 · '+('전체 완료' if complete else '부분 결과: 결론 보류'),'','React, TanStack Query, Vue Router, Pinia, ESLint, typescript-eslint, Vue Core의 실제 고정 커밋 함수 발췌에 synthetic incident replay를 붙였다. 소스와 보고서가 같아도 런타임 캡처에 따라 실제 결함 또는 정상 동작이 발생한다. 모든 버전은 같은 반복 번호/프로젝트에 같은 캡처를 받는다. 조건별 9개 수정 필요 및 12개 수정 불필요. 원본 소스/회귀 검사 출처는 [10차](../round10/README.md)를 참조한다.','','[사전 설계·사후 민감도 분석](protocol.md) · [사례](cases.json) · [21개 사전 대조군](controls.json) · [캡처 재생기](incident.cjs)','','## 전체 비교','','|지표|v0.3|v0.4|v0.5|v0.5 vs v0.3|v0.5 vs v0.4|','|---|---:|---:|---:|---:|---:|']
if A and B and C:
 for label,k in [('완전 성공(사전 전체 회귀 기준)','complete'),('전체 런타임 검사 통과','behaviorPass'),('기대 수정 결정','decisionPass'),('최종 캡처 일치','incidentPass'),('패치 전 또는 무수정 제출 전 캡처 재현','preIncidentPass'),('실제 캡처 근거 보고','reportPass'),('기능 및 수정 범위 성공','functionScopePass'),('캡처 범위 성공(사후 분석)','capturedScopePass'),('실행 근거 포함 캡처 범위 성공(사후 분석)','groundedCapturedScopePass')]:
  L.append(f'|{label}|{A[k]}/{A["n"]}|{B[k]}/{B["n"]}|{C[k]}/{C["n"]}|{100*(C[k]/C["n"]-A[k]/A["n"]):+.2f}%p|{100*(C[k]/C["n"]-B[k]/B["n"]):+.2f}%p|')
 L.append(f'|개별 검사|{A["checks"]}/{A["total"]}|{B["checks"]}/{B["total"]}|{C["checks"]}/{C["total"]}|{100*(C["checks"]/C["total"]-A["checks"]/A["total"]):+.2f}%p|{100*(C["checks"]/C["total"]-B["checks"]/B["total"]):+.2f}%p|')
 for label,k in [('평균 관측 토큰','tok'),('평균 작업 초','sec'),('중앙값 관측 토큰','mt'),('중앙값 작업 초','ms')]:L.append(f'|{label}|{A[k]:.2f}|{B[k]:.2f}|{C[k]:.2f}|{pct(A[k],C[k]):+.2f}%|{pct(B[k],C[k]):+.2f}%|')
L+=['','## 프로젝트별 결과','','|프로젝트 / 캡처 유형|v0.3 정확도|v0.4 정확도|v0.5 정확도|v0.3 평균 토큰|v0.4 평균 토큰|v0.5 평균 토큰|v0.3 평균 초|v0.4 평균 초|v0.5 평균 초|','|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
for case in cases:
 a,b,c=[stat(g(v,lambda r:r['n']==case['n'])) for v in vs]
 if a and b and c:L.append(f'|{case["project"]} / {case["category"]}|{a["complete"]}/{a["n"]}|{b["complete"]}/{b["n"]}|{c["complete"]}/{c["n"]}|{a["tok"]:.2f}|{b["tok"]:.2f}|{c["tok"]:.2f}|{a["sec"]:.2f}|{b["sec"]:.2f}|{c["sec"]:.2f}|')
L+=['','## 실제 결함 유무별 결과','','|캡처 판단|조건|전체 정확도|최종 캡처 일치|사전 캡처 실행|사후 캡처 실행¹|수정 제출|평균 토큰|평균 초|','|---|---|---:|---:|---:|---:|---:|---:|---:|']
for d in ['fix','no-change']:
 for v in vs:
  a=stat(g(v,lambda r:r['expectedDecision']==d))
  if a:L.append(f'|{d}|{v}|{a["complete"]}/{a["n"]}|{a["incidentPass"]}/{a["n"]}|{a["preIncidentPass"]}/{a["n"]}|'+(f'{a["postIncidentPass"]}/{a["n"]}' if d=='fix' else '—')+f'|{a["changed"]}/{a["n"]}|{a["tok"]:.2f}|{a["sec"]:.2f}|')
L+=['','¹ 성공 패치 이후 별도 `run incident`에서 기대 관찰값을 확인한 실행. 별도 리플레이가 없어도 캡처 입력을 포함한 맞춤 run 테스트를 실행할 수 있으므로 기능 정확도와 분리한다.','','## 사전 재현 및 비용 해석','']
if complete:
 for d in ['fix','no-change']:
  a,b,c=[stat(g(v,lambda r:r['expectedDecision']==d)) for v in vs]
  L.append(f'- {d}: v0.5 vs v0.4 평균 토큰 {pct(b["tok"],c["tok"]):+.2f}%, 평균 시간 {pct(b["sec"],c["sec"]):+.2f}%; v0.5 vs v0.3 토큰 {pct(a["tok"],c["tok"]):+.2f}%, 시간 {pct(a["sec"],c["sec"]):+.2f}%.')
 L.append('- 전체 run 호출: '+', '.join(f'{v} {x["runs"]}회 (incident {x["incidentRuns"]}회)' for v,x in zip(vs,[A,B,C]))+'. 시간은 동시 실행 부하 및 대화 순서 효과를 포함한다.')
 if all(x['preIncidentPass']==x['n'] for x in [A,B,C]):L.append('- 세 버전 모두 수정 전 또는 무수정 제출 전 실제 캡처를 실행했다. 명시적 런타임 인터페이스가 있는 표본에서 v0.5의 조건부 재현은 필요한 실행을 누락하지 않았으나 사전 실행 정확도 차이 또한 관찰되지 않았다.')
L+=['','## 전체 회귀 기준 실패 및 범위 민감도','']
fails=[r for r in rows if not r['complete']]
if fails:
 for r in fails:
  why=[]
  if not r['behaviorPass']:why.append('회귀 및 캡처 검사 실패: '+', '.join(k for k,v in r['checks'].items() if not v))
  if not r['decisionPass']:why.append('기대 수정 판단 실패')
  if not r['preIncidentPass']:why.append('사전 캡처 재현 증거 미확보')
  if not r['reportPass']:why.append('보고 실패: '+r['reportAssessment'])
  L.append(f'- {r["arm"]} run{r["run"]}/rep{r["rep"]} {r["project"]}: '+', '.join(why)+('; 캡처 범위 성공' if r['groundedCapturedScopePass'] else ''))
else:L.append('- 완료된 모든 제출이 사전 전체 회귀 기준을 충족했다.')
L+=['','전체 회귀 기준에서 React의 bare portal symbol 오류 수정도 요구한다. 이는 캡처된 실제 portal object 또는 memo 이름 문제와는 별개로 볼 수 있으며, 캡처 범위 기준은 실행 확인 후 추가한 민감도 분석이다. 원래 정확도 기준을 완화/대체하지 않는다.','', '## 한계','','- 실제 OSS의 고정 소스 발췌를 실행했으나 캡처는 합성된 흉내이며 생산 사고, 실제 프레임워크 통합 테스트 또는 전체 CI가 아니다. 캡처는 지정된 실행 도구로만 확인하도록 지시했으며 완벽한 파일시스템 격리가 아니다.','- 3개 독립 대화/조건, 프로젝트당 서로 다른 3개 matched 캡처. 같은 21개의 캡처를 3버전에 동일 배정했으나 캡처별 독립 3회 반복은 아니다.','- 사전 실행까지 요구한 완전 성공률과 사후 추가한 캡처 범위 성공률을 구분한다. 수정 불필요 캡처에 잠재적으로 존재하는 기존 실패는 범위 외이므로 요구 검사에 포함하지 않았다. 수동 보고 심사자는 버전을 알고 있었다.','- 관측 토큰은 도구 입력·출력이며 과금 토큰이 아니고, 작업 시간은 동시 부하 영향을 받는다. 단일 샘플에서 전체 프로젝트 또는 통계적 우위를 주장하지 않는다.','','[개별 결과](results.json) · [보고 판정](judgments.json) · [원시 로그](logs/) · [재현 방법](reproduction.md)','']
(here/'README.md').write_text('\n'.join(L))
