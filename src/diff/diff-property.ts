import type Reactor from '@adobe/reactor-sdk';
import type { DiffResult, ResourceTypeName } from '../types/index.js';
import { DATA_DIR, emptyDiffResult } from '../types/index.js';
import { fromFile } from '../io/from-file.js';
import { compare } from './compare.js';
import { diffResource } from './diff-resource.js';

const RESOURCE_TYPES: ResourceTypeName[] = [
  'data_elements',
  'environments',
  'extensions',
  'rules',
  'rule_components',
];

/**
 * Diff the entire property: the property itself + all resource types.
 */
export async function diffProperty(
  propertyId: string,
  reactor: Reactor
): Promise<DiffResult> {
  const result = emptyDiffResult();
  const propertyPath = `./${DATA_DIR}/${propertyId}`;

  // Diff the property itself
  const local = await fromFile(`${propertyPath}/properties/${propertyId}`, reactor);
  const remote = (await reactor.getProperty(propertyId)).data;
  const comparison = compare(local, remote);
  result[comparison.result].push({
    type: local.type,
    id: local.id,
    path: propertyPath,
    details: comparison.details,
  });

  // Diff all resource types
  await Promise.all(
    RESOURCE_TYPES.map((type) => diffResource(type, propertyId, reactor, result))
  );

  return result;
}
