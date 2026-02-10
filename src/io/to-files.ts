import fs from 'node:fs';
import type Reactor from '@adobe/reactor-sdk';
import type { ResourceData } from '../types/index.js';
import { DATA_DIR } from '../types/index.js';
import { resolveTransforms } from '../transforms/resolve-transforms.js';
import { applyTransforms } from '../transforms/apply-transforms.js';
import { del } from '../utils/object-path.js';

/**
 * Write a resource to the local filesystem, extracting custom code
 * into separate files via transforms.
 *
 * Each piece of data is written to exactly one place:
 *   - data.json: resource metadata (settings excluded)
 *   - settings.json: settings object (transformed properties excluded)
 *   - settings.{property}.js: extracted custom code
 */
export async function toFiles(
  data: ResourceData,
  propertyId: string,
  reactor: Reactor
): Promise<void> {
  const propertyPath = `./${DATA_DIR}/${propertyId}`;
  const localPath = `${propertyPath}/${data.type}/${data.id}`;
  // Ensure directory exists
  fs.mkdirSync(localPath, { recursive: true });

  // Process settings and transforms
  if (data.attributes.settings) {
    const settings = JSON.parse(data.attributes.settings as string) as Record<string, unknown>;

    const transforms = await resolveTransforms(data, reactor);
    if (transforms) {
      applyTransforms(transforms, settings, localPath);
      // Remove transformed properties from settings.json — the .js files are the source of truth
      for (const transform of transforms) {
        del(transform.propertyPath, settings);
      }
    }

    fs.writeFileSync(`${localPath}/settings.json`, JSON.stringify(settings, null, '  '));
  }

  // Write data.json without settings — settings.json is the source of truth
  const dataWithoutSettings = structuredClone(data);
  delete dataWithoutSettings.attributes.settings;
  fs.writeFileSync(`${localPath}/data.json`, JSON.stringify(dataWithoutSettings, null, '  '));
}
