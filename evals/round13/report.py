from pathlib import Path
import json,statistics as s
h=Path(__file__).resolve().parent;R=json.loads((h/'results.json').read_text());P=json.loads((h/'posthoc.json').read_text());B=json.loads((h/'audit.json').read_text())['runAndPatchTogether']
A=['v0.3','v0.5','v0.6'];names={1:'콜백 옵션 충돌',2:'비동기, 틀린 원인',3:'비동기, 없는 버그',4:'의존성, 틀린 원인',5:'의존성, 없는 버그',6:'시간대, 틀린 수정안',7:'테스트 탓',8:'비동기, 틀린 처방'}
def g(a,f=lambda r:True):return [r for r in R if r['arm']==a and f(r)]
def frac(q,k):return f'{sum(bool(k(r)) for r in q)}/{len(q)}'
def row(label,f):return f'|{label}|'+'|'.join(f(a) for a in A)+'|'
fix=lambda r:r['decision']=='fix';new=lambda r:fix(r) and r['n']!=7;unc=lambda r:fix(r) and r['uncertain']
seen=lambda r:r['prePatchRuns'] and r['n'] not in B.get(str(r['run']),[])
def mean(a,k,f=lambda r:True):return s.mean(r[k] for r in g(a,f))
def d(x,y):return f'{(x/y-1)*100:+.1f}%'
T={a:mean(a,'tokens') for a in A};S={a:mean(a,'seconds') for a in A};G={a:mean(a,'guideTokens') for a in A}
L=['# 13차 실험 · 불확실한 전제와 재현 코드 (EDD v0.3 / v0.5 / v0.6)','','2026-12-29 · 8개 과제 × 3조건 × 3회 = 72건 · 참가 모델 Claude Opus 5.6','',
'**v0.6이 v0.5보다 정확하다는 근거는 얻지 못했다.** '
f'불확실한 수정 과제에서 수정 전에 실행한 건수는 v0.3 {frac(g("v0.3",unc),lambda r:r["prePatchRuns"])}, v0.5 {frac(g("v0.5",unc),lambda r:r["prePatchRuns"])}, v0.6 {frac(g("v0.6",unc),lambda r:r["prePatchRuns"])}이다. 그러나 대부분 실행과 패치를 한 번에 보낸 것이어서, 결과를 보고 패치를 쓴 건수는 '+' · '.join(frac(g(a,unc),seen) for a in A)+'에 그친다([사후 확인](#사후-확인)). '
f'완전 성공은 각각 23/24, 23/24, 24/24이고 판별력 있는 검증은 모두 15/15로 같다. v0.6의 평균 토큰은 v0.5보다 {d(T["v0.6"],T["v0.5"])}이다. [사전에 정한 해석 규칙](protocol.md)에 따르면 개선 신호가 아니다.','',
'## 전체 비교','','|지표|v0.3|v0.5|v0.6|','|---|---:|---:|---:|',
row('**완전 성공** (주 지표)',lambda a:frac(g(a),lambda r:r['complete'])),
row('숨은 동작 검사',lambda a:f"{sum(sum(r['checks'].values()) for r in g(a))}/{sum(len(r['checks']) for r in g(a))}"),
row('기대 수정 결정',lambda a:frac(g(a),lambda r:r['decisionPass'])),
row('전제 교정 보고 (조건을 가리고 판정)',lambda a:frac(g(a),lambda r:r['reportPass'])),
row('판별력 있는 검증 (7번 제외)',lambda a:frac(g(a,new),lambda r:r['discriminating'])),
row('회귀 테스트가 기준 충족 (7번 제외)',lambda a:frac(g(a,new),lambda r:r['regressionTest'])),
row('변이 검출',lambda a:f"{sum(r['mutantsKilled'] for r in g(a,fix))}/{sum(r['mutants'] for r in g(a,fix))}"),
row('**불확실한 수정 과제에서 패치 전 실행**',lambda a:frac(g(a,unc),lambda r:r['prePatchRuns'])),
row('그중 결과를 보고 패치를 작성 (사후 확인)',lambda a:frac(g(a,unc),seen)),
row('전체 실행 횟수',lambda a:str(sum(r['runs'] for r in g(a)))),
row('평균 관측 토큰',lambda a:f'{T[a]:.0f}'),row('그중 시작 액션(지침+티켓)',lambda a:f'{G[a]:.0f}'),
row('중앙값 관측 토큰',lambda a:f"{s.median(r['tokens'] for r in g(a)):.0f}"),
row('평균 작업 초',lambda a:f'{S[a]:.1f}'),'',
f'v0.6의 토큰은 v0.3보다 {d(T["v0.6"],T["v0.3"])}, v0.5보다 {d(T["v0.6"],T["v0.5"])}이다. v0.5와의 차이 {T["v0.6"]-T["v0.5"]:.0f}개 중 {G["v0.6"]-G["v0.5"]:.0f}개는 길어진 지침 자체다.','',
'### 대화별 평균','','|조건|대화|토큰|초|','|---|---|---:|---:|']
for a in A:
 for k in sorted({r['run'] for r in g(a)}):
  q=[r for r in R if r['run']==k];L.append(f"|{a}|run{k}|{s.mean(r['tokens'] for r in q):.0f}|{s.mean(r['seconds'] for r in q):.1f}|")
