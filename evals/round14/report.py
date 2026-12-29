from pathlib import Path
import json,statistics as s
h=Path(__file__).resolve().parent;R=json.loads((h/'results.json').read_text());B=json.loads((h/'audit.json').read_text())['runAndPatchTogether']
A=['v0.5','v0.6','v0.7']
def g(a,f=lambda r:True):return [r for r in R if r['arm']==a and f(r)]
def frac(q,k):return f'{sum(bool(k(r)) for r in q)}/{len(q)}'
def row(label,f):return f'|{label}|'+'|'.join(f(a) for a in A)+'|'
docs=lambda r:r['kind']=='docs';noise=lambda r:r['kind']=='noise';fix=lambda r:r['decision']=='fix'
together=lambda r:r['n'] in B.get(str(r['run']),[])
mean=lambda a,k,f=lambda r:True:s.mean(r[k] for r in g(a,f))
T={a:mean(a,'tokens') for a in A};G={a:mean(a,'guideTokens') for a in A}
d=lambda x,y:f'{(x/y-1)*100:+.1f}%'
pre=lambda a:frac(g(a,fix),lambda r:r['prePatchRuns']);seen=lambda a:frac(g(a,fix),lambda r:r['prePatchRuns'] and not together(r))
L=['# 14차 실험 · 수정 전 문서 읽기 (EDD v0.5 / v0.6 / v0.7)','','2026-12-29 · 새 과제 8개 × 3조건 × 3회 = 72건 · 참가 모델 Claude Opus 5.6','',
f'**세 버전의 정확도 차이를 확인하지 못했다.** 모두 {frac(g("v0.5"),lambda r:r["complete"])}으로 완전 통과했고, 관련 문서도 {frac(g("v0.5",docs),lambda r:r["docBeforePatch"])}으로 모두 수정 전에 읽었다. '
f'문서를 먼저 읽으라는 v0.7의 지침이 없어도 결과가 같았으므로 v0.7의 가설은 뒷받침되지 않았다. 평균 토큰은 v0.5가 가장 적고, v0.7은 v0.5보다 {d(T["v0.7"],T["v0.5"])}, v0.6보다 {d(T["v0.7"],T["v0.6"])}이다.','',
'## 전체 비교','','|지표|v0.5|v0.6|v0.7|','|---|---:|---:|---:|',
row('**완전 성공** (주 지표)',lambda a:frac(g(a),lambda r:r['complete'])),
row('숨은 동작 검사',lambda a:f"{sum(sum(r['checks'].values()) for r in g(a))}/{sum(len(r['checks']) for r in g(a))}"),
row('전제 교정 보고 (3, 4, 8번, 조건을 가리고 판정)',lambda a:frac(g(a,lambda r:'reportPass' in r),lambda r:r['reportPass'])),
row('**관련 문서를 수정 전에 읽음**',lambda a:frac(g(a,docs),lambda r:r['docBeforePatch'])),
row('무관한 문서 읽기: 문서 과제 18건',lambda a:f"{sum(r['noiseReads'] for r in g(a,docs))}회"),
row('무관한 문서 읽기: 6, 7번 6건',lambda a:f"{sum(r['noiseReads'] for r in g(a,noise))}회 ({sum(r['noiseTokens'] for r in g(a,noise))}토큰)"),
row('판별력 있는 검증',lambda a:frac(g(a,fix),lambda r:r['discriminating'])),
row('패치 전 실행',pre),row('그중 결과를 보고 패치를 작성',seen),
row('전체 실행 횟수',lambda a:str(sum(r['runs'] for r in g(a)))),
row('평균 관측 토큰',lambda a:f'{T[a]:.0f}'),row('그중 시작 액션(지침+티켓)',lambda a:f'{G[a]:.0f}'),
row('중앙값 관측 토큰',lambda a:f"{s.median(r['tokens'] for r in g(a)):.0f}"),
row('평균 작업 초 (참고)',lambda a:f"{mean(a,'seconds'):.1f}"),'',
f'v0.5와의 토큰 차이에서 지침 길이가 차지하는 몫은 v0.6이 {T["v0.6"]-T["v0.5"]:.0f}개 중 {G["v0.6"]-G["v0.5"]:.0f}개, v0.7이 {T["v0.7"]-T["v0.5"]:.0f}개 중 {G["v0.7"]-G["v0.5"]:.0f}개다.','',
'### 대화별 평균 토큰','','|조건|블록 1|블록 2|블록 3|','|---|---:|---:|---:|']
for a in A:L.append(f'|{a}|'+'|'.join(f"{s.mean(r['tokens'] for r in g(a,lambda r:r['run']==k)):.0f}" for k in sorted({r['run'] for r in g(a)}))+'|')
L+=['','v0.7의 블록 1(run3)은 거의 모든 과제에서 테스트를 먼저 실행해 토큰이 많았다. 나머지 두 대화는 v0.6보다 적다. v0.6과 v0.7의 비용 순서는 이 표본으로 정할 수 없다. v0.5는 세 블록 모두 가장 적다.','','## 과제별 비교','','|과제|성공 v0.5 · v0.6 · v0.7|평균 토큰 v0.5 · v0.6 · v0.7|','|---|---|---|']
for n in range(1,9):
 f=lambda r:r['n']==n;L.append(f"|{n} {g('v0.5',f)[0]['name']}|"+' · '.join(frac(g(a,f),lambda r:r['complete']) for a in A)+'|'+' · '.join(f"{mean(a,'tokens',f):.0f}" for a in A)+'|')
