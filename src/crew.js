import { triageIssues } from './triage.js';
import { loadCheckpoint, saveCheckpoint } from './checkpoint.js';
import { writeHandoff } from './handoff.js';
import { buildMorningReport } from './report.js';
import { appendFile, writeFile } from 'node:fs/promises';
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
    
    await maybeRunTirion(briefPath, { 
        enabled: Boolean(executeFixes), 
        bin: process.env.TIRION_BIN || 'tirion' 
    });

    state.processed[issue.key] = new Date().toISOString();
    handled++;
    await saveCheckpoint(checkpointPath, state);
  }

  state.runs++;
  const logPath = join(runsDir, `${new Date().toISOString().split('T')[0]}.log`);
  await appendFile(logPath, JSON.stringify({ ts: new Date().toISOString(), event: "cycle", total: issues.length, handled }) + '\n');
  await writeFile(join(runsDir, 'morning-report.md'), buildMorningReport(state, triaged));

  return { triaged, handled };
}

export async function main() {
  // Simple arg parsing
  const args = process.argv.slice(2);
  const isDemo = args.includes('--demo');
  const once = args.includes('--once');
  const executeFixes = args.includes('--execute-fixes');

  let issues = [];
  if (isDemo) {
    issues = [
      { key: 'VULN-1', severity: 'CRITICAL', type: 'VULNERABILITY', rule: 'X', component: 'A', line: 1, message: 'Crit vuln' },
      { key: 'BUG-1', severity: 'MAJOR', type: 'BUG', rule: 'Y', component: 'B', line: 2, message: 'Major bug' },
      { key: 'SMELL-1', severity: 'MINOR', type: 'CODE_SMELL', rule: 'Z', component: 'C', line: 3, message: 'Minor smell' }
    ];
  } else {
    if (!process.env.SONAR_PROJECT_KEY || !process.env.SONAR_TOKEN) {
      console.error('SONAR_PROJECT_KEY and SONAR_TOKEN must be set');
      process.exit(1);
    }
    const { fetchIssues } = await import('./sonar.js');
    issues = await fetchIssues({ projectKey: process.env.SONAR_PROJECT_KEY });
  }

  const checkpointPath = 'state/checkpoint.json';
  const state = await loadCheckpoint(checkpointPath);
  const runsDir = 'runs';

  await runCycle({ 
    issues, 
    state, 
    checkpointPath, 
    runsDir, 
    executeFixes 
  });

  if (!once) {
    console.log('Running once in demo/skeleton mode...');
  }
}

if (process.argv[1] === import.meta.url.replace(/^file:\/\//, '')) {
  main().catch(err => {
    console.error(err);
    process.exitCode = 1;
  });
}
