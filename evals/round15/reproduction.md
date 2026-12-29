# 재현 방법

`W`는 작업 폴더다. Docker와 `claude` CLI가 필요하다. 이슈 본문은 저장소에 넣지 않았고 `tasks.json`에 해시만 있다.

1. `collect/`의 `scan.py`, `fetch.py`, `issues.py`, `bodies.py`로 후보와 이슈 본문을 모으고, `validate.py`로 PR 테스트가 수정 전에 실패하고 수정 후에 통과하는지 확인한다.
2. `python3 build.py W ID`, `python3 grade.py W ref ID`: 과제 이미지와 기준 결과.
3. `python3 pool.py 6 sh -c "python3 run.py W {}" < schedule.txt`: 72건 실행.
4. `tr ' ' '.' < schedule.txt | python3 pool.py 3 python3 grade.py W {}`: 채점.
5. `python3 score.py W`, `python3 posthoc.py W`: 집계와 사후 확인.

고정한 입력은 `shasum -a 256 -c inputs.sha256`으로 확인한다. `score.py`와 `posthoc.py`는 실행 뒤에 작성했다. 대화 원문(약 15MB)은 저장소에 넣지 않았다. 수집 스크립트는 작업 폴더에서 옮긴 것이며 처음부터 다시 실행해 보지는 않았다.
