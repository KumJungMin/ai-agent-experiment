# Style guide
- Two spaces, single quotes, semicolons, trailing commas in multi-line literals. Prettier decides everything else.
- Prefer named exports. One module per concern; avoid files called utils.
- Name booleans with is, has or can. Name handlers with on or handle. Avoid abbreviations except id, url and ms.
- Comments explain why. Delete commented-out code. Link an issue for every TODO.
- Prefer early returns over nested conditions. Keep functions short enough to read without scrolling.
- Do not add a dependency for something the standard library does in a few lines. New dependencies need a second reviewer.
- Tests sit next to the module and are named after the behaviour, not the function. One reason to fail per test.
- Commit subjects are imperative and at most 72 characters. The body says what changed for the reader, not what you did.
- Pull requests above 400 changed lines are split unless the change is mechanical. Screenshots are required for visible UI changes.
