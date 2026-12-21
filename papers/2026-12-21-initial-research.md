# 초기 연구 목록 — 2026-12-21

아래 요약은 이전 조사에서 확인한 원문 초록 및 공식 자료에 기반한다. 우리 저장소에서 독립 재현하지 않았으며, 반영 상태는 모두 candidate 또는 experimental이다.

| 자료 / 원문 | 게재 상태 | 핵심 발견 | 적용 가설 및 한계 |
|---|---|---|---|
| [Language Models are Few-Shot Learners](https://proceedings.neurips.cc/paper/2020/hash/1457c0d6bfcb4967418bfb8ac142f64a-Abstract.html) | NeurIPS 2020 | GPT-3에서 예시 기반 작업 수행 가능성을 실험 | 형식과 프로젝트 관례를 예시로 제공; 최신 코딩 모델에서 동일한 효과는 별도 검증 |
| [Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/) | TACL 2024 | 긴 입력에서 관련 정보의 위치에 따라 검색 및 QA 성능이 달라짐 | 관련 파일과 핵심 제약을 선별하고 정보 배치를 점검; 코드 작업에 대한 직접 실험은 아님 |
| [Retrieval-Augmented Generation](https://proceedings.neurips.cc/paper/2020/hash/6b493230-Abstract.html) | NeurIPS 2020 | 외부 검색 기반 생성 모델을 지식 집약 과제로 평가 | 공식 문서와 실제 코드 참조; 검색 결과 자체의 오류나 환각은 여전히 검증 필요 |
| [Judging LLM-as-a-Judge](https://arxiv.org/abs/2306.05685) | NeurIPS 2023 | LLM 평가의 위치, 장황함, 자기 선호 편향을 분석 | 객관적 검사에 우선순위를 두고 주관적 비교에는 기준과 위치 교환 활용 |
| [Self-Refine](https://proceedings.neurips.cc/paper_files/paper/2023/hash/91edff07232fb1b55a505a9e9f6c0ff3-Abstract-Conference.html) | NeurIPS 2023 | 반복 피드백과 수정 방법을 실험 | 제한된 수정 루프 후보; 자체 피드백만으로 오류가 해결된다고 가정하지 않음 |
| [Large Language Models Cannot Self-Correct Reasoning Yet](https://openreview.net/forum?id=IkmD3fKBPQ) | ICLR 2024 | 외부 피드백 없는 추론 자기 수정의 한계를 분석 | 테스트, 로그 등의 새로운 근거 없이 반복 수정하지 않음 |
| [Effective Context Engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | 공식 기술 자료 | 에이전트에 전달하는 정보 전체의 구성을 강조 | 필요할 때 자료 로드, 상태 및 핵심 결정 보존; 공급자 자료임 |
| [Demystifying Evals for AI Agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | 공식 기술 자료 | 에이전트 평가 설계 경험과 접근법 설명 | 실행 결과와 실제 목표 충족 여부를 함께 평가 |
| [Don't Over-Engineer It](https://arxiv.org/abs/2612.04613) | preprint | SWE-bench Verified 에이전트 패치 크기 및 범위 문제와 짧은 제약 프롬프트를 연구 | 좁은 수정 범위를 실험; 패치 크기 자체가 품질과 동일하지 않음 |
| [LLMs Get Lost In Multi-Turn Conversation](https://arxiv.org/abs/2505.06120) | preprint | 여러 턴에 걸쳐 요구사항을 제공할 때 발생하는 성능 저하 분석 | 중요한 가정 확인, 확정된 요구사항 보존; 질문 전략 자체 효능은 따로 검증 |
| [PACE: PRD-Driven Development](https://arxiv.org/abs/2610.26394) ([code](https://github.com/TianqiLiu1/PACE-Bench)) | preprint | 43개 기업 과제, 750개 검토된 Code Points로 PRD 충족 평가 | 요구사항과 실행 증거를 연결; 격리된 테스트만으로 전체 PRD 충족을 주장하지 않음 |
| [Test vs Mutant](https://arxiv.org/abs/2602.08146) | preprint | 테스트 및 변이 생성 에이전트의 상호 검증 제안 | 기존 StrykerJS 등의 실행 가능한 mutation 검증부터 적용 |
| [SkillsBench](https://arxiv.org/abs/2602.12670) | preprint | 선별된 스킬이 평균 성능을 개선했으나 분야 및 스킬별 편차 관찰 | no skill, neutral instructions, skill 비교; 자체 과제에서 재현 필요 |
| [StrykerJS](https://stryker-mutator.io/docs/stryker-js/introduction/) | 공식 도구 문서 | JavaScript/TypeScript mutation testing 도구 설명 | 사내 코드 없이 공개 가능한 테스트 fixture에서 실험 |

## 초기 스킬 반영 범위
최소 변경, 근거 기반 분석, 요구사항별 검증, 외부 피드백 기반 개선을 experimental 지침으로 포함하였다. 복잡한 멀티에이전트 추론, 무조건적인 자기 수정 및 자동 스킬 진화는 보류한다.

## 평가 계획
동일한 모델/버전/설정의 과제를 스킬 없음, 중립 지침, 스킬 적용 세 조건으로 반복 실행한다. 미리 정의한 acceptance tests와 변경 범위, 회귀, 토큰 및 시간으로 비교한다. 후속 기록은 [첫 파일럿](../evals/README.md)에서 확인할 수 있다.
