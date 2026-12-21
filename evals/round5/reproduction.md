# 실행과 재현

## 저장된 답안 재채점

Node.js 24와 Git을 사용한다. 제출 코드를 실행하므로 검토 후 격리 환경에서 실행한다.

```sh
cd evals/round5
node score.mjs > /tmp/round5.json
cmp results.json /tmp/round5.json
node report.mjs
```

[로그](traces.json)의 runs에는 세션 문자와 과제 번호가 있다. out은 outputs 배열의 인덱스다. score.mjs는 성공한 patch 및 write를 다시 적용하고 [동작 검사](grade.cjs)와 [변이 검사](mutants.json)를 별도 프로세스에서 실행한다. 변이는 last 본문의 해당 문자열을 모두 바꾸며 원본에서 통과한 제출물만 검출 점수를 받는다. 시간과 도구 호출은 로그 기록을 사용한다. 관측 토큰 재검증은 [o200k_base](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken) 파일로 실행한다.

```sh
node score.mjs /tmp/o200k_base.tiktoken > /tmp/counted5.json
cmp results.json /tmp/counted5.json
```

## 새 답안 생성

결과 보존을 위해 복사본에서만 실행한다. init.mjs는 당시 스킬 스냅샷과 과제별 원본을 배치한다. 문자 폴더마다 새 대화를 열고 해당 폴더에서 how를 읽고 수행하도록 지시한다. 과제별 코드는 분리되고 한 대화의 과제 순서는 1~6이다. 답안 재생성과 재채점은 서로 다르다. 새로 실행할 때 실제 사람이 개입했다면 score.mjs의 human 필드를 실측값으로 대체한다.

```sh
node init.mjs /tmp/new5
# a~i 폴더에서 독립 세션 9개 실행 후
node collect.mjs /tmp/new5 /tmp/o200k_base.tiktoken > traces.json
node score.mjs /tmp/o200k_base.tiktoken > results.json
node report.mjs
```

## 원본

[Underscore 1.13.6 고정 커밋](https://github.com/jashkenas/underscore/tree/bd2d35c87620a7da36250a006c97fdae89f4902d)의 underscore-umd.js, test/arrays.js, test/collections.js, test/objects.js를 같은 이름의 txt로 보관했다. [MIT 라이선스](UNDERSCORE-LICENSE.txt)가 이 파일들과 실행 로그의 원문 발췌에 적용된다. 구현 파일은 채점할 때 SHA-256을 확인한다. 원본 테스트는 함수별 조회에 사용했고 전체 QUnit 스위트는 실행하지 않았다.
