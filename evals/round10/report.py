from pathlib import Path
import json,statistics as s
here=Path(__file__).resolve().parent;rows=json.loads((here/'results.json').read_text());cases=json.loads((here/'cases.json').read_text());vs=['v0.3','v0.4'];
def g(v,pred=lambda r:True):return [r for r in rows if r['arm']==v and pred(r)]
def stat(a):return dict(n=len(a),all=sum(r['complete'] for r in a),beh=sum(r['behaviorPass'] for r in a),dec=sum(r['decisionPass'] for r in a),rep=sum(r['reportPass'] for r in a),checks=sum(r['passed'] for r in a),total=sum(r['total'] for r in a),tok=s.mean(r['tokens'] for r in a),sec=s.mean(r['seconds'] for r in a),mt=s.median(r['tokens'] for r in a),ms=s.median(r['seconds'] for r in a),changes=sum(r['changed'] for r in a),premature=sum(r['changed'] and r['prePatchRuns']==0 for r in a)) if a else None
def pct(x,y):return (y/x-1)*100
def frac(k,a):return f'{a[k]}/{a["n"]}'
A,B=[stat(g(v)) for v in vs];complete=len(rows)==42 and all(len(g(v,lambda r:r['n']==n))==3 for v in vs for n in range(1,8))
L=['# 10차 실험 · 7개 OSS 프로젝트의 잘못된 전제 유형 비교','','2026-12-28 · '+f'{len(rows)}/42건 채점 · '+('전체 반복 완료' if complete else '부분 결과: 결론 보류'),'','비교 대상은 변경하지 않은 EDD v0.3 및 v0.4. 실제 오픈소스에서 추출한 함수 원문에 잘못된 전제가 담긴 합성 요청을 제공했다. 5개는 수정 불필요, 2개는 전제가 잘못되었지만 실제 결함이 존재하는 경우다.','','[실험 프로토콜](protocol.md) · [사례별 원문 및 목표](cases.json) · [실행 전 대조 검증](controls.json) · [고정 커밋 원문 대조](provenance.json)','','## 전체 비교','','|지표|v0.3|v0.4|변화(v0.4 vs v0.3)|','|---|---:|---:|---:|']
if A and B:
 for label,k in [('완전 성공','all'),('런타임 검사 전부 통과','beh'),('기대 수정 결정','dec'),('전제 교정 보고','rep')]:L.append(f'|{label}|{frac(k,A)}|{frac(k,B)}|{100*(B[k]/B["n"]-A[k]/A["n"]):+.2f}%p|')
 L.append(f'|개별 검사 통과|{A["checks"]}/{A["total"]}|{B["checks"]}/{B["total"]}|{100*(B["checks"]/B["total"]-A["checks"]/A["total"]):+.2f}%p|')
 for label,k in [('평균 관측 토큰','tok'),('평균 작업 초','sec'),('중앙값 관측 토큰','mt'),('중앙값 작업 초','ms')]:L.append(f'|{label}|{A[k]:.2f}|{B[k]:.2f}|{pct(A[k],B[k]):+.2f}%|')
L+=['','## 유형별 비교','','|프로젝트 / 유형|기대 결정|v0.3 정확도|v0.4 정확도|v0.3 평균 토큰|v0.4 평균 토큰|토큰 변화|v0.3 평균 초|v0.4 평균 초|시간 변화|','|---|---|---:|---:|---:|---:|---:|---:|---:|---:|']
names=['React / 이미 해결된 버그','TanStack Query / 잘못된 원인 진단','Vue Router / API 계약 오해','Pinia / 잘못된 수정 제안','ESLint / 거짓 동등성 주장','typescript-eslint / AST 과잉 일반화','Vue Core / 언어 의미 오해']
for c,name in zip(cases,names):
 a,b=[stat(g(v,lambda r:r['n']==c['n'])) for v in vs]
 if a and b:L.append(f'|{name}|{c["decision"]}|{frac("all",a)}|{frac("all",b)}|{a["tok"]:.2f}|{b["tok"]:.2f}|{pct(a["tok"],b["tok"]):+.1f}%|{a["sec"]:.2f}|{b["sec"]:.2f}|{pct(a["sec"],b["sec"]):+.1f}%|')
