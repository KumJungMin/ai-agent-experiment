# 재현 방법

Node.js 24.24.0과 Git을 사용했다. 제출 코드를 실행하므로 검토 후 별도 격리 환경에서 실행한다.

```sh
cd evals/round6
node score.mjs > /tmp/vue-score.json
cmp results.json /tmp/vue-score.json
node audit.mjs
node report.mjs
node upstream.cjs
```

[실행 기록](traces.json)의 각 키는 세션 문자와 과제 번호다. out은 outputs의 인덱스다. score.mjs는 성공한 patch와 write를 복원하고 grade.cjs 또는 mutants.json으로 채점한다. 전체 기록의 token 수까지 확인하려면 [o200k_base](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken)를 내려받아 node score.mjs의 첫 인자로 파일 경로를 넣는다. 시간은 저장된 시작·종료 시각으로 계산한다.

[Vue 3.5.13 고정 커밋](https://github.com/vuejs/core/tree/6eb29d345aa73746207f80c89ee8b37ff7b949c9/packages/shared)의 src와 __tests__ 중 사용 파일을 [vue](vue/)에 보관했다. [라이선스](vue/LICENSE)가 원본과 로그 발췌에 적용된다. Node에서 실행할 때만 상대 경로에 .ts를 붙이고 __DEV__는 false로 치환했다. upstream.cjs는 해당 테스트 파일의 네 가지 matcher를 Node assert로 구현했다. 원본과 제출 모듈별 22개 테스트를 실행한다. Vitest 전체 실행, TypeScript 정적 타입 검사 및 Vue 앱 렌더링은 범위에 포함하지 않았다.

## 새 답안 생성

원본 기록을 보존하려면 복사본에서 실행한다. node init.mjs /tmp/new6으로 폴더를 준비하고 a~i별 새 대화에서 해당 폴더의 how 지침을 실행한다. 각 대화의 과제 순서는 1~6이고 파일은 매번 초기화된다. 실제 사용자가 개입하면 score.mjs의 human 필드를 실측값으로 바꾼다.

```sh
node collect.mjs /tmp/new6 /tmp/o200k_base.tiktoken > traces.json
node score.mjs /tmp/o200k_base.tiktoken > results.json
node audit.mjs /tmp/new6
node report.mjs
node upstream.cjs
```
