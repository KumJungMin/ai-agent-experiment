# 재현 방법

Node 24.24.0 및 Python 3.12.16. 6개 역사적 PR의 원본/수정 후 함수는 7차 sources.json에서 발췌했고, Vue Core v3.5.13 `hasChanged`는 고정 커밋의 원문을 추가했다. `provenance.json`은 해당 GitHub 원문에서 문자열 일치를 확인한 결과다. 6개 원본 라이선스는 `../round7/licenses/`, Vue Core는 `vue-LICENSE.txt`를 참고한다. 외부 소스 및 모델 생성 코드는 격리 환경에서 검토 후 실행한다.

```sh
cd evals/round10
root=$(mktemp -d)
node controls.mjs
node init.mjs "$root"
# 새 실행: 6개의 독립 대화에 각 run1~run6/how만 제공한다.
# 기록 재생: 다음 명령은 완료 로그의 성공한 패치만 적용한다.
node restore.mjs "$root"
node collect.mjs "$root" /path/to/o200k_base.tiktoken
python score.py
python report.py
```

토큰 사전(체크섬 고정)은 `../round3/tokens.mjs` 참고. collect는 로그 재생과 제출 대상 일치 검증 및 동일한 런타임 채점기를 실행한다. 저장된 `judgments.json`은 저장된 실행에 대한 수동 보고 판단이다. 새 대화에 재사용하지 말고 `cases.json`의 사전 고정 기준으로 새 판단을 작성해야 한다. 초기화 디렉터리는 다른 대화에서 열람하지 않도록 격리한다.
