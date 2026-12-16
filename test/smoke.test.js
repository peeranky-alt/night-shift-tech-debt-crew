import test from 'node:test';
import assert from 'node:assert/strict';
import { triageIssues } from '../src/triage.js';
import { normaliseIssues } from '../src/sonar.js';
import { loadCheckpoint, saveCheckpoint } from '../src/checkpoint.js';
import { fixBrief } from '../src/handoff.js';
import { buildMorningReport } from '../src/report.js';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

test('triage scoring and lanes', () => {
  const issues = [{ severity: 'BLOCKER', type: 'VULNERABILITY' }];
  const triaged = triageIssues(issues);
  assert.equal(triaged[0].score, 70); // 50 + 20
  assert.equal(triaged[0].lane, 'fix-now');
});

test('normaliseIssues defaults', () => {
  const raw = { issues: [{ key: '1' }] };
  const n = normaliseIssues(raw);
  assert.equal(n[0].severity, 'INFO');
});

test('checkpoint round-trip', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'crew-test-'));
  const path = join(tmp, 'checkpoint.json');
  const state = { version: 1, runs: 0, processed: {} };
  await saveCheckpoint(path, state);
  const loaded = await loadCheckpoint(path);
  assert.equal(loaded.version, 1);
  await rm(tmp, { recursive: true });
});

test('fixBrief contains key', () => {
  const brief = fixBrief({ key: 'TST-1', rule: 'R', severity: 'M', type: 'B', component: 'C', line: 1, message: 'M' });
  assert.ok(brief.includes('TST-1'));
});

test('buildMorningReport contains info', () => {
  const report = buildMorningReport({ runs: 1, processed: { 'A': 1 } }, [{ key: 'A', severity: 'INFO', lane: 'backlog', message: 'Hi' }]);
  assert.ok(report.includes('backlog'));
  assert.ok(report.includes('1'));
});
