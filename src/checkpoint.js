import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { rename } from 'node:fs/promises';

export async function loadCheckpoint(path) {
  try {
    const data = await readFile(path, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      const now = new Date().toISOString();
      return { version: 1, startedAt: now, updatedAt: now, processed: {}, runs: 0 };
    }
    throw err;
  }
}

export async function saveCheckpoint(path, state) {
  state.updatedAt = new Date().toISOString();
  await mkdir(dirname(path), { recursive: true });
  const tempPath = `${path}.tmp`;
  await writeFile(tempPath, JSON.stringify(state, null, 2));
  await rename(tempPath, path);
}
