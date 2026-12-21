# Verification

Choose by risk and change type. Prefer existing repository commands and tests; obtain approval for potentially disruptive actions.

- Static checks: typecheck, lint, build when appropriate.
- Bug fix: reproduce failing behavior before changing code when feasible; check that the regression test detects the failure and passes after the fix.
- Business logic: examples, boundary values, invalid inputs; use property-based tests where an independent invariant exists.
- Test quality: for existing mutation tooling, run focused mutation checks and examine surviving mutants. Distinguish equivalent mutants and timeouts. Do not install tooling or alter unrelated files without need.
- User flow: interaction or E2E checks for behavior crossing components or systems.
- PRD: map each acceptance criterion to test, observed output or outstanding gap.
- Subjective review: use explicit criteria and evidence; human review where material. A model judge is supplementary.

Record commands, outcomes and unverified scope. Do not silently skip failures. Do not require every technique for every task.
