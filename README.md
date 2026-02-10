# reactor-sync

Command line tool for syncing Adobe Launch (AEP Tags) configuration between a local filesystem and the Reactor API.

Forked from the archived Adobe tool and modernized: rewritten in TypeScript, migrated from deprecated JWT auth to OAuth Server-to-Server, dependencies updated, and code deduplicated.

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- An Adobe Developer Console project with **OAuth Server-to-Server** credentials that have access to the Reactor (Launch) APIs
- An existing Launch property to sync with

## Configuration

Create a `.reactor-settings.json` file in your project root (see [`.reactor-settings.example.json`](.reactor-settings.example.json) for reference):

```json
{
  "propertyId": "PR1234567890abcdef",
  "credentials": {
    "clientId": "your-client-id",
    "clientSecret": "your-client-secret",
    "orgId": "YOUR_ORG_ID@AdobeOrg",
    "scopes": ["openid", "AdobeID", "read_organizations"]
  },
  "environment": {
    "reactorUrl": "https://reactor.adobe.io"
  }
}
```

| Field | Description |
|---|---|
| `propertyId` | The Launch property ID (starts with `PR`) |
| `credentials.clientId` | OAuth client ID from Adobe Developer Console |
| `credentials.clientSecret` | OAuth client secret |
| `credentials.orgId` | Your Adobe Org ID (ends with `@AdobeOrg`) |
| `credentials.scopes` | OAuth scopes required for Reactor API access |
| `environment.reactorUrl` | Reactor API base URL |

> **Migrating from JWT?** The old JWT (Service Account) auth was removed by Adobe in January 2025. If you have an old settings file with `integration` and `environment.jwt` fields, the tool will detect it and print migration instructions.

## Commands

### sync (default)

```
reactor-sync sync [--settings path] [--modified] [--behind]
```

Diffs the `data/` directory against Launch, then pushes local changes and pulls remote changes to get them in sync.

- `--modified` — only push local modifications up to Launch
- `--behind` — only pull remote changes down from Launch

### diff

```
reactor-sync diff [--settings path]
```

Shows differences between local files in `data/` and Launch without making any changes. Useful to preview what `sync` would do.

### pull

```
reactor-sync pull [--settings path]
```

Downloads all resources from the Launch property and writes them to the `data/` directory as JSON files.

### Options

| Option | Description |
|---|---|
| `--settings <path>` | Path to settings file (default: `./.reactor-settings.json`) |
| `-h, --help` | Show help |
| `--version` | Show version number |

## Local File Layout

All resources are stored under the `data/` directory:

```
data/
  {propertyId}/
    data.json
    settings.json
    data_elements/
      DE123456/
        data.json
        settings.json
        settings.*.js          # extracted custom code
      _human_readable_name/    # symlink
    extensions/
    rules/
    rule_components/
    environments/
```

## Development

### Setup

```bash
npm install
```

### Build

```bash
npm run build
```

Produces `dist/cli.js` — a single ESM bundle with shebang, ready to run directly.

### Run locally

```bash
# After building
node dist/cli.js --help
node dist/cli.js diff --settings .reactor-settings.json
node dist/cli.js pull --settings .reactor-settings.json
node dist/cli.js sync --settings .reactor-settings.json
```

### Watch mode

```bash
npm run dev
```

### Project structure

```
src/
  cli.ts                        # CLI entry point (yargs)
  types/
    resource.ts                 # Types, interfaces, RESOURCE_TYPE_CONFIG map
    reactor-sdk.d.ts            # Type declarations for @adobe/reactor-sdk
  auth/
    oauth.ts                    # OAuth Server-to-Server token
  config/
    settings.ts                 # Load/validate .reactor-settings.json
  reactor/
    client.ts                   # Initialize @adobe/reactor-sdk
  commands/
    diff.ts                     # Diff command handler
    sync.ts                     # Sync command handler
    pull.ts                     # Pull command handler
  diff/
    compare.ts                  # Core local-vs-remote comparison
    diff-resource.ts            # Generic diff for any resource type
    diff-property.ts            # Orchestrator across all resource types
  sync/
    update-resource.ts          # Push a resource to Launch
  io/
    from-file.ts                # Read resource from local disk
    to-files.ts                 # Write resource to local disk
    read-json.ts                # Typed JSON file reader
  transforms/
    resolve-transforms.ts       # Determine transforms from extension package
    apply-transforms.ts         # Extract custom code to files (write)
    reverse-transforms.ts       # Re-inject custom code from files (read)
  utils/
    resource-name.ts            # Resource type to SDK method name
    object-path.ts              # get/set by dot-path on objects
    spinner.ts                  # Thin ora wrapper
```

## Contributing

Contributions are welcomed! Read the [Contributing Guide](CONTRIBUTING.md) for more information.

## License

This project is licensed under the Apache V2 License. See [LICENSE](LICENSE.md) for more information.
