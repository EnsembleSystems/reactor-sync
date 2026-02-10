import fs from 'node:fs';
import type { Transform } from '../types/index.js';
import { get } from '../utils/object-path.js';

const FUNCTION_HEADER = '//==== START TRANSFORM CODE - DO NOT REMOVE ====';
const FUNCTION_FOOTER = '//==== END TRANSFORM CODE ====';

/**
 * Apply transforms to extract custom code from settings into separate files.
 * Used during the "write to disk" direction (toFiles).
 */
export function applyTransforms(
  transforms: Transform[],
  settings: Record<string, unknown>,
  localPath: string
): void {
  for (const transform of transforms) {
    const value = get(transform.propertyPath, settings);
    if (!value) continue;

    if (transform.type === 'function') {
      const params = transform.parameters ? transform.parameters.join(', ') : '';
      const wrapped = [
        FUNCTION_HEADER,
        `function (${params}) {`,
        FUNCTION_FOOTER,
        value,
        FUNCTION_HEADER,
        '}',
        FUNCTION_FOOTER,
      ].join('\n');

      fs.writeFileSync(`${localPath}/settings.${transform.propertyPath}.js`, wrapped);
    } else if (transform.type === 'file' || transform.type === 'customCode') {
      fs.writeFileSync(
        `${localPath}/settings.${transform.propertyPath}.js`,
        String(value)
      );
    } else if (transform.type === 'remove') {
      // remove transforms are intentionally skipped during write
    } else {
      console.error('Unrecognized transform type:', transform.type);
    }
  }
}
