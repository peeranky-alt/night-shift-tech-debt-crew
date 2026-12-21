# Live-fix proof — 21 Dec 2026 (seeded debt, honestly labelled)

The 6h proof run fixed 0 because SonarQube was already clean. This closes
that gap with a real end-to-end fix cycle on **seeded** debt — labelled
seeded everywhere, never claimed as a SonarQube finding.

Cycle (all timestamps WAT, see `proof.log`):
1. Buggy `examples/live-fix/pricing.js` (before-state: `pricing.before.js`):
   tests 2 pass / 2 fail (negative discount raises price; >100% goes negative).
2. Crew imported the Sonar-shaped issue (`issues.json`, `--issues-file`),
   triaged CRITICAL/BUG → score 50 → lane `fix-now`, wrote the Tirion brief
   (`handoffs/SEEDED-LIVEFIX-1.md`).
3. Attempt 1: Tirion refused (workspace-record mismatch) — recorded honestly
   in the checkpoint as `fixRan:false` with the reason. Relinked, retried.
4. Attempt 2: Tirion CLI (`--mode build`) edited only `pricing.js`
   (`fix.diff`): clamp `pct>=100 → 0`, `pct<=0 → total`.
5. Verify: example tests 4/4, full suite 9/9. Resume re-run handled=0
   (checkpoint prevents repeats). `checkpoint.json` records lane/score/brief/
   fixRan per issue.

Reproduce: restore `pricing.before.js` over `examples/live-fix/pricing.js`,
delete `checkpoint.json`, then
`TIRION_BIN=tirion CHECKPOINT_PATH=runs/live-fix-proof-2026-12-21/checkpoint.json RUNS_DIR=runs/live-fix-proof-2026-12-21 node src/crew.js --once --execute-fixes --issues-file runs/live-fix-proof-2026-12-21/issues.json`
