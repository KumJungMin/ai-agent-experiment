# 재현 방법

Node.js 24와 Git을 사용한다. 로그에는 제출 코드가 포함되므로 검토 후 격리 환경에서 실행한다. Lodash는 [4.17.21 고정 커밋](https://github.com/lodash/lodash/tree/f299b52f39486275a9e6483b60a410e06520c538)의 원본을 사용한다. 일부 코드 및 테스트 발췌의 [라이선스](LODASH-LICENSE.txt)를 포함했다.

## 제출물 재채점

```sh
cd evals/round4
base=https://raw.githubusercontent.com/lodash/lodash/f299b52f39486275a9e6483b60a410e06520c538
curl -fsSL "$base/lodash.js" -o /tmp/lodash.cjs
node score.mjs /tmp/lodash.cjs > /tmp/replay4.json
cmp results.json /tmp/replay4.json
node report.mjs
```

점수 계산기는 원본 SHA-256 확인 후 [로그](traces.json)의 성공한 patch와 write를 복원한다. 각 액션의 out은 outputs 배열의 인덱스다. [기능 검사](grade.cjs), [결함 변형](mutants.json), [사후 검사](probe.cjs)를 실행한다. 정상 원본에서 실패한 테스트는 결함 검출 점수를 받지 못한다. 원본 통과 후 각 변형의 종료 코드가 0이 아니면 검출로 센다. 변형은 한 번에 하나만 적용한다. 시간과 질의 수는 기록 기반이다. 토큰도 다시 검증하려면 다음을 실행한다.

```sh
curl -fsSL https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken -o /tmp/ranks4
node score.mjs /tmp/lodash.cjs /tmp/ranks4 > /tmp/recount4.json
cmp results.json /tmp/recount4.json
```

## 새 실험

원본 결과를 덮어쓰지 않도록 별도 복사본에서 실행한다.

```sh
curl -fsSL "$base/test/test.js" -o /tmp/lodash-test.js
node init.mjs /tmp/fresh4 /tmp/lodash.cjs /tmp/lodash-test.js
```

각 문자 폴더에 새 대화를 배정하고 [공통 안내](how.txt)를 전달한다. a~f는 1~6번, g~l은 5~6번만 순서대로 실행한다. 동일 대화 안에서 과제별 파일은 매번 초기화되나 대화 문맥은 이어진다. 사용자 개입이 있었다면 현재 0으로 기록된 human을 별도로 보정한다. 도구는 실제 격리 장치가 아니므로 신뢰할 수 없는 코드는 별도 샌드박스 안에서만 실행한다.

```sh
node collect.mjs /tmp/fresh4 /tmp/ranks4 > traces.json
node score.mjs /tmp/lodash.cjs /tmp/ranks4 > results.json
node report.mjs
```

새로 생성한 답변은 달라질 수 있다. 저장된 실행 당시의 지침은 traces.json 시작 출력에 있고, init.mjs는 현재 체크아웃한 SKILL.md를 읽는다.
