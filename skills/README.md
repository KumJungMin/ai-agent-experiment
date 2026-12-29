# Skills

| Skill | 상태 | 설명 |
|---|---|---|
| [evidence-driven-development](evidence-driven-development/SKILL.md) | experimental v0.1 | 필요한 경우에만 요구사항 분석, 근거 조사, 범위 제한, 실행 검증을 적용 |
| [evidence-driven-development-v04](evidence-driven-development-v04/SKILL.md) | experimental v0.4 | v0.3의 경량 지침과 코드 수정 전 전제 검증. [9차 실험](../evals/round9/README.md) |
| [evidence-driven-development-v05](evidence-driven-development-v05/SKILL.md) | experimental v0.5 | 전제의 코드 증거가 충분하면 수정 전 별도 실행 생략, 불확실한 경우 재현; 확인한 결함 수정 및 사후 검증 유지. [11차 실험](../evals/round11/README.md) |
| [evidence-driven-development-v06](evidence-driven-development-v06/SKILL.md) | experimental v0.6 | v0.5에서 사전 실행 생략 조건, 재현 코드 기준, 콜백 옵션 충돌 검사의 적용 조건을 명확히 하고 테스트 약화·미실행 검사 통과 보고 금지와 재시도 중단 기준을 추가. v0.5 대비 정확도 개선은 확인되지 않음. [12차 실험](../evals/round12/README.md) |
| [evidence-driven-development-v07](evidence-driven-development-v07/SKILL.md) | experimental v0.7 | [12차 실험](../evals/round12/README.md)의 실패 2건이 계약 문서를 읽지 않은 제출이어서, 수정 전에 계약·프로젝트 문서·의존성 소스를 읽도록 변경. v0.6 지침을 압축하고 재시도 중단 문장은 제외. v0.5·v0.6 대비 정확도 개선은 확인되지 않음. [13차 실험](../evals/round13/README.md) |

새 스킬은 독립 디렉터리의 SKILL.md로 관리합니다. 논문 요약을 통째로 프롬프트에 넣지 말고 실행에 필요한 지침만 작성합니다.

업데이트는 변경 사유와 논문 링크, 재현 가능한 평가 결과(없으면 미검증 명시)를 PR에 기재합니다. 새 논문 등록만으로 현재 지침을 자동 수정하거나 안정판으로 승격하지 않습니다.
