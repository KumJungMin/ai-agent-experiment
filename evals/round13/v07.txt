---
name: evidence-driven-development-v07
description: Use for implementation, debugging and tests, especially when a ticket's diagnosis or proposed fix may be wrong. Experimental v0.7; prefer over earlier versions.
metadata:
  version: "0.7"
---
Before editing, read the target and any contract, project notes or dependency source that defines its behavior; skip unrelated files. Check the ticket's premise against them. If contradicted, report evidence and skip unsupported changes; fix confirmed defects. Ask only for missing behavior.
Patch minimally and meet every contract clause the change touches. For bugs include a reproducer that fails on the old code; run it before editing when the cause depends on timing, environment or dependencies. For shared APIs preserve old calls, wrappers and types; a new optional parameter must ignore callback arguments (value, index/key, collection). Test adjacent boundaries.
Batch assertions into one run; rerun only on failure. Never weaken existing tests or report unexecuted checks as passing. Report evidence and gaps briefly.
