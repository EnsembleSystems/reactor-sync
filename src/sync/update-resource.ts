import type Reactor from '@adobe/reactor-sdk';
import type { ResourceData } from '../types/index.js';
import { toMethodName } from '../utils/resource-name.js';

/**
 * Update an extension via the Reactor API.
 */
async function updateExtension(reactor: Reactor, local: ResourceData): Promise<ResourceData> {
  const response = await reactor.updateExtension(local.id, {
    data: {
      id: local.id,
      type: local.type,
      attributes: local.attributes,
      relationships: local.relationships,
    },
  });
  return response.data;
}

/**
 * Update a non-extension resource and optionally create a revision.
 * Fixes the original bug: `'Extension' || 'DataElement'` always evaluated to 'Extension'.
 * Now uses proper === checks.
 */
async function updateResource(reactor: Reactor, local: ResourceData): Promise<ResourceData> {
  const resourceName = toMethodName(local.type, true);
  const updateMethod = `update${resourceName}` as keyof Reactor;
  const response = await (reactor[updateMethod] as Function)({
    id: local.id,
    type: local.type,
    attributes: local.attributes,
  });

  // Revise extensions and data elements after update
  if (resourceName === 'Extension' || resourceName === 'DataElement') {
    const reviseMethod = `revise${resourceName}` as keyof Reactor;
    await (reactor[reviseMethod] as Function)(local.id);
  }

  return response.data;
}

/**
 * Update a resource — dispatches to extension-specific or generic update.
 */
export async function updateResourceOrExtension(
  reactor: Reactor,
  local: ResourceData
): Promise<ResourceData> {
  if (local.type === 'extensions') {
    return updateExtension(reactor, local);
  }
  return updateResource(reactor, local);
}
