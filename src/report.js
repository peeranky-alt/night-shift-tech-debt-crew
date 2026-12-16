import { readFile, writeFile } from 'node:fs/promises';

export function buildMorningReport(state, triaged) {
  const date = new Date().toLocaleDateString();
  const processedKeys = Object.keys(state.processed);
  const laneCounts = triaged.reduce((acc, issue) => {
    acc[issue.lane] = (acc[issue.lane] || 0) + 1;
    return acc;
  }, {});
  const sevCounts = triaged.reduce((acc, issue) => {
    acc[issue.severity] = (acc[issue.severity] || 0) + 1;
    return acc;
  }, {});

  let table = '| Key | Severity | Lane | Message |\n|---|---|---|---|\n';
  triaged.slice(0, 10).forEach(i => {
    table += `| ${i.key} | ${i.severity} | ${i.lane} | ${i.message} |\n`;
  });

  return `# Morning Report - ${date}
- Total runs: ${state.runs}
- Processed issues: ${processedKeys.length}

## Counts per lane
${Object.entries(laneCounts).map(([l, c]) => `- ${l}: ${c}`).join('\n')}

## Counts per severity
${Object.entries(sevCounts).map(([s, c]) => `- ${s}: ${c}`).join('\n')}

## Top 10 Issues
${table}

## Next Steps
- Review fix-now items
- Monitor tonight items
`;
}

if (process.argv[1] === import.meta.url.replace(/^file:\/\//, '')) {
  try {
    const { loadCheckpoint } = await import('./checkpoint.js');
    const state = await loadCheckpoint('state/checkpoint.json');
    const report = buildMorningReport(state, []);
    await writeFile('runs/morning-report.md', report);
    console.log('Morning report written to runs/morning-report.md');
  } catch (err) {
    console.error(err);
  }
}
