import type Reactor from '@adobe/reactor-sdk';
import type { ResourceData, ResourceTypeName } from '../types/index.js';
import { PAGE_PARAMS } from '../types/index.js';
import { loadSettings } from '../config/settings.js';
import { getAccessToken } from '../auth/oauth.js';
import { createReactor } from '../reactor/client.js';
import { toFiles } from '../io/to-files.js';
import { toMethodName } from '../utils/resource-name.js';
import { createSpinner } from '../utils/spinner.js';

const PULL_RESOURCE_TYPES: (ResourceTypeName | 'property')[] = [
  'data_elements',
  'extensions',
  'rules',
  'rule_components',
  'environments',
];

export async function runPull(settingsPath: string): Promise<void> {
  const settings = loadSettings(settingsPath);
  const accessToken = await getAccessToken(settings.credentials);
  const reactor = createReactor(accessToken, settings.environment);

  const spinner = createSpinner('Pulling Resources', 'blue');
  spinner.start();

  try {
    // Pull the property itself
    const property = (await reactor.getProperty(settings.propertyId)).data;
    await toFiles(property, settings.propertyId, reactor);

    // Pull all resource types
    for (const type of PULL_RESOURCE_TYPES) {
      if (type === 'rule_components') {
        await pullRuleComponents(settings.propertyId, reactor);
      } else {
        await pullResourceType(type, settings.propertyId, reactor);
      }
    }
  } finally {
    spinner.stop();
  }
}

async function pullResourceType(
  type: ResourceTypeName | 'property',
  propertyId: string,
  reactor: Reactor
): Promise<void> {
  const resourceName = toMethodName(type);
  const listMethod = `list${resourceName}ForProperty` as keyof Reactor;
  const response = await (reactor[listMethod] as Function)(propertyId, PAGE_PARAMS);
  const resources: ResourceData[] = response.data;

  await Promise.all(
    resources.map((resource) => toFiles(resource, propertyId, reactor))
  );
}

async function pullRuleComponents(
  propertyId: string,
  reactor: Reactor
): Promise<void> {
  const rules = (await reactor.listRulesForProperty(propertyId, PAGE_PARAMS)).data;

  for (const rule of rules as ResourceData[]) {
    const response = await reactor.listRuleComponentsForRule(rule.id, PAGE_PARAMS);
    const components: ResourceData[] = response.data;

    await Promise.all(
      components.map((component) => toFiles(component, propertyId, reactor))
    );
  }
}