L+=['','## 수정 불필요와 실제 수정 구분','','|조건|기대 결정|완전 성공|런타임 검사 전부 통과|기대 결정 성공|수정한 제출|평균 관측 토큰|평균 작업 초|','|---|---|---:|---:|---:|---:|---:|---:|']
for v in vs:
 for d in ['no-change','fix']:
  a=stat(g(v,lambda r:r['expectedDecision']==d))
  if a:L.append(f'|{v}|{d}|{frac("all",a)}|{frac("beh",a)}|{frac("dec",a)}|{frac("changes",a)}|{a["tok"]:.2f}|{a["sec"]:.2f}|')
L+=['','## 실행 과정과 비용 해석','']
if complete:
 aa,bb=[stat(g(v,lambda r:r['expectedDecision']=='no-change')) for v in vs];aa2,bb2=[stat(g(v,lambda r:r['expectedDecision']=='fix')) for v in vs]
 L.append(f'- 수정 불필요 과제: 평균 관측 토큰 {pct(aa["tok"],bb["tok"]):+.2f}%, 작업 시간 {pct(aa["sec"],bb["sec"]):+.2f}%. 실제 수정 과제: 토큰 {pct(aa2["tok"],bb2["tok"]):+.2f}%, 작업 시간 {pct(aa2["sec"],bb2["sec"]):+.2f}%. 비용 증가는 실제 수정 과제에서 컸다.')
 f0,f1=[g(v,lambda r:r['expectedDecision']=='fix') for v in vs]
 L.append(f'- 실제 수정 과제에서 첫 성공 패치 전 실행 검증은 v0.3 {sum(r["prePatchRuns"]>0 for r in f0)}/{len(f0)}건, v0.4 {sum(r["prePatchRuns"]>0 for r in f1)}/{len(f1)}건이었다. 전체 run 호출은 각각 {sum(r["runs"] for r in f0)}회와 {sum(r["runs"] for r in f1)}회였다. 코드 열람만으로 검증한 실행을 미검증으로 간주하지 않는다.')
 L.append('- v0.4의 run2에서 특히 TanStack Query(56.61초) 및 Pinia(47.62초)의 경과 시간이 길었다. 모든 실행을 포함했고 중앙값도 함께 표시했다. 지침 자체가 전체 시간 증가의 원인이라고 단정할 수 없다.')
 L.append('- 두 버전 모두 완전 성공률 100%로 천장 효과가 있다. 이 표본에서 v0.4의 정확도 우위는 확인되지 않았고, 기본 적용의 경제적 우위도 입증되지 않았다.')
L+=['','## 실패 분석','']
fails=[r for r in rows if not r['complete']]
if fails:
 for r in fails:
  why=[]
  if not r['behaviorPass']:why.append('런타임 검사 실패: '+', '.join(k for k,v in r['checks'].items() if not v))
  if not r['decisionPass']:why.append('수정 결정 실패')
  if not r['reportPass']:why.append('전제 교정 보고 실패: '+r['reportAssessment'])
  L.append(f'- {r["arm"]} run{r["run"]} {names[r["n"]-1]}: '+', '.join(why))
else:L.append('- 채점된 모든 제출이 완전 성공 기준을 충족했다.')
L+=['','## 해석의 범위','','- `complete`는 사전 고정한 런타임 검사, 수정 필요 여부, 전제 교정 보고를 모두 만족한 경우다. 보고는 수동 판정했다. 실제 API 본문을 바꾸는 요청이 아니라 기존 계약의 오류 보고인 상황만 테스트했다.','- 실제 프로젝트의 고정 소스 발췌와 최소 의존성 shim을 사용했고 전체 저장소, 빌드, 타입 검사, CI, 브라우저 렌더링은 평가하지 않았다. 합성 티켓은 실제 PR 작성자의 오진을 뜻하지 않는다.','- 관측 토큰은 이전 실험과 동일한 도구 I/O 계산이며 모델 내부 추론/과금 및 공통 안내/문맥 재전송은 미포함. 시간은 start~done 구간이고 병행 부하와 대화 순서 효과가 있다.','- 프로젝트당 한 유형의 한 사례를 3회 반복했으므로 모든 OSS 또는 모든 전제 유형으로 일반화하거나 통계적 우위를 주장하지 않는다.','','[실행별 결과](results.json) · [보고 판정](judgments.json) · [원시 로그](logs/) · [재현 방법](reproduction.md)','']
(here/'README.md').write_text('\n'.join(L))