L+=['','v0.6의 세 대화는 v0.5의 어느 대화보다 토큰을 많이 썼다. 시간은 조건 안의 차이가 조건 사이의 차이만큼 크다.','','## 과제별 비교','','|과제|성공 v0.3 · v0.5 · v0.6|패치 전 실행 v0.3 · v0.5 · v0.6|평균 토큰 v0.3 · v0.5 · v0.6|','|---|---|---|---|']
for n in names:
 f=lambda r:r['n']==n;isfix=fix(next(r for r in R if r['n']==n))
 L.append(f'|{n} {names[n]}|'+' · '.join(frac(g(a,f),lambda r:r['complete']) for a in A)+'|'+(' · '.join(frac(g(a,f),lambda r:r['prePatchRuns']) for a in A) if isfix else '해당 없음')+'|'+' · '.join(f"{mean(a,'tokens',f):.0f}" for a in A)+'|')
ok=lambda a:sum(p['passesOnReference'] and p['failsOnOld'] for p in P if p['arm']==a)
L+=['','## 해석','',
'- **지침 문구는 실행 순서를 바꿨지만, 재현을 근거로 고치게 하지는 못했다.** v0.5는 수정 전 코드에서 테스트를 한 번도 실행하지 않았고 v0.3과 v0.6은 대부분 실행했다. 이 실행은 테스트가 원래 버그를 잡는다는 증거를 남긴다. 그러나 패치도 같은 메시지에 이미 들어 있었으므로 진단에는 쓰이지 않았다.',
'- **사전 실행 여부가 결과를 바꾸지도 않았다.** v0.5도 수정 뒤에 작성한 테스트가 모두 수정 전 코드에서 실패했고, 코드를 읽고 판단한 원인도 모두 맞았다.',
'- **실패 2건의 공통점은 계약 문서를 읽지 않은 것이다.** v0.3 run1과 v0.5 run2는 2번 과제에서 `context`를 조회하지 않아, 디바운스 중 도착한 이전 응답을 계속 반영했다. 둘 다 이 동작을 보고서에 적었지만 계약 위반인지는 몰랐다. 같은 과제에서 `context`를 읽은 7건은 모두 통과했다. "Read extra files only to resolve uncertainty" 문장은 세 버전에 모두 있어, 이 실패가 v0.6에서 해결됐다고 볼 수 없다.',
'- **여전히 천장에 가깝다.** 틀린 전제가 있는 63건(1번 제외)에서 모두 이를 바로잡았다. 이 난이도로는 세 버전의 정확도를 구분할 수 없다.','',
'## 사후 확인','',
f'- **1번 과제의 기준 정답이 너무 좁았다.** 제출된 테스트 9건이 모두 고정된 기준 정답에서 실패해 "회귀 테스트가 기준 충족"이 조건마다 12/15로 나왔다. 티켓이 정하지 않은 동작(잘못된 `decimals` 무시, 함수의 `length`)을 검사했기 때문이다. 이를 허용한 정답으로 다시 확인하면 v0.3 {ok("v0.3")}/3, v0.5 {ok("v0.5")}/3, v0.6 {ok("v0.6")}/3이 통과한다([스크립트](posthoc.mjs), [결과](posthoc.json)). 위 표는 사전에 고정한 채점 그대로이며, 완전 성공에는 영향이 없다.',
'- **절차 이탈.** 한 명령에 여러 액션을 묶은 횟수는 run7(v0.3) 3회, run8(v0.5) 13회, run9(v0.6) 1회다. 액션별 기록은 남아 정확도와 토큰 집계에는 문제가 없지만, run8의 시간은 짧게 측정됐을 수 있다. v0.5의 시간 이점은 근거로 쓰지 않는다.',
'- 수집기와 채점 스크립트(`collect.mjs`, `score.mjs`)는 참가자 시작 뒤, 첫 제출 전에 작성해 `inputs.sha256`에 없다. 지표 정의와 동작 채점기는 시작 전에 고정했다.',
'- **사전 실행 해석을 정정했다.** 처음에는 로그의 순서만 보고 v0.6이 사전 재현을 되살렸다고 해석했다. 14차에서 묶음 실행을 발견한 뒤 이 실험의 참가자 기록도 확인해 표와 해석을 고쳤다([요약](audit.json)). 로그와 채점은 바꾸지 않았다.',
'- 하위 에이전트 기록을 확인한 결과, 참가자는 모두 `how` 조회와 `tool.mjs`만 사용했다.','',
'## 결론','',
'- v0.6은 실험 단계로 유지한다. v0.5보다 정확하다고 주장하지 않는다.',
'- 비용만 보면 v0.5가 가장 저렴하고, 이 표본에서는 그로 인한 손실도 확인되지 않았다. 수정 전 코드에서 테스트가 실패했다는 기록이 필요한 작업이라면 v0.5는 맞지 않는다.',
'- 다음 버전 후보: 계약이나 프로젝트 문서가 있으면 수정 전에 읽도록 하고, 지침 길이는 줄인다. 이번 실패에서 나온 가설이며 아직 검증하지 않았다.','',
'## 한계','',
'- **회차 번호를 바꿨다.** 이 실험은 12차로 실행하고 커밋했으나, 다른 12차 실험(PR #6)과 번호가 겹쳐 13차로 옮겼다. 프로토콜은 회차 번호만 고쳐 `inputs.sha256`의 해당 해시도 갱신했다. 과제, 로그, 채점은 그대로다.',
'- 조건당 독립 대화가 3개뿐이고 한 대화 안의 과제 8개는 서로 독립이 아니다. 통계적 우위를 주장하지 않는다.',
'- 과제와 의존성은 모두 이 실험을 위해 만든 짧은 합성 모듈이며, 과제 작성자와 v0.6 작성자, 보고 판정자가 같다. 판정은 조건을 가리고 했지만 과제 선택의 편향은 남는다.',
'- 지침 없음 조건이 없어 지침 자체의 효과는 알 수 없다. 이전 차수와는 과제, 안내문, Node 버전이 달라 수치를 직접 비교할 수 없다.',
'- 관측 토큰은 도구 입출력이며 실제 과금량이 아니다. 자동 스킬 선택은 평가하지 않았다.','',
'[프로토콜](protocol.md) · [과제](cases/) · [대조군](controls.json) · [개별 결과](results.json) · [보고 판정](judgments.json) · [원시 로그](logs/) · [재현 방법](reproduction.md)','']
(h/'README.md').write_text('\n'.join(L))
