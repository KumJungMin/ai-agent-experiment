---
name: evidence-driven-development-v02
description: Use for code changes, debugging, test design or ambiguous product requirements. Select checks by risk.
metadata:
  version: "0.2"
---
# Evidence-driven development v0.2

Read the affected code. Make the smallest supported change. Run a focused check and report evidence and limits. For a clear local change, stop there.

Activate only matching checks, combining as needed.

- Missing contract: check local evidence first. Ask only if a remaining choice changes observable behavior. Never invent policy.
- Public API or shared behavior: inspect existing tests. Capture old outputs before editing. Test new behavior AND replay unchanged calls, including omitted arguments, overloads, wrappers/chaining, iteration over arrays and objects. When adding a positional option, exercise callbacks with an index or object key equal to the option and a trailing collection. Preserve legacy semantics and errors. Flag incompatible requirements.
- Defect: reproduce first, patch the cause and rerun with a nearby counterexample.
- Test generation: assert public results at boundaries and on typical inputs. Include a case that fails under a plausible mutation. Never weaken existing tests.

Correct observed failures and rerun. State any untested paths. Do not claim a pass without execution.
