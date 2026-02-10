import type { Transform } from '../types/index.js';
import { set } from '../utils/object-path.js';

const TRANSFORM_REGEX =
  /\s?\/\/==== START TRANSFORM CODE - DO NOT REMOVE ====[\s\S]*?\/\/==== END TRANSFORM CODE ====\s?/gm;

/**
 * Reverse-apply a transform: given a file's contents and its transform metadata,
 * inject the value back into the settings object.
 * Used during the "read from disk" direction (fromFile).
 */
export function reverseTransform(
  transform: Transform,
  fileContent: string,
  settings: Record<string, unknown>
): void {
  let value = fileContent;

  if (transform.type === 'function') {
    // Strip the auto-generated function wrapper
    value = value.replace(TRANSFORM_REGEX, '');
  }
  // 'file', 'customCode', 'remove' — no content transformation needed

  set(transform.propertyPath, settings, value);
}
