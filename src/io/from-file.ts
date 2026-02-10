import fs from 'node:fs';
import type Reactor from '@adobe/reactor-sdk';
import type { ResourceData, Transform } from '../types/index.js';
import { readJson } from './read-json.js';
import { resolveTransforms } from '../transforms/resolve-transforms.js';
import { reverseTransform } from '../transforms/reverse-transforms.js';

/**
 * Read a resource from the local filesystem and reconstruct its data,
 * including re-injecting any transformed custom code from separate files.
 */
export async function fromFile(path: string, reactor: Reactor): Promise<ResourceData> {
  const stats = fs.statSync(path);
  if (!stats.isDirectory()) {
    throw new Error(`${path} is not a directory.`);
  }

  const dataPath = `${path}/data.json`;
  const settingsPath = `${path}/settings.json`;

  const data = readJson<ResourceData>(dataPath);
  const transforms = await resolveTransforms(data, reactor);

  if (fs.existsSync(settingsPath)) {
    const settings = readJson<Record<string, unknown>>(settingsPath);
    const files = fs.readdirSync(path);

    for (const file of files) {
      if (file === 'data.json' || file === 'settings.json') continue;

      const filePath = `${path}/${file}`;
      const value = fs.readFileSync(filePath, 'utf8');

      if (transforms) {
        const transform = transforms.find(
          (t: Transform) => file === `settings.${t.propertyPath}.js`
        );
        if (transform) {
          reverseTransform(transform, value, settings);
        }
      }
    }

    data.attributes.settings = JSON.stringify(settings);
  }

  return data;
}
