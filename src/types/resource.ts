import type Reactor from '@adobe/reactor-sdk';

// Resource type identifiers as used in the Reactor API
export type ResourceTypeName =
  | 'data_elements'
  | 'extensions'
  | 'environments'
  | 'rules'
  | 'rule_components';

// ID prefixes that correspond to each resource type
export type IdPrefix = 'DE' | 'EX' | 'EN' | 'RL' | 'RC';

// Spinner color options
export type SpinnerColor = 'red' | 'magenta' | 'yellow' | 'blue' | 'green';

export interface ResourceTypeConfig {
  directory: string;
  idPrefix: IdPrefix;
  listMethod: string;
  spinnerLabel: string;
  spinnerColor: SpinnerColor;
}

export const RESOURCE_TYPE_CONFIG: Record<ResourceTypeName, ResourceTypeConfig> = {
  data_elements: {
    directory: 'data_elements',
    idPrefix: 'DE',
    listMethod: 'listDataElementsForProperty',
    spinnerLabel: 'Diffing Data Elements',
    spinnerColor: 'red',
  },
  extensions: {
    directory: 'extensions',
    idPrefix: 'EX',
    listMethod: 'listExtensionsForProperty',
    spinnerLabel: 'Diffing Extensions',
    spinnerColor: 'magenta',
  },
  environments: {
    directory: 'environments',
    idPrefix: 'EN',
    listMethod: 'listEnvironmentsForProperty',
    spinnerLabel: 'Diffing Environments',
    spinnerColor: 'yellow',
  },
  rules: {
    directory: 'rules',
    idPrefix: 'RL',
    listMethod: 'listRulesForProperty',
    spinnerLabel: 'Diffing Rules',
    spinnerColor: 'blue',
  },
  rule_components: {
    directory: 'rule_components',
    idPrefix: 'RC',
    listMethod: 'listRuleComponentsForRule',
    spinnerLabel: 'Diffing Rule Components',
    spinnerColor: 'green',
  },
};

// Default directory for storing pulled/synced resources
export const DATA_DIR = 'data';

// Page size for API requests (Reactor API limitation)
export const PAGE_SIZE = 999;
export const PAGE_PARAMS = { 'page[size]': PAGE_SIZE } as const;

// Comparison result types
export type ComparisonResult = 'added' | 'modified' | 'deleted' | 'behind' | 'unchanged';

export interface ComparisonDetails {
  attributes?: Record<string, { local: unknown; remote: unknown }>;
}

export interface Comparison {
  result: ComparisonResult;
  details?: ComparisonDetails;
}

export interface DiffEntry {
  type: string;
  id: string;
  path: string;
  details?: ComparisonDetails;
}

export interface DiffResult {
  added: DiffEntry[];
  modified: DiffEntry[];
  deleted: DiffEntry[];
  behind: DiffEntry[];
  unchanged: DiffEntry[];
}

export function emptyDiffResult(): DiffResult {
  return { added: [], modified: [], deleted: [], behind: [], unchanged: [] };
}

// Resource data shape from the Reactor API
export interface ResourceData {
  id: string;
  type: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, { data?: { id: string; type: string } | null }>;
}

// Transform types from extension packages
export type TransformType = 'function' | 'file' | 'customCode' | 'remove';

export interface Transform {
  type: TransformType;
  propertyPath: string;
  parameters?: string[];
}

// Settings file shapes
export interface OAuthCredentials {
  clientId: string;
  clientSecret: string;
  orgId: string;
  scopes: string[];
}

export interface EnvironmentConfig {
  reactorUrl: string;
}

export interface Settings {
  propertyId: string;
  credentials: OAuthCredentials;
  environment: EnvironmentConfig;
}

// Legacy JWT settings shape (for detection/migration message)
export interface LegacySettings {
  propertyId: string;
  integration?: {
    clientId: string;
    clientSecret: string;
    payload: Record<string, unknown>;
    privateKey: string;
  };
  environment?: {
    reactorUrl: string;
    jwt: string;
  };
}

// CLI args
export interface CliArgs {
  settings?: string;
  modified?: boolean;
  behind?: boolean;
}

// Runtime context passed through commands
export interface CommandContext {
  propertyId: string;
  reactor: Reactor;
  environment: EnvironmentConfig;
  accessToken: string;
}
