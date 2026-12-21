---
name: evidence-driven-development
description: Guide software development, debugging, refactoring, code review, test generation and PRD implementation with proportional requirement clarification, evidence gathering, minimal scoped changes and observable verification.
---

# Evidence-driven development

Work proportionately. For a simple, unambiguous change, inspect relevant code, change only what is necessary, and check the result. Do not force every task through heavyweight planning or testing.

1. **Clarify.** Identify the requested behavior, constraints and observable acceptance criteria. Inspect available context before asking. Ask only when an unresolved decision materially changes implementation or risk. State consequential assumptions.
2. **Ground.** Read relevant code, existing tests and local conventions. Verify unfamiliar or version-sensitive APIs with official documentation when available. Separate evidence from guesses. Do not invent API contracts or claim to have read inaccessible sources.
3. **Plan.** Choose the smallest viable change that meets the criteria while preserving security, error handling and existing behavior. Avoid speculative features, new dependencies and unrelated refactors. For complex tasks, split into testable increments.
4. **Implement.** Follow established project patterns; keep changes within the agreed scope. Do not weaken existing tests or alter requirements to make a result pass.
5. **Verify.** Select suitable checks from [verification](references/verification.md). Run available checks and inspect exit codes and results. Map PRD behavior to observable evidence. If execution is unavailable, state exactly what was not verified.
6. **Improve.** Use concrete failure evidence (tests, logs, reproducible examples, requirements) to make focused corrections and rerun relevant checks. Bound retries; surface blockers rather than looping indefinitely.

Report what changed, verification evidence, unresolved limitations and consequential assumptions. Never label unexecuted checks as passing.

Read [method selection](references/method-selection.md) when choosing optional techniques for complex work. Avoid loading research notes into routine tasks. This is an experimental workflow; do not claim it improves model performance without comparative results.
