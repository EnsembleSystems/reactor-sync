import { loadSettings } from '../config/settings.js';
import { getAccessToken } from '../auth/oauth.js';
import { createReactor } from '../reactor/client.js';
import { diffProperty } from '../diff/diff-property.js';
import { fromFile } from '../io/from-file.js';
import { toFiles } from '../io/to-files.js';
import { updateResourceOrExtension } from '../sync/update-resource.js';
import { toMethodName } from '../utils/resource-name.js';
import type { ResourceData } from '../types/index.js';

export async function runSync(
  settingsPath: string,
  options: { modified?: boolean; behind?: boolean }
): Promise<void> {
  const settings = loadSettings(settingsPath);
  const accessToken = await getAccessToken(settings.credentials);
  const reactor = createReactor(accessToken, settings.environment);
  const result = await diffProperty(settings.propertyId, reactor);

  const shouldSyncModified = !options.behind || options.modified;
  const shouldSyncBehind = !options.modified || options.behind;

  // Sync modified: push local changes to Launch
  if (shouldSyncModified && result.modified.length > 0) {
    console.log('Syncing Modified.');

    for (const entry of result.modified) {
      const local = await fromFile(entry.path, reactor);
      const updated = await updateResourceOrExtension(reactor, local);
      await toFiles(updated, settings.propertyId, reactor);
    }
  }

  // Sync behind: pull remote changes locally
  if (shouldSyncBehind && result.behind.length > 0) {
    console.log('Syncing behind.');

    for (const entry of result.behind) {
      const resourceName = toMethodName(entry.type, true);
      const getMethod = `get${resourceName}` as keyof typeof reactor;
      const response = await (reactor[getMethod] as Function)(entry.id);
      await toFiles(response.data as ResourceData, settings.propertyId, reactor);
    }
  }
}
