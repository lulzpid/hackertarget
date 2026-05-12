#!/usr/bin/env node
import { Command, Option } from 'commander';

import { allScanNames, isScanName, type ScanName } from './scans.js';
import { isPlausibleTarget, loadTargetsFromFile } from './targets.js';
import { runScans } from './runner.js';
import { PlaywrightSubmitter } from './playwright-submitter.js';
import { dispatcherFromEnv } from './zapier.js';

interface CliOptions {
  readonly target?: string;
  readonly targets?: string;
  readonly scan: string[];
  readonly headful: boolean;
}

const program = new Command();

program
  .name('hackertarget')
  .description('Drive hackertarget.com scans via Playwright and stream results to Zapier.')
  .option('--target <host>', 'single target hostname or IP')
  .option('--targets <file>', 'path to a newline-delimited targets file')
  .addOption(
    new Option('--scan <scan...>', `scan to run; repeat or comma-separate. choices: ${allScanNames().join(', ')}`)
      .default(['whois', 'dns', 'httpHeaders']),
  )
  .option('--headful', 'run the browser with a visible window (debugging)', false)
  .action(async (opts: CliOptions) => {
    const targets = await collectTargets(opts);
    const scans = collectScans(opts.scan);

    if (targets.length === 0) {
      console.error('No targets provided. Use --target or --targets.');
      process.exitCode = 2;
      return;
    }

    const submitter = new PlaywrightSubmitter({ headless: !opts.headful });
    const dispatcher = dispatcherFromEnv();

    try {
      await runScans(targets, scans, {
        submitter,
        dispatcher,
        onResult: (record) => {
          process.stdout.write(`-- ${record.scan} ${record.target} --\n${record.result.trim()}\n\n`);
        },
      });
    } finally {
      await submitter.close();
    }
  });

async function collectTargets(opts: CliOptions): Promise<string[]> {
  const candidates: string[] = [];
  if (opts.target) {
    candidates.push(opts.target);
  }
  if (opts.targets) {
    candidates.push(...(await loadTargetsFromFile(opts.targets)));
  }

  const valid: string[] = [];
  for (const candidate of candidates) {
    if (isPlausibleTarget(candidate)) {
      valid.push(candidate);
    } else {
      console.error(`skipped: ${candidate} does not look like a hostname or IPv4 address.`);
    }
  }
  return valid;
}

function collectScans(raw: string[]): ScanName[] {
  const expanded = raw.flatMap((s) => s.split(','));
  const scans: ScanName[] = [];
  for (const name of expanded) {
    if (!isScanName(name)) {
      console.error(`unknown scan: ${name}. choices: ${allScanNames().join(', ')}`);
      process.exit(2);
    }
    scans.push(name);
  }
  return scans;
}

await program.parseAsync(process.argv);
