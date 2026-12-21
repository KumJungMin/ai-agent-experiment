# Method selection

| Situation | Technique | Avoid |
|---|---|---|
| Unclear business behavior | Ask targeted clarification; write acceptance criteria | Asking questions answerable from existing context |
| Format or convention is hard to convey | Provide a small representative example and edge case | Copying irrelevant examples |
| Large repository or long conversation | Locate relevant files, preserve decisions in a compact note, retrieve details on demand | Dumping the whole repository into context |
| Unfamiliar dependency | Read version-matched official docs and existing usage | Inventing APIs |
| Narrow bug fix | Reproduce the bug, localize root cause, make a focused patch | Unrelated cleanup |
| Complex PRD | Decompose into observable requirements; map each to implementation and evidence | Treating passing unit tests as proof of all requirements |
| Subjective comparison | Use explicit single-purpose rubric; consider blinded and swapped comparisons | Treating a single LLM score as ground truth |
| Repeated failure | Use external feedback and a bounded correction loop | Unbounded self-critique without new evidence |

Research sources and limitations are maintained in the repository's papers directory. These are application hypotheses, not proven effects for every model.
