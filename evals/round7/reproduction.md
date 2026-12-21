# 재현 방법

Node.js 24·Git 환경에서 실행했다. 제출 코드가 실행되므로 신뢰하지 않는 자료는 먼저 검토하고 별도 격리 환경을 사용한다.

```sh
cd evals/round7
node controls.cjs > /tmp/controls7.json
cmp controls.json /tmp/controls7.json
node score.mjs > /tmp/results7.json
cmp results.json /tmp/results7.json
node audit.mjs
node report.mjs
node compare.mjs
```

controls.cjs는 각 수정 전 코드가 적어도 한 항목에서 실패하고 병합 코드가 전부 통과하는지 확인한다. sources.json에 저장한 함수 원문은 pre와 post 커밋의 path에 있다. 6번의 getRules는 packages/eslint-plugin/src/rules/type-annotation-spacing.ts에서 가져왔다. 원문 검증은 1~6 번호별로 pre, post 하위 폴더에 각각 원본 경로를 유지해 파일을 배치하고 node provenance.cjs /원문폴더 로 실행한다. 저장된 함수가 해당 커밋의 코드에 포함되는지 검사한다.

traces.json의 runs 키는 대화 문자와 과제 번호다. out은 outputs 배열의 인덱스다. score.mjs는 성공한 패치를 복원하고 고정된 숨은 검사를 실행한다. 원래 기록된 토큰 수를 다시 검증하려면 [o200k_base](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken) 파일 경로를 score.mjs 첫 인자로 전달한다. 시간은 실행 기록에서 읽는다.

## 새 실험

원본 보존을 위해 복사본에서 실행한다. node init.mjs /tmp/new7으로 작업 폴더를 준비한다. a~i마다 새 대화에서 해당 폴더의 how 지침만 제공한다. 도구의 파일 제한은 실험 설계용이며 운영체제의 격리 기능을 대체하지 않는다. 실제 개입 또는 파일 변경이 있었다면 score.mjs의 human 및 extra를 실측값으로 바꾼다.

```sh
node collect.mjs /tmp/new7 /tmp/o200k_base.tiktoken > traces.json
node score.mjs /tmp/o200k_base.tiktoken > results.json
node audit.mjs /tmp/new7
node report.mjs
node compare.mjs > comparison.json
```

## 실행용 변환

- build.cjs는 함수 원문을 보관한 채 실행 시 export를 재구성하고 React Flow 형변환 일부를 제거한다. Node가 타입을 제거해 실행하며 타입 검사와 원본 빌드는 수행하지 않는다.
- React는 심벌·기능 플래그와 래퍼 도우미, Vue Router는 해당 버전 src/encoding.ts의 인코딩 함수, Pinia는 별도 심벌과 src/types.ts의 isPlainObject를 사용한다. TanStack Query와 ESLint는 함수 자체를 실행한다.
- typescript-eslint는 유틸과 규칙 함수를 하나로 연결하고 AST 노드 종류를 문자열로 제공한다. 식별자 분기는 간소화했다. 생성자 타입 가드와 공백 규칙 선택의 런타임 동작만 채점한다. 실제 파싱, 타입 선언, 규칙 파일 간 import 연결이나 자동 수정 결과까지 확인하지 않는다.
