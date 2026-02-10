import fs from 'node:fs';

export function readJson<T = unknown>(path: string): T {
  if (!fs.existsSync(path)) {
    throw new Error(`File ${path} does not exist.`);
  }
  return JSON.parse(fs.readFileSync(path, 'utf8')) as T;
}
