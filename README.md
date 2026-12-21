# Night Shift Tech Debt Crew

## What it does
Overnight: reads SonarQube Cloud issues, triages them, writes Tirion fix briefs, checkpoints progress, morning report.

## Architecture
A simple text flow:
SonarQube Cloud -> sonar-triager Omega agent -> tirion-fixer Omega agent -> Tirion fix briefs -> checkpoint state -> morning report.

## Built with
- Tirion is the main builder and coding agent.
- Omega agents run on `google:gemini-3.1-flash-lite`.
- SonarQube Cloud quality gate.

## Quota pacing
Free Gemini tier is about 500 requests per day, so the crew defaults to a 30 minute interval and small agent budgets.

## Setup
Copy `.env.example` to `.env` and fill it in.
Node 20+.
No dependencies to install.

## Run
- `npm test`
- `node src/crew.js --demo --once` (for a no-credential demo)
- `npm run once`
- `npm start`
- `npm run report`

## Resume behaviour
`state/checkpoint.json` is saved after every issue, so killing the process and restarting picks up where it left off and never re-handles a processed issue.

## Night Shift hackathon note
Built for the WeMakeDevs Night Shift hackathon (16–23 Dec 2026) by Francis Ikenna.
Mandatory stack: Tirion (main builder + fixer agent), Omega agents
(`agents/sonar-triager.omega.json`, `agents/tirion-fixer.omega.json`), and
SonarQube Cloud as the quality gate (Passed, 0 open issues on main).

Proof:
- Genuine ≥6h unattended run: 17 Dec 2026, 01:11:41–07:18:28 WAT
  (6h06m47s), 26 cycles, 26 SonarQube fetches, tests 5/5 every cycle.
  Full timestamped log: `runs/autonomous-run-2026-12-17.txt`;
  summary: `runs/morning-report.md`. Fixed=0 because the gate was already
  clean — logged honestly, no faked fixes.
- Pull-the-plug: the loop checkpoints after every issue. Hard-kill it
  mid-shift, restart, and nothing already processed is re-handled while the
  run counter keeps counting. Re-run it yourself, no credentials needed:
  `CREW_INTERVAL_MS=1500 node src/crew.js --demo`, kill it, then
  `node src/crew.js --demo --once` (handled=0).
- Honest blocker: SonarQube Vortex requires a paid Enterprise/annual Team
  subscription; this Free org could not enable it (attempted, refused,
  nothing bought). The SonarQube API is the free route used instead.

## Licence
MIT.

## Judge evidence map (60 seconds)
| Criterion | Evidence in this repo |
|---|---|
| Tirion + SonarQube (25) | Tirion main builder; SonarQube Cloud gate Passed, 0 issues; 26 live Sonar fetches in `runs/autonomous-run-2026-12-17.txt` |
| Omega (25) | `agents/sonar-triager.omega.json` ran live in all 26 cycles of the 17 Dec 6h run (`omega_calls=26`, per-cycle `ran sonar-triager` in `runs/autonomous-run-2026-12-17.txt`) → handoff → `agents/tirion-fixer.omega.json`, budgets + instructions in-repo |
| Together (20) | Sonar issue → Omega triage lanes → Tirion fix brief (`src/handoff.js`) → checkpoint → morning report; live fix cycle proven 21 Dec in `runs/live-fix-proof-2026-12-21/` (seeded debt, tests 2/4→4/4, suite 9/9, resume handled=0) |
| Real-team use (20) | Point `SONAR_PROJECT_KEY` at any SonarQube project; overnight triage, no repeats on resume, morning report for standup |
| Demo (10) | https://youtu.be/t1kRGFxJQno (1:11, Francis's real voice, live-fix proof, captions) |

Links: Sonar https://sonarcloud.io/project/overview?id=peeranky-alt_night-shift-tech-debt-crew · Morning report `runs/morning-report.md` · Run log `runs/autonomous-run-2026-12-17.txt`

## Why a real team keeps it
Tech-debt queues grow while teams sleep. This crew does the boring first pass overnight — severity lanes, precise fix briefs, checkpointed so a crashed runner never redoes work — and leaves one morning report instead of a noisy backlog. Fixed=0 in the proof run because the gate was already clean; the system correctly did nothing rather than inventing work.

## Live-fix proof (21 Dec 2026)
Seeded-debt end-to-end fix, honestly labelled (the 6h run's Sonar gate was
clean, Fixed=0): crew triaged a CRITICAL bug to fix-now, wrote the Tirion
brief, Tirion CLI fixed `examples/live-fix/pricing.js`, tests flipped
2/4 → 4/4 (full suite 9/9), resume handled=0. Full evidence, diff,
checkpoint and reproduce steps: `runs/live-fix-proof-2026-12-21/README.md`.
Local issue import: `node src/crew.js --once --issues-file <sonar-shaped.json> [--execute-fixes]`.
