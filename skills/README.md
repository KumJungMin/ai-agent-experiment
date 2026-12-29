# Skills

| Skill | 상태 | 설명 |
|---|---|---|
| [evidence-driven-development-v05](evidence-driven-development-v05/SKILL.md) | experimental v0.5 | 전제의 코드 증거가 충분하면 수정 전 별도 실행 생략, 불확실한 경우 재현; 확인한 결함 수정 및 사후 검증 유지. [11차](../evals/round11/README.md)·[13차](../evals/round13/README.md)·[14차 실험](../evals/round14/README.md) |

v0.5는 11·13·14·15차에서 v0.4·v0.6·v0.7·v0.8과 정확도 차이가 확인되지 않았고 평균 토큰이 더 적어 이 버전만 유지합니다. 문구별 근거와 회차별 결과는 [실험 종합](../evals/SUMMARY.md)에 있습니다. v0.5와 스킬 미적용을 직접 비교한 [15차](../evals/round15/README.md)에서도 정확도 차이는 확인되지 않았습니다. 전신인 v0.2·v0.3은 [5차](../evals/round5/README.md)와 [6차](../evals/round6/README.md)에서 미적용보다 완전 통과가 많았고, [7차](../evals/round7/README.md)와 [8차](../evals/round8/README.md)에서는 차이가 없었습니다. 제거한 버전의 SKILL.md 원문은 [v0.1](../evals/round5/v01.txt), [v0.4](../evals/round11/v04.txt), [v0.6](../evals/round14/v06.txt), [v0.7](../evals/round14/v07.txt), [v0.8](../evals/round15/v08.txt)에 실험 기록으로 남아 있고, v0.1의 references 문서는 Git 이력에서만 볼 수 있습니다.

새 스킬은 독립 디렉터리의 SKILL.md로 관리합니다. 논문 요약을 통째로 프롬프트에 넣지 말고 실행에 필요한 지침만 작성합니다.

업데이트는 변경 사유와 논문 링크, 재현 가능한 평가 결과(없으면 미검증 명시)를 PR에 기재합니다. 새 논문 등록만으로 현재 지침을 자동 수정하거나 안정판으로 승격하지 않습니다.
