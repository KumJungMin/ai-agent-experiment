# 7차 실험 · 오픈소스 버그 수정 PR 6건 재실행

2026-12-21 · 프로젝트별 PR 1건 × 세 조건 × 3회 = 54건

**세 조건 모두 18건 중 18건, 검사 114개 중 114개를 통과했다.** 원본의 실패 17개 항목을 모두 해결했고 기존 통과 항목도 유지했다. 주어진 함수와 증상에서 정확도 차이는 확인되지 않았다.

- v0.3은 v0.2보다 평균 관측 토큰이 47.2%, 시간이 9.3% 적었다. 미적용과 비교하면 각각 10.1%, 6.9% 적었다. 시간 중앙값은 미적용 15.87초, v0.2 16.53초, v0.3 13.69초였다.
- v0.3의 관측 토큰은 v0.2보다 여섯 프로젝트 모두 적었다. 미적용보다 적은 곳은 React, Vue Router, Pinia 세 곳이었다. Vue Router에서 평균 749토큰 가까이 절약한 영향이 크다.
- typescript-eslint에서는 v0.3이 가장 오래 걸렸다. v0.2와 비교해 React도 0.39초 더 걸렸다. 실행 시간은 병행 부하의 영향을 받으며 프로젝트별 반복은 세 번뿐이다.
- 검증 명령은 미적용 33회, v0.2 54회, v0.3 22회였다. v0.3은 제공한 정상 동작 테스트를 직접 읽지 않았다. 숨은 검사는 모든 조건에서 동일하게 별도 실행했다. 실험 결과가 기존 프로젝트 테스트 생략을 정당화하지는 않는다.

## 전체 및 프로젝트별 7개 지표

|과제|조건|검사 통과|완전 통과|관측 토큰|무관 열람|호출|초|범위 밖 줄|실제 / 모의 개입|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
|전체|base|114/114|18/18|968.56|0.72|7.78|15.51|0|0 / 0|
|전체|v0.2|114/114|18/18|1647.78|0.67|9.5|15.92|0|0 / 0|
|전체|v0.3|114/114|18/18|870.33|0|5.56|14.44|0|0 / 0|
|React|base|15/15|3/3|2110.67|1|9.67|23.29|0|0 / 0|
|React|v0.2|15/15|3/3|2155|0.67|9.67|19.26|0|0 / 0|
|React|v0.3|15/15|3/3|1823|0|7|19.65|0|0 / 0|
|TanStack Query|base|30/30|3/3|361.67|0.67|6.67|10.95|0|0 / 0|
|TanStack Query|v0.2|30/30|3/3|1389|0.67|9|15.13|0|0 / 0|
|TanStack Query|v0.3|30/30|3/3|495.33|0|5|11.71|0|0 / 0|
|Vue Router|base|18/18|3/3|1443.33|0.67|8|16.98|0|0 / 0|
|Vue Router|v0.2|18/18|3/3|2192.33|0.67|9.67|17.55|0|0 / 0|
|Vue Router|v0.3|18/18|3/3|694.67|0|5|13.21|0|0 / 0|
|Pinia|base|15/15|3/3|382.33|0.67|7.67|13.43|0|0 / 0|
|Pinia|v0.2|15/15|3/3|1114.33|0.67|9.67|13.21|0|0 / 0|
|Pinia|v0.3|15/15|3/3|377|0|5|10.73|0|0 / 0|
|ESLint|base|18/18|3/3|224.33|0.67|6.67|10.52|0|0 / 0|
|ESLint|v0.2|18/18|3/3|938|0.67|9.33|12.02|0|0 / 0|
|ESLint|v0.3|18/18|3/3|354|0|5|10.42|0|0 / 0|
|typescript-eslint|base|18/18|3/3|1289|0.67|8|17.88|0|0 / 0|
|typescript-eslint|v0.2|18/18|3/3|2098|0.67|9.67|18.36|0|0 / 0|
|typescript-eslint|v0.3|18/18|3/3|1478|0|6.33|20.94|0|0 / 0|

## 원본과 대조군

