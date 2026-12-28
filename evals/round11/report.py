from pathlib import Path
import json,statistics as s
here=Path(__file__).resolve().parent;rows=json.loads((here/'results.json').read_text());cases=json.loads((here/'cases.json').read_text());vs=['v0.3','v0.4','v0.5']
def g(v,pred=lambda r:True):return [r for r in rows if r['arm']==v and pred(r)]
def stat(a):return dict(n=len(a),all=sum(r['complete'] for r in a),beh=sum(r['behaviorPass'] for r in a),dec=sum(r['decisionPass'] for r in a),rep=sum(r['reportPass'] for r in a),checks=sum(r['passed'] for r in a),total=sum(r['total'] for r in a),tok=s.mean(r['tokens'] for r in a),sec=s.mean(r['seconds'] for r in a),mt=s.median(r['tokens'] for r in a),ms=s.median(r['seconds'] for r in a),changes=sum(r['changed'] for r in a),runs=sum(r['runs'] for r in a),pre=sum(r['prePatchRuns']>0 for r in a)) if a else None
def pct(x,y):return (y/x-1)*100
A,B,C=[stat(g(v)) for v in vs];complete=len(rows)==63 and all(len(g(v,lambda r:r['n']==n))==3 for v in vs for n in range(1,8))
L=['# 11차 실험 · EDD v0.3 / v0.4 / v0.5 조건부 전제 검증','','2026-12-28 · '+f'{len(rows)}/63건 채점 · '+('전체 반복 완료' if complete else '부분 결과: 결론 보류'),'','10차와 동일한 7개 오픈소스 프로젝트, 고정 소스/티켓/실행 도구/채점기. 세 버전 모두 새로 3회 실행한다. 10차 결과는 현재 집계에 합치지 않았다.','','## v0.5 변경','','> Check the premise against code before editing. If code settles it, skip a separate pre-edit run; otherwise reproduce. If contradicted, report evidence and skip unsupported changes; fix confirmed defects.','','코드 증거가 결정적일 때는 별도 수정 전 실행 검증 생략, 그렇지 않으면 재현하며 확인된 실제 결함은 수정한다. 변경 후 검증은 유지한다. 지침 자체의 관측 토큰: v0.3 118, v0.4 147, v0.5 156.','','[프로토콜](protocol.md) · [사례](cases.json) · [대조군](controls.json) · [10차 원문 대조](../round10/provenance.json)','','## 전체 비교','','|지표|v0.3|v0.4|v0.5|v0.5 vs v0.3|v0.5 vs v0.4|','|---|---:|---:|---:|---:|---:|']
if A and B and C:
 for label,k in [('완전 성공','all'),('런타임 검사 전부 통과','beh'),('기대 수정 결정','dec'),('전제 교정 보고','rep')]:
  L.append(f'|{label}|{A[k]}/{A["n"]}|{B[k]}/{B["n"]}|{C[k]}/{C["n"]}|{100*(C[k]/C["n"]-A[k]/A["n"]):+.2f}%p|{100*(C[k]/C["n"]-B[k]/B["n"]):+.2f}%p|')
 L.append(f'|개별 검사 통과|{A["checks"]}/{A["total"]}|{B["checks"]}/{B["total"]}|{C["checks"]}/{C["total"]}|{100*(C["checks"]/C["total"]-A["checks"]/A["total"]):+.2f}%p|{100*(C["checks"]/C["total"]-B["checks"]/B["total"]):+.2f}%p|')
 for label,k in [('평균 관측 토큰','tok'),('평균 작업 초','sec'),('중앙값 관측 토큰','mt'),('중앙값 작업 초','ms')]:L.append(f'|{label}|{A[k]:.2f}|{B[k]:.2f}|{C[k]:.2f}|{pct(A[k],C[k]):+.2f}%|{pct(B[k],C[k]):+.2f}%|')
L+=['','## 프로젝트별 비교','','|프로젝트 / 유형|기대 결정|v0.3 성공|v0.4 성공|v0.5 성공|v0.3 평균 토큰|v0.4 평균 토큰|v0.5 평균 토큰|v0.3 평균 초|v0.4 평균 초|v0.5 평균 초|','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|']
names=['React / 이미 해결된 버그','TanStack Query / 잘못된 원인 진단','Vue Router / API 계약 오해','Pinia / 잘못된 수정 제안','ESLint / 거짓 동등성 주장','typescript-eslint / AST 과잉 일반화','Vue Core / 언어 의미 오해']
for c,name in zip(cases,names):
 a,b,d=[stat(g(v,lambda r:r['n']==c['n'])) for v in vs]
 if a and b and d:L.append(f'|{name}|{c["decision"]}|{a["all"]}/{a["n"]}|{b["all"]}/{b["n"]}|{d["all"]}/{d["n"]}|{a["tok"]:.2f}|{b["tok"]:.2f}|{d["tok"]:.2f}|{a["sec"]:.2f}|{b["sec"]:.2f}|{d["sec"]:.2f}|')
