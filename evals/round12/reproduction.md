# 재현

Node 24.24.0, Python 3.12.16. 원본 소스 발췌는 10차/11차와 동일하며 원문 대조 및 라이선스는 [10차](../round10/README.md), [원문 대조](../round10/provenance.json), [Vue Core 라이선스](../round10/vue-LICENSE.txt), [7차 원본 라이선스](../round7/licenses/) 참고. 외부 및 모델 생성 코드는 격리 환경에서 검토 후 실행한다.

```sh
cd evals/round12
root=$(mktemp -d)
node controls.mjs > "$root/controls.json"
cmp controls.json "$root/controls.json"
node init.mjs "$root"
# 새 대화: 9개 독립 대화에 각 run1~run9/how만 제공한다.
# 재채점: 다음 명령은 보관 로그의 성공한 패치만 적용한다.
node restore.mjs "$root"
node collect.mjs "$root" /path/to/o200k_base.tiktoken
python score.py
python report.py
```

런타임 캡처는 `incident.cjs` 및 `init.mjs`에서 생성한 `capture.json`으로 고정한다. `run incident`의 출력에서 원시 관찰값을 확인하고, 전후 대조군과 직접 비교하여 사전 캡처 증거와 사후 재실행을 구분한다. 토큰 사전 체크섬은 `../round3/tokens.mjs`에 고정되어 있다. `judgments.json`은 현재 저장한 실행별 수동 보고 판정이며 새 모델 실행에서는 재사용하지 말고 동일한 사전 기준으로 새 판단을 기록한다. 참가자에게 제어군이나 채점 코드 및 캡처 내부 구현을 제공하지 않는다.
