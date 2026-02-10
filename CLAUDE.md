# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

```bash
npm run build          # Build dist/cli.js (single ESM bundle with shebang)
npm run dev            # Build in watch mode
npx tsc --noEmit       # Type-check without emitting
node dist/cli.js --help  # Run the built CLI
```

No test runner or linter is configured.

## Architecture

TypeScript CLI tool that syncs Adobe Launch (AEP Tags) resources between a local filesystem and the Reactor API. Built with tsup into a single ESM bundle (`dist/cli.js`).

### Data Flow

```
cli.ts (yargs)
  └─ commands/{diff,sync,pull}.ts
       ├─ config/settings.ts      → loads .reactor-settings.json, detects legacy JWT
       ├─ auth/oauth.ts           → OAuth S2S token via Adobe IMS
       ├─ reactor/client.ts       → initializes @adobe/reactor-sdk
       └─ diff/diff-property.ts   → orchestrates diff across all resource types
            └─ diff/diff-resource.ts  → generic diff driven by RESOURCE_TYPE_CONFIG
                 ├─ io/from-file.ts   → reads resource dirs from disk
                 ├─ io/to-files.ts    → writes resource dirs to disk
                 └─ diff/compare.ts   → attribute-level comparison
```

### Key Pattern: RESOURCE_TYPE_CONFIG

Defined in `src/types/resource.ts`. This map is the single source of truth for the 5 resource types (`data_elements`, `extensions`, `environments`, `rules`, `rule_components`). Each entry specifies `directory`, `idPrefix`, `listMethod`, `spinnerLabel`, and `spinnerColor`. The generic `diffResource()` function in `src/diff/diff-resource.ts` uses this config to handle all types — adding a new resource type only requires a new entry in this map.

`rule_components` is a special case: they're listed per-rule (nested API call) rather than directly per-property.

### Transform System

Extensions define transforms that extract custom code from JSON settings into separate `.js` files on disk. Three modules handle this:

- **`transforms/resolve-transforms.ts`** — fetches extension package metadata from the API to determine which transforms apply (unified from previously duplicated logic)
- **`transforms/apply-transforms.ts`** — extracts code to `settings.{propertyPath}.js` files (write direction)
- **`transforms/reverse-transforms.ts`** — re-injects code from files back into settings JSON (read direction)

Transform types: `function` (wrapped with markers), `file`/`customCode` (raw), `remove` (skipped).

### Local File Layout

Resources are stored under the `data/` directory as `data/{propertyId}/{resourceType}/{resourceId}/` with `data.json`, optional `settings.json`, and extracted `settings.*.js` files. Sanitized symlinks provide human-readable directory names. The base directory is defined by the `DATA_DIR` constant in `src/types/resource.ts`.

### SDK Method Dispatch

`utils/resource-name.ts` converts API type names (e.g. `data_elements`) to SDK method name segments (e.g. `DataElement`). Methods are called dynamically: `reactor[`list${name}ForProperty`]()`.

### Type Declarations

`@adobe/reactor-sdk` has no TypeScript types. Custom declarations live in `src/types/reactor-sdk.d.ts`. The `[key: string]: any` index signature allows dynamic method access.