L+=['','## 수정 불필요 및 실제 수정 유형','','|기대 결정|조건|완전 성공|수정한 제출|평균 관측 토큰|평균 작업 초|run 호출|','|---|---|---:|---:|---:|---:|---:|']
for d in ['no-change','fix']:
 for v in vs:
  a=stat(g(v,lambda r:r['expectedDecision']==d))
  if a:L.append(f'|{d}|{v}|{a["all"]}/{a["n"]}|{a["changes"]}/{a["n"]}|{a["tok"]:.2f}|{a["sec"]:.2f}|{a["runs"]}|')
L+=['','## 실행 과정 및 비용 해석','']
if complete:
 for label,d in [('수정 불필요','no-change'),('실제 수정','fix')]:
  a,b,c=[stat(g(v,lambda r:r['expectedDecision']==d)) for v in vs]
  L.append(f'- {label}: v0.5 vs v0.4 평균 토큰 {pct(b["tok"],c["tok"]):+.2f}%, 평균 시간 {pct(b["sec"],c["sec"]):+.2f}%. v0.5 vs v0.3 토큰 {pct(a["tok"],c["tok"]):+.2f}%, 시간 {pct(a["sec"],c["sec"]):+.2f}%.')
 q=[stat(g(v,lambda r:r['expectedDecision']=='fix')) for v in vs]
 L.append('- 실제 수정 과제 첫 성공 패치 전 run 실행 건수: '+', '.join(f'{v} {x["pre"]}/{x["n"]}' for v,x in zip(vs,q))+'; 전체 run 호출: '+', '.join(f'{v} {x["runs"]}회' for v,x in zip(vs,q))+'. 코드 확인만으로 검증한 경우를 미검증으로 간주하지 않는다.')
 if all(x['all']==x['n'] for x in [A,B,C]):L.append('- 모든 버전에서 완전 성공률 100%: 천장 효과로 이 표본에서 정확도 차이를 입증하지 못했다.')
 L.append('- 수정 과제에서 패치 뒤 run 실행 증거가 있는 건수: '+', '.join(f'{v} {sum(r["runs"]>r["prePatchRuns"] for r in g(v,lambda x:x["expectedDecision"]=="fix"))}/{len(g(v,lambda x:x["expectedDecision"]=="fix"))}' for v in vs)+'. 수정 불필요 과제는 코드 증거만으로도 판정 가능하지만 실행 검증을 했는지 별도 집계한다: '+', '.join(f'{v} {sum(r["runs"]>0 for r in g(v,lambda x:x["expectedDecision"]=="no-change"))}/{len(g(v,lambda x:x["expectedDecision"]=="no-change"))}' for v in vs)+'.')
 L.append('- 작업 시간은 동일한 동시 실행 규칙에서 관측한 값이며 지침 변경의 인과적 효과로 단정하지 않는다. 전체 평균과 중앙값을 함께 표시한다.')
L+=['','## 실패 분석',''];fails=[r for r in rows if not r['complete']]
if fails:
 for r in fails:
  why=[]
  if not r['behaviorPass']:why.append('런타임 검사 실패: '+', '.join(k for k,v in r['checks'].items() if not v))
  if not r['decisionPass']:why.append('수정 판단 실패')
  if not r['reportPass']:why.append('전제 교정 보고 실패: '+r['reportAssessment'])
  L.append(f'- {r["arm"]} run{r["run"]} {names[r["n"]-1]}: '+', '.join(why))
else:L.append('- 완료된 모든 제출이 완전 성공 기준을 충족했다.')
L+=['','## 한계','','- 런타임 검사 + 기대 수정 여부 + 전제 교정 보고가 정확도다. 보고는 수동 판정했으며 코드 원문 또는 실행 근거를 평가한다.','- 10차와 동일하게 실제 OSS 소스 발췌/Node shim으로 실행했으며 전체 저장소 빌드, CI, 정적 타입 검사, 브라우저 통합은 평가하지 않았다. 합성 보고서이며 실제 작성자의 오진이 아니다.','- 관측 토큰은 도구 I/O이며 실제 모델 과금량이 아니다. 시간은 병행 부하와 과제 순서 등의 영향을 받는다. 프로젝트별 한 사례를 3회 반복했으므로 통계적 우위 또는 전체 프로젝트 일반화를 주장하지 않는다.','- 자동 스킬 선택은 평가하지 않았고, 스킬의 안정판 승격 여부는 별도 검토한다.','','[개별 결과](results.json) · [보고 판정](judgments.json) · [원시 로그](logs/) · [재현 방법](reproduction.md)','']
(here/'README.md').write_text('\n'.join(L))
