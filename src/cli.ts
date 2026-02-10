import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { runDiff, printDiffResult } from './commands/diff.js';
import { runSync } from './commands/sync.js';
import { runPull } from './commands/pull.js';

yargs(hideBin(process.argv))
  .usage('Usage: $0 <command> [options]')
  .command(
    ['sync', '$0'],
    'Run a diff on the local file system and Adobe Launch and then sync.',
    (yargs) =>
      yargs
        .option('modified', {
          type: 'boolean',
          describe: 'Sync only "modified" changes up to Launch.',
        })
        .option('behind', {
          type: 'boolean',
          describe: 'Sync only "behind" changes down from Launch.',
        }),
    async (argv) => {
      const settingsPath = (argv.settings as string) || './.reactor-settings.json';
      await runSync(settingsPath, {
        modified: argv.modified,
        behind: argv.behind,
      });
    }
  )
  .command(
    'pull',
    'Pull down all resources and write them as JSON locally.',
    () => {},
    async (argv) => {
      const settingsPath = (argv.settings as string) || './.reactor-settings.json';
      await runPull(settingsPath);
    }
  )
  .command(
    'diff',
    'Diff what exists on the local file system with what exists in Adobe Launch.',
    () => {},
    async (argv) => {
      const settingsPath = (argv.settings as string) || './.reactor-settings.json';
      const result = await runDiff(settingsPath);
      printDiffResult(result);
    }
  )
  .option('settings', {
    type: 'string',
    describe: 'The location of the settings file.',
  })
  .help('h')
  .alias('h', 'help')
  .strict()
  .parse();
