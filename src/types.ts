import type { ScanName } from './scans.js';

export interface ScanRecord {
  readonly target: string;
  readonly scan: ScanName;
  readonly startedAt: string;
  readonly finishedAt: string;
  readonly result: string;
}

/**
 * Minimal contract over a browser-driven scan submitter. Production uses the
 * Playwright implementation; tests drop in a fake without touching a browser.
 */
export interface ScanSubmitter {
  submit(target: string, scan: ScanName): Promise<string>;
}
