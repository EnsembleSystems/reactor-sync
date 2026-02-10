import fs from 'node:fs';
import type Reactor from '@adobe/reactor-sdk';
import type { ResourceTypeName, DiffResult, ResourceData } from '../types/index.js';
import { DATA_DIR, RESOURCE_TYPE_CONFIG, PAGE_PARAMS } from '../types/index.js';
import { fromFile } from '../io/from-file.js';
import { compare } from './compare.js';
import { createSpinner } from '../utils/spinner.js';

/**
 * Generic diff for ANY resource type. Replaces the 5 separate diff files
 * (dataElements.js, extensions.js, environments.js, rules.js, ruleComponents.js).
 */
export async function diffResource(
  type: ResourceTypeName,
  propertyId: string,
  reactor: Reactor,
  result: DiffResult
): Promise<void> {
  const config = RESOURCE_TYPE_CONFIG[type];
  const spinner = createSpinner(config.spinnerLabel, config.spinnerColor);
  spinner.start();

  try {
    const propertyPath = `./${DATA_DIR}/${propertyId}`;
    const resourcePath = `${propertyPath}/${config.directory}`;

    // Get local files
    let files: string[] = [];
    if (fs.existsSync(resourcePath)) {
      files = fs.readdirSync(resourcePath);
    }

    // Get remote resources
    let remotes: ResourceData[];

    if (type === 'rule_components') {
      // Special case: rule_components are listed per-rule
      remotes = await listAllRuleComponents(propertyId, reactor);
    } else {
      const listMethod = config.listMethod as keyof Reactor;
      const response = await (reactor[listMethod] as Function)(propertyId, PAGE_PARAMS);
      remotes = response.data;
    }

    // Compare locals against remotes
    for (const file of files) {
      if (!file.startsWith(config.idPrefix)) continue;

      const localPath = `${resourcePath}/${file}`;
      const local = await fromFile(localPath, reactor);
      const remote = remotes.find((r) => local.id === r.id) ?? null;

      const comparison = compare(local, remote);
      result[comparison.result].push({
        type: local.type,
        id: local.id,
        path: localPath,
        details: comparison.details,
      });
    }

    // Find remotes that don't exist locally
    for (const remote of remotes) {
      if (!files.includes(remote.id)) {
        const comparison = compare(null, remote);
        result[comparison.result].push({
          type: remote.type,
          id: remote.id,
          path: `${resourcePath}/${remote.id}`,
          details: comparison.details,
        });
      }
    }
  } finally {
    spinner.stop();
  }
}

/**
 * List all rule components across all rules for a property.
 * Fixes the bug in the original code where Promise.all was never awaited.
 */
async function listAllRuleComponents(
  propertyId: string,
  reactor: Reactor
): Promise<ResourceData[]> {
  const rules = (await reactor.listRulesForProperty(propertyId, PAGE_PARAMS)).data;
  const results = await Promise.all(
    rules.map((rule: ResourceData) =>
      reactor.listRuleComponentsForRule(rule.id, PAGE_PARAMS).then((r: { data: ResourceData[] }) => r.data)
    )
  );
  return results.flat();
}
