import type { ScanName } from './scans.js';
import type { ScanRecord, ScanSubmitter } from './types.js';
import type { ZapierDispatcher } from './zapier.js';

export interface RunnerOptions {
  readonly submitter: ScanSubmitter;
  readonly dispatcher: ZapierDispatcher;
  /**
   * Called with the result of each scan, in submission order. Lets the CLI
   * stream output to stdout as scans complete instead of buffering.
   */
  readonly onResult?: (record: ScanRecord) => void;
}

/**
 * Cross-product the targets with the requested scans, submit each pair, and
 * dispatch the record to Zapier. Sequential by design so we don't trip
 * hackertarget's anonymous-user rate limits.
 */
export async function runScans(
  targets: readonly string[],
  scans: readonly ScanName[],
  options: RunnerOptions,
): Promise<ScanRecord[]> {
  const records: ScanRecord[] = [];

  for (const target of targets) {
    for (const scan of scans) {
      const startedAt = new Date().toISOString();
      const result = await options.submitter.submit(target, scan);
      const finishedAt = new Date().toISOString();

      const record: ScanRecord = { target, scan, startedAt, finishedAt, result };
      records.push(record);
      options.onResult?.(record);
      await options.dispatcher.dispatch(record);
    }
  }

  return records;
}
