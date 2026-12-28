# 재현

Python 3.12.16, Node 24, Git 사용. six 미설치. 평가 대상은 외부 오픈소스 코드이므로 격리 환경에서 검토 후 실행한다. 테스트 실행 시간이 환경에 따라 달라질 수 있다.

## 새 실행

```sh
root=$(mktemp -d)
(cd evals/round8 && python prepare.py "$root")
cd evals/round9
python init.py "$root"
# 서로 독립적인 대화 6개를 run1~run6에 배정한다.
# 각 대화에 해당 디렉터리의 how만 제공하며 그 안내의 도구로만 작업한다.
python evaluate.py "$root"
node collect.mjs "$root" /path/to/o200k_base.tiktoken
python summarize.py
python report.py
```

토큰 어휘 체크섬은 `../round3/tokens.mjs`에 고정되어 있다. 평가 전 별도 root에서 진행하며, 로그/채점 결과 공유 전 참가자에게 다른 조건이나 해답을 제공하지 않는다. `evaluate.py`는 완료된 실행만 채점하며 임시 `scores/` 캐시를 생성한다; 같은 디렉터리에서 새로운 실험을 수행하기 전에 캐시를 제거한다.

## 보관된 답안 재채점

별도의 저장소 복사본에서 다음을 실행한다. 네트워크 준비 이후 원시 로그의 성공한 패치만 적용하며 모델을 다시 실행하지 않는다. `scores/`가 남아 있지 않은 신규 작업 복사본에서 진행한다.

```sh
root=$(mktemp -d)
(cd evals/round8 && python prepare.py "$root")
cd evals/round9
python init.py "$root"
python restore.py "$root"
python evaluate.py "$root"
node collect.mjs "$root" /path/to/o200k_base.tiktoken
python summarize.py
python report.py
```

restore.py는 로그의 절대 시간을 시작 기준 상대 시간으로 복원한다. 결과에서 `start/end`, 별도 suite 경과 시간, diff 경로, 환경별 테스트 실행 시간이 달라질 수 있다. 비교 대상은 개별 검사 결과, 관측 토큰, 기록된 작업 시간이며 새로운 모델 시도 결과는 당연히 달라질 수 있다.

## 보충 실험 (고정된 거짓 전제)

원본 다운로드 root와 분리된 작업 폴더에서 `python premise_init.py "$root"`로 준비한다. 새로 실행하려면 6개의 독립 대화에 `premise1`~`premise6`의 `how`를 각각 제공한다. 저장된 제출 재현만 하려면 `python premise_restore.py "$root"`를 사용한다.

```sh
python premise_evaluate.py "$root"
node premise_collect.mjs "$root" /path/to/o200k_base.tiktoken
python premise_suite.py "$root"
python premise_report.py
```

`premise_judgments.json`은 이 저장소에 기록한 보고 검수 결과다. 새 대화 결과에 대해서는 사전 정의한 판정 규칙으로 새로 판단해야 하며 기존 판정값을 재사용하지 않는다.
