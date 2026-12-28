# 재현 방법

Node 24.24.0, Python 3.12.16. 10차의 고정 소스, 사례, grade, 도구 및 smoke를 그대로 복사했다. 원문 일치 검사 기록과 라이선스는 [10차](../round10/README.md), [원문 확인](../round10/provenance.json), [Vue Core 라이선스](../round10/vue-LICENSE.txt), [7차 원본 라이선스](../round7/licenses/) 참고. 외부 코드 및 모델 생성 코드는 격리 환경에서 검토 후 실행한다.

```sh
cd evals/round11
root=$(mktemp -d)
node controls.mjs > "$root/controls.json"
cmp controls.json "$root/controls.json"
node init.mjs "$root"
# 모델 재실행: 9개 독립 대화에 각 run1~run9/how만 제공한다.
# 보관 기록 재생: 다음 명령은 로그의 성공한 패치만 복원한다.
node restore.mjs "$root"
node collect.mjs "$root" /path/to/o200k_base.tiktoken
python score.py
python report.py
```

토큰 사전 체크섬은 `../round3/tokens.mjs`에 고정돼 있다. 기록된 `judgments.json`은 저장된 실행에 대한 수동 보고 판정이다. 새 대화는 `cases.json`의 고정된 rubric으로 새 판단을 기록하며 기존 판정값을 재사용하지 않는다. 참가자에게 다른 조건, 채점 코드, 정답을 제공하지 않는다.
