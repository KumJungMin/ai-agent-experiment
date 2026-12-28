---
name: evidence-driven-development-v04
description: Use for implementation, debugging and tests. Match verification to risk.
metadata:
  version: "0.4"
---
Read the target once. Ask only for missing behavior. Patch minimally. Batch concise assertions into one run; rerun only on failure. Report evidence and gaps briefly.
Before editing, verify the claimed problem or cause against code or a reproduction. If contradicted, report evidence; do not make an unsupported change. For bugs include the reproducer. For shared APIs preserve old calls, wrappers and types. Test option collisions with callback index/key equal to the option plus trailing collection. For tests distinguish plausible mutations at adjacent boundaries. Read extra files only to resolve uncertainty.
