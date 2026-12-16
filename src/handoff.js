import { writeFile, mkdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';

const execFileAsync = promisify(execFile);

export function fixBrief(issue) {
  return `# Issue: ${issue.key}
Rule: ${issue.rule}
Severity: ${issue.severity}
Type: ${issue.type}
Component: ${issue.component}
Line: ${issue.line}

${issue.message}

### Instructions
Please analyze this issue and make the smallest possible fix. Run the tests afterwards to verify.`;
}

export async function writeHandoff(dir, issue) {
  await mkdir(dir, { recursive: true });
  const filename = issue.key.replace(/[^a-zA-Z0-9]/g, '-') + '.md';
  const path = join(dir, filename);
  await writeFile(path, fixBrief(issue));
  return path;
}

export async function maybeRunTirion(briefPath, options) {
  if (!options.enabled) {
    return { ran: false, reason: "fix execution not enabled" };
  }
  
  try {
    const brief = await import('node:fs/promises').then(fs => fs.readFile(briefPath, 'utf8'));
    const bin = options.bin || "tirion";
    await execFileAsync(bin, ["--mode", "build", "--prompt", brief], { timeout: 600000 });
    return { ran: true };
  } catch (err) {
    return { ran: false, reason: err.message };
  }
}
