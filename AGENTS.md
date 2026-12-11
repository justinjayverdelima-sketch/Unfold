# Project instructions

Preserve all existing website functionality. Website files are in `chapters-globe/`.

## Graphify

Graphify 0.9.100 is installed in the existing approved uv environment. Run commands
from the workspace root in PowerShell with this interpreter:

```powershell
$graphifyPython = 'C:/Users/Laptop/AppData/Roaming/uv/tools/graphifyy/Scripts/python.exe'
& $graphifyPython -m graphify query '<question>' --budget 1000
& $graphifyPython -m graphify update .
```

- Use this Python module entry point for every Graphify command. Never invoke
  `graphify.exe`, reinstall Graphify, or change Windows security policies.
- Query the existing `graphify-out/graph.json` before exploring project source.
  Limit query output to 1,000 tokens where practical (`--budget 1000`).
  This version may exceed that soft budget to preserve edges. If that happens,
  narrow the question or use `--context call` / `--context argument` as relevant;
  do not raise the budget to compensate.
- If no relevant nodes match, use targeted `rg` searches instead of repeatedly
  querying the graph. Read only relevant source regions.
- Never load or print the entire graph JSON into model context. Programmatic
  inspection may emit compact counts, source names, or scoped results.
- Use local code-only AST extraction. `update .` uses the local AST rebuild;
  if extraction is needed, use `extract . --code-only --no-cluster`.
  Never enable semantic extraction, LLM community labeling, or external LLM APIs.
- `.graphifyignore` excludes generated artifacts, media, fonts, caches, tooling
  configuration, and documents. The current graph covers JavaScript source.
  This version classifies HTML as documents; inspect relevant HTML directly
  after a graph query has no relevant match.
- CSS is not indexed. When modifying design, inspect only relevant selectors
  and associated media rules, not the entire stylesheet.
- Refresh after meaningful code changes or indexing exclusion changes using
  `& $graphifyPython -m graphify update .`. Use `--force` only when an intentional
  deletion or exclusion causes the node-count safeguard to reject the refresh;
  inspect the resulting source list afterward.
- Generated graph changes after refresh are expected. Do not skip refresh merely
  because outputs change. Keep implementation summaries concise.
- `.codex/hooks.json` intentionally has no active hooks: the previous Bash-only
  PreToolUse hook invoked the blocked executable. Follow query/refresh rules
  explicitly; do not restore that hook or weaken Windows security.
