/**
 * Get a value from an object by dot-separated path.
 * e.g. get("a.b.c", { a: { b: { c: 42 } } }) → 42
 */
export function get(path: string, obj: Record<string, unknown>): unknown {
  const parts = path.split('.');
  let current: unknown = obj;

  for (const part of parts) {
    if (current == null || typeof current !== 'object') return '';
    current = (current as Record<string, unknown>)[part];
  }

  return current ?? '';
}

/**
 * Set a value on an object by dot-separated path, creating intermediate objects as needed.
 * e.g. set("a.b.c", obj, 42) sets obj.a.b.c = 42
 */
/**
 * Delete a value from an object by dot-separated path.
 * e.g. del("a.b.c", { a: { b: { c: 42 } } }) removes obj.a.b.c
 */
export function del(path: string, obj: Record<string, unknown>): void {
  const parts = path.split('.');
  let current: unknown = obj;

  for (let i = 0; i < parts.length - 1; i++) {
    if (current == null || typeof current !== 'object') return;
    current = (current as Record<string, unknown>)[parts[i]];
  }

  if (current != null && typeof current === 'object') {
    delete (current as Record<string, unknown>)[parts[parts.length - 1]];
  }
}

export function set(path: string, obj: Record<string, unknown>, value: unknown): void {
  const parts = path.split('.');
  let current = obj;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (i === parts.length - 1) {
      current[part] = value;
    } else {
      current[part] = (current[part] as Record<string, unknown>) ?? {};
      current = current[part] as Record<string, unknown>;
    }
  }
}
