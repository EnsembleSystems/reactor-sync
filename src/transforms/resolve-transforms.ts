import type Reactor from '@adobe/reactor-sdk';
import type { ResourceData, Transform } from '../types/index.js';

/**
 * Resolve transforms for a resource by fetching its extension package metadata.
 * This logic was duplicated in fromFile.js and toFiles.js — now unified here.
 */
export async function resolveTransforms(
  data: ResourceData,
  reactor: Reactor
): Promise<Transform[] | undefined> {
  if (data.type === 'data_elements') {
    return resolveDataElementTransforms(data, reactor);
  }
  if (data.type === 'extensions') {
    return resolveExtensionTransforms(data, reactor);
  }
  if (data.type === 'rule_components') {
    return resolveRuleComponentTransforms(data, reactor);
  }
  return undefined;
}

async function resolveDataElementTransforms(
  data: ResourceData,
  reactor: Reactor
): Promise<Transform[] | undefined> {
  const rel = data.relationships?.updated_with_extension_package;
  if (!rel?.data) return undefined;

  const extensionPackage = (await reactor.getExtensionPackage(rel.data.id)).data;
  const items = extensionPackage.attributes.data_elements as Array<{
    id: string;
    transforms?: Transform[];
  }>;
  const match = items?.find((item) => item.id === data.attributes.delegate_descriptor_id);
  return match?.transforms;
}

async function resolveExtensionTransforms(
  data: ResourceData,
  reactor: Reactor
): Promise<Transform[] | undefined> {
  const rel = data.relationships?.extension_package;
  if (!rel?.data) return undefined;

  const extensionPackage = (await reactor.getExtensionPackage(rel.data.id)).data;
  const config = extensionPackage.attributes.configuration as {
    transforms?: Transform[];
  } | undefined;
  return config?.transforms;
}

async function resolveRuleComponentTransforms(
  data: ResourceData,
  reactor: Reactor
): Promise<Transform[] | undefined> {
  const rel = data.relationships?.updated_with_extension_package;
  if (!rel?.data) return undefined;

  const extensionPackage = (await reactor.getExtensionPackage(rel.data.id)).data;
  const delegateId = data.attributes.delegate_descriptor_id as string;

  type ExtItem = { id: string; transforms?: Transform[] };
  let items: ExtItem[] | undefined;

  if (delegateId.includes('::actions::') && extensionPackage.attributes.actions) {
    items = extensionPackage.attributes.actions as ExtItem[];
  } else if (delegateId.includes('::events::') && extensionPackage.attributes.events) {
    items = extensionPackage.attributes.events as ExtItem[];
  } else if (delegateId.includes('::conditions::') && extensionPackage.attributes.conditions) {
    items = extensionPackage.attributes.conditions as ExtItem[];
  }

  const match = items?.find((item) => item.id === delegateId);
  return match?.transforms;
}
