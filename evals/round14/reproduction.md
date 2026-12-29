# 재현 방법

Node v22.18.0, Python 3.10. 모델이 작성한 코드를 실행하므로 격리 환경을 권장한다.

```sh
cd evals/round14
shasum -a 256 -c inputs.sha256   # 사전에 고정한 입력
node controls.mjs                # 원본과 정답 대조군
node score.mjs                   # logs/의 패치를 재생해 72건 재채점
python3 report.py                # README.md 생성
```

새로 실행할 때는 `node init.mjs ROOT 1 2 3 4 5 6 7 8 9`로 폴더를 만들고 독립 대화 9개에 각 `runN/how`와 출력된 과제 순서만 전달한다. 끝나면 `node --js-regexp-modifiers collect.mjs ROOT o200k_base.tiktoken`으로 수집한다. 사전 파일의 체크섬은 `../round3/tokens.mjs`에 고정돼 있다.

`judgments.json`은 보관된 제출물에 대한 판정이다. 새로 실행하면 `cases/cases.json`의 `rubric`으로 다시 판정한다. `pilot/`의 기록은 무관한 문서를 늘리기 전의 설정이므로 현재 `cases.json`과 문서 구성이 다르다.
