import chalk from 'chalk';
import type { DiffResult } from '../types/index.js';
import { loadSettings } from '../config/settings.js';
import { getAccessToken } from '../auth/oauth.js';
import { createReactor } from '../reactor/client.js';
import { diffProperty } from '../diff/diff-property.js';

export async function runDiff(settingsPath: string): Promise<DiffResult> {
  const settings = loadSettings(settingsPath);
  const accessToken = await getAccessToken(settings.credentials);
  const reactor = createReactor(accessToken, settings.environment);
  return diffProperty(settings.propertyId, reactor);
}

export function printDiffResult(result: DiffResult): void {
  console.log(
    chalk.green.bold(
      `Added (${result.added.length}) ------------------------------------------------------------`
    )
  );
  for (const entry of result.added) {
    console.log(`  ${entry.path} (${entry.id})`);
  }

  console.log(
    chalk.yellow.bold(
      `Modified (${result.modified.length}) ---------------------------------------------------------`
    )
  );
  for (const entry of result.modified) {
    console.log(`  ${entry.path} (${entry.id})`);
    if (entry.details?.attributes) {
      for (const [attr, vals] of Object.entries(entry.details.attributes)) {
        console.log(
          `    - attributes.${attr}: ${chalk.greenBright(String(vals.local))} => ${chalk.redBright(String(vals.remote))}`
        );
      }
    }
  }

  console.log(
    chalk.red.bold(
      `Deleted (${result.deleted.length}) ----------------------------------------------------------`
    )
  );
  for (const entry of result.deleted) {
    console.log(`  ${entry.path} (${entry.id})`);
  }

  console.log(
    chalk.blue.bold(
      `Behind (${result.behind.length}) -----------------------------------------------------------`
    )
  );
  for (const entry of result.behind) {
    console.log(`  ${entry.path} (${entry.id})`);
    if (entry.details?.attributes) {
      for (const [attr, vals] of Object.entries(entry.details.attributes)) {
        console.log(
          `    - attributes.${attr}: ${chalk.greenBright(String(vals.local))} => ${chalk.redBright(String(vals.remote))}`
        );
      }
    }
  }

  console.log(
    chalk.blue.bold(
      `Unchanged (${result.unchanged.length}) --------------------------------------------------------`
    )
  );
}
