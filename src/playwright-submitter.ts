import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';

import { SCANS, type ScanName } from './scans.js';
import type { ScanSubmitter } from './types.js';

export interface PlaywrightSubmitterOptions {
  readonly headless?: boolean;
  readonly baseUrl?: string;
  readonly timeoutMs?: number;
}

const DEFAULT_BASE_URL = 'https://hackertarget.com';
const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Drives hackertarget.com via a single browser context. Reuses one context
 * across scans so cookies and rate-limit headers stay consistent.
 *
 * NOTE: hackertarget.com rate-limits anonymous scans aggressively. Run with
 * `--target one.example.com` first to confirm the page selectors still match
 * before fanning out across a targets file.
 */
export class PlaywrightSubmitter implements ScanSubmitter {
  private readonly headless: boolean;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private browser: Browser | undefined;
  private context: BrowserContext | undefined;

  constructor(options: PlaywrightSubmitterOptions = {}) {
    this.headless = options.headless ?? true;
    this.baseUrl = options.baseUrl ?? DEFAULT_BASE_URL;
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  async submit(target: string, scan: ScanName): Promise<string> {
    // SCANS is keyed by ScanName, so this lookup is total — the assertion
    // exists only because TS widens Record<> access under noUncheckedIndexedAccess.
    const definition = SCANS[scan]!;
    const page = await this.ensurePage();

    const url = new URL(definition.path, this.baseUrl).toString();
    await page.goto(url, { timeout: this.timeoutMs, waitUntil: 'domcontentloaded' });
    await page.fill(definition.inputSelector, target);
    await page.click('button[type="submit"], input[type="submit"]');
    await page.waitForSelector(definition.resultSelector, { timeout: this.timeoutMs });
    return (await page.textContent(definition.resultSelector)) ?? '';
  }

  async close(): Promise<void> {
    await this.context?.close();
    await this.browser?.close();
    this.browser = undefined;
    this.context = undefined;
  }

  private async ensurePage(): Promise<Page> {
    if (!this.browser) {
      this.browser = await chromium.launch({ headless: this.headless });
    }
    if (!this.context) {
      this.context = await this.browser.newContext();
    }
    return this.context.newPage();
  }
}
