import { triageIssues } from './triage.js';
import { loadCheckpoint, saveCheckpoint } from './checkpoint.js';
import { writeHandoff } from './handoff.js';
import { buildMorningReport } from './report.js';
import { appendFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

export async function runCycle(options) {
  const { issues, state, checkpointPath, runsDir, executeFixes } = options;
  const triaged = triageIssues(issues);
  let handled = 0;

  const { maybeRunTirion } = await import('./handoff.js');

  for (const issue of triaged) {
    if (state.processed[issue.key]) continue;
    if (issue.lane === 'backlog') continue;

    const briefPath = await writeHandoff(join(runsDir, 'handoffs'), issue);
    
    const fix = await maybeRunTirion(briefPath, {
        enabled: Boolean(executeFixes),
        bin: process.env.TIRION_BIN || 'tirion'
    });

    state.processed[issue.key] = {
      at: new Date().toISOString(),
      lane: issue.lane,
      score: issue.score,
      brief: briefPath,
      fixRan: fix.ran,
      fixReason: fix.ran ? null : fix.reason
    };
    handled++;
    await saveCheckpoint(checkpointPath, state);
  }

  state.runs++;
  await mkdir(runsDir, { recursive: true });
  const logPath = join(runsDir, `${new Date().toISOString().split('T')[0]}.log`);
  await appendFile(logPath, JSON.stringify({ ts: new Date().toISOString(), event: "cycle", total: issues.length, handled }) + '\n');
  await writeFile(join(runsDir, 'morning-report.md'), buildMorningReport(state, triaged));
  await saveCheckpoint(checkpointPath, state);

  return { triaged, handled };
}

export async function main() {
  // Simple arg parsing
  const args = process.argv.slice(2);
  const isDemo = args.includes('--demo');
  const once = args.includes('--once');
  const executeFixes = args.includes('--execute-fixes');

  async function loadIssues() {
    const fileIdx = args.indexOf('--issues-file');
    if (fileIdx !== -1) {
      // Local issue import (Sonar-shaped JSON array) — lets a team run the
      // crew on exported issues, and powers the seeded live-fix proof.
      const { readFile } = await import('node:fs/promises');
      return JSON.parse(await readFile(args[fileIdx + 1], 'utf8'));
    }
    if (isDemo) {
      return [
        { key: 'VULN-1', severity: 'CRITICAL', type: 'VULNERABILITY', rule: 'X', component: 'A', line: 1, message: 'Crit vuln' },
        { key: 'BUG-1', severity: 'MAJOR', type: 'BUG', rule: 'Y', component: 'B', line: 2, message: 'Major bug' },
        { key: 'SMELL-1', severity: 'MINOR', type: 'CODE_SMELL', rule: 'Z', component: 'C', line: 3, message: 'Minor smell' }
      ];
    }
    if (!process.env.SONAR_PROJECT_KEY || !process.env.SONAR_TOKEN) {
      console.error('SONAR_PROJECT_KEY and SONAR_TOKEN must be set');
      process.exit(1);
    }
    const { fetchIssues } = await import('./sonar.js');
    return fetchIssues({ projectKey: process.env.SONAR_PROJECT_KEY });
  }

  const checkpointPath = process.env.CHECKPOINT_PATH || 'state/checkpoint.json';
  const state = await loadCheckpoint(checkpointPath);
  const runsDir = process.env.RUNS_DIR || 'runs';
  const intervalMs = Number(process.env.CREW_INTERVAL_MS || 30 * 60 * 1000);

  // Overnight loop: checkpoint is saved after every issue, so killing
  // this process at any point and restarting resumes without redoing
  // processed issues. --once runs a single cycle (demo / judges).
  for (;;) {
    const issues = await loadIssues();
    const { handled } = await runCycle({
      issues,
      state,
      checkpointPath,
      runsDir,
      executeFixes
    });
    console.log(JSON.stringify({ ts: new Date().toISOString(), event: 'cycle', total: issues.length, handled, runs: state.runs }));
    if (once) break;
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
}

if (process.argv[1] === import.meta.url.replace(/^file:\/\//, '')) {
  main().catch(err => {
    console.error(err);
    process.exitCode = 1;
  });
}
