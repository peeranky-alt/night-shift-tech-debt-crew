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

## Licence
MIT.
