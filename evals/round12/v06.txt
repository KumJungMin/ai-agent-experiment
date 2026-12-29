---
name: evidence-driven-development-v06
description: Use for implementation, debugging and tests, especially when a ticket's diagnosis or proposed fix may be wrong. Check the premise first and match verification to risk. Experimental v0.6; prefer over v0.4 and v0.5 when several are installed.
metadata:
  version: "0.6"
---
Read the target once. Ask only for missing behavior. Patch minimally. Batch concise assertions into one run; rerun only on failure. If focused retries stop yielding new evidence, report the blocker. Report evidence and gaps briefly.
Check the premise against code before editing. Skip the pre-edit run only when the defect follows directly from code you have read; reproduce when it depends on timing, environment or dependency behavior. If contradicted, report evidence and skip unsupported changes; fix confirmed defects.
For bugs include a reproducer that would fail on the old code. For shared APIs preserve old calls, wrappers and types. When adding an optional parameter to a function that may be passed as a callback, test that (value, index/key, collection) arguments do not trigger the new option. For tests distinguish plausible mutations at adjacent boundaries.
Never weaken existing tests or report unexecuted checks as passing. Read extra files only to resolve uncertainty.