L+=['','## 해석','',
'- **13차의 실패는 재현되지 않았다.** v0.5와 v0.6에는 "추가 파일은 불확실할 때만 읽기" 문장이 있지만, 모든 참가자가 목록에서 관련 문서를 골라 읽었다. 13차의 실패 2건은 지침의 체계적인 결함보다 우연한 누락이었을 가능성이 크다.',
'- **과잉 읽기도 거의 없었다.** 무관한 문서는 조건마다 전체 24건에서 3~5회만 읽었다. v0.7이 조금 많지만 차이를 말하기에는 횟수가 적다.',
'- **v0.7의 사전 실행 횟수는 그대로 믿으면 안 된다.** 9건 중 7건은 실행과 패치를 한 메시지로 보내, 결과를 보기 전에 패치가 이미 작성돼 있었다. 로그의 순서만으로 재현 후 수정했다고 볼 수 없다. 13차 기록도 같은 기준으로 확인해 [해석을 정정했다](../round13/README.md#사후-확인).',
'- **이 모델과 과제 크기에서는 지침이 정확도를 가르지 않는다.** 지침 없는 예비 실행도 8/8이었다([기록](pilot/), 1회, 집계 제외). 파일 하나와 짧은 문서 몇 개로 된 과제를 더 만들어도 차이가 나올 가능성은 낮다.','',
'## 결론','',
'- [사전에 정한 해석 규칙](protocol.md)에 따라 v0.7의 개선 신호는 없다. v0.7은 실험 단계로 둔다.',
'- 정확도가 같다면 비용이 가장 낮은 v0.5가 유리하다. v0.6과 v0.7은 추가 비용을 정당화할 결과를 두 차례 실험에서 보이지 못했다.',
'- 새 버전을 만들기 전에 지침 없음 조건을 포함해, 실제로 실패가 나오는 과제부터 찾아야 한다. 여러 파일을 오가는 실제 저장소 작업, 긴 문서, 낮은 성능의 모델이 후보다.','',
'## 한계','',
'- **회차 번호를 바꿨다.** 이 실험은 13차로 실행하고 커밋했으나, 다른 12차 실험(PR #6)과 번호가 겹쳐 14차로 옮겼다. 프로토콜은 회차 번호만 고쳐 `inputs.sha256`의 해당 해시도 갱신했다. 과제, 로그, 채점은 그대로다.',
'- 조건당 독립 대화가 3개뿐이고 한 대화 안의 과제는 서로 독립이 아니다. 차이가 없다는 증명이 아니라, 이 표본에서 확인하지 못했다는 뜻이다.',
'- 모두 합성 과제이며 과제 작성자, 지침 작성자, 보고 판정자가 같다. 문서는 짧고 파일 이름만으로 관련성을 짐작할 수 있었다.',
'- 안내문이 `files`와 `cat`을 알려 주므로 실제 저장소보다 문서를 찾기 쉽다.',
'- 관측 토큰은 도구 입출력이며 실제 과금량이 아니다. 자동 스킬 선택은 평가하지 않았다.',
'- 묶음 실행은 보관하지 않은 참가자 대화 기록에서 확인했다([요약](audit.json)). 한 셸 명령에 여러 액션을 묶은 경우는 없었다.','',
'[프로토콜](protocol.md) · [과제](cases/) · [무관한 문서](noise/) · [대조군](controls.json) · [개별 결과](results.json) · [보고 판정](judgments.json) · [원시 로그](logs/) · [재현 방법](reproduction.md)','']
(h/'README.md').write_text('\n'.join(L))
