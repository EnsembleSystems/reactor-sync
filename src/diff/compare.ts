import type { Comparison, ResourceData } from '../types/index.js';

/**
 * Compare local and remote resource attributes to determine sync status.
 */
export function compare(
  local: ResourceData | null,
  remote: ResourceData | null
): Comparison {
  const localExists = local?.attributes != null;
  const remoteExists = remote?.attributes != null;

  if (localExists && !remoteExists) {
    return { result: 'added' };
  }

  if (!localExists && remoteExists) {
    return { result: 'behind' };
  }

  if (!local || !remote) {
    return { result: 'unchanged' };
  }

  let same = true;
  const details: Record<string, { local: unknown; remote: unknown }> = {};

  for (const attribute of Object.keys(local.attributes)) {
    let localVal = local.attributes[attribute];
    let remoteVal = remote.attributes[attribute];

    // Normalize settings JSON to handle unicode escape differences
    if (attribute === 'settings') {
      if (localVal != null) {
        localVal = JSON.stringify(JSON.parse(localVal as string));
      }
      if (remoteVal != null) {
        remoteVal = JSON.stringify(JSON.parse(remoteVal as string));
      }
    }

    const localType = typeof localVal;
    const remoteType = typeof remoteVal;

    if (
      localType !== remoteType ||
      JSON.stringify(localVal) !== JSON.stringify(remoteVal)
    ) {
      same = false;
      details[attribute] = { local: localVal, remote: remoteVal };
    }
  }

  if (!same) {
    const localDate = new Date(local.attributes.updated_at as string);
    const remoteDate = new Date(remote.attributes.updated_at as string);

    if (remoteDate > localDate) {
      return { result: 'behind', details: { attributes: details } };
    }
    return { result: 'modified', details: { attributes: details } };
  }

  return { result: 'unchanged' };
}