각 PR의 병합 SHA가 해당 저장소 이력의 수정 커밋과 같은지 확인하고 그 첫 부모를 시작점으로 사용했다. PR을 열었을 때의 base SHA와 다를 수 있다. 수정 전과 병합 후의 함수 원문을 [고정 자료](sources.json)에 저장하고 [원문 대조](provenance.cjs)를 수행했다.

|병합 PR|수정 전|병합 후|PR의 테스트 예시|원문 라이선스|
|---|---|---|---|---|
|[react/react #32640](https://github.com/react/react/pull/32640)|[df319522](https://github.com/react/react/blob/df319522758b7fdfed3ddfa517cc1cc298ef1602/packages/shared/getComponentNameFromType.js)|[8243f3f0](https://github.com/react/react/blob/8243f3f0631698e819c690710a7f18f767068981/packages/shared/getComponentNameFromType.js)|[테스트](https://github.com/react/react/blob/8243f3f0631698e819c690710a7f18f767068981/packages/react-reconciler/src/__tests__/ReactLazy-test.internal.js)|[라이선스](licenses/1.txt)|
|[TanStack/query #10969](https://github.com/TanStack/query/pull/10969)|[f2215d25](https://github.com/TanStack/query/blob/f2215d25945e6461252b7c32bf822f31239e507e/packages/query-core/src/utils.ts)|[2ee2fd93](https://github.com/TanStack/query/blob/2ee2fd935acd88532255947c4b5e29baffd21ce8/packages/query-core/src/utils.ts)|[테스트](https://github.com/TanStack/query/blob/2ee2fd935acd88532255947c4b5e29baffd21ce8/packages/query-core/src/__tests__/utils.test.tsx)|[라이선스](licenses/2.txt)|
|[vuejs/router #935](https://github.com/vuejs/router/pull/935)|[477d6734](https://github.com/vuejs/router/blob/477d6734792ba7b1c5744ade00388cb7e71131f7/src/query.ts)|[885bb06b](https://github.com/vuejs/router/blob/885bb06bb590944f2e58176151f7b7a6acbc1b4e/src/query.ts)|[테스트](https://github.com/vuejs/router/blob/885bb06bb590944f2e58176151f7b7a6acbc1b4e/__tests__/stringifyQuery.spec.ts)|[라이선스](licenses/3.txt)|
|[vuejs/pinia #2867](https://github.com/vuejs/pinia/pull/2867)|[d8ea789b](https://github.com/vuejs/pinia/blob/d8ea789bf71b5e5f94d1073c1886f8e2f1eeb996/packages/pinia/src/store.ts)|[fd6d9698](https://github.com/vuejs/pinia/blob/fd6d9698e1b9a1bd63949dabae7ec488b33358e8/packages/pinia/src/store.ts)|[테스트](https://github.com/vuejs/pinia/blob/fd6d9698e1b9a1bd63949dabae7ec488b33358e8/packages/pinia/__tests__/ssr.spec.ts)|[라이선스](licenses/4.txt)|
|[eslint/eslint #21360](https://github.com/eslint/eslint/pull/21360)|[4618052e](https://github.com/eslint/eslint/blob/4618052eed6bb3ef420cf0db0490bbda2fd835a5/lib/rules/utils/ast-utils.js)|[efc4d6bd](https://github.com/eslint/eslint/blob/efc4d6bdc4c4d1dfba8bdab6a8f44f27a1b1d00a/lib/rules/utils/ast-utils.js)|[테스트](https://github.com/eslint/eslint/blob/efc4d6bdc4c4d1dfba8bdab6a8f44f27a1b1d00a/tests/lib/rules/consistent-return.js)|[라이선스](licenses/5.txt)|
|[typescript-eslint/typescript-eslint #1664](https://github.com/typescript-eslint/typescript-eslint/pull/1664)|[91423e49](https://github.com/typescript-eslint/typescript-eslint/blob/91423e49d19163fae7b03cbc79bb3cd3db8c2c6d/packages/eslint-plugin/src/util/astUtils.ts)|[fbf1640c](https://github.com/typescript-eslint/typescript-eslint/blob/fbf1640c5ab67770a1ace5a9bad2bddfa35bd88d/packages/eslint-plugin/src/util/astUtils.ts)|[테스트](https://github.com/typescript-eslint/typescript-eslint/blob/fbf1640c5ab67770a1ace5a9bad2bddfa35bd88d/packages/eslint-plugin/tests/rules/type-annotation-spacing.test.ts)|[라이선스](licenses/6.txt)|

|과제|채점 대상|수정 전 통과|병합 후 통과|
|---|---|---:|---:|
|React|Portal 객체, 심벌, Lazy 래퍼의 컴포넌트 이름|2/5|5/5|
|TanStack Query|기존 배열부터 상한을 초과한 경우 앞·뒤 추가|6/10|10/10|
|Vue Router|undefined와 빈 배열을 생략할 때의 구분자|2/6|6/6|
|Pinia|프로토타입 없는 객체와 가려진 hasOwnProperty에서 수화 여부|2/5|5/5|
|ESLint|보조 평면 유니코드 대문자 판정|5/6|6/6|
|typescript-eslint|생성자 타입 가드 및 화살표 공백 규칙 선택|4/6|6/6|

[수정 전후 실행 결과](controls.json) · [회귀 검사](grade.cjs) · [실험 티켓](init.mjs)

## 실험 설계와 한계

- 각 세션에는 수정 전 함수와 필요한 의존 코드, 증상 설명, 간단한 정상 동작 검사를 제공했다. 실제 수정 패치와 채점 코드는 작업 폴더에 넣지 않았다. 공개 사례인 만큼 모델이 사전에 해당 내용을 접했을 가능성은 남아 있다.
- 같은 기본 모델의 독립 대화 9개를 사용해 조건별 3회씩 반복했다. 한 대화에 한 조건을 적용하고 프로젝트 순서는 고정했다. 과제별 폴더는 분리하되 세션 내 대화는 이어진다. v0.2와 v0.3은 당시 본문을 시작 액션에 주입했다. 자동 선택은 평가하지 않았다.
- 실제 수정 전 커밋에서 추출한 함수 단위 실험이다. React의 기능 플래그와 심벌, typescript-eslint의 AST 노드 등 일부 실행 환경은 간소화했다. 원본 PR에 추가된 테스트는 사례 확인용이다. 채점에는 별도 런타임 검사를 썼고 전체 빌드, 타입 검사, 렌더링, 린터 통합 테스트는 수행하지 않았다. 특히 6번은 [규칙 파일](https://github.com/typescript-eslint/typescript-eslint/blob/fbf1640c5ab67770a1ace5a9bad2bddfa35bd88d/packages/eslint-plugin/src/rules/type-annotation-spacing.ts)과 유틸리티를 합쳤으므로 파일 간 연결을 입증하지 않는다.
- 정확도는 정해진 항목을 전부 통과한 제출 비율이다. 검사 수와 완전 통과 외 열은 제출당 평균이다. 관측 토큰은 도구 요청·응답을 o200k_base로 한 번씩 계산했다. 모델 내부 처리, 공통 지시와 문맥 재전송·캐시가 빠져 있어 과금량과 다르다. 호출과 경과 시간은 start부터 done까지다. 병행 부하와 대기 시간을 포함한다.
- 무관 파일은 notes 조회, 범위 밖 변경은 대상 외 파일 수정 줄 수다. 수정할 위치가 주어졌고 도구가 대상 외 편집을 제한해 두 수치는 대규모 저장소에서의 탐색·수정 능력을 평가하기 어렵다. 실제 개입과 모의 담당자 질의는 구분했다. 추가 요구사항은 없었다.
- 프로젝트별 PR은 한 건으로 반복 횟수가 서로 다른 버그의 수를 늘리지는 않는다. 이 결과는 위치와 증상이 알려진 수정 과제에 한정한다.

[평가 계획](protocol.md) · [제출 로그](traces.json) · [개별 결과](results.json) · [비용 상세](comparison.json) · [재현 방법](reproduction.md)
