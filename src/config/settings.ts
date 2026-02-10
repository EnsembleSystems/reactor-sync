import fs from 'node:fs';
import type { Settings, LegacySettings } from '../types/index.js';

function isLegacySettings(raw: Record<string, unknown>): boolean {
  return 'integration' in raw || (
    typeof raw.environment === 'object' &&
    raw.environment !== null &&
    'jwt' in (raw.environment as Record<string, unknown>)
  );
}

export function loadSettings(settingsPath: string): Settings {
  if (!fs.existsSync(settingsPath)) {
    throw new Error(`Settings file does not exist at: ${settingsPath}`);
  }

  const raw = JSON.parse(fs.readFileSync(settingsPath, 'utf8')) as Record<string, unknown>;

  // Detect legacy JWT format and print migration instructions
  if (isLegacySettings(raw)) {
    const legacy = raw as unknown as LegacySettings;
    console.error(
      '\n' +
      '========================================================\n' +
      '  MIGRATION REQUIRED: JWT credentials detected.\n' +
      '  Adobe removed JWT (Service Account) auth in Jan 2025.\n' +
      '  Please migrate to OAuth Server-to-Server credentials.\n' +
      '\n' +
      '  Update your .reactor-settings.json to:\n' +
      '  {\n' +
      `    "propertyId": "${legacy.propertyId || 'PR...'}",\n` +
      '    "credentials": {\n' +
      `      "clientId": "${legacy.integration?.clientId || '...'}",\n` +
      '      "clientSecret": "YOUR_NEW_CLIENT_SECRET",\n' +
      '      "orgId": "YOUR_ORG_ID@AdobeOrg",\n' +
      '      "scopes": ["openid", "AdobeID", "read_organizations"]\n' +
      '    },\n' +
      '    "environment": {\n' +
      `      "reactorUrl": "${legacy.environment?.reactorUrl || 'https://reactor.adobe.io'}"\n` +
      '    }\n' +
      '  }\n' +
      '========================================================\n'
    );
    throw new Error('JWT credentials are no longer supported. See migration instructions above.');
  }

  // Validate required fields
  if (!raw.propertyId || typeof raw.propertyId !== 'string') {
    throw new Error('Settings file missing "propertyId" property.');
  }

  const credentials = raw.credentials as Record<string, unknown> | undefined;
  if (!credentials) {
    throw new Error('Settings file missing "credentials" property.');
  }
  if (!credentials.clientId) {
    throw new Error('Settings file missing "credentials.clientId" property.');
  }
  if (!credentials.clientSecret) {
    throw new Error('Settings file missing "credentials.clientSecret" property.');
  }
  if (!credentials.orgId) {
    throw new Error('Settings file missing "credentials.orgId" property.');
  }
  if (!Array.isArray(credentials.scopes) || credentials.scopes.length === 0) {
    throw new Error('Settings file missing "credentials.scopes" array.');
  }

  const environment = raw.environment as Record<string, unknown> | undefined;
  if (!environment) {
    throw new Error('Settings file missing "environment" property.');
  }
  if (!environment.reactorUrl) {
    throw new Error('Settings file missing "environment.reactorUrl" property.');
  }

  return raw as unknown as Settings;
}
