# 재현 방법

Python 3.12.16, Node.js 24, Git, curl을 사용했다. 이전 버전의 six를 설치하지 않은 환경이다. 외부 코드가 실행되므로 검토 후 격리된 환경에서 실행한다. 새 폴더에서만 작업한다.

## 보관된 답안 재채점

```sh
cd evals/round8
root=$(mktemp -d)
python prepare.py "$root"
python restore.py "$root"
python score.py "$root" > "$root/replayed.json"
cmp results.json "$root/replayed.json"
node report.mjs
python summary.py
```

prepare.py가 issues.json에 고정한 전체 파일을 GitHub에서 가져와 Git blob ID와 대조한다. .git 이력은 포함하지 않는다. restore.py는 성공한 패치만 재적용한다. 5번은 리뷰 직전 코드도 복원한다. score.py는 제출물 일치와 이슈별 검사를 다시 확인하고 전체 테스트 결과는 저장된 suites.json에서 읽는다. Git 버전에 따라 diff 집계가 달라질 수 있다.

## 전체 테스트를 다시 실행할 때

```sh
python baseline.py "$root" > "$root/baseline.json"
python suite.py "$root"
python migration_suite.py "$root"
python join.py "$root" > "$root/suites.json"
python evidence.py "$root" > "$root/regressions.json"
```

각 작업 폴더를 별도 임시 디렉터리에 복사해 python -B -m unittest discover를 실행한다. 실행 시간은 달라질 수 있다. score.py에서 새 실행 결과를 사용하려면 저장소 복사본에서 suites.json을 새 결과로 바꾼다. evidence.py는 1~6번에서 수정된 unittest 메서드를 찾아 수정 전 코드에 적용하는 추가 분석이다. 실패는 회귀를 재현했을 가능성을 나타낸다. 구문 및 테스트 환경 오류도 실패에 포함될 수 있다.

## 새 대화로 반복할 때

새 root에 prepare.py 실행 후 restore.py 대신 init.py와 migration.py를 차례로 같은 인자로 실행한다. a~i와 migrationa~migrationi 각각 새 대화에서 해당 폴더의 how를 읽고 진행한다. 외부 검색이나 저장소 이력을 제공하지 않는다. 실행 종료 후 별도 복사본에서 node collect.mjs "$root" /path/to/o200k_base.tiktoken 으로 logs를 만든다. [어휘 파일](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken)은 3차 토큰 계산기에서 체크섬을 확인한다. 로그의 out은 outputs 배열의 인덱스이고 시각은 시작 기준 밀리초다.

## 대조군

1~6번은 고정한 원본에 해당 상류 수정 커밋의 구현 모듈을 적용했다. 7번은 #268의 변경 파일 11개를 모두 적용한 트리를 python controls.py "$root"로 준비하고 검증한다. 대조군의 동작 검사는 제출물의 전체 테스트와 별개다. 7번의 원본 실패는 six가 없는 환경에서 나타난다. 당시 권장 환경의 결함으로 해석하지 않는다.
