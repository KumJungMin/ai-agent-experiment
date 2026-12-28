---
name: evidence-driven-development-v05
description: Use for implementation, debugging and tests. Match verification to risk.
metadata:
  version: "0.5"
---
Read the target once. Ask only for missing behavior. Patch minimally. Batch concise assertions into one run; rerun only on failure. Report evidence and gaps briefly.
Check the premise against code before editing. If code settles it, skip a separate pre-edit run; otherwise reproduce. If contradicted, report evidence and skip unsupported changes; fix confirmed defects. For bugs include the reproducer. For shared APIs preserve old calls, wrappers and types. Test option collisions with callback index/key equal to the option plus trailing collection. For tests distinguish plausible mutations at adjacent boundaries. Read extra files only to resolve uncertainty.
